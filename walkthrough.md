# Security Summary

**Reviewed Files**: 17
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing Backend Rate Limiting | `server.ts` | 124 | No backend API endpoints or request throttling existed for public booking requests. | Medium | Fixed | Added an Express backend (`server.ts`) with sliding-window IP + client-ID rate limiting (`server/middleware/rateLimiter.ts`) returning standard `X-RateLimit-*` headers and graceful `429` JSON responses with `Retry-After`. |
| Unbounded Input & Missing Schema Validation | `src/components/ContactFooter.tsx` | 22 | The booking form accepted unrestricted text length and special characters without strict schema validation or unexpected-field rejection. | Medium | Fixed | Added strict Zod `.strict()` schemas (`src/lib/validation.ts`) enforcing type checks, allowlisted services/days/times, character/length limits, input sanitization, and server-side rejection of unexpected fields. |
| URL & Secret Hardening | `src/data/clinicData.ts` | 18 | WhatsApp URL generation relied on inline string interpolation without explicit host/scheme verification, and no server-side secret rotation helper existed. | Low | Fixed | Added `buildSafeWhatsAppUrl` and `sanitizeExternalUrl` enforcing `https://wa.me` only, plus server-only `server/config/env.ts` supporting `GEMINI_API_KEY` + `GEMINI_API_KEY_FALLBACK` rotation without exposing keys to the browser. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Rate Limiting (IP + User) | `server/middleware/rateLimiter.ts` | Dual-bucket sliding-window limiter tracks both proxy-aware `req.ip` and validated `X-Client-Id` / user session keys (`60/min` IP, `45/min` user on general routes; `10/min` IP, `5/min` user on booking preparation), returning graceful `429` responses. |
| Strict Input Validation | `src/lib/validation.ts` | Shared Zod `.strict()` schemas reject unrecognized JSON keys and query parameters, enforce string types and length bounds (`<= 60` name, `<= 20` phone), strip control/markup characters, and validate `https:` external links. |
| API Key & Secret Isolation | `server/config/env.ts` | All private keys (`GEMINI_API_KEY`, `GEMINI_API_KEY_FALLBACK`) are read exclusively from `process.env` on the server, never logged or returned in API payloads, and never prefixed with `VITE_`. |
| Security Headers & Body Limits | `server.ts` | Disables `X-Powered-By`, enforces `16kb` JSON payload cap, sets `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` on `/api/*`, and same-origin / `APP_URL` CORS checks. |
| Dependency Audit | `package.json` | Audited 262 installed packages via `bun audit` with 0 reported vulnerabilities. |

## PoC Verification

### 1. Unexpected Field & Oversized Input Rejection
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Strict Schema Validation |
| Impact | Medium |
| Affected File | `server.ts:169` (`src/lib/validation.ts:72`) |
| Test Scenario | `POST /api/appointments/prepare` with unexpected property `isAdmin: true`, oversized `patientName` (65 chars), and `<img src=x onerror=alert(1)>` |

#### How It Was Fixed
Implemented `bookingRequestSchema` using Zod `.strict()` with explicit allowlists, `max(60)` length limits, `sanitizeText()` stripping `<`, `>`, and control characters, and `NAME_CHAR_REGEX` validation.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malicious JSON payload arrives at `POST /api/appointments/prepare` (`server.ts:169`) | Payload size checked (`<= 16kb`) and parsed as plain object |
| 2 | `bookingRequestSchema.safeParse(req.body)` runs (`server.ts:183`) | `.strict()` rejects `isAdmin` (`400 VALIDATION_ERROR`), `max(60)` rejects 65-char name, regex rejects script payload |
| 3 | Client receives structured `400` error JSON | **Handled Safely** |

#### Conclusion
**Fix Verified** — Unexpected properties, oversized payloads, and markup payloads are rejected with `400` before any booking link is constructed.

---

### 2. IP & User-Based Rate Limiting (`429` Enforcement)
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Public Endpoint Rate Limiting |
| Impact | Medium |
| Affected File | `server/middleware/rateLimiter.ts:69` (`server.ts:131`) |
| Test Scenario | Burst of 6 requests with same `X-Client-Id` and burst of rotating `X-Client-Id` requests from the same IP to `POST /api/appointments/prepare` |

#### How It Was Fixed
Added `createRateLimiter` evaluating both an IP sliding-window bucket (`maxPerIp: 10`) and a per-user/client bucket (`maxPerUser: 5`) per 60-second window, emitting `X-RateLimit-*` headers and `429` with `Retry-After`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Requests 1–5 arrive at `bookingLimiter` (`server/middleware/rateLimiter.ts:113`) | Both IP and user buckets allow requests and return `200` |
| 2 | Request 6 from the same `X-Client-Id` exceeds `maxPerUser: 5` (`server/middleware/rateLimiter.ts:139`) | Request blocked immediately before route handler |
| 3 | Rotating `X-Client-Id` requests exceed `maxPerIp: 10` | Server returns `429 RATE_LIMIT_EXCEEDED` with `Retry-After: 60` |

#### Conclusion
**Fix Verified** — Both single-user bursts and multi-identity IP floods are throttled with graceful `429` responses and `Retry-After` headers.

---

### 3. Server-Only API Key Isolation & Rotation
#### Summary
| Field | Value |
|---|---|
| Issue Type | API Key Exposure & Rotation Readiness |
| Impact | High |
| Affected File | `server/config/env.ts:27` (`.env.example:1`) |
| Test Scenario | Inspect `GET /api/health`, client bundle config (`vite.config.ts`), and source files for any hardcoded keys or `VITE_` secret exposure |

#### How It Was Fixed
Centralized secret loading in `server/config/env.ts` using `process.env.GEMINI_API_KEY` and `process.env.GEMINI_API_KEY_FALLBACK` with `withRotatedGeminiKey()` failover, documented in `.env.example`, and kept completely absent from Vite client bundling.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Server boots and loads `serverEnv` (`server/config/env.ts:47`) | Reads keys into server memory without logging raw values |
| 2 | Client requests `GET /api/health` (`server.ts:138`) | Returns only `{ status, clinic, timestamp }` with no key data |
| 3 | Vite bundles `src/` (`vite.config.ts`) | Zero `GEMINI_API_KEY` or secret variables injected into client JS |

#### Conclusion
**Fix Verified** — No API keys are hardcoded or exposed to the browser, and key rotation is supported server-side without downtime.
