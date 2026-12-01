import {Quote, Star} from 'lucide-react';
import {TESTIMONIALS} from '../data/clinicData';

export function ReviewsSection() {
  return (
    <section id="reviews" className="bg-[#F2F8FB] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-[#0E9A8B] mb-2">
              Patient Stories
            </p>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0A2A43] tracking-tight [text-wrap:balance]">
              Trusted by Families Across Rongai, Langata & Karen
            </h2>
          </div>

          {/* Google Rating Badge */}
          <div className="bg-white border border-[#0A2A43]/10 rounded-2xl px-5 py-4 flex items-center gap-4 self-start md:self-auto shadow-xs">
            <div className="font-heading font-bold text-3xl text-[#0A2A43] tabular-nums">
              5.0
            </div>
            <div>
              <div className="flex items-center gap-1" aria-label="5.0 Stars out of 5">
                {[0, 1, 2, 3, 4].map((starIndex) => (
                  <Star
                    key={starIndex}
                    className="w-4 h-4 text-[#D99B26] fill-[#D99B26]"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="text-xs font-medium text-[#0A2A43]/75 mt-1">
                5.0 Stars · Rated on Google
              </p>
            </div>
          </div>
        </div>

        {/* 3 Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((review) => (
            <blockquote
              key={review.id}
              className="bg-white rounded-2xl border border-[#0A2A43]/10 p-6 sm:p-7 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div
                    className="flex items-center gap-1"
                    aria-label="5 out of 5 stars"
                  >
                    {[0, 1, 2, 3, 4].map((starIndex) => (
                      <Star
                        key={starIndex}
                        className="w-4 h-4 text-[#D99B26] fill-[#D99B26]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Quote
                    className="w-5 h-5 text-[#0E9A8B]/30 shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <p className="text-base text-[#0A2A43] leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <footer className="mt-6 pt-4 border-t border-[#0A2A43]/8 flex items-center justify-between gap-2 text-sm">
                <span className="font-heading font-semibold text-[#0A2A43]">
                  {review.author}, {review.location}
                </span>
                <span className="text-xs text-[#0A2A43]/60">{review.visitType}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
