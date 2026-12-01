import {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight, Expand, X} from 'lucide-react';
import {GALLERY_ITEMS} from '../data/clinicData';
import {ClinicImage} from './ClinicImage';

export function GallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) {
      return;
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % GALLERY_ITEMS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex]);

  const activeItem = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <section id="gallery" className="bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-[#0E9A8B] mb-2">
            Inside Our Clinic
          </p>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl lg:text-4xl text-[#0A2A43] tracking-tight [text-wrap:balance]">
            Tour Elim Dental Clinic at Macjo Arcade
          </h2>
          <p className="mt-3 text-base text-[#0A2A43]/75">
            Clean rooms, welcoming staff, and easy access right along Magadi Road in
            Ongata Rongai. Click any photo to view larger.
          </p>
        </div>

        {/* 8-Photo Clinic Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group text-left rounded-2xl overflow-hidden border border-[#0A2A43]/10 bg-white shadow-xs hover:shadow-md transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E9A8B]"
            >
              <div
                className={`relative aspect-[4/3] overflow-hidden ${
                  item.fit === 'contain' ? 'bg-[#0A2A43]' : 'bg-[#F2F8FB]'
                }`}
              >
                <ClinicImage
                  src={item.image}
                  alt={item.alt}
                  fallbackTitle={item.title}
                  className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                    item.fit === 'contain' ? 'object-contain' : 'object-cover'
                  }`}
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0A2A43]/60 via-[#0A2A43]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                    <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Photo</span>
                  </span>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-semibold text-base text-[#0A2A43]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#0A2A43]/65 mt-0.5">{item.subtitle}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 bg-[#0A2A43]/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#0A2A43]/10">
              <div>
                <h3 className="font-heading font-semibold text-base text-[#0A2A43]">
                  {activeItem.title}
                </h3>
                <p className="text-xs text-[#0A2A43]/65">{activeItem.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo preview"
                className="w-10 h-10 rounded-lg text-[#0A2A43] hover:bg-[#F2F8FB] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-[#F2F8FB]">
              <ClinicImage
                src={activeItem.image}
                alt={activeItem.alt}
                fallbackTitle={activeItem.title}
                className="w-full h-full object-contain bg-[#0A2A43]"
              />
            </div>

            <div className="flex items-center justify-between px-5 py-3 bg-white border-t border-[#0A2A43]/10">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0A2A43]/15 text-sm font-medium text-[#0A2A43] hover:bg-[#F2F8FB] transition-colors min-h-[40px]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-medium text-[#0A2A43]/65 tabular-nums">
                {lightboxIndex + 1} / {GALLERY_ITEMS.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0A2A43]/15 text-sm font-medium text-[#0A2A43] hover:bg-[#F2F8FB] transition-colors min-h-[40px]"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
