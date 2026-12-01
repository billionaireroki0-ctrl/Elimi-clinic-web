import type {NextFunction, Request, Response} from 'express';

/**
 * OWASP-aligned dual-key (IP + User/Client ID) sliding-window rate limiter.
 *
 * Design principles:
 * - Enforces both IP-level and user/client-identifier-level quotas so neither
 *   distributed requests from one user nor volumetric floods from one IP can abuse endpoints.
 * - Uses `req.ip` (requires `app.set('trust proxy', 1)` behind Cloud Run / reverse proxies).
 * - Emits standard `X-RateLimit-*` and `Retry-After` headers with graceful 429 JSON responses.
 * - Periodically prunes expired buckets to keep memory bounded.
 */

export interface RateLimitOptions {
  /** Sliding window duration in milliseconds. */
  windowMs: number;
  /** Maximum requests allowed per IP inside the window. */
  maxPerIp: number;
  /** Maximum requests allowed per user/client ID inside the window. */
  maxPerUser: number;
  /** Optional custom identifier label for diagnostics (never leaks PII). */
  scope: string;
}

interface BucketEntry {
  timestamps: number[];
  lastSeen: number;
}

const SAFE_CLIENT_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

/**
 * Extracts a normalized, safe IP key from the Express request.
 */
function extractClientIp(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  // Normalize IPv6-mapped IPv4 addresses (e.g. ::ffff:127.0.0.1)
  return ip.startsWith('::ffff:') ? ip.slice(7) : ip;
}

/**
 * Extracts a validated user or client session identifier when present.
 * Falls back to `ip:<clientIp>` when no explicit user/client token is provided.
 */
function extractUserKey(req: Request, clientIp: string): string {
  // Check authenticated user if an auth middleware attaches `res.locals.userId`
  const authedUserId =
    typeof req.res?.locals?.userId === 'string' ? req.res.locals.userId : null;
  if (authedUserId && SAFE_CLIENT_ID_REGEX.test(authedUserId)) {
    return `user:${authedUserId}`;
  }

  // Check client-generated in-memory session identifier header
  const headerId = req.header('x-client-id')?.trim();
  if (headerId && SAFE_CLIENT_ID_REGEX.test(headerId)) {
    return `client:${headerId}`;
  }

  return `anon:${clientIp}`;
}

export function createRateLimiter(options: RateLimitOptions) {
  const ipBuckets = new Map<string, BucketEntry>();
  const userBuckets = new Map<string, BucketEntry>();
  const MAX_BUCKET_MAP_SIZE = 10_000;

  // Periodic background cleanup so stale entries never exhaust memory
  const cleanupInterval = setInterval(() => {
    const cutoff = Date.now() - options.windowMs;
    for (const [key, entry] of ipBuckets.entries()) {
      if (entry.lastSeen < cutoff) ipBuckets.delete(key);
    }
    for (const [key, entry] of userBuckets.entries()) {
      if (entry.lastSeen < cutoff) userBuckets.delete(key);
    }
  }, Math.max(options.windowMs, 30_000));
  cleanupInterval.unref();

  function evaluateBucket(
    store: Map<string, BucketEntry>,
    key: string,
    limit: number,
    now: number
  ): {allowed: boolean; remaining: number; resetEpochSeconds: number; retryAfterSeconds: number} {
    const windowStart = now - options.windowMs;
    let entry = store.get(key);

    if (!entry) {
      // Bound map size under extreme DDoS cardinality
      if (store.size >= MAX_BUCKET_MAP_SIZE) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) store.delete(oldestKey);
      }
      entry = {timestamps: [], lastSeen: now};
      store.set(key, entry);
    }

    // Prune timestamps outside the active sliding window
    entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);
    entry.lastSeen = now;

    if (entry.timestamps.length >= limit) {
      const oldestActive = entry.timestamps[0] ?? now;
      const retryAfterMs = Math.max(1_000, oldestActive + options.windowMs - now);
      return {
        allowed: false,
        remaining: 0,
        resetEpochSeconds: Math.ceil((oldestActive + options.windowMs) / 1000),
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    entry.timestamps.push(now);
    const oldestActive = entry.timestamps[0] ?? now;
    return {
      allowed: true,
      remaining: Math.max(0, limit - entry.timestamps.length),
      resetEpochSeconds: Math.ceil((oldestActive + options.windowMs) / 1000),
      retryAfterSeconds: 0,
    };
  }

  return function rateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    const now = Date.now();
    const clientIp = extractClientIp(req);
    const userKey = extractUserKey(req, clientIp);

    const ipResult = evaluateBucket(
      ipBuckets,
      `${options.scope}:ip:${clientIp}`,
      options.maxPerIp,
      now
    );
    const userResult = evaluateBucket(
      userBuckets,
      `${options.scope}:${userKey}`,
      options.maxPerUser,
      now
    );

    const effectiveLimit = Math.min(options.maxPerIp, options.maxPerUser);
    const effectiveRemaining = Math.min(ipResult.remaining, userResult.remaining);
    const effectiveReset = Math.max(
      ipResult.resetEpochSeconds,
      userResult.resetEpochSeconds
    );

    res.setHeader('X-RateLimit-Limit', String(effectiveLimit));
    res.setHeader('X-RateLimit-Remaining', String(effectiveRemaining));
    res.setHeader('X-RateLimit-Reset', String(effectiveReset));

    if (!ipResult.allowed || !userResult.allowed) {
      const retryAfterSeconds = Math.max(
        ipResult.retryAfterSeconds,
        userResult.retryAfterSeconds,
        1
      );
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.status(429).json({
        error: `Too many requests. Please wait ${retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfterSeconds,
      });
      return;
    }

    next();
  };
}
