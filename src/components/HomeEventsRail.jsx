import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatHuDateRange, formatHuShortDate, toIsoDate } from '../utils/dateLite';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import SeasonalCornerAccent from './SeasonalCornerAccent';

function resolveEventImg(img) {
  if (!img) return null;
  return img.startsWith('/') ? img : `/images/events/${img}`;
}

export default function HomeEventsRail({ events = [], loading = false }) {
  const { i18n } = useTranslation('home');
  const railRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [failedImages, setFailedImages] = useState({});
  const [containIds, setContainIds] = useState({});

  const railEvents = useMemo(() => {
    if (!Array.isArray(events) || events.length === 0) return [];
    const now = new Date();
    const todayIso = toIsoDate(now);
    const upcoming = events
      .filter((e) => e && e._e && e._e > now && e.date && e.date >= todayIso)
      .sort((a, b) => a._s - b._s);

    const withImages = upcoming.filter(e => Boolean(e.image));
    const withoutImages = upcoming.filter(e => !e.image);
    return [...withImages, ...withoutImages].slice(0, 8);
  }, [events]);

  const updateScrollButtons = () => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [railEvents.length]);

  const scrollRail = (dir) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.72), behavior: 'smooth' });
  };

  if (loading && railEvents.length === 0) {
    return (
      <section aria-label="Közelgő programok" className="min-h-[348px]">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="h-7 w-48 rounded-lg bg-slate-200/70 dark:bg-white/[0.06]" />
          <div className="h-8 w-20 rounded-full bg-slate-200/70 dark:bg-white/[0.06]" />
        </div>
        <div className="flex gap-3 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-[260px] sm:w-[285px] h-[292px] shrink-0 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/[0.08]" />
          ))}
        </div>
      </section>
    );
  }

  if (railEvents.length === 0) return null;

  const todayStr = toIsoDate(new Date());

  return (
    <section aria-label="Közelgő programok">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight">
          Közelgő programok
        </h2>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/[0.08] hover:border-gold/45 text-xs font-semibold text-brand dark:text-gold-light transition-colors shrink-0 shadow-card"
        >
          Összes
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="relative group/rail">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Előző programok"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-surface-card/95 dark:bg-[#1a1c22]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-white/20 shadow-floating hover:border-gold/50 active:scale-95 transition-all absolute left-1 sm:-left-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Következő programok"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-surface-card/95 dark:bg-[#1a1c22]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-white/20 shadow-floating hover:border-gold/50 active:scale-95 transition-all absolute right-1 sm:-right-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

      <div
        ref={railRef}
        onScroll={updateScrollButtons}
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide"
      >
        {railEvents.map((evt, idx) => {
          const title = evt.nev?.[i18n.language] || evt.nev?.hu || evt.name || 'Program';
          const loc = evt.helyszin?.nev?.[i18n.language] || evt.helyszin?.nev?.hu || evt.location || 'Kőszeg';
          const imgSrc = resolveEventImg(evt.image);
          const now = new Date();
          const isMultiDay = Boolean(evt.end_date && evt.end_date !== evt.date);
          const isLive = !isMultiDay && Boolean(evt._s && evt._e && evt._s < now && evt._e > now);
          const isToday = evt.date === todayStr;

          let dateLabel = evt.date;
          if (isMultiDay && evt._s && evt._e) {
            dateLabel = formatHuDateRange(evt._s, evt._e);
          } else if (evt._s) {
            dateLabel = formatHuShortDate(evt._s);
          }

          return (
            <Link
              key={evt.id}
              to={`/events/${evt.id}`}
              className="group w-[260px] sm:w-[285px] shrink-0 snap-start rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/[0.08] hover:border-gold/45 shadow-card hover:shadow-floating overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5"
            >
              {/* Poster Frame: landscape photo full-bleed, portrait flyer/logo unclipped */}
              <div className="relative h-40 w-full overflow-hidden bg-[#121418] flex items-center justify-center">
                {imgSrc && !failedImages[evt.id] ? (
                  <>
                    <img
                      src={imgSrc}
                      alt={title}
                      width="285"
                      height="160"
                      loading="lazy"
                      decoding="async"
                      fetchPriority={idx > 1 ? 'low' : 'auto'}
                      onLoad={(e) => {
                        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                        if (w && h && (w / h < 1.15 || w < 420)) {
                          setContainIds(prev => (prev[evt.id] ? prev : { ...prev, [evt.id]: true }));
                        }
                      }}
                      className={
                        containIds[evt.id]
                          ? 'max-w-full max-h-full object-contain pt-8 pb-2 px-3'
                          : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
                      }
                      onError={() => setFailedImages(prev => ({ ...prev, [evt.id]: true }))}
                    />
                    {!containIds[evt.id] && (
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none" />
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-[#121418] flex flex-col items-center justify-center p-4 text-center select-none">
                    <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-gold-light mb-2">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-300 line-clamp-2 max-w-[85%]">
                      {title}
                    </span>
                  </div>
                )}

                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-black/75 sm:backdrop-blur-md text-white border border-white/15 text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                    {dateLabel}
                  </span>
                  {isLive ? (
                    <span className="px-2.5 py-1 rounded-full bg-rose-700 text-white text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                      Most
                    </span>
                  ) : isToday ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[10px] font-semibold uppercase tracking-wider shadow-sm">
                      Ma
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="relative p-4 flex-1 flex flex-col justify-between gap-2.5">
                <SeasonalCornerAccent position="top-right" />
                <h3 className="pr-8 text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
                  {title}
                </h3>

                <div className="space-y-1 text-xs text-slate-600 dark:text-zinc-300">
                  {evt.time && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand dark:text-gold-light shrink-0" />
                      <span className="truncate font-medium">{evt.time}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand dark:text-gold-light shrink-0" />
                    <span className="truncate">{loc}</span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      </div>
    </section>
  );
}

