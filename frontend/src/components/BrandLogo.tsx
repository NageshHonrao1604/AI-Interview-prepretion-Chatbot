import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'w-7 h-7 rounded-lg' : 'w-8 h-8 rounded-lg';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`${iconBox} bg-indigo-600 text-white inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-4.5 h-4.5" stroke="currentColor" strokeWidth="2.2">
          <circle cx="12" cy="12" r="8.5" strokeOpacity="0.35" />
          <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" strokeLinecap="round" />
          <path d="M8.5 12.5l2.3 2.3 4.8-5.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`${textSize} font-bold tracking-tight text-slate-900`}>
        PrepWise AI
      </span>
    </span>
  );
}
