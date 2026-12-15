import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Heart, MapPin, Music, X } from 'lucide-react';
import {
  format,
  parseISO,
  areIntervalsOverlapping,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addHours,
} from 'date-fns';
import { hu } from 'date-fns/locale';
import { Toaster } from 'react-hot-toast';
import { fetchEvents } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import SeasonalCornerAccent from '../components/SeasonalCornerAccent';

const MONTH_SHORT = ['Jan', 'Feb', 'Már', 'Ápr', 'Máj', 'Jún', 'Júl', 'Aug', 'Szep', 'Okt', 'Nov', 'Dec'];

function computeRange(evt) {
  if (evt?.date) {
    const sBase = parseISO(evt.date);
    const endDateStr = evt.end_date || evt.date;
    const eBase = parseISO(endDateStr);
    const isMultiDay = endDateStr !== evt.date;

    if (evt.time && typeof evt.time === 'string' && !isMultiDay) {
      const t = evt.time.replace(/\s/g, '');
      if (/^\d{2}:\d{2}-\d{2}:\d{2}$/.test(t)) {
        const [ts, te] = t.split('-');
        const [hs, ms] = ts.split(':').map(Number);
        const [he, me] = te.split(':').map(Number);
        const s = new Date(sBase);
        s.setHours(hs, ms ?? 0, 0, 0);
        const e = new Date(eBase);
        e.setHours(he, me ?? 0, 0, 0);
        return { _s: s, _e: e };
      }
      if (/^\d{2}:\d{2}$/.test(t)) {
        const [h, m] = t.split(':').map(Number);
        const s = new Date(sBase);
        s.setHours(h, m ?? 0, 0, 0);
        const e = addHours(s, 2);
        return { _s: s, _e: e };
      }
    }

    const s = new Date(sBase);
    const timeMatch =
      evt.time && typeof evt.time === 'string'
        ? evt.time.replace(/\s/g, '').match(/^(\d{2}):(\d{2})/)
        : null;
    if (timeMatch) s.setHours(parseInt(timeMatch[1], 10), parseInt(timeMatch[2], 10), 0, 0);
    else s.setHours(0, 0, 0, 0);
    const e = new Date(eBase);
    e.setHours(23, 59, 59, 999);
    return { _s: s, _e: e };
  }
  if (evt?.date && evt.date.includes('/')) {
    const [a, b] = evt.date.split('/');
    return { _s: parseISO(a), _e: parseISO(b) };
  }
  return { _s: null, _e: null };
}

function getEventFallbackIcon(evt) {
  const hay = `${evt?.name || ''} ${(evt?.tags || []).join(' ')}`.toLowerCase();
  if (hay.includes('zene') || hay.includes('koncert') || hay.includes('zongora') || hay.includes('bárzene')) {
    return Music;
  }
  return Calendar;
}

