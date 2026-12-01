import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fetchEvents } from '../api';
import {
  format,
  parseISO,
  areIntervalsOverlapping,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  endOfDay,
  addHours
} from 'date-fns';
import { hu } from 'date-fns/locale';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import {
  FaHeart,
  FaRegHeart,
  FaCalendarPlus,
  FaCalendarAlt,
  FaCalendarWeek,
  FaList,
  FaMapMarkerAlt,
  FaSearch,
  FaTimes
} from 'react-icons/fa';
import { IoChevronForward, IoOpenOutline } from 'react-icons/io5';
import { Toaster, toast } from 'react-hot-toast';
import GhostImage from '../components/GhostImage';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';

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
        const s = new Date(sBase); s.setHours(hs, ms ?? 0, 0, 0);
        const e = new Date(eBase); e.setHours(he, me ?? 0, 0, 0);
        return { _s: s, _e: e };
      }
      if (/^\d{2}:\d{2}$/.test(t)) {
        const [h, m] = t.split(':').map(Number);
        const s = new Date(sBase); s.setHours(h, m ?? 0, 0, 0);
        const e = addHours(s, 2);
        return { _s: s, _e: e };
      }
    }

    // Többnapos esemény: a kezdő nap kapja a megadott időpontot, a vég az utolsó nap végéig tart.
    const s = new Date(sBase);
    const timeMatch = evt.time && typeof evt.time === 'string' ? evt.time.replace(/\s/g, '').match(/^(\d{2}):(\d{2})/) : null;
    if (timeMatch) s.setHours(parseInt(timeMatch[1], 10), parseInt(timeMatch[2], 10), 0, 0);
    else s.setHours(0, 0, 0, 0);
    const e = new Date(eBase); e.setHours(23, 59, 59, 999);
    return { _s: s, _e: e };
  }
  if (evt?.date && evt.date.includes('/')) {
    const [a, b] = evt.date.split('/');
    return { _s: parseISO(a), _e: parseISO(b) };
  }
  return { _s: null, _e: null };
}

