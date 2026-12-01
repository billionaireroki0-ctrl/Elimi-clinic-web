import {MapPin, MessageCircle, Phone, Star} from 'lucide-react';
import {CLINIC_IMAGES, CLINIC_INFO, getWhatsAppUrl} from '../data/clinicData';
import {ClinicImage} from './ClinicImage';

const TRUST_SIGNALS = [
  '5.0 Rated on Google',
  'Walk-ins Welcome',
  'Family Friendly',
  'Affordable Prices',
];

export function HeroSection() {
  return (
    <section id="home" className="bg-white pt-8 pb-14 sm:pt-12 sm:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Column: Copy & Primary Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-sm font-medium text-[#0E9A8B] mb-4">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Macjo Arcade, 9D Magadi Road · Ongata Rongai</span>
            </div>

            <h1
              className="font-heading font-bold text-[#0A2A43] tracking-tight leading-[1.12] [text-wrap:balance]"
              style={{fontSize: 'clamp(2.25rem, 4vw, 3.35rem)'}}
            >
              A Brighter Smile Starts Here in Rongai
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#0A2A43]/75 leading-relaxed max-w-xl">
              Gentle, affordable dental care for your whole family - from cleaning to
              braces and implants. Book in under 1 minute on WhatsApp.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <a
                href={getWhatsAppUrl(
                  'Hi Elim Dental, I would like to book an appointment.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#F4B844] hover:bg-[#E5A732] text-[#0A2A43] font-heading font-semibold text-sm sm:text-base shadow-sm transition-colors whitespace-nowrap shrink-0 min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2A43]"
              >
                <MessageCircle className="w-5 h-5 text-[#0A2A43]" aria-hidden="true" />
                <span>Book Appointment on WhatsApp</span>
              </a>

              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#0A2A43]/20 bg-white hover:bg-[#F2F8FB] text-[#0A2A43] font-heading font-semibold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 min-h-[48px] tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E9A8B]"
              >
                <Phone className="w-4 h-4 text-[#0E9A8B]" aria-hidden="true" />
                <span>Call {CLINIC_INFO.phoneDisplay}</span>
              </a>
            </div>

            {/* Clean Unboxed Trust Signals */}
            <div className="mt-8 pt-6 border-t border-[#0A2A43]/10">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-medium text-[#0A2A43]/80">
                {TRUST_SIGNALS.map((signal, index) => (
                  <div key={signal} className="inline-flex items-center gap-2">
                    {index === 0 ? (
                      <Star
                        className="w-4 h-4 text-[#D99B26] fill-[#D99B26] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="text-[#0E9A8B]" aria-hidden="true">
                        ·
                      </span>
                    )}
                    <span>{signal}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#0A2A43]/60">
                Serving families from Ongata Rongai, Langata, Karen, and Ngong ·{' '}
                {CLINIC_INFO.tagline}
              </p>
            </div>
          </div>

          {/* Right Column: Reception Photo */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-2xl overflow-hidden border border-[#0A2A43]/10 shadow-md bg-[#F2F8FB] max-h-[520px] min-h-[300px] sm:min-h-[380px] lg:min-h-[460px]">
              <ClinicImage
                src={CLINIC_IMAGES.reception}
                alt="Elim Dental Clinic reception desk and welcoming family waiting area in Ongata Rongai"
                fallbackTitle="Clinic Reception"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
