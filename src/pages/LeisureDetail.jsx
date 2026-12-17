import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Footprints,
  Bike,
  Trees,
  Info,
  Navigation,
  Download,
  Globe,
  Share2,
  Heart,
  MapPin,
  Ruler,
  Clock,
  Tag,
  Images,
  X,
  Check,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { fetchLeisure } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import DetailLayout from '../components/DetailLayout';
import SmartMedia from '../components/SmartMedia';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

function resolveImage(img, prefix = '/images/leisure/') {
  if (!img || typeof img !== 'string') return null;
  const trimmed = img.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${prefix}${trimmed}`;
}

function getTypeIconComponent(type, category) {
  if (category && category.toLowerCase().includes('alpannonia')) return Footprints;
  switch (type) {
    case 'hike':
      return Footprints;
    case 'bike':
      return Bike;
    case 'park':
      return Trees;
    default:
      return Compass;
  }
}

function getTypeName(type, category) {
  if (category) return category;
  switch (type) {
    case 'hike':
      return 'Túraútvonal';
    case 'park':
      return 'Park / Tanösvény';
    case 'playground':
      return 'Játszótér';
    case 'bike':
      return 'Kerékpárút';
    default:
      return type || 'Szabadidő';
  }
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

export default function LeisureDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState(null);
  const [copied, setCopied] = useState(false);

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    fetchLeisure()
      .then((data) => {
        const found = data.find((i) => String(i.id) === id);
        if (!found) setError('Nem található ilyen szabadidős program.');
        else setItem(found);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const favorited = useMemo(() => (item ? isFavorite(item.id) : false), [item, isFavorite]);

  const handleShare = async () => {
    if (navigator.share && item) {
      try {
        await navigator.share({
          title: item.name,
          text: item.description || item.shortDescription,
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

  if (loading) return <LoadingSpinner fullScreen={true} label="Szabadidő betöltése..." />;

  if (error || !item) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface-light dark:bg-surface-dark">
        <p className="text-rose-600 dark:text-rose-400 mb-6 text-lg font-bold">
          Hiba: {error || 'A program nem található.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/leisure')}
          className="px-6 py-3 bg-brand text-gold-light rounded-xl font-semibold shadow-card border border-gold/40 hover:opacity-90 transition-opacity"
        >
          Vissza a szabadidőhöz
        </button>
      </div>
    );
  }

  const imgSrc = resolveImage(item.image, '/images/leisure/');
  const galleryImages = Array.isArray(item.gallery)
    ? item.gallery.map((g) => resolveImage(g, '/images/leisure/')).filter(Boolean)
    : [];

  const typeLabel = getTypeName(item.type, item.category);
  const TypeIcon = getTypeIconComponent(item.type, item.category);
  const distanceLabel = item.distance || (item.lengthKm ? `${item.lengthKm} km` : null);
  const externalLink = item.link || item.moreInfoUrl;
  const directionsUrl =
    item.mapUrl ||
    (item.coords
      ? `https://www.google.com/maps/dir/?api=1&destination=${item.coords.lat},${item.coords.lng}`
      : null);

  const badges = [
    typeLabel,
    ...(distanceLabel ? [distanceLabel] : []),
  ];

  const infoItems = [
    {
      icon: Tag,
      label: 'Kategória',
      value: typeLabel,
    },
    distanceLabel && {
      icon: Ruler,
      label: 'Távolság',
      value: distanceLabel,
    },
    item.duration && {
      icon: Clock,
      label: 'Időtartam',
      value: item.duration,
    },
    item.location && {
      icon: MapPin,
      label: 'Helyszín',
      value: item.location,
    },
    externalLink && {
      icon: Globe,
      label: 'További információ',
      value: externalLink.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: externalLink,
      external: true,
    },
  ].filter(Boolean);

  const primaryActionClass =
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-gold-light border border-gold/40 hover:opacity-90 transition-opacity text-xs font-semibold shadow-card';
  const secondaryActionClass =
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors';

  const actionsSlot = (
    <>
      {item.gpxUrl && (
        <a href={item.gpxUrl} download className={primaryActionClass}>
          <Download className="w-4 h-4" />
          <span>GPX Útvonal letöltése</span>
        </a>
      )}

      {directionsUrl && (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={item.gpxUrl ? secondaryActionClass : primaryActionClass}
        >
          <Navigation className={`w-4 h-4 ${item.gpxUrl ? 'text-gold-text dark:text-gold-light' : ''}`} />
          <span>Útvonal</span>
        </a>
      )}

      {externalLink && (
        <a
          href={externalLink}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryActionClass}
        >
          <Globe className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>Weboldal</span>
        </a>
      )}

      <button type="button" onClick={handleShare} className={secondaryActionClass}>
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
        onClick={() => (favorited ? removeFavorite(item.id) : addFavorite(item.id))}
        aria-pressed={favorited}
        aria-label={favorited ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
        className={`${secondaryActionClass} ml-auto`}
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

  const descriptionText = item.description || item.shortDescription;

  return (
    <>
      <SEO
        title={item.name}
        description={(item.description || item.shortDescription || '').split('\n')[0].slice(0, 160) || `${item.name} – Szabadidős program Kőszegen a visitKőszeg appban.`}
        url={`/leisure/${id}`}
        image={imgSrc || undefined}
      />
      {modalImage && (
        <ImageModal src={modalImage} alt={item.name} onClose={() => setModalImage(null)} />
      )}

      <DetailLayout
        backTo="/leisure"
        eyebrow={typeLabel}
        title={item.name}
        subtitle={item.shortDescription && item.description ? item.shortDescription : item.location}
        image={imgSrc}
        imageFit={item.imageFit === 'contain' ? 'contain' : 'cover'}
        FallbackIcon={TypeIcon}
        badges={badges}
        actionsSlot={actionsSlot}
        infoItems={infoItems}
      >
        {descriptionText && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3 flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>A programról</span>
            </h2>
            <p className="text-slate-700 dark:text-zinc-300 leading-[1.75] text-[15px] sm:text-base whitespace-pre-wrap font-medium">
              {descriptionText}
            </p>
          </section>
        )}

        {item.highlights && item.highlights.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Kiemelt látnivalók az útvonalon
            </h2>
            <div className="flex flex-wrap gap-2">
              {item.highlights.map((h, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-full bg-surface-light dark:bg-white/5 text-slate-700 dark:text-zinc-200 text-xs font-semibold border border-slate-200/80 dark:border-white/10"
                >
                  {h}
                </span>
              ))}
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
                  aria-label={`${item.name} galéria kép ${idx + 1} nagyítása`}
                  className="min-w-[200px] sm:min-w-[220px] rounded-xl overflow-hidden snap-center border border-slate-200/80 dark:border-white/10 shrink-0 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <SmartMedia
                    src={img}
                    alt={`${item.name} kép ${idx + 1}`}
                    aspectClass="aspect-[4/3]"
                    imageFit="cover"
                    FallbackIcon={TypeIcon}
                    overlay={false}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {item.coords && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                <span>Helyszín</span>
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${item.coords.lat},${item.coords.lng}`}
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
                title={`${item.name} térkép`}
                src={`https://www.google.com/maps?q=${item.coords.lat},${item.coords.lng}&z=16&output=embed`}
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
