import {useState} from 'react';
import {
  Baby,
  HeartHandshake,
  Layers,
  MessageCircle,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import {
  DENTAL_SERVICES,
  DentalService,
  ServiceCategory,
  getWhatsAppUrl,
} from '../data/clinicData';

const CATEGORY_TABS: {id: ServiceCategory; label: string}[] = [
  {id: 'all', label: 'All Services'},
  {id: 'preventive', label: 'Preventive & Kids'},
  {id: 'cosmetic', label: 'Whitening & Braces'},
  {id: 'restorative', label: 'Restorative Care'},
];

function ServiceIcon({iconKey}: {iconKey: DentalService['iconKey']}) {
  const iconClass = 'w-5 h-5 text-[#0E9A8B]';
  switch (iconKey) {
    case 'sparkles':
      return <Sparkles className={iconClass} aria-hidden="true" />;
    case 'sun':
      return <Sun className={iconClass} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'smile':
      return <Smile className={iconClass} aria-hidden="true" />;
    case 'layers':
      return <Layers className={iconClass} aria-hidden="true" />;
    case 'heart':
      return <HeartHandshake className={iconClass} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={iconClass} aria-hidden="true" />;
    case 'baby':
      return <Baby className={iconClass} aria-hidden="true" />;
  }
}

export function ServicesSection() {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('all');

  const filteredServices =
    selectedCategory === 'all'
      ? DENTAL_SERVICES
      : DENTAL_SERVICES.filter((service) => service.category === selectedCategory);

  return (
    <section id="services" className="bg-[#F2F8FB] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#0E9A8B] mb-2">
              Complete Family Dentistry
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0A2A43] tracking-tight [text-wrap:balance]">
              Gentle Dental Treatments Under One Roof
            </h2>
            <p className="mt-3 text-base text-[#0A2A43]/75">
              Clear pricing in Kenya Shillings and fast WhatsApp booking for every visit.
            </p>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter dental services by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#0A2A43]/10 rounded-xl self-start lg:self-auto"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    isActive
                      ? 'bg-[#0A2A43] text-white'
                      : 'text-[#0A2A43]/75 hover:text-[#0A2A43] hover:bg-[#F2F8FB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8-Service Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="bg-white rounded-2xl border border-[#0A2A43]/10 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#0E9A8B]/10 flex items-center justify-center shrink-0">
                    <ServiceIcon iconKey={service.iconKey} />
                  </div>
                  <span className="text-xs font-semibold text-[#0E9A8B] tabular-nums">
                    {service.priceHint}
                  </span>
                </div>

                <h3 className="font-heading font-semibold text-lg text-[#0A2A43] leading-snug">
                  {service.name}
                </h3>
                <p className="mt-2 text-sm text-[#0A2A43]/70 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#0A2A43]/8">
                <a
                  href={getWhatsAppUrl(`Hi Elim Dental, I want to book ${service.name}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2F8FB] hover:bg-[#0E9A8B] text-[#0A2A43] hover:text-white font-semibold text-sm transition-colors whitespace-nowrap min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E9A8B]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Book This Service</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
