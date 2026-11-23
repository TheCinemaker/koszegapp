import React from 'react';
import { Link } from 'react-router-dom';
import { IoArrowBack } from 'react-icons/io5';

export default function EditorialPageHeader({
  title,
  subtitle,
  eyebrow = 'visitKőszeg',
  image = '/images/jurisics_var.jpg',
  backTo = '/',
  onBack,
  countLabel,
  rightSlot
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl min-h-[164px] sm:min-h-[192px] bg-brand-deep border border-gold/25 shadow-card mb-6 flex flex-col justify-between p-5 sm:p-7">
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand/70 to-brand-deep/45" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/75 via-transparent to-transparent" />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Vissza"
              className="w-10 h-10 shrink-0 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all active:scale-95"
            >
              <IoArrowBack className="text-lg" />
            </button>
          ) : (
            <Link
              to={backTo}
              aria-label="Vissza"
              className="w-10 h-10 shrink-0 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all active:scale-95"
            >
              <IoArrowBack className="text-lg" />
            </Link>
          )}
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-px w-4 bg-gold-light/80 shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gold-light truncate">
              {eyebrow}
            </span>
          </div>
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
            <p className="text-xs sm:text-sm text-white/80 font-medium mt-1 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {countLabel && (
          <span className="self-start sm:self-end shrink-0 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-semibold text-gold-light">
            {countLabel}
          </span>
        )}
      </div>
    </div>
  );
}

