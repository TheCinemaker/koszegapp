import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  MapPin,
  Clock,
  Phone,
  Globe,
  Navigation,
  Share2,
  Heart,
  Mail,
  Images,
  Star,
  Wallet,
  X,
  Check,
  ArrowRight,
} from 'lucide-react';
import { fetchRestaurants } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import DetailLayout from '../components/DetailLayout';
import SmartMedia from '../components/SmartMedia';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

function resolveImage(img, prefix = '/images/gastro/') {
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

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rest, setRest] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState(null);
  const [copied, setCopied] = useState(false);

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    fetchRestaurants()
      .then((data) => {
        const found = data.find((r) => String(r.id) === id);
        if (!found) setError('Nem található ilyen vendéglátóhely.');
        else setRest(found);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const favorited = useMemo(() => (rest ? isFavorite(rest.id) : false), [rest, isFavorite]);

  const handleShare = async () => {
    if (navigator.share && rest) {
      try {
        await navigator.share({
          title: rest.name,
          text: rest.description || rest.shortDescription,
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

  if (loading) return <LoadingSpinner fullScreen={true} label="Vendéglátóhely betöltése..." />;

  if (error || !rest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface-light dark:bg-surface-dark">
        <p className="text-rose-600 dark:text-rose-400 mb-6 text-lg font-bold">
          Hiba: {error || 'A hely nem található.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/gastronomy')}
          className="px-6 py-3 bg-brand text-gold-light rounded-xl font-semibold shadow-card border border-gold/40 hover:opacity-90 transition-opacity"
        >
          Vissza a vendéglátáshoz
        </button>
      </div>
    );
  }

  const imgSrc = resolveImage(rest.image, '/images/gastro/');
  const galleryImages = Array.isArray(rest.gallery)
    ? rest.gallery.map((g) => resolveImage(g, '/images/gastro/')).filter(Boolean)
    : [];

  const badges = [
    ...(rest.type ? [rest.type] : ['Vendéglátás']),
    ...(rest.price_range ? [rest.price_range] : []),
    ...(rest.delivery ? ['Házhozszállítás'] : []),
  ];

  const infoItems = [
    rest.address && {
      icon: MapPin,
      label: 'Cím',
      value: rest.address,
    },
    rest.hours && {
      icon: Clock,
      label: 'Nyitvatartás',
      value: rest.hours,
    },
    rest.phone && {
      icon: Phone,
      label: 'Telefon',
      value: rest.phone,
      href: `tel:${rest.phone}`,
    },
    rest.phone_alt && {
      icon: Phone,
      label: 'Másodlagos telefon',
      value: rest.phone_alt,
      href: `tel:${rest.phone_alt}`,
    },
    rest.email && {
      icon: Mail,
      label: 'E-mail',
      value: rest.email,
      href: `mailto:${rest.email}`,
    },
    rest.website && {
      icon: Globe,
      label: 'Weboldal',
      value: rest.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: rest.website,
      external: true,
    },
    !rest.website &&
      rest.facebook && {
        icon: Globe,
        label: 'Facebook',
        value: 'Facebook oldal',
        href: rest.facebook,
        external: true,
      },
    (rest.price_range || rest.price_from) && {
      icon: Wallet,
      label: 'Árszint',
      value: rest.price_range || `${rest.price_from} ${rest.currency || 'Ft'}-tól`,
    },
    rest.rating && {
      icon: Star,
      label: 'Értékelés',
      value: rest.reviews_count ? `${rest.rating} (${rest.reviews_count} vélemény)` : `${rest.rating}`,
    },
  ].filter(Boolean);

  const actionsSlot = (
    <>
      {rest.coords && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${rest.coords.lat},${rest.coords.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-gold-light border border-gold/40 hover:opacity-90 transition-opacity text-xs font-semibold shadow-card"
        >
          <Navigation className="w-4 h-4" />
          <span>Útvonal</span>
        </a>
      )}

      {rest.phone && (
        <a
          href={`tel:${rest.phone}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
        >
          <Phone className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>Hívás</span>
        </a>
      )}

      {(rest.website || rest.facebook) && (
        <a
          href={rest.website || rest.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors"
        >
          <Globe className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>{rest.website ? 'Weboldal' : 'Facebook'}</span>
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
        onClick={() => (favorited ? removeFavorite(rest.id) : addFavorite(rest.id))}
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

  const descriptionText = rest.description || rest.shortDescription || rest.details;

  return (
    <>
      <SEO
        title={rest.name}
        description={(rest.description || rest.details || '').split('\n')[0].slice(0, 160) || `${rest.name} – Étterem Kőszegen a visitKőszeg appban.`}
        url={`/gastronomy/${id}`}
        image={imgSrc || undefined}
      />
      {modalImage && (
        <ImageModal src={modalImage} alt={rest.name} onClose={() => setModalImage(null)} />
      )}

      <DetailLayout
        backTo="/gastronomy"
        eyebrow={rest.type || 'Vendéglátás'}
        title={rest.name}
        subtitle={rest.address}
        image={imgSrc}
        imageFit={rest.imageFit === 'contain' ? 'contain' : 'cover'}
        FallbackIcon={UtensilsCrossed}
        badges={badges}
        actionsSlot={actionsSlot}
        infoItems={infoItems}
      >
        {descriptionText && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Az étteremről
            </h2>
            <p className="text-slate-700 dark:text-zinc-300 leading-[1.75] text-[15px] sm:text-base whitespace-pre-wrap font-medium">
              {descriptionText}
            </p>
          </section>
        )}

        {rest.amenities && rest.amenities.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Szolgáltatások
            </h2>
            <div className="flex flex-wrap gap-2">
              {rest.amenities.map((item, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-full bg-surface-light dark:bg-white/5 text-slate-700 dark:text-zinc-200 text-xs font-semibold border border-slate-200/80 dark:border-white/10"
                >
                  {item}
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
                  aria-label={`${rest.name} galéria kép ${idx + 1} nagyítása`}
                  className="min-w-[200px] sm:min-w-[220px] rounded-xl overflow-hidden snap-center border border-slate-200/80 dark:border-white/10 shrink-0 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <SmartMedia
                    src={img}
                    alt={`${rest.name} kép ${idx + 1}`}
                    aspectClass="aspect-[4/3]"
                    imageFit="cover"
                    FallbackIcon={UtensilsCrossed}
                    overlay={false}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {rest.coords && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                <span>Helyszín</span>
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${rest.coords.lat},${rest.coords.lng}`}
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
                title={`${rest.name} térkép`}
                src={`https://www.google.com/maps?q=${rest.coords.lat},${rest.coords.lng}&z=16&output=embed`}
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
