import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CloudSun,
  Heart,
  Info,
  Landmark,
  Mail,
  MapPin,
  Phone,
  Theater,
  Ticket,
  X,
} from 'lucide-react';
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
import { Toaster, toast } from 'react-hot-toast';
import { fetchEvents } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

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

function VarszinhazCard({
  evt,
  isFavorite,
  toggleFavorite,
  isPast,
  onGeneratePass,
  priority = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const monthStr = evt._s ? format(evt._s, 'MMM', { locale: hu }).replace('.', '') : '';
  const dayStr = evt._s ? format(evt._s, 'd') : '';
  const timeStr = evt.time ? evt.time : evt._s ? format(evt._s, 'HH:mm') : '';

  const priceMatch = evt.description?.match(/Jegyár:\s*([\d.,-]+)/i);
  const displayPrice = priceMatch ? priceMatch[1] : 'Helyszínen';

  const hasImage = Boolean(evt.image && evt.image !== 'balkep_default.jpg' && !imgFailed);
  const eventImg = evt.image
    ? evt.image.startsWith('/')
      ? evt.image
      : `/images/events/${evt.image}`
    : '';

  return (
    <div
      className={`group relative flex flex-col h-full rounded-2xl overflow-hidden bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 hover:border-gold/40 shadow-card hover:shadow-floating transition-all duration-300 hover:-translate-y-0.5 ${
        isPast ? 'grayscale opacity-75 hover:opacity-100' : ''
      }`}
    >
      {/* Poster Container */}
      <div className="p-3 pb-0">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl isolate bg-brand-deep flex items-center justify-center">
          {hasImage ? (
            <>
              <img
                src={eventImg}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-110 pointer-events-none"
              />
              <div className="absolute inset-0 bg-brand-deep/40 pointer-events-none" />
              <img
                src={eventImg}
                alt={evt.name}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={priority ? 'high' : 'auto'}
                onError={() => setImgFailed(true)}
                className="relative max-w-full max-h-full object-contain z-10 transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-deep via-[#0e1622] to-surface-dark flex flex-col items-center justify-center p-5 text-center select-none">
              <div className="w-12 h-12 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold-light mb-2.5">
                <Theater className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-white/80 line-clamp-2 max-w-[78%]">
                {evt.name}
              </span>
            </div>
          )}

          {/* Date Badge */}
          <div className="absolute top-3 left-3 bg-brand-deep/90 backdrop-blur-md rounded-xl px-2.5 py-1.5 min-w-[48px] text-center shadow-card border border-gold/30 z-20">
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
                toggleFavorite(evt.id);
              }}
              aria-label={isFavorite ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 flex items-center justify-center transition-transform active:scale-90 z-20"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white/90'}`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Content & Actions */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2 min-w-0">
          {evt.location && (
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-text dark:text-gold-light">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{evt.location}</span>
            </div>
          )}
          <h2 className="text-base sm:text-lg font-bold tracking-display text-slate-900 dark:text-white leading-snug line-clamp-2">
            {evt.name}
          </h2>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs pt-2.5 border-t border-slate-200/70 dark:border-white/10">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">
                Kezdés
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{timeStr || '—'}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mb-0.5">
                Jegyár
              </span>
              <span className="font-bold text-gold-text dark:text-gold-light">
                {displayPrice}
                {displayPrice !== 'Helyszínen' ? ' Ft' : ''}
              </span>
            </div>
          </div>

          {!isPast && onGeneratePass && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onGeneratePass(evt);
                }}
                aria-label="Hozzáadás az Apple Wallethez"
                className="flex-1 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 hover:border-gold/40 transition-colors"
              >
                <img
                  src="/images/apple_badges/addtoapplewallet.png"
                  alt="Apple Wallet"
                  loading="lazy"
                  decoding="async"
                  className="h-4 w-auto opacity-90"
                />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  toast('Google Wallet támogatás hamarosan elérhető.');
                }}
                aria-label="Hozzáadás a Google Wallethez"
                className="flex-1 h-9 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 hover:border-gold/40 transition-colors"
              >
                <img
                  src="/images/google_badges/hu_add_to_google_wallet_add-wallet-badge.svg"
                  alt="Google Wallet"
                  loading="lazy"
                  decoding="async"
                  className="h-4 w-auto opacity-90"
                />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/events/${evt.id}`}
              state={{ fromVarszinhaz: true }}
              className="py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-zinc-100 font-bold text-center text-xs uppercase tracking-wider hover:border-gold/40 transition-all active:scale-[0.98]"
            >
              Infó
            </Link>
            <button
              type="button"
              onClick={() =>
                toast('Hamarosan elérhető a digitális foglalás!', {
                  icon: <Ticket className="w-4 h-4 text-gold-light" />,
                })
              }
              className="py-2.5 rounded-xl bg-brand text-gold-light border border-gold/35 font-bold text-center text-xs uppercase tracking-wider shadow-card hover:opacity-90 transition-all active:scale-[0.98]"
            >
              Foglalás
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Varszinhaz() {
  const { t } = useTranslation('events');
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [openPicker, setOpenPicker] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();

  const handleGeneratePass = async (eventItem) => {
    const toastId = toast.loading(t('generatingPass'));
    try {
      const res = await fetch('/.netlify/functions/create-event-pass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventItem),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || t('generationError'));
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `event-${eventItem.id}.pkpass`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success(t('downloaded'), { id: toastId });
    } catch (e) {
      console.error(e);
      toast.error(t('errorPrefix', { message: e.message }), { id: toastId });
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchEvents()
      .then((data) => {
        const norm = data.map((e) => ({
          ...e,
          end_date: e.end_date || e.date,
          tags: (e.tags || []).map((tag) => String(tag).toLowerCase()),
        }));
        const sorted = norm.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
        const varszinhazEvents = sorted.filter(
          (e) => e.isVarszinhaz === true || (e.tags && e.tags.includes('várszínház'))
        );
        setEvents(varszinhazEvents);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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
      { id: 'all', label: t('filters.all') },
      { id: 'week', label: t('filters.week') },
      { id: 'month', label: t('filters.month') },
      {
        id: 'byMonth',
        label:
          filter === 'byMonth' ? `${t('monthsShort.' + (selectedMonth - 1))}.` : t('filters.date'),
      },
    ];
    if (favorites.length > 0) {
      base.push({ id: 'favorites', label: 'Kedvenceim' });
    }
    return base;
  }, [t, filter, selectedMonth, favorites.length]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Várszínház betöltése..." />;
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
        title="Kőszegi Várszínház – Jegyek és műsor"
        description="A Kőszegi Várszínház aktuális műsora és online jegyvásárlás. Foglalj helyet percek alatt, a jegy azonnal az Apple Walletedbe kerül."
        url="/varszinhaz"
        keywords="Kőszegi Várszínház, Kőszeg színház jegy, Kőszeg nyári színház"
      />
      <Toaster position="top-right" />

      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title="Várszínház"
          eyebrow="Jurisics-vár • Nyári Színház"
          image="/images/jurisics_var.webp"
          backTo="/"
          countLabel={`${filtered.length} előadás`}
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
                <VarszinhazCard
                  evt={evt}
                  isFavorite={isFavorite(evt.id)}
                  toggleFavorite={isFavorite(evt.id) ? removeFavorite : addFavorite}
                  onGeneratePass={handleGeneratePass}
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
                <VarszinhazCard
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

        {/* Ticket Info Section */}
        <div className="mt-12">
          <FadeUp>
            <div className="bg-surface-card dark:bg-surface-card-dark rounded-2xl p-6 sm:p-10 border border-slate-200/80 dark:border-white/10 shadow-card">
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/30 text-brand dark:text-gold-light mb-2">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-display">
                    Információ és jegyrendelés
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-zinc-300 font-medium">
                    Jurisics-vár Művelődési Központ és Várszínház
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-text dark:text-gold-light">
                      Elérhetőség
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-gold-text dark:text-gold-light shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                          9730 Kőszeg, Rajnis utca 9.
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-gold-text dark:text-gold-light shrink-0">
                          <Phone className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                          94/360-113
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-gold-text dark:text-gold-light shrink-0">
                          <Mail className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                          info@koszegivarszinhaz.hu
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-text dark:text-gold-light">
                      Átutalási adatok
                    </h3>
                    <div className="p-5 rounded-2xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 space-y-3">
                      <div className="flex items-start gap-3">
                        <Landmark className="w-4 h-4 mt-1 text-gold-text dark:text-gold-light shrink-0" />
                        <div>
                          <div className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 uppercase mb-1">
                            Bankszámlaszám (OTP)
                          </div>
                          <div className="text-sm font-bold text-slate-900 dark:text-white break-all">
                            11747051-15574493-10050006
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                        Megjegyzésbe: Név, Cím, Előadás dátuma, Jegyek száma
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-200/70 dark:border-white/10 grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-gold-text dark:text-gold-light mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 uppercase mb-0.5">
                        Nyitvatartás
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                        H-P: 08:00 - 16:00
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CloudSun className="w-4 h-4 text-gold-text dark:text-gold-light mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 uppercase mb-0.5">
                        Esőnap
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                        20:30-kor döntés a kezdésről
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Info className="w-4 h-4 text-gold-text dark:text-gold-light mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 uppercase mb-0.5">
                        Fontos
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                        Fizetés SZÉP kártyával is
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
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
