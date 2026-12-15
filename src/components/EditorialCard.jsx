import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import SmartMedia from './SmartMedia';
import SeasonalCornerAccent from './SeasonalCornerAccent';

/**
 * Restrained Central-European editorial card for directory listings.
 * Avoids decorative AI-slop clutter (no nested rings, no repetitive arrow buttons on every card).
 */
export default function EditorialCard({
  to,
  onClick,
  image,
  imageFit = 'cover',
  title,
  subtitle,
  meta,
  badge,
  featured = false,
  isFavorite,
  onToggleFavorite,
  aspectClass = 'aspect-[16/10]',
  FallbackIcon,
  topLeftSlot,
  footerRight,
  priority = false,
  className = '',
}) {
  const cardSurfaceClass = `
    group relative flex flex-col h-full rounded-2xl overflow-hidden
    bg-surface-card dark:bg-surface-card-dark
    border transition-all duration-200 hover:-translate-y-0.5
    shadow-card hover:shadow-floating
    ${
      featured
        ? 'border-gold/55 dark:border-gold/45'
        : 'border-slate-200/90 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-gold/35'
    }
    ${className}
  `;

  const innerContent = (
    <>
      <SmartMedia
        src={image}
        alt={title || ''}
        aspectClass={aspectClass}
        imageFit={imageFit}
        fallbackTitle={title}
        FallbackIcon={FallbackIcon}
        priority={priority}
        overlay={imageFit !== 'contain'}
        imgClassName={imageFit === 'cover' ? 'group-hover:scale-[1.03]' : ''}
      >
        {(topLeftSlot || badge || featured || typeof onToggleFavorite === 'function') && (
          <div className="absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-1.5">
              {topLeftSlot}
              {badge && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 text-[11px] font-medium text-white">
                  {badge}
                </span>
              )}
              {featured && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand/95 border border-gold/45 text-[11px] font-semibold text-gold-light">
                  Kiemelt
                </span>
              )}
            </div>

            {typeof onToggleFavorite === 'function' && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleFavorite(e);
                }}
                aria-label={
                  isFavorite
                    ? 'Eltávolítás a kedvencekből'
                    : 'Hozzáadás a kedvencekhez'
                }
                className="pointer-events-auto w-8 h-8 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-sm border border-white/15 flex items-center justify-center transition-transform active:scale-90 shrink-0"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white/90'
                  }`}
                />
              </button>
            )}
          </div>
        )}
      </SmartMedia>

      <div className="relative flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
        <SeasonalCornerAccent position="top-right" />
        <div className="space-y-1.5 min-w-0">
          <h2 className="pr-8 text-base sm:text-[17px] font-semibold tracking-display text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
              {subtitle}
            </p>
          )}
        </div>

        <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-zinc-300">
          <div className="min-w-0 truncate">{meta || 'Kőszeg'}</div>
          {footerRight && <div className="shrink-0 font-semibold text-brand dark:text-gold-light">{footerRight}</div>}
        </div>
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={cardSurfaceClass}>
        {innerContent}
      </Link>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(e);
        }
      }}
      className={`${cardSurfaceClass} cursor-pointer text-left`}
    >
      {innerContent}
    </div>
  );
}
