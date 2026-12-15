import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SmartMedia from './SmartMedia';

/**
 * Shared responsive detail view shell across Attractions, Gastronomy, Hotels, Leisure and Parking.
 */
export default function DetailLayout({
  backTo = '/',
  onBack,
  eyebrow = 'visitKőszeg',
  title,
  subtitle,
  image,
  imageFit = 'cover',
  FallbackIcon,
  badges = [],
  actionsSlot,
  infoItems = [],
  children,
  sidebarSlot,
}) {
  return (
    <div className="min-h-screen pb-32 pt-4 px-4">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Hero Media Card */}
        <section className="relative rounded-2xl overflow-hidden bg-brand-deep border border-gold/25 shadow-floating">
          <SmartMedia
            src={image}
            alt={title || ''}
            aspectClass="h-[260px] sm:h-[360px]"
            imageFit={imageFit}
            fallbackTitle={title}
            FallbackIcon={FallbackIcon}
            priority={true}
            overlay={true}
          >
            {/* Top Navigation Bar */}
            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-3">
              {onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Vissza"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 text-xs font-semibold text-white transition-all active:scale-95"
                >
                  <ArrowLeft className="w-4 h-4 text-gold-light" />
                  <span>Vissza</span>
                </button>
              ) : (
                <Link
                  to={backTo}
                  aria-label="Vissza"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 text-xs font-semibold text-white transition-all active:scale-95"
                >
                  <ArrowLeft className="w-4 h-4 text-gold-light" />
                  <span>Vissza</span>
                </Link>
              )}

              {badges.length > 0 && (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {badges.map((b, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-brand/90 backdrop-blur-md border border-gold/40 text-[11px] font-bold uppercase tracking-wider text-gold-light"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Title Overlay */}
            <div className="absolute bottom-0 inset-x-0 z-20 p-5 sm:p-7 bg-gradient-to-t from-brand-deep via-brand-deep/85 to-transparent">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="h-px w-4 bg-gold-light/80" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-light">
                  {eyebrow}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-display text-white leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-white/85 font-medium mt-1.5 max-w-2xl">
                  {subtitle}
                </p>
              )}
            </div>
          </SmartMedia>

          {actionsSlot && (
            <div className="p-4 sm:px-7 sm:py-4 bg-surface-card dark:bg-surface-card-dark border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center gap-2.5">
              {actionsSlot}
            </div>
          )}
        </section>

        {/* Body Grid */}
        <div
          className={`grid grid-cols-1 ${
            sidebarSlot || infoItems.length > 0 ? 'lg:grid-cols-3' : ''
          } gap-5 items-start`}
        >
          <div className="lg:col-span-2 space-y-5 min-w-0">{children}</div>

          {(infoItems.length > 0 || sidebarSlot) && (
            <aside className="space-y-4 min-w-0">
              {infoItems.length > 0 && (
                <div className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card p-5 space-y-3.5">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light">
                    Hasznos adatok
                  </h2>
                  <dl className="space-y-3">
                    {infoItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div key={idx} className="flex items-start gap-3">
                          {Icon && (
                            <div className="w-8 h-8 rounded-lg bg-brand/10 dark:bg-brand/40 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                              {item.label}
                            </dt>
                            <dd className="text-sm font-medium text-slate-900 dark:text-zinc-100 break-words mt-0.5">
                              {item.href ? (
                                <a
                                  href={item.href}
                                  target={item.external ? '_blank' : undefined}
                                  rel={item.external ? 'noopener noreferrer' : undefined}
                                  className="text-brand dark:text-gold-light hover:underline"
                                >
                                  {item.value}
                                </a>
                              ) : (
                                item.value
                              )}
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}

              {sidebarSlot}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
