import {Check, MessageCircle} from 'lucide-react';
import {PRICING_TIERS, getWhatsAppUrl} from '../data/clinicData';

export function PricingSection() {
  return (
    <section id="pricing" className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-semibold text-[#0E9A8B] mb-2">
            Clear Clinic Pricing
          </p>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0A2A43] tracking-tight [text-wrap:balance]">
            Affordable Care, No Hidden Costs
          </h2>
          <p className="mt-3 text-base text-[#0A2A43]/75">
            Every treatment starts with an honest assessment and clear Kenya Shilling
            estimate before we begin.
          </p>
        </div>

        {/* 3 Price Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-7 flex flex-col justify-between border ${
                tier.featured
                  ? 'bg-[#F2F8FB] border-[#0E9A8B] shadow-md'
                  : 'bg-white border-[#0A2A43]/12 shadow-xs'
              }`}
            >
              <div>
                <h3 className="font-heading font-semibold text-xl text-[#0A2A43]">
                  {tier.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#0A2A43]/70">{tier.subtitle}</p>

                <div className="mt-5 pb-5 border-b border-[#0A2A43]/10">
                  <span className="font-heading font-bold text-2xl sm:text-3xl text-[#0E9A8B] tabular-nums">
                    {tier.price}
                  </span>
                </div>

                <ul className="mt-5 space-y-3">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#0A2A43]/85"
                    >
                      <Check
                        className="w-4 h-4 text-[#0E9A8B] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <a
                  href={getWhatsAppUrl(tier.whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-heading font-semibold text-sm transition-colors whitespace-nowrap min-h-[44px] ${
                    tier.featured
                      ? 'bg-[#F4B844] hover:bg-[#E5A732] text-[#0A2A43]'
                      : 'bg-[#0A2A43] hover:bg-[#0E9A8B] text-white'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Book on WhatsApp</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
