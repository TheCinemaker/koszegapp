import React, { useState } from 'react';
import { Landmark } from 'lucide-react';

// Transparent logos rendered in white/light ink need a dark matte backing instead of linen.
const LIGHT_INK_LOGOS = /(?:hotels\/(?:portre|kucko|csucsok)|gastro\/sutode|images\/koeszeg_logo_nobg)\.webp/i;

/**
 * Clean, restrained photography / logo media frame.
 * Frames logos and low-res (<460px) assets on a cohesive studio matte plaque rather than upscaling.
 * Preserves authentic photo colors with only a gentle bottom legibility gradient when needed.
 */
export default function SmartMedia({
  src,
  alt = '',
  aspectClass = 'aspect-[16/10]',
  imageFit = 'cover',
  fallbackTitle,
  FallbackIcon = Landmark,
  priority = false,
  overlay = true,
  className = '',
  imgClassName = '',
  children,
}) {
  const [failed, setFailed] = useState(false);
  const hasImage = Boolean(src) && !failed;
  const isContain = imageFit === 'contain';
  const useDarkPlaque = isContain && LIGHT_INK_LOGOS.test(src || '');

  return (
    <div
      className={`relative w-full overflow-hidden bg-slate-100 dark:bg-[#121418] ${aspectClass} ${className}`}
    >
      {hasImage ? (
        isContain ? (
          <div className="w-full h-full bg-slate-100 dark:bg-[#14161b] p-3.5 sm:p-4 flex items-center justify-center">
            <div
              className={`w-full h-full rounded-xl border flex items-center justify-center pt-8 pb-4 px-5 overflow-hidden ${
                useDarkPlaque
                  ? 'bg-[#1b1f27] border-white/10'
                  : 'bg-[#f4f1ea] dark:bg-[#ebe6dc] border-black/[0.06]'
              }`}
            >
              <img
                src={src}
                alt={alt}
                width="640"
                height="400"
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority ? 'high' : 'auto'}
                onError={() => setFailed(true)}
                className={`max-w-full max-h-full object-contain rounded-md transition-transform duration-500 ${imgClassName}`}
              />
            </div>
          </div>
        ) : (
          <>
            <img
              src={src}
              alt={alt}
              width="640"
              height="400"
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              fetchPriority={priority ? 'high' : 'auto'}
              onError={() => setFailed(true)}
              className={`w-full h-full object-cover transition-transform duration-500 ${imgClassName}`}
            />
            {overlay && (
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 via-black/15 to-transparent pointer-events-none" />
            )}
          </>
        )
      ) : (
        <div className="w-full h-full bg-[#f2efe9] dark:bg-[#121418] flex flex-col items-center justify-center p-5 text-center select-none">
          <div className="w-10 h-10 rounded-xl bg-slate-200/80 dark:bg-white/[0.06] border border-slate-300/60 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-gold-light mb-2">
            <FallbackIcon className="w-5 h-5" />
          </div>
          {fallbackTitle && (
            <span className="text-xs font-medium text-slate-600 dark:text-zinc-300 line-clamp-2 max-w-[82%]">
              {fallbackTitle}
            </span>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
