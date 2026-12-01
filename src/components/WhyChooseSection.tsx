import {Award, Clock, Heart, Wallet} from 'lucide-react';
import {CLINIC_IMAGES, WHY_CHOOSE_POINTS} from '../data/clinicData';
import {ClinicImage} from './ClinicImage';

function ReasonIcon({iconKey}: {iconKey: 'award' | 'heart' | 'wallet' | 'clock'}) {
  const cls = 'w-5 h-5 text-[#0E9A8B]';
  switch (iconKey) {
    case 'award':
      return <Award className={cls} aria-hidden="true" />;
    case 'heart':
      return <Heart className={cls} aria-hidden="true" />;
    case 'wallet':
      return <Wallet className={cls} aria-hidden="true" />;
    case 'clock':
      return <Clock className={cls} aria-hidden="true" />;
  }
}

export function WhyChooseSection() {
  return (
    <section id="why-us" className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: Why Choose Elim 4 Boxes */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#0E9A8B] mb-2">
              Why Families Trust Elim Dental
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0A2A43] tracking-tight [text-wrap:balance]">
              Calm, Honest Dental Care Right on Magadi Road
            </h2>
            <p className="mt-3 text-base text-[#0A2A43]/75 max-w-xl">
              Designed for families, children, and busy professionals across Rongai,
              Langata, Karen, and Ngong — without Nairobi CBD traffic.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WHY_CHOOSE_POINTS.map((point) => (
                <div
                  key={point.title}
                  className="rounded-2xl border border-[#0A2A43]/10 bg-[#F9FCFE] p-5"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#0A2A43]/10 flex items-center justify-center mb-3.5">
                    <ReasonIcon iconKey={point.iconKey} />
                  </div>
                  <h3 className="font-heading font-semibold text-base text-[#0A2A43]">
                    {point.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#0A2A43]/70 leading-relaxed">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Dental Chair + Waiting Area Photos */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <div className="rounded-2xl overflow-hidden border border-[#0A2A43]/10 shadow-sm bg-[#F2F8FB] flex flex-col">
              <div className="flex-1 min-h-[260px]">
                <ClinicImage
                  src={CLINIC_IMAGES.dentalChair}
                  alt="Modern sterile dental chair in treatment room at Elim Dental Clinic"
                  fallbackTitle="Modern Dental Chair"
                  className="w-full h-full object-cover object-[center_65%]"
                />
              </div>
              <div className="p-4 bg-white border-t border-[#0A2A43]/8">
                <p className="font-heading font-semibold text-sm text-[#0A2A43]">
                  Modern Treatment Suite
                </p>
                <p className="text-xs text-[#0A2A43]/65 mt-0.5">
                  Ergonomic chair & gentle equipment
                </p>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#0A2A43]/10 shadow-sm bg-[#F2F8FB] flex flex-col">
              <div className="flex-1 min-h-[240px]">
                <ClinicImage
                  src={CLINIC_IMAGES.waitingArea}
                  alt="Clean, bright waiting lounge for families and children at Elim Dental Clinic"
                  fallbackTitle="Family Waiting Area"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 bg-white border-t border-[#0A2A43]/8">
                <p className="font-heading font-semibold text-sm text-[#0A2A43]">
                  Bright Family Lounge
                </p>
                <p className="text-xs text-[#0A2A43]/65 mt-0.5">
                  Relaxed, kid-friendly waiting space
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
