import {useState} from 'react';
import {Menu, MessageCircle, Phone, X} from 'lucide-react';
import {CLINIC_IMAGES, CLINIC_INFO, getWhatsAppUrl} from '../data/clinicData';

const NAV_LINKS = [
  {label: 'Home', href: '#home'},
  {label: 'Services', href: '#services'},
  {label: 'Why Us', href: '#why-us'},
  {label: 'Gallery', href: '#gallery'},
  {label: 'Reviews', href: '#reviews'},
  {label: 'Contact', href: '#contact'},
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Top Info Bar */}
      <div className="bg-[#0A2A43] text-white text-xs sm:text-[13px] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <p className="text-white/90 leading-snug">
            <span className="font-medium text-white">{CLINIC_INFO.shortAddress}</span>
            <span className="mx-2 text-white/40" aria-hidden="true">|</span>
            <span>{CLINIC_INFO.hoursShort}</span>
          </p>
          <a
            href={CLINIC_INFO.phoneHref}
            className="inline-flex items-center gap-1.5 font-medium text-[#7CE7DA] hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Call: {CLINIC_INFO.phoneDisplay}</span>
          </a>
        </div>
      </div>

      {/* Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#0A2A43]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Logo */}
          <a
            href="#home"
            aria-label={`${CLINIC_INFO.name} Home`}
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E9A8B] rounded-md"
          >
            <img
              src={CLINIC_IMAGES.logo}
              alt="Elim Dental Clinic - Sharpening Smiles"
              referrerPolicy="no-referrer"
              className="h-10 sm:h-11 w-auto object-contain"
            />
          </a>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#0A2A43]/80"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="py-1 hover:text-[#0E9A8B] transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent hover:border-[#0E9A8B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E9A8B] rounded-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Mobile Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={CLINIC_INFO.phoneHref}
              aria-label="Call Elim Dental Clinic"
              className="lg:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0A2A43] bg-[#F2F8FB] border border-[#0A2A43]/15 rounded-lg hover:bg-[#E4F2F8] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Phone className="w-3.5 h-3.5 text-[#0E9A8B]" aria-hidden="true" />
              <span>Call Now</span>
            </a>

            <a
              href={getWhatsAppUrl(
                'Hi Elim Dental, I would like to book a dental appointment.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Book on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#0A2A43] hover:bg-[#F2F8FB] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-[#0A2A43]/10 bg-white px-4 py-4 space-y-1"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#0A2A43] hover:bg-[#F2F8FB] hover:text-[#0E9A8B] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 mt-2 border-t border-[#0A2A43]/10 flex flex-col sm:flex-row gap-2">
              <a
                href={CLINIC_INFO.phoneHref}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#0A2A43]/20 text-sm font-semibold text-[#0A2A43] hover:bg-[#F2F8FB] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#0E9A8B]" aria-hidden="true" />
                <span>Call {CLINIC_INFO.phoneDisplay}</span>
              </a>
              <a
                href={getWhatsAppUrl(
                  'Hi Elim Dental, I would like to book a dental appointment.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-sm font-semibold text-white hover:bg-[#15803D] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Book on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
