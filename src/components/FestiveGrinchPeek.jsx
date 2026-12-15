import React, { useState } from 'react';

const GRINCH_LINES = [
  'Kőszeg karácsonyát idén sem sikerült ellopni.',
  'Egy bögre forralt bor a Fő téren, és még én is megenyhülök.',
  'Csak ne szólj a tűzoltóknak, hogy itt voltam.'
];

/**
 * Subtle minimalist December Easter egg peeking over the top border of the footer.
 * Active only in December; zero copyrighted assets, zero emojis.
 */
export default function FestiveGrinchPeek() {
  const [lineIdx, setLineIdx] = useState(-1);

  if (new Date().getMonth() !== 11) return null;

  const isOpen = lineIdx >= 0;
  const handleClick = () => {
    setLineIdx((prev) => {
      if (prev < 0) return 0;
      if (prev + 1 >= GRINCH_LINES.length) return -1;
      return prev + 1;
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 relative h-0 pointer-events-none">
      <div className="absolute -top-[27px] right-4 sm:right-6 pointer-events-auto flex flex-col items-end">
        {isOpen && (
          <div
            role="status"
            className="mb-2 max-w-[260px] px-3.5 py-2 rounded-xl bg-surface-card dark:bg-[#181b22] text-slate-800 dark:text-zinc-100 border border-gold/40 shadow-floating text-left text-[11px] font-medium leading-snug"
          >
            {GRINCH_LINES[lineIdx]}
          </div>
        )}

        <button
          type="button"
          onClick={handleClick}
          aria-label="Ünnepi meglepetés"
          title="Kattints rám"
          className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-t-lg transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
        >
          <svg
            width="42"
            height="28"
            viewBox="0 0 42 28"
            fill="none"
            aria-hidden="true"
            className="drop-shadow-[0_-1px_4px_rgba(0,0,0,0.35)]"
          >
            {/* Crimson Santa Cap */}
            <path d="M14 11C15 5 21 2 28 4.5C31 5.6 33.5 7.5 34.5 9.5C32 8.8 29.5 9.5 28 11.5H14Z" fill="#991b1b" />
            <circle cx="34.5" cy="9.6" r="2.2" fill="#f4f1ea" />
            {/* Linen Cap Trim */}
            <rect x="12.5" y="10.2" width="17" height="3.6" rx="1.8" fill="#f4f1ea" />
            {/* Mischievous Green Face */}
            <path d="M12.5 13.8C12.5 13.8 11 21 12 27H30C31 21 29.5 13.8 29.5 13.8H12.5Z" fill="#65a30d" />
            {/* Hair Tuft */}
            <path d="M20 3.4L21 1.2L22.2 3.2" stroke="#65a30d" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Sly Brows & Eyes */}
            <path d="M15 16.5L19.5 18.2" stroke="#1a2e05" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M27 16.5L22.5 18.2" stroke="#1a2e05" strokeWidth="1.4" strokeLinecap="round" />
            <ellipse cx="17.5" cy="19.2" rx="1.5" ry="1.15" fill="#ecfccb" />
            <ellipse cx="24.5" cy="19.2" rx="1.5" ry="1.15" fill="#ecfccb" />
            <circle cx="17.8" cy="19.2" r="0.65" fill="#1a2e05" />
            <circle cx="24.2" cy="19.2" r="0.65" fill="#1a2e05" />
            {/* Tiny Nose & Crooked Smirk */}
            <path d="M20.3 21.2L21 20.5L21.7 21.2" stroke="#365314" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M16.5 23.8C19 25.1 23 25 26 22.8" stroke="#1a2e05" strokeWidth="1.3" strokeLinecap="round" />
            {/* Little Gripping Paws at Border */}
            <rect x="7" y="23.5" width="5.5" height="4.5" rx="2.2" fill="#4d7c0f" stroke="#1a2e05" strokeWidth="0.6" />
            <rect x="29.5" y="23.5" width="5.5" height="4.5" rx="2.2" fill="#4d7c0f" stroke="#1a2e05" strokeWidth="0.6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
