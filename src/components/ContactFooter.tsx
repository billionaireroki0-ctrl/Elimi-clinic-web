import {useMemo, useState, type FormEvent} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  CLINIC_IMAGES,
  CLINIC_INFO,
  DENTAL_SERVICES,
  getWhatsAppUrl,
} from '../data/clinicData';
import {
  ALLOWED_PREFERRED_DAYS,
  ALLOWED_PREFERRED_TIMES,
  bookingRequestSchema,
  sanitizeExternalUrl,
  sanitizeText,
} from '../lib/validation';

// In-memory anonymous client session ID used for per-user rate limiting (never persisted to localStorage)
function getClientSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `client_${Math.random().toString(36).slice(2, 14)}`;
}

interface PreparedBooking {
  whatsappUrl: string;
  service: string;
  preferredDay: string;
  preferredTime: string;
}

export function ContactFooter() {
  const clientSessionId = useMemo(() => getClientSessionId(), []);

  const [selectedService, setSelectedService] = useState<string>(
    DENTAL_SERVICES[0].name
  );
  const [preferredDay, setPreferredDay] = useState<string>(
    ALLOWED_PREFERRED_DAYS[0]
  );
  const [preferredTime, setPreferredTime] = useState<string>(
    ALLOWED_PREFERRED_TIMES[0]
  );
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [rateLimitNotice, setRateLimitNotice] = useState<string | null>(null);
  const [preparedBooking, setPreparedBooking] = useState<PreparedBooking | null>(
    null
  );

  async function handlePrepareBooking(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);
    setRateLimitNotice(null);

    // Client-side strict schema check before calling API
    const clientCheck = bookingRequestSchema.safeParse({
      service: selectedService,
      preferredDay,
      preferredTime,
      patientName,
      phone,
    });

    if (!clientCheck.success) {
      setPreparedBooking(null);
      setValidationError(
        clientCheck.error.issues[0]?.message ??
          'Please check your booking details and try again.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/appointments/prepare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Id': clientSessionId,
        },
        body: JSON.stringify(clientCheck.data),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        whatsappUrl?: string;
        error?: string;
        retryAfterSeconds?: number;
        summary?: {
          service: string;
          preferredDay: string;
          preferredTime: string;
        };
      };

      if (response.status === 429) {
        setPreparedBooking(null);
        setRateLimitNotice(
          payload.error ||
            `Too many booking requests. Please wait ${payload.retryAfterSeconds ?? 60} seconds before trying again.`
        );
        return;
      }

      if (!response.ok || !payload.whatsappUrl) {
        setPreparedBooking(null);
        setValidationError(
          payload.error || 'Unable to prepare your booking right now.'
        );
        return;
      }

      const safeUrl = sanitizeExternalUrl(payload.whatsappUrl, ['wa.me']);
      if (!safeUrl) {
        setValidationError('Received an unexpected booking link format.');
        return;
      }

      setPreparedBooking({
        whatsappUrl: safeUrl,
        service: payload.summary?.service ?? clientCheck.data.service,
        preferredDay:
          payload.summary?.preferredDay ?? clientCheck.data.preferredDay,
        preferredTime:
          payload.summary?.preferredTime ?? clientCheck.data.preferredTime,
      });
    } catch {
      // Graceful fallback to validated client-side WhatsApp link if network is offline
      const cleanName = sanitizeText(patientName);
      const cleanPhone = sanitizeText(phone);
      const intro = cleanName
        ? `Hi Elim Dental, my name is ${cleanName}.`
        : 'Hi Elim Dental,';
      const phonePart = cleanPhone ? ` Reach me on ${cleanPhone}.` : '';
      const fallbackUrl = getWhatsAppUrl(
        `${intro} I want to book ${clientCheck.data.service} for ${clientCheck.data.preferredDay} (${clientCheck.data.preferredTime}).${phonePart}`
      );
      setPreparedBooking({
        whatsappUrl: fallbackUrl,
        service: clientCheck.data.service,
        preferredDay: clientCheck.data.preferredDay,
        preferredTime: clientCheck.data.preferredTime,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <footer id="contact" className="bg-[#0A2A43] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Left: Location, Hours & Direct Contact */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-block bg-white rounded-xl px-4 py-2 mb-5 shadow-xs">
                <img
                  src={CLINIC_IMAGES.logo}
                  alt="Elim Dental Clinic - Sharpening Smiles"
                  referrerPolicy="no-referrer"
                  className="h-10 sm:h-11 w-auto object-contain"
                />
              </div>
              <p className="text-sm font-semibold text-[#66E0D3] mb-2">
                Visit Elim Dental Clinic
              </p>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white tracking-tight [text-wrap:balance]">
                Conveniently Located at Macjo Arcade, Ongata Rongai
              </h2>
              <p className="mt-3 text-base text-white/75 max-w-lg">
                Easy access from Magadi Road with parking available. Serving families
                across Ongata Rongai, Langata, Karen, and Ngong.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-white/6 border border-white/10 p-5">
                <div className="flex items-center gap-2 text-[#66E0D3] font-heading font-semibold text-sm mb-2">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Clinic Address</span>
                </div>
                <p className="text-sm text-white/85 leading-relaxed">
                  {CLINIC_INFO.fullAddress}
                </p>
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4B844] hover:underline"
                >
                  <span>Get Directions on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-2xl bg-white/6 border border-white/10 p-5">
                <div className="flex items-center gap-2 text-[#66E0D3] font-heading font-semibold text-sm mb-2">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Opening Hours</span>
                </div>
                <dl className="space-y-1.5 text-sm">
                  {CLINIC_INFO.hoursDetailed.map((row) => (
                    <div
                      key={row.day}
                      className="flex items-center justify-between gap-2 text-white/85"
                    >
                      <dt className="text-white/70">{row.day}</dt>
                      <dd className="font-medium tabular-nums">{row.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-heading font-semibold text-sm transition-colors tabular-nums min-h-[44px]"
              >
                <Phone className="w-4 h-4 text-[#66E0D3]" aria-hidden="true" />
                <span>Call {CLINIC_INFO.phoneDisplay}</span>
              </a>
              <a
                href={getWhatsAppUrl(
                  'Hi Elim Dental, I have a question about an appointment.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-heading font-semibold text-sm transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right: Validated Quick WhatsApp Booking Builder */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handlePrepareBooking}
              noValidate
              className="rounded-2xl bg-white text-[#0A2A43] p-6 sm:p-8 shadow-lg"
            >
              <h3 className="font-heading font-bold text-xl text-[#0A2A43]">
                Book Your Visit in 1 Minute
              </h3>
              <p className="mt-1 text-sm text-[#0A2A43]/70">
                Choose your treatment and preferred time — we will prepare your
                verified WhatsApp booking message.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-xs font-semibold text-[#0A2A43] mb-1.5"
                  >
                    Treatment Needed
                  </label>
                  <select
                    id="booking-service"
                    value={selectedService}
                    onChange={(e) => {
                      setSelectedService(e.target.value);
                      setPreparedBooking(null);
                    }}
                    className="w-full rounded-xl border border-[#0A2A43]/20 bg-white px-3.5 py-2.5 text-sm text-[#0A2A43] focus:outline-2 focus:outline-[#0E9A8B] min-h-[44px]"
                  >
                    {DENTAL_SERVICES.map((service) => (
                      <option key={service.id} value={service.name}>
                        {service.name} ({service.priceHint})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-day"
                      className="block text-xs font-semibold text-[#0A2A43] mb-1.5"
                    >
                      Preferred Day
                    </label>
                    <select
                      id="booking-day"
                      value={preferredDay}
                      onChange={(e) => {
                        setPreferredDay(e.target.value);
                        setPreparedBooking(null);
                      }}
                      className="w-full rounded-xl border border-[#0A2A43]/20 bg-white px-3.5 py-2.5 text-sm text-[#0A2A43] focus:outline-2 focus:outline-[#0E9A8B] min-h-[44px]"
                    >
                      {ALLOWED_PREFERRED_DAYS.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="block text-xs font-semibold text-[#0A2A43] mb-1.5"
                    >
                      Preferred Time
                    </label>
                    <select
                      id="booking-time"
                      value={preferredTime}
                      onChange={(e) => {
                        setPreferredTime(e.target.value);
                        setPreparedBooking(null);
                      }}
                      className="w-full rounded-xl border border-[#0A2A43]/20 bg-white px-3.5 py-2.5 text-sm text-[#0A2A43] focus:outline-2 focus:outline-[#0E9A8B] min-h-[44px]"
                    >
                      {ALLOWED_PREFERRED_TIMES.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-semibold text-[#0A2A43] mb-1.5"
                    >
                      Your Name (optional)
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      maxLength={60}
                      value={patientName}
                      onChange={(e) => {
                        setPatientName(e.target.value);
                        setValidationError(null);
                        setPreparedBooking(null);
                      }}
                      placeholder="e.g. Mary Wanjiku"
                      className="w-full rounded-xl border border-[#0A2A43]/20 bg-white px-3.5 py-2.5 text-sm text-[#0A2A43] placeholder:text-[#0A2A43]/40 focus:outline-2 focus:outline-[#0E9A8B] min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-semibold text-[#0A2A43] mb-1.5"
                    >
                      Phone Number (optional)
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      maxLength={20}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setValidationError(null);
                        setPreparedBooking(null);
                      }}
                      placeholder="e.g. +254 720 000 000"
                      className="w-full rounded-xl border border-[#0A2A43]/20 bg-white px-3.5 py-2.5 text-sm text-[#0A2A43] placeholder:text-[#0A2A43]/40 focus:outline-2 focus:outline-[#0E9A8B] min-h-[44px] tabular-nums"
                    />
                  </div>
                </div>

                {validationError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{validationError}</span>
                  </div>
                )}

                {rateLimitNotice && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
                  >
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{rateLimitNotice}</span>
                  </div>
                )}

                {!preparedBooking ? (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F4B844] hover:bg-[#E5A732] disabled:opacity-60 text-[#0A2A43] font-heading font-semibold text-sm sm:text-base transition-colors min-h-[48px]"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    <span>
                      {isSubmitting
                        ? 'Preparing Booking...'
                        : 'Prepare WhatsApp Booking'}
                    </span>
                  </button>
                ) : (
                  <div
                    role="status"
                    className="rounded-xl border border-[#0E9A8B]/30 bg-[#F2F8FB] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-2 text-xs text-[#0A2A43]">
                      <CheckCircle2
                        className="w-4 h-4 text-[#0E9A8B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        Ready: <strong>{preparedBooking.service}</strong> ·{' '}
                        {preparedBooking.preferredDay} ({preparedBooking.preferredTime})
                      </span>
                    </div>
                    <a
                      href={preparedBooking.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-heading font-semibold text-sm sm:text-base transition-colors min-h-[46px]"
                    >
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      <span>Open WhatsApp to Send Booking</span>
                    </a>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.name} · {CLINIC_INFO.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#why-us" className="hover:text-white transition-colors">
              Why Us
            </a>
            <a href="#gallery" className="hover:text-white transition-colors">
              Gallery
            </a>
            <a href="#reviews" className="hover:text-white transition-colors">
              Reviews
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