// 1. Floating Glass Card
const GigatrendyCard = ({ evt, isFavorite, toggleFavorite, isPast }) => {
  const { t } = useTranslation('events');
  const isMultiDay = evt.end_date && evt.end_date !== evt.date;

  const monthStr = evt._s ? format(evt._s, 'MMM', { locale: hu }).replace('.', '') : '';
  const dayStr = evt._s ? format(evt._s, 'd') : '';
  const timeStr = evt.time ? evt.time : evt._s ? format(evt._s, 'HH:mm') : '';

  return (
    <Link to={`/events/${evt.id}`} className={`group relative block w-full ${isPast ? 'grayscale opacity-70' : ''}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17, mass: 0.8 }}
        className="relative h-full bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 rounded-2xl overflow-hidden shadow-card hover:shadow-floating transition-all duration-300"
      >
        {/* Image Container */}
        <div className="p-3 pb-0">
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl isolate bg-gray-100 dark:bg-zinc-800 flex items-center justify-center">
            {evt.image && evt.image !== 'balkep_default.jpg' ? (
              (() => {
                const eventImg = evt.image.startsWith('/') ? evt.image : `/images/events/${evt.image}`;
                return (
                  <>
                    <img
                      src={eventImg}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 pointer-events-none"
                      loading="lazy"
                    />
                    <img
                      src={eventImg}
                      alt={evt.name}
                      className="relative max-w-full max-h-full object-contain z-10 transition-opacity duration-300 hover:opacity-95"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.previousSibling.style.display = 'none'; e.currentTarget.parentNode.querySelector('.fallback-ghost').style.display = 'block'; }}
                    />
                  </>
                );
              })()
            ) : (
              <GhostImage className="w-full h-full rounded-xl" />
            )}
            <div className="fallback-ghost hidden w-full h-full absolute inset-0">
              <GhostImage className="w-full h-full" />
            </div>

            {/* Floating Date Badge */}
            <div className="absolute top-3 left-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-xl p-1.5 min-w-[52px] text-center shadow-card border border-white/20 z-20">
              <div className="text-[10px] font-bold uppercase text-gold-text dark:text-gold-light tracking-wider">{monthStr}</div>
              <div className="text-xl font-bold text-gray-800 dark:text-white leading-none">{dayStr}</div>
            </div>

            {/* Favorite Button (Floating) */}
            {!isPast && (
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(evt.id); }}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/70 dark:bg-black/30 backdrop-blur-md border border-white/50 dark:border-white/10 flex items-center justify-center text-zinc-900 dark:text-white hover:bg-white dark:hover:bg-black/50 transition-all shadow-card active:scale-90 z-20"
              >
                {isFavorite ? <FaHeart className="text-rose-600 dark:text-rose-500 drop-shadow-md text-sm" /> : <FaRegHeart className="text-zinc-900 dark:text-white text-sm" />}
              </button>
            )}

            {/* Tags / MultiDay Badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 overflow-hidden max-w-[85%] z-20">
              {isMultiDay && (
                <span className="px-2.5 py-1 rounded-full bg-brand text-gold-light text-[10px] font-bold uppercase tracking-wider shadow-card border border-gold/40">
                  {t('multiDay')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-5 lg:p-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white tracking-display leading-snug mb-2 min-h-[2.5rem]">
            {evt.name}
          </h3>
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
            {evt.location && (
              <span className="flex items-center gap-1 truncate">
                <FaMapMarkerAlt className="text-gold-text dark:text-gold-light shrink-0" />
                <span className="truncate">{evt.location}</span>
              </span>
            )}
            {evt.location && <span className="text-gray-300 dark:text-gray-600">•</span>}
            <span className="shrink-0">{timeStr}</span>
          </div>

          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 dark:border-white/5">
            <span className="text-xs font-semibold text-gold-text dark:text-gold-light">Részletek</span>
            <IoChevronForward className="text-gold-text dark:text-gold-light text-sm opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

export default function Events({ events: propEvents = [], loading: propLoading = false }) {
  const { t } = useTranslation('events');
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('week');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [openPicker, setOpenPicker] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    const processEvents = (data) => {
      const norm = data.map(e => ({
        ...e,
        end_date: e.end_date || e.endDate || e.date,
        tags: (e.tags || []).map(t => String(t).toLowerCase())
      }));
      const sorted = norm.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      setEvents(sorted);

      const allTags = sorted.flatMap(event => event.tags || []);
      const tagCounts = allTags.reduce((acc, tag) => { acc[tag] = (acc[tag] || 0) + 1; return acc; }, {});
      const topTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]).slice(0, 10);
      setTags(topTags);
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
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [propEvents, propLoading]);

  const now = new Date();
  const wkStart = startOfWeek(now, { weekStartsOn: 1 });
  const wkEnd = endOfWeek(now, { weekStartsOn: 1 });
  const moStart = startOfMonth(now);
  const moEnd = endOfMonth(now);

  const normalized = useMemo(() => {
    return events.map(evt => {
      const { _s, _e } = computeRange(evt);
      return { ...evt, _s, _e };
    });
  }, [events]);

  const filtered = useMemo(() => {
    return normalized
      .filter(evt => {
        if (filter === 'favorites') return isFavorite(evt.id) && evt._e && evt._e >= now;
        if (filter === 'week') return areIntervalsOverlapping({ start: evt._s, end: evt._e }, { start: wkStart, end: wkEnd });
        if (filter === 'month') return areIntervalsOverlapping({ start: evt._s, end: evt._e }, { start: moStart, end: moEnd });
        if (filter === 'byMonth') return evt._s && (evt._s.getMonth() + 1 === selectedMonth);
        return true;
      })
      .filter(evt => !selectedTag || (evt.tags && evt.tags.includes(selectedTag)))
      .filter(evt => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (evt.name?.toLowerCase() || '').includes(q) ||
          (evt.description?.toLowerCase() || '').includes(q) ||
          (evt.location?.toLowerCase() || '').includes(q);
      });
  }, [normalized, filter, wkStart, wkEnd, moStart, moEnd, selectedMonth, selectedTag, searchQuery, isFavorite]);

  const upcoming = filtered.filter(evt => evt._e && evt._e >= now);
  const past = filtered.filter(evt => evt._e && evt._e < now);

  if (loading) return (
    <LoadingSpinner fullScreen={true} label="Betöltés..." />
  );
  if (error) return <p className="text-red-500 p-8 text-center bg-red-50 m-4 rounded-xl">Hiba: {error}</p>;

  return (
    <div className="min-h-screen pb-32 pt-4 px-4 relative text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <SEO
          title="Kőszegi programok és rendezvények"
          description="Aktuális kőszegi eseménynaptár: fesztiválok, koncertek, múzeumi programok, városi rendezvények."
          url="/events"
          keywords="Kőszeg esemény, Kőszeg program, Kőszeg fesztivál, kőszegi rendezvény"
      />
      <Toaster position="top-right" />

      <div className="max-w-5xl mx-auto">
        {/* 1. EDITORIAL HEADER */}
        <EditorialPageHeader
          title={t('title', { defaultValue: 'Események' })}
          eyebrow="Élmények. Élőben."
          image="/images/events/koszegi_advent_2026.jpg"
          backTo="/"
          countLabel={`${filtered.length} program`}
        />

        {/* 2. SEARCH */}
        <div className="mb-4">
          <div className="h-12 p-1.5 rounded-2xl bg-surface-card dark:bg-surface-card-dark backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-card flex items-center gap-2 focus-within:ring-2 focus-within:ring-brand/25 dark:focus-within:ring-gold/30 transition-all duration-300">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="flex-1 h-full pl-3 pr-1 bg-transparent text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Keresés"
              className="w-9 h-9 rounded-xl flex items-center justify-center
                         bg-brand text-gold-light shadow-card border border-gold/30
                         hover:opacity-90 active:scale-95 transition-all flex-shrink-0"
            >
              <FaSearch className="text-xs" />
            </button>
          </div>
        </div>

        {/* 3. FILTERS */}
        <div className="mb-5 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex p-1 bg-gray-200/50 dark:bg-white/10 backdrop-blur-xl rounded-full relative w-full sm:w-auto sm:inline-flex min-w-min">
            {[
              { id: 'week', label: t('filters.week'), icon: FaCalendarWeek },
              { id: 'month', label: t('filters.month'), icon: FaCalendarPlus },
              { id: 'byMonth', label: filter === 'byMonth' ? t('monthsShort.' + (selectedMonth - 1)) + '.' : t('filters.date'), icon: FaCalendarAlt, onClick: () => setOpenPicker(true) },
              { id: 'all', label: t('filters.all'), icon: FaList }
            ].map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.onClick) tab.onClick();
                    else setFilter(tab.id);
                  }}
                  className={`
                    relative z-10 flex items-center justify-center gap-1.5 px-4 py-2 sm:px-6 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-colors duration-200 flex-1 sm:flex-none whitespace-nowrap
                    ${isActive ? 'text-gray-900 dark:text-gray-900' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}
                  `}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFilter"
                      className="absolute inset-0 bg-white shadow-card rounded-full pointer-events-none"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 text-[10px] sm:text-xs"><tab.icon /></span>
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. EVENT GRID */}
        {upcoming.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {upcoming.map((evt, idx) => (
              <FadeUp key={evt.id} delay={Math.min(idx * 0.03, 0.25)} duration={0.4}>
                <GigatrendyCard
                  evt={evt}
                  isFavorite={isFavorite(evt.id)}
                  toggleFavorite={isFavorite(evt.id) ? removeFavorite : addFavorite}
                />
              </FadeUp>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <FaCalendarAlt className="text-5xl mx-auto mb-4 text-slate-300 dark:text-zinc-600" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('noResults.title')}</h3>
            <p className="text-gray-500 dark:text-gray-400">{t('noResults.desc')}</p>
            <button onClick={() => { setFilter('all'); setSelectedTag(null); setSearchQuery('') }} className="mt-4 px-6 py-2 bg-brand text-gold-light rounded-xl font-bold hover:opacity-90 transition shadow-card">
              {t('noResults.clearFilters')}
            </button>
          </div>
        )}

        {/* Past Events */}
        {past.length > 0 && filter !== 'favorites' && (
          <div className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800">
            <h3 className="text-xs font-semibold mb-5 text-gray-400 uppercase tracking-widest text-center">{t('pastEvents')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 opacity-60 hover:opacity-100 transition-opacity duration-500">
              {past.map(evt => (
                <GigatrendyCard
                  key={evt.id}
                  evt={evt}
                  isFavorite={false}
                  toggleFavorite={() => { }}
                  isPast={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MONTH PICKER MODAL */}
      {openPicker && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpenPicker(false)} />
          <div className="relative bg-surface-card dark:bg-surface-card-dark rounded-3xl p-6 w-full max-w-sm shadow-floating border border-slate-200/80 dark:border-white/10 animate-scale-in">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('selectMonth')}</h3>
              <button onClick={() => setOpenPicker(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                <FaTimes className="text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {MONTH_SHORT.map((short, idx) => (
                <button
                  key={short}
                  onClick={() => { setSelectedMonth(idx + 1); setFilter('byMonth'); setOpenPicker(false); }}
                  className={`py-3 rounded-xl text-sm font-bold transition-all ${selectedMonth === idx + 1
                    ? 'bg-brand text-gold-light shadow-card'
                    : 'bg-slate-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-gold/10 hover:text-gold-text'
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
