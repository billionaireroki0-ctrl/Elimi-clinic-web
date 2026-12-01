import 'dotenv/config';

/**
 * Server-only environment configuration and API key rotation manager.
 *
 * SECURITY NOTES (OWASP Secrets Management):
 * - This module must only be imported by server-side code (`server.ts`, `server/*`).
 * - Never expose raw API keys in HTTP responses, logs, error stacks, or `VITE_*` variables.
 * - Supports zero-downtime API key rotation via GEMINI_API_KEY + GEMINI_API_KEY_FALLBACK.
 */

const PLACEHOLDER_VALUES = new Set([
  '',
  'MY_GEMINI_API_KEY',
  'MY_APP_URL',
  'REPLACE_ME',
]);

function readCleanEnv(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  if (!raw || PLACEHOLDER_VALUES.has(raw)) {
    return undefined;
  }
  return raw;
}

function readPositiveInt(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

// Collect active Gemini API keys in priority order (primary first, fallback second for rotation)
const configuredGeminiKeys = [
  readCleanEnv('GEMINI_API_KEY'),
  readCleanEnv('GEMINI_API_KEY_FALLBACK'),
].filter((key): key is string => Boolean(key));

// Validate WhatsApp number format (digits only, 10-15 digits)
const rawWhatsapp = readCleanEnv('CLINIC_WHATSAPP_NUMBER') ?? '254720736400';
const clinicWhatsappNumber = /^\d{10,15}$/.test(rawWhatsapp)
  ? rawWhatsapp
  : '254720736400';

export const serverEnv = {
  port: readPositiveInt('PORT', 3000),
  nodeEnv: readCleanEnv('NODE_ENV') ?? 'development',
  appUrl: readCleanEnv('APP_URL'),
  clinicWhatsappNumber,
  rateLimitWindowMs: readPositiveInt('RATE_LIMIT_WINDOW_MS', 60_000),
  rateLimitMaxRequests: readPositiveInt('RATE_LIMIT_MAX_REQUESTS', 60),
  hasGeminiKey: configuredGeminiKeys.length > 0,
} as const;

/**
 * Returns the current primary API key without ever logging or serializing it.
 */
export function getActiveGeminiApiKey(): string | undefined {
  return configuredGeminiKeys[0];
}

/**
 * Executes a server-side Gemini operation with automatic key rotation failover.
 * If the primary key fails with an auth/permission error (401/403) during rotation,
 * it automatically retries once with GEMINI_API_KEY_FALLBACK.
 */
export async function withRotatedGeminiKey<T>(
  operation: (apiKey: string) => Promise<T>
): Promise<T> {
  if (configuredGeminiKeys.length === 0) {
    throw new Error('Server API key is not configured.');
  }

  let lastError: unknown;
  for (let i = 0; i < configuredGeminiKeys.length; i++) {
    try {
      return await operation(configuredGeminiKeys[i]);
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as {status?: unknown}).status)
          : undefined;
      const isAuthFailure = status === 401 || status === 403;
      const hasNextKey = i + 1 < configuredGeminiKeys.length;
      if (isAuthFailure && hasNextKey) {
        // Rotate to fallback key without logging any key material
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}
