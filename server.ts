import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express, {type NextFunction, type Request, type Response} from 'express';
import {ZodError} from 'zod';
import {serverEnv} from './server/config/env.ts';
import {createRateLimiter} from './server/middleware/rateLimiter.ts';
import {
  bookingRequestSchema,
  buildSafeWhatsAppUrl,
  serviceQuerySchema,
} from './src/lib/validation.ts';
import {DENTAL_SERVICES} from './src/data/clinicData.ts';

/**
 * Elim Dental Clinic — Hardened Express Server
 *
 * Security controls implemented per OWASP best practices:
 * 1. Proxy-aware IP + user/client-ID rate limiting on all `/api/*` endpoints (graceful 429s).
 * 2. Strict Zod schema validation with `.strict()` (rejects unexpected fields), type checks,
 *    length limits, allowlists, and input sanitization.
 * 3. Server-only API key & secret management (`process.env` only, key rotation support,
 *    never exposed to browser clients).
 * 4. Hardened HTTP security headers, body size cap (16kb), and strict origin checks.
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  // Trust first proxy hop (e.g. Cloud Run) so req.ip reflects real client IP for rate limiting
  app.set('trust proxy', 1);
  // Hide Express framework fingerprint header
  app.disable('x-powered-by');

  // OWASP security headers (preserving iframe preview compatibility by avoiding X-Frame-Options: DENY)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()'
    );
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (serverEnv.nodeEnv === 'production') {
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains'
      );
    }
    next();
  });

  // Strict origin enforcement on API mutations & requests
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = req.header('origin');
    if (origin) {
      const hostHeader = req.header('x-forwarded-host') || req.header('host');
      const allowedOrigins = new Set<string>();
      if (hostHeader) {
        allowedOrigins.add(`https://${hostHeader}`);
        allowedOrigins.add(`http://${hostHeader}`);
      }
      if (serverEnv.appUrl) {
        try {
          allowedOrigins.add(new URL(serverEnv.appUrl).origin);
        } catch {
          // Ignore malformed APP_URL
        }
      }

      if (!allowedOrigins.has(origin)) {
        res.status(403).json({
          error: 'Origin not allowed for API access.',
          code: 'FORBIDDEN_ORIGIN',
        });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Client-Id');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Enforce strict JSON payload size limits to prevent payload DoS
  app.use('/api', express.json({limit: '16kb', strict: true}));

  // Handle malformed JSON bodies cleanly without leaking stack traces
  app.use(
    '/api',
    (err: unknown, _req: Request, res: Response, next: NextFunction) => {
      if (
        err instanceof SyntaxError &&
        'status' in err &&
        (err as {status?: number}).status === 400
      ) {
        res.status(400).json({
          error: 'Invalid JSON request body.',
          code: 'INVALID_JSON',
        });
        return;
      }
      if (
        typeof err === 'object' &&
        err !== null &&
        'type' in err &&
        (err as {type?: string}).type === 'entity.too.large'
      ) {
        res.status(413).json({
          error: 'Request payload exceeds maximum allowed size (16 KB).',
          code: 'PAYLOAD_TOO_LARGE',
        });
        return;
      }
      next(err);
    }
  );

  // Rate limiters: IP + user/client-ID dual tracking
  const publicApiLimiter = createRateLimiter({
    scope: 'public-api',
    windowMs: serverEnv.rateLimitWindowMs,
    maxPerIp: serverEnv.rateLimitMaxRequests,
    maxPerUser: Math.max(15, Math.floor(serverEnv.rateLimitMaxRequests * 0.75)),
  });

  const bookingLimiter = createRateLimiter({
    scope: 'booking-prepare',
    windowMs: serverEnv.rateLimitWindowMs,
    maxPerIp: 10,
    maxPerUser: 5,
  });

  // Public health endpoint (never exposes secrets or environment values)
  app.get('/api/health', publicApiLimiter, (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      clinic: 'Elim Dental Clinic',
      timestamp: new Date().toISOString(),
    });
  });

  // Public services catalog endpoint with strict query validation
  app.get('/api/services', publicApiLimiter, (req: Request, res: Response) => {
    const parsedQuery = serviceQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      res.status(400).json({
        error: 'Invalid query parameters.',
        code: 'VALIDATION_ERROR',
        details: formatZodErrors(parsedQuery.error),
      });
      return;
    }

    const {category} = parsedQuery.data;
    const services =
      category === 'all'
        ? DENTAL_SERVICES
        : DENTAL_SERVICES.filter((service) => service.category === category);

    res.status(200).json({services});
  });

  // Rate-limited, strictly validated appointment WhatsApp preparation endpoint
  app.post(
    '/api/appointments/prepare',
    bookingLimiter,
    (req: Request, res: Response) => {
      // Ensure body is a plain object before Zod validation
      if (
        typeof req.body !== 'object' ||
        req.body === null ||
        Array.isArray(req.body)
      ) {
        res.status(400).json({
          error: 'Request body must be a JSON object.',
          code: 'INVALID_BODY',
        });
        return;
      }

      const parsed = bookingRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error:
            parsed.error.issues[0]?.message ||
            'Invalid booking details provided.',
          code: 'VALIDATION_ERROR',
          details: formatZodErrors(parsed.error),
        });
        return;
      }

      const {service, preferredDay, preferredTime, patientName, phone} =
        parsed.data;

      const greeting = patientName
        ? `Hi Elim Dental, my name is ${patientName}.`
        : 'Hi Elim Dental,';
      const phoneNote = phone ? ` Reach me on ${phone}.` : '';
      const message = `${greeting} I want to book ${service} for ${preferredDay} (${preferredTime}).${phoneNote}`;

      const whatsappUrl = buildSafeWhatsAppUrl(
        serverEnv.clinicWhatsappNumber,
        message
      );

      res.status(200).json({
        ok: true,
        whatsappUrl,
        summary: {
          service,
          preferredDay,
          preferredTime,
          patientName: patientName || null,
          phone: phone || null,
        },
      });
    }
  );

  // Unknown API routes return clean JSON 404 instead of SPA HTML
  app.all('/api/{*splat}', publicApiLimiter, (_req: Request, res: Response) => {
    res.status(404).json({
      error: 'API endpoint not found.',
      code: 'NOT_FOUND',
    });
  });

  return app;
}

function formatZodErrors(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
}

async function startServer() {
  const app = createApp();

  if (serverEnv.nodeEnv !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  // Global fallback error handler (never leaks stack traces to clients)
  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({
      error: 'An unexpected server error occurred.',
      code: 'INTERNAL_ERROR',
    });
  });

  app.listen(serverEnv.port, '0.0.0.0', () => {
    console.log(
      `Elim Dental Clinic server listening on http://0.0.0.0:${serverEnv.port}`
    );
  });
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err instanceof Error ? err.message : 'Unknown error');
    process.exit(1);
  });
}