function EventPosterCard({ evt, isFavorite, toggleFavorite, isPast, priority = false }) {
  const { t } = useTranslation('events');
  const [imgFailed, setImgFailed] = useState(false);
  const [isContain, setIsContain] = useState(false);

  const isMultiDay = evt.end_date && evt.end_date !== evt.date;
  const monthStr = evt._s ? format(evt._s, 'MMM', { locale: hu }).replace('.', '') : '';
  const dayStr = evt._s ? format(evt._s, 'd') : '';
  const timeStr = evt.time ? evt.time : evt._s ? format(evt._s, 'HH:mm') : '';

  const hasImage = Boolean(evt.image && evt.image !== 'balkep_default.jpg' && !imgFailed);
  const eventImg = evt.image
    ? evt.image.startsWith('/')
      ? evt.image
      : `/images/events/${evt.image}`
    : '';
  const FallbackIcon = getEventFallbackIcon(evt);

  return (
    <Link
      to={`/events/${evt.id}`}
      className={`group relative flex flex-col h-full rounded-2xl overflow-hidden bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 hover:border-gold/40 shadow-card hover:shadow-floating transition-all duration-300 hover:-translate-y-0.5 ${
        isPast ? 'grayscale opacity-75 hover:opacity-100' : ''
      }`}
    >
      {/* Poster Container */}
      <div className="p-3 pb-0">
        <div className="relative aspect-[3/2] overflow-hidden rounded-xl isolate bg-[#121418] flex items-center justify-center">
          {hasImage ? (
            <>
              <img
                src={eventImg}
                alt={evt.name}
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority ? 'high' : 'auto'}
                onLoad={(e) => {
                  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                  if (w && h && (w / h < 1.15 || w < 420)) {
                    setIsContain(true);
                  }
                }}
                onError={() => setImgFailed(true)}
                className={
                  isContain
                    ? 'max-w-full max-h-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]'
                    : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
                }
              />
              {!isContain && (
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 via-black/10 to-transparent pointer-events-none" />
              )}
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-deep via-[#0e1622] to-surface-dark flex flex-col items-center justify-center p-5 text-center select-none">
              <div className="w-11 h-11 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold-light mb-2">
                <FallbackIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-white/80 line-clamp-2 max-w-[78%]">
                {evt.name}
              </span>
            </div>
          )}

          {/* Floating Date Badge */}
          <div className="absolute top-2.5 left-2.5 bg-brand-deep/90 backdrop-blur-md rounded-xl px-2.5 py-1.5 min-w-[48px] text-center shadow-card border border-gold/30 z-20">
            <div className="text-[10px] font-bold uppercase text-gold-light tracking-wider leading-tight">
              {monthStr}
            </div>
            <div className="text-lg font-bold text-white leading-none">{dayStr}</div>
          </div>

          {/* Favorite Button */}
          {!isPast && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleFavorite(evt.id);
              }}
              aria-label={isFavorite ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center transition-transform active:scale-90 z-20"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white/90'}`}
              />
            </button>
          )}

          {/* MultiDay Badge */}
          {isMultiDay && (
            <div className="absolute bottom-2.5 left-2.5 z-20">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-brand/95 backdrop-blur-md text-gold-light text-[10px] font-bold uppercase tracking-wider shadow-card border border-gold/40">
                {t('multiDay')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="relative flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
        <SeasonalCornerAccent position="top-right" />
        <div className="space-y-2 min-w-0">
          <h2 className="pr-8 text-base font-bold tracking-display text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
            {evt.name}
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300 font-medium">
            {evt.location && (
              <span className="flex items-center gap-1 truncate min-w-0">
                <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                <span className="truncate">{evt.location}</span>
              </span>
            )}
            {evt.location && timeStr && (
              <span className="text-slate-400 dark:text-zinc-500 shrink-0">•</span>
            )}
            {timeStr && <span className="shrink-0">{timeStr}</span>}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-gold-text dark:text-gold-light">
            {t('details')}
          </span>
          <ChevronRight className="w-4 h-4 text-slate-500 dark:text-gold-light group-hover:translate-x-0.5 transition-transform shrink-0" />
        </div>
      </div>
    </Link>
  );
}

export default function Events({ events: propEvents = [], loading: propLoading = false }) {
  const { t } = useTranslation('events');
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('week');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [openPicker, setOpenPicker] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    const processEvents = (data) => {
      const norm = data.map((e) => ({
        ...e,
        end_date: e.end_date || e.endDate || e.date,
        tags: (e.tags || []).map((tag) => String(tag).toLowerCase()),
      }));
      const sorted = norm.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      setEvents(sorted);
    };

    if (propEvents.length > 0) {
      processEvents(propEvents);
      setLoading(false);
      return;
    }
    if (propLoading) {
      setLoading(true);
      return;
    }

    setLoading(true);
    fetchEvents()
      .then(processEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propEvents, propLoading]);

  const now = new Date();
  const wkStart = startOfWeek(now, { weekStartsOn: 1 });
  const wkEnd = endOfWeek(now, { weekStartsOn: 1 });
  const moStart = startOfMonth(now);
  const moEnd = endOfMonth(now);

  const normalized = useMemo(() => {
    return events.map((evt) => {
      const { _s, _e } = computeRange(evt);
      return { ...evt, _s, _e };
    });
  }, [events]);

  const filtered = useMemo(() => {
    return normalized
      .filter((evt) => {
        if (filter === 'favorites') return isFavorite(evt.id) && evt._e && evt._e >= now;
        if (filter === 'week')
          return (
            evt._s &&
            evt._e &&
            areIntervalsOverlapping({ start: evt._s, end: evt._e }, { start: wkStart, end: wkEnd })
          );
        if (filter === 'month')
          return (
            evt._s &&
            evt._e &&
            areIntervalsOverlapping({ start: evt._s, end: evt._e }, { start: moStart, end: moEnd })
          );
        if (filter === 'byMonth') return evt._s && evt._s.getMonth() + 1 === selectedMonth;
        return true;
      })
      .filter((evt) => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (
          (evt.name?.toLowerCase() || '').includes(q) ||
          (evt.description?.toLowerCase() || '').includes(q) ||
          (evt.location?.toLowerCase() || '').includes(q)
        );
      });
  }, [normalized, filter, wkStart, wkEnd, moStart, moEnd, selectedMonth, searchQuery, isFavorite]);

  const upcoming = filtered.filter((evt) => evt._e && evt._e >= now);
  const past = filtered.filter((evt) => evt._e && evt._e < now);

  const filterOptions = useMemo(() => {
    const base = [
      { id: 'week', label: t('filters.week') },
      { id: 'month', label: t('filters.month') },
      {
        id: 'byMonth',
        label: filter === 'byMonth' ? `${t('monthsShort.' + (selectedMonth - 1))}.` : t('filters.date'),
      },
      { id: 'all', label: t('filters.all') },
    ];
    if (favorites.length > 0) {
      base.push({ id: 'favorites', label: 'Kedvenceim' });
    }
    return base;
  }, [t, filter, selectedMonth, favorites.length]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Betöltés..." />;
  }
  if (error) {
    return (
      <p className="text-rose-500 p-8 text-center bg-surface-card dark:bg-surface-card-dark border border-rose-500/30 m-4 rounded-2xl">
        Hiba: {error}
      </p>
    );
  }

  return (
    <div className="min-h-screen pb-32 pt-4 px-4 relative text-slate-900 dark:text-zinc-100 transition-colors duration-300">
      <SEO
        title="Kőszegi programok és rendezvények"
        description="Aktuális kőszegi eseménynaptár: fesztiválok, koncertek, múzeumi programok, városi rendezvények."
        url="/events"
        keywords="Kőszeg esemény, Kőszeg program, Kőszeg fesztivál, kőszegi rendezvény"
      />
      <Toaster position="top-right" />

      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title={t('title', { defaultValue: 'Események' })}
          eyebrow="Programnaptár"
          image="/images/attractions/attraction-1/jurisics_var_sunset.webp"
          backTo="/"
          countLabel={`${filtered.length} program`}
        />

        <EditorialSearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={t('searchPlaceholder')}
          filters={filterOptions}
          activeFilter={filter}
          onFilterChange={(id) => {
            if (id === 'byMonth') setOpenPicker(true);
            else setFilter(id);
          }}
        />

        {upcoming.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {upcoming.map((evt, idx) => (
              <FadeUp key={evt.id} delay={Math.min(idx * 0.03, 0.25)} duration={0.4}>
                <EventPosterCard
                  evt={evt}
                  isFavorite={isFavorite(evt.id)}
                  toggleFavorite={isFavorite(evt.id) ? removeFavorite : addFavorite}
                  priority={idx < 3}
                />
              </FadeUp>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
            <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
              <Calendar className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('noResults.title')}</h2>
            <p className="text-sm text-slate-600 dark:text-zinc-300 mt-1">{t('noResults.desc')}</p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 px-5 py-2.5 bg-brand text-gold-light rounded-xl text-xs font-bold border border-gold/30 hover:opacity-90 transition-opacity shadow-card"
            >
              {t('noResults.clearFilters')}
            </button>
          </div>
        )}

        {past.length > 0 && filter !== 'favorites' && (
          <div className="mt-10 pt-8 border-t border-slate-200/70 dark:border-white/10">
            <h2 className="text-xs font-bold mb-5 text-slate-600 dark:text-zinc-300 uppercase tracking-widest text-center">
              {t('pastEvents')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {past.map((evt) => (
                <EventPosterCard
                  key={evt.id}
                  evt={evt}
                  isFavorite={false}
                  toggleFavorite={() => {}}
                  isPast={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {openPicker && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpenPicker(false)}
          />
          <div className="relative bg-surface-card dark:bg-surface-card-dark rounded-3xl p-6 w-full max-w-sm shadow-floating border border-slate-200/80 dark:border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('selectMonth')}</h2>
              <button
                type="button"
                onClick={() => setOpenPicker(false)}
                aria-label="Bezárás"
                className="w-8 h-8 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors text-slate-600 dark:text-zinc-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {MONTH_SHORT.map((short, idx) => (
                <button
                  key={short}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(idx + 1);
                    setFilter('byMonth');
                    setOpenPicker(false);
                  }}
                  className={`py-3 rounded-xl text-sm font-bold transition-all ${
                    selectedMonth === idx + 1
                      ? 'bg-brand text-gold-light border border-gold/40 shadow-card'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-200 hover:bg-gold/10 hover:text-gold-text dark:hover:text-gold-light'
                  }`}
                >
                  {t('monthsShort.' + idx)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
