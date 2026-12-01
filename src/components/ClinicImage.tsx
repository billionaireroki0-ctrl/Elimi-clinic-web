import {useState} from 'react';
import {CLINIC_INFO} from '../data/clinicData';

interface ClinicImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ClinicImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full min-h-[200px] bg-gradient-to-br from-[#EFF7FB] via-[#E1F1F4] to-[#D4ECEB] flex flex-col items-center justify-center p-6 text-center text-[#0A2A43]"
      >
        <svg
          className="w-10 h-10 text-[#0E9A8B] mb-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 4c-1.8 0-3.2 1.4-3.2 3.3 0 2 .9 3.8 1.5 5.6.7 2.1.9 4.5 1.8 6.4.4.8 1.3.9 1.8.2l1.6-2.4c.7-1 2.3-1 3 0l1.6 2.4c.5.7 1.4.6 1.8-.2.9-1.9 1.1-4.3 1.8-6.4.6-1.8 1.5-3.6 1.5-5.6C20.2 5.4 18.8 4 17 4c-1.5 0-2.6.8-3.4 1.3-.9.5-2.3.5-3.2 0C9.6 4.8 8.5 4 7 4Z" />
        </svg>
        <span className="font-heading font-semibold text-sm text-[#0A2A43]">
          {fallbackTitle}
        </span>
        <span className="text-xs text-[#0A2A43]/70 mt-0.5">{CLINIC_INFO.name}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
