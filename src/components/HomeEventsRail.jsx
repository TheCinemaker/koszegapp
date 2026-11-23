import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format, isAfter, isBefore } from 'date-fns';
import { hu } from 'date-fns/locale';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import GhostImage from './GhostImage';

function resolveEventImg(img) {
  if (!img) return null;
  return img.startsWith('/') ? img : `/images/events/${img}`;
}

export default function HomeEventsRail({ events = [] }) {
  const { i18n } = useTranslation('home');
  const railRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const railEvents = useMemo(() => {
    if (!Array.isArray(events) || events.length === 0) return [];
    const now = new Date();
    const todayIso = format(now, 'yyyy-MM-dd');
    const upcoming = events
      .filter((e) => e && e._e && isAfter(e._e, now) && e.date && e.date >= todayIso)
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

  if (railEvents.length === 0) return null;

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  return (
    <section aria-label="Közelgő programok">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-text dark:text-gold-light mb-0.5">
            Élmények. Élőben.
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight">
            Közelgő programok
          </h2>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 text-xs font-semibold text-brand dark:text-gold-light hover:opacity-85 transition-opacity shrink-0 shadow-card"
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
            className="flex items-center justify-center w-10 h-10 rounded-full bg-brand/95 text-gold-light border-2 border-gold/50 shadow-floating hover:opacity-90 active:scale-95 transition-all absolute left-1 sm:-left-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Következő programok"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-brand/95 text-gold-light border-2 border-gold/50 shadow-floating hover:opacity-90 active:scale-95 transition-all absolute right-1 sm:-right-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

      <div
        ref={railRef}
        onScroll={updateScrollButtons}
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide"
      >
        {railEvents.map((evt) => {
          const title = evt.nev?.[i18n.language] || evt.nev?.hu || evt.name || 'Program';
          const loc = evt.helyszin?.nev?.[i18n.language] || evt.helyszin?.nev?.hu || evt.location || 'Kőszeg';
          const imgSrc = resolveEventImg(evt.image);
          const now = new Date();
          const isMultiDay = Boolean(evt.end_date && evt.end_date !== evt.date);
          const isLive = !isMultiDay && Boolean(evt._s && evt._e && isBefore(evt._s, now) && isAfter(evt._e, now));
          const isToday = evt.date === todayStr;

          let dateLabel = evt.date;
          if (isMultiDay && evt._s && evt._e) {
            const sameMonth = format(evt._s, 'yyyy-MM') === format(evt._e, 'yyyy-MM');
            dateLabel = sameMonth
              ? `${format(evt._s, 'MMM d', { locale: hu })}–${format(evt._e, 'd.', { locale: hu })}`
              : `${format(evt._s, 'MMM d.', { locale: hu })} – ${format(evt._e, 'MMM d.', { locale: hu })}`;
          } else if (evt._s) {
            dateLabel = format(evt._s, 'MMM d.', { locale: hu });
          }

          return (
            <Link
              key={evt.id}
              to={`/events/${evt.id}`}
              className="group w-[260px] sm:w-[285px] shrink-0 snap-start rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card hover:shadow-floating overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5"
            >
              {/* Poster Frame: blurred backdrop + unclipped object-contain foreground */}
              <div className="relative h-40 w-full overflow-hidden bg-brand-deep flex items-center justify-center">
                {imgSrc ? (
                  <>
                    <img
                      src={imgSrc}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-45"
                    />
                    <img
                      src={imgSrc}
                      alt={title}
                      loading="lazy"
                      className="relative z-10 max-w-full max-h-full object-contain p-1.5"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </>
                ) : (
                  <GhostImage className="w-full h-full opacity-50" />
                )}

                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-brand/90 backdrop-blur-md text-gold-light border border-gold/35 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    {dateLabel}
                  </span>
                  {isLive ? (
                    <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                      Most
                    </span>
                  ) : isToday ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                      Ma
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
                  {title}
                </h3>

                <div className="space-y-1 text-xs text-slate-500 dark:text-zinc-400">
                  {evt.time && (
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                      <span className="truncate font-medium">{evt.time}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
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

