import {z} from 'zod';

/**
 * Shared strict input validation and sanitization schemas (used on both Express server
 * and React client) following OWASP Input Validation Cheat Sheet principles:
 * - Strict schema allowlisting (`.strict()` rejects unexpected/unknown properties)
 * - Explicit runtime type checks and bounded length limits
 * - Control character and unsafe markup sanitization
 * - Safe external URL verification (blocks javascript:, data:, non-HTTPS schemes)
 */

export const ALLOWED_SERVICES = [
  'Teeth Cleaning & Polishing',
  'Teeth Whitening',
  'Root Canal Treatment',
  'Dental Braces / Orthodontics',
  'Dental Implants',
  'Tooth Extraction',
  'Dental Fillings & Crowns',
  'Kids Dentistry',
] as const;

export const ALLOWED_PREFERRED_DAYS = [
  'Today',
  'Tomorrow',
  'This Saturday',
  'Next Week',
] as const;

export const ALLOWED_PREFERRED_TIMES = [
  'Morning (7:00 AM - 12:00 PM)',
  'Afternoon (12:00 PM - 6:00 PM)',
] as const;

export const ALLOWED_SERVICE_CATEGORIES = [
  'all',
  'preventive',
  'cosmetic',
  'restorative',
] as const;

/**
 * Strips ASCII control chars, zero-width characters, and HTML tag delimiters (`<`, `>`)
 * while normalizing consecutive whitespace.
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Validates that an external link uses HTTPS and points only to an allowlisted host.
 * Returns the normalized URL string or null if unsafe.
 */
export function sanitizeExternalUrl(
  rawUrl: string,
  allowedHosts: readonly string[]
): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (!allowedHosts.includes(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const NAME_CHAR_REGEX = /^[a-zA-Z\s.'-]*$/;
const PHONE_CHAR_REGEX = /^(\+?\d[\d\s-]{6,18})?$/;

/**
 * Strict schema for appointment booking preparation requests.
 * Rejects any unexpected fields via `.strict()`.
 */
export const bookingRequestSchema = z
  .object({
    service: z.enum(ALLOWED_SERVICES, {
      error: 'Please select a valid dental service from the clinic list.',
    }),
    preferredDay: z.enum(ALLOWED_PREFERRED_DAYS, {
      error: 'Please select a valid preferred day.',
    }),
    preferredTime: z.enum(ALLOWED_PREFERRED_TIMES, {
      error: 'Please select a valid time window.',
    }),
    patientName: z
      .string({error: 'Patient name must be text.'})
      .max(60, 'Name must be 60 characters or fewer.')
      .transform(sanitizeText)
      .refine((val) => NAME_CHAR_REGEX.test(val), {
        message:
          "Name may only contain letters, spaces, apostrophes ('), hyphens (-), and periods (.).",
      })
      .optional()
      .default(''),
    phone: z
      .string({error: 'Phone number must be text.'})
      .max(20, 'Phone number must be 20 characters or fewer.')
      .transform(sanitizeText)
      .refine((val) => PHONE_CHAR_REGEX.test(val), {
        message: 'Please enter a valid phone number (digits, spaces, +, or -).',
      })
      .optional()
      .default(''),
  })
  .strict();

export type BookingRequestInput = z.input<typeof bookingRequestSchema>;
export type ValidatedBookingRequest = z.output<typeof bookingRequestSchema>;

/**
 * Strict schema for `GET /api/services` query parameters.
 * Rejects unexpected query keys via `.strict()`.
 */
export const serviceQuerySchema = z
  .object({
    category: z.enum(ALLOWED_SERVICE_CATEGORIES).optional().default('all'),
  })
  .strict();

/**
 * Builds a validated, length-bounded WhatsApp booking URL targeting `wa.me` only.
 */
export function buildSafeWhatsAppUrl(
  clinicWhatsappDigits: string,
  message: string
): string {
  const safeDigits = /^\d{10,15}$/.test(clinicWhatsappDigits)
    ? clinicWhatsappDigits
    : '254720736400';
  const cleanMessage = sanitizeText(message).slice(0, 500);
  const candidate = `https://wa.me/${safeDigits}?text=${encodeURIComponent(cleanMessage)}`;
  return sanitizeExternalUrl(candidate, ['wa.me']) ?? `https://wa.me/${safeDigits}`;
}
