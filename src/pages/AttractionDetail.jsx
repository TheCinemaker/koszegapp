import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Landmark,
  MapPin,
  Clock,
  Phone,
  Globe,
  Navigation,
  Share2,
  Heart,
  Lightbulb,
  Images,
  Calendar,
  Ticket,
  Info,
  X,
  Check,
  ArrowRight,
  Timer,
} from 'lucide-react';
import { fetchAttractionById, fetchEvents } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import DetailLayout from '../components/DetailLayout';
import SmartMedia from '../components/SmartMedia';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

function resolveImage(img, prefix = '/images/') {
  if (!img || typeof img !== 'string') return null;
  const trimmed = img.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${prefix}${trimmed}`;
}

function ImageModal({ src, alt, onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nagyított kép"
      className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-6 right-6 text-white w-11 h-11 rounded-full bg-white/10 border border-white/20 flex items-center justify-center hover:bg-white/20 transition-colors"
        aria-label="Bezárás"
      >
        <X className="w-5 h-5" />
      </button>
      <img
        src={src}
        alt={alt || 'Nagyított kép'}
        className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-floating"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

const WEEKDAYS = [
  ['Hétfő', 'monday'],
  ['Kedd', 'tuesday'],
  ['Szerda', 'wednesday'],
  ['Csütörtök', 'thursday'],
  ['Péntek', 'friday'],
  ['Szombat', 'saturday'],
  ['Vasárnap', 'sunday'],
];

export default function AttractionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [attr, setAttr] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState(null);
  const [copied, setCopied] = useState(false);

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [attrData, allEvents] = await Promise.all([
          fetchAttractionById(id),
          fetchEvents(),
        ]);

        if (attrData) {
          setAttr(attrData);

          const normalize = (str) =>
            (str || '')
              .toLowerCase()
              .replace(/[‑]/g, '-')
              .replace(/[^a-z0-9áéíóöőúüű]/gi, ' ')
              .replace(/\s+/g, ' ')
              .trim();

          const attrId = attrData.id?.toLowerCase();
          const attrNameNorm = normalize(attrData.name);

          const related = allEvents.filter((ev) => {
            if (!ev.location) return false;
            const locNorm = normalize(ev.location);
            return (
              locNorm.includes(attrNameNorm) ||
              attrNameNorm.includes(locNorm) ||
              (attrId && ev.attractionId === attrId)
            );
          });

          setEvents(related.slice(0, 4));
        }
      } catch (err) {
        console.error('Hiba az adatok betöltésekor:', err);
        setError(err.message || 'Ismeretlen hiba történt.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const favorited = useMemo(() => (attr ? isFavorite(attr.id) : false), [attr, isFavorite]);

  const handleShare = async () => {
    if (navigator.share && attr) {
      try {
        await navigator.share({
          title: attr.name,
          text: attr.description || attr.details,
          url: window.location.href,
        });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard unavailable
    }
  };

  if (loading) return <LoadingSpinner fullScreen={true} label="Látnivaló betöltése..." />;

  if (error || !attr) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface-light dark:bg-surface-dark">
        <p className="text-rose-600 dark:text-rose-400 mb-6 text-lg font-bold">
          Hiba: {error || 'A látnivaló nem található.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/attractions')}
          className="px-6 py-3 bg-brand text-gold-light rounded-xl font-semibold shadow-card border border-gold/40 hover:opacity-90 transition-opacity"
        >
          Vissza a látnivalókhoz
        </button>
      </div>
    );
  }

  const imgSrc = resolveImage(attr.image, '/images/');
  const galleryImages = Array.isArray(attr.gallery)
    ? attr.gallery.map((g) => resolveImage(g, '/images/')).filter(Boolean)
    : [];

  const badges = [
    attr.category || 'Látnivaló',
    ...(attr.rainSafe ? ['Esőbiztos'] : []),
  ];

  const infoItems = [
    (attr.location || attr.address) && {
      icon: MapPin,
      label: 'Helyszín',
      value: attr.location || attr.address,
    },
    attr.hours && {
      icon: Clock,
      label: 'Nyitvatartás',
      value: attr.hours,
    },
    attr.duration && {
      icon: Timer,
      label: 'Ajánlott időtartam',
      value: attr.duration,
    },
    attr.phone && {
      icon: Phone,
      label: 'Telefon',
      value: attr.phone,
      href: `tel:${attr.phone}`,
    },
    attr.website && {
      icon: Globe,
      label: 'Weboldal',
      value: attr.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: attr.website,
      external: true,
    },
  ].filter(Boolean);

  const actionsSlot = (
    <>
      {attr.coordinates && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${attr.coordinates.lat},${attr.coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-gold-light border border-gold/40 hover:opacity-90 transition-opacity text-xs font-semibold shadow-card"
        >
          <Navigation className="w-4 h-4" />
          <span>Útvonal</span>
        </a>
      )}

      {attr.phone && (
        <a
          href={`tel:${attr.phone}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
        >
          <Phone className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>Hívás</span>
        </a>
      )}

      {attr.website && (
        <a
          href={attr.website}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
        >
          <Globe className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>Weboldal</span>
        </a>
      )}

      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-500" />
            <span>Link másolva</span>
          </>
        ) : (
          <>
            <Share2 className="w-4 h-4 text-gold-text dark:text-gold-light" />
            <span>Megosztás</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => (favorited ? removeFavorite(attr.id) : addFavorite(attr.id))}
        aria-pressed={favorited}
        aria-label={favorited ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors ml-auto"
      >
        <Heart
          className={`w-4 h-4 ${
            favorited ? 'fill-rose-500 text-rose-500' : 'text-gold-text dark:text-gold-light'
          }`}
        />
        <span>{favorited ? 'Kedvenc' : 'Mentés'}</span>
      </button>
    </>
  );

  return (
    <>
      <SEO
        title={attr.name}
        description={(attr.description || attr.shortDescription || '').split('\n')[0].slice(0, 160) || `${attr.name} – Kőszegi látnivaló a visitKőszeg appban.`}
        url={`/attractions/${id}`}
        image={imgSrc || undefined}
      />
      {modalImage && (
        <ImageModal src={modalImage} alt={attr.name} onClose={() => setModalImage(null)} />
      )}

      <DetailLayout
        backTo="/attractions"
        eyebrow={attr.category || 'Látnivaló'}
        title={attr.name}
        subtitle={attr.location || attr.address}
        image={imgSrc}
        imageFit={attr.imageFit === 'contain' ? 'contain' : 'cover'}
        FallbackIcon={Landmark}
        badges={badges}
        actionsSlot={actionsSlot}
        infoItems={infoItems}
      >
        {(attr.details || attr.description) && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Ismerd meg
            </h2>
            <p className="text-slate-700 dark:text-zinc-300 leading-[1.75] text-[15px] sm:text-base whitespace-pre-wrap font-medium">
              {attr.details || attr.description}
            </p>
          </section>
        )}

        {attr.history_full && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Történelem
            </h2>
            <p className="text-slate-700 dark:text-zinc-300 leading-[1.75] text-[15px] sm:text-base whitespace-pre-wrap font-medium">
              {attr.history_full}
            </p>
          </section>
        )}

        {attr.opening_hours && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Részletes nyitvatartás</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm font-medium">
              {WEEKDAYS.map(([label, key]) => (
                <div
                  key={key}
                  className="flex justify-between items-center py-1 border-b border-slate-200/60 dark:border-white/10 last:border-b-0"
                >
                  <span className="text-slate-600 dark:text-zinc-300">{label}</span>
                  <span
                    className={`font-semibold ${
                      attr.opening_hours[key] === 'Zárva'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-zinc-100'
                    }`}
                  >
                    {attr.opening_hours[key]}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {attr.ticket_prices && attr.ticket_prices.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-gold/30 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3 flex items-center gap-2">
              <Ticket className="w-4 h-4" />
              <span>Belépőjegy</span>
            </h2>
            <div className="space-y-2">
              {attr.ticket_prices.map((tp, i) => (
                <div key={i} className="flex justify-between items-center text-sm font-medium">
                  <span className="text-slate-700 dark:text-zinc-300">{tp.type}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {Number(tp.price).toLocaleString('hu-HU')} {tp.currency}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {attr.visit_note && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-gold/30 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Fontos tudnivaló</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-zinc-200 font-medium leading-relaxed">
              {attr.visit_note}
            </p>
          </section>
        )}

        {attr.tips && (
          <section className="rounded-2xl bg-brand p-5 sm:p-6 shadow-card text-gold-light border border-gold/40 flex items-start gap-4">
            <Lightbulb className="w-6 h-6 text-gold-light shrink-0 mt-0.5" />
            <div>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light mb-1">
                Tipp neked
              </h2>
              <p className="text-white font-semibold text-sm sm:text-base leading-snug">
                &ldquo;{attr.tips}&rdquo;
              </p>
            </div>
          </section>
        )}

        {galleryImages.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-4 flex items-center gap-2">
              <Images className="w-4 h-4" />
              <span>Galéria</span>
            </h2>
            <div className="flex overflow-x-auto gap-3 pb-1 scrollbar-hide snap-x snap-mandatory">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setModalImage(img)}
                  aria-label={`${attr.name} galéria kép ${idx + 1} nagyítása`}
                  className="min-w-[200px] sm:min-w-[220px] rounded-xl overflow-hidden snap-center border border-slate-200/80 dark:border-white/10 shrink-0 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <SmartMedia
                    src={img}
                    alt={`${attr.name} kép ${idx + 1}`}
                    aspectClass="aspect-[4/3]"
                    imageFit="cover"
                    FallbackIcon={Landmark}
                    overlay={false}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {events.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>Közelgő Programok</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {events.map((ev, i) => (
                <div
                  key={ev.id || i}
                  className="p-4 rounded-xl bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-gold-text dark:text-gold-light uppercase mb-1 block">
                      {ev.date} {ev.time ? `· ${ev.time}` : ''}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight mb-3">
                      {ev.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/events/${ev.id}`, { state: { fromAttraction: attr } })}
                    className="inline-flex items-center gap-1 text-xs font-bold text-gold-text dark:text-gold-light hover:underline self-start"
                  >
                    <span>Részletek</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {attr.coordinates && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                <span>Helyszín</span>
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${attr.coordinates.lat},${attr.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-gold-text dark:text-gold-light hover:underline"
              >
                <span>Útvonalterv</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="h-64 rounded-xl overflow-hidden border border-slate-200/80 dark:border-white/10">
              <iframe
                title={`${attr.name} térkép`}
                src={`https://www.google.com/maps?q=${attr.coordinates.lat},${attr.coordinates.lng}&z=16&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
          </section>
        )}
      </DetailLayout>
    </>
  );
}
