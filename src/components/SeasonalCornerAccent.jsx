import React from 'react';

/**
 * Restrained antique-gold corner pine sprig & two holly berries.
 * Active only in December; zero animation, zero glow, zero AI-slop filigree.
 */
export default function SeasonalCornerAccent({ position = 'top-right', className = '' }) {
  if (new Date().getMonth() !== 11) return null;

  const posClass =
    position === 'bottom-right'
      ? 'bottom-1.5 right-1.5 rotate-90'
      : 'top-1.5 right-1.5';

  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-10 text-gold-text/45 dark:text-gold-light/30 ${posClass} ${className}`}
    >
      <path
        d="M25 3C19.5 3.6 15.2 6.8 12.2 11.4M25 3C24.2 8.2 21.3 12.4 16.9 15.1"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M21.2 4.6L19.4 7.8M17.8 6.4L16.3 9.7M23.1 7.2L20 9.1M21.4 10.6L18.1 11.8"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="24" cy="4.2" r="1.3" fill="#b45353" fillOpacity="0.65" />
      <circle cx="21.9" cy="6" r="1.1" fill="#c4a86c" fillOpacity="0.7" />
    </svg>
  );
}
