import React from 'react';

/**
 * Festive December corner pine & holly sprig in evergreen green, crimson red, and antique gold.
 * Active only in December; crisp SVG geometry with zero animation or blur.
 */
export default function SeasonalCornerAccent({ position = 'top-right', className = '' }) {
  if (new Date().getMonth() !== 11) return null;

  const posClass =
    position === 'bottom-right'
      ? 'bottom-0.5 right-0.5 rotate-90'
      : 'top-0.5 right-0.5';

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-10 w-10 h-10 sm:w-11 sm:h-11 opacity-95 ${posClass} ${className}`}
    >
      {/* Layered Pine Boughs */}
      <path
        d="M44 4C34 5.2 26 9.6 19.5 16.5M44 4C42.6 14 38 22 31 28.5"
        stroke="#2f855a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M36 6.2L33 11.4M30.5 9L27.5 14M25 12.2L22.5 17M40.5 11.5L35 14.5M38 17.5L32.5 20M34.5 23L29.5 24.5"
        stroke="#4ea86d"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Holly Leaves (Evergreen fill + Antique-Gold veins) */}
      <path
        d="M41.5 6.5C37.2 4.8 33.4 6.2 31.8 9.2C33.8 9.9 35.1 11.2 35.8 13.2C38.8 11.8 40.8 9.6 41.5 6.5Z"
        fill="#1b5e3a"
        stroke="#d4bc85"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M41.5 7.5C43.2 11.8 41.8 15.6 38.8 17.2C38.1 15.2 36.8 13.9 34.8 13.2C36.2 10.2 38.4 8.2 41.5 7.5Z"
        fill="#1f6f43"
        stroke="#d4bc85"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Antique-Gold Delicate Sprig Accent */}
      <path
        d="M39.5 5C31.5 6.8 26.2 10.6 22.8 15.5"
        stroke="#d4bc85"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <circle cx="22.8" cy="15.5" r="1.4" fill="#d4bc85" />
      <circle cx="31.5" cy="28.2" r="1.3" fill="#b3985e" />

      {/* Crimson Holly Berry Cluster */}
      <circle cx="42" cy="6.2" r="2.6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.7" />
      <circle cx="38.2" cy="8.4" r="2.2" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.7" />
      <circle cx="40.5" cy="10.4" r="2.1" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.7" />

      {/* Subtle Specular Highlights */}
      <circle cx="41.2" cy="5.4" r="0.75" fill="#fca5a5" />
      <circle cx="37.5" cy="7.7" r="0.65" fill="#fca5a5" />
      <circle cx="39.8" cy="9.7" r="0.6" fill="#fca5a5" />
    </svg>
  );
}
