import React from 'react';
import { Link } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';

export default function EditorialPageHeader({
  title,
  subtitle,
  eyebrow = 'visitKőszeg',
  image = '/images/jurisics_var.webp',
  backTo = '/',
  onBack,
  countLabel,
  rightSlot
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl min-h-[164px] sm:min-h-[192px] bg-[#121418] border border-white/15 shadow-card mb-6 flex flex-col justify-between p-5 sm:p-7">
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Vissza"
              className="w-10 h-10 shrink-0 rounded-xl bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all active:scale-95"
            >
              <IoArrowBack className="text-lg" />
            </button>
          ) : (
            <Link
              to={backTo}
              aria-label="Vissza"
              className="w-10 h-10 shrink-0 rounded-xl bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all active:scale-95"
            >
              <IoArrowBack className="text-lg" />
            </Link>
          )}
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] truncate">
            {eyebrow}
          </span>
        </div>

        {rightSlot && (
          <div className="shrink-0 flex items-center gap-2">
            {rightSlot}
          </div>
        )}
      </div>

      {/* Bottom Title Row */}
      <div className="relative z-10 mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-display text-white leading-tight drop-shadow-sm">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-white/90 font-medium mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {countLabel && (
          <span className="self-start sm:self-end shrink-0 rounded-full bg-black/50 backdrop-blur-sm border border-white/15 px-3 py-1 text-xs font-medium text-white">
            {countLabel}
          </span>
        )}
      </div>
    </div>
  );
}

