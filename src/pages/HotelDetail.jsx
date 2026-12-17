import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BedDouble,
  MapPin,
  Phone,
  Globe,
  Navigation,
  Share2,
  Heart,
  Mail,
  Images,
  Star,
  Wallet,
  Info,
  Bike,
  X,
  Check,
  ArrowRight,
} from 'lucide-react';
import { fetchHotels } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import DetailLayout from '../components/DetailLayout';
import SmartMedia from '../components/SmartMedia';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';

function resolveImage(img, prefix = '/images/hotels/') {
  if (!img || typeof img !== 'string') return null;
  const trimmed = img.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `${prefix}${trimmed}`;
}

function stripEmojis(text) {
  if (!text || typeof text !== 'string') return text;
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s{2,}/g, ' ').trim();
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

export default function HotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalImage, setModalImage] = useState(null);
  const [copied, setCopied] = useState(false);

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    fetchHotels()
      .then((data) => {
        const found = data.find((h) => String(h.id) === id);
        if (!found) setError('Nem található ilyen szálláshely.');
        else setHotel(found);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const favorited = useMemo(() => (hotel ? isFavorite(hotel.id) : false), [hotel, isFavorite]);

  const handleShare = async () => {
    if (navigator.share && hotel) {
      try {
        await navigator.share({
          title: hotel.name,
          text: hotel.description || hotel.shortDescription,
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

  if (loading) return <LoadingSpinner fullScreen={true} label="Szálláshely betöltése..." />;

  if (error || !hotel) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-surface-light dark:bg-surface-dark">
        <p className="text-rose-600 dark:text-rose-400 mb-6 text-lg font-bold">
          Hiba: {error || 'A szállás nem található.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('/hotels')}
          className="px-6 py-3 bg-brand text-gold-light rounded-xl font-semibold shadow-card border border-gold/40 hover:opacity-90 transition-opacity"
        >
          Vissza a szállásokhoz
        </button>
      </div>
    );
  }

  const imgSrc = resolveImage(hotel.image, '/images/hotels/');
  const galleryImages = Array.isArray(hotel.gallery)
    ? hotel.gallery.map((g) => resolveImage(g, '/images/hotels/')).filter(Boolean)
    : [];

  const badges = [
    hotel.type || 'Szállás',
    ...(hotel.stars ? [`${hotel.stars} csillag`] : []),
    ...(hotel.open_all_year ? ['Egész évben nyitva'] : []),
  ];

  const infoItems = [
    hotel.address && {
      icon: MapPin,
      label: 'Cím',
      value: hotel.address,
    },
    hotel.phone && {
      icon: Phone,
      label: 'Telefon',
      value: hotel.phone,
      href: `tel:${hotel.phone}`,
    },
    hotel.email && {
      icon: Mail,
      label: 'E-mail',
      value: hotel.email,
      href: `mailto:${hotel.email}`,
    },
    hotel.website && {
      icon: Globe,
      label: 'Weboldal',
      value: hotel.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''),
      href: hotel.website,
      external: true,
    },
    hotel.price_from && {
      icon: Wallet,
      label: 'Ár',
      value: `${hotel.price_from} ${hotel.currency || 'EUR'}-tól / éj`,
    },
    hotel.rating && {
      icon: Star,
      label: 'Értékelés',
      value: hotel.reviews_count
        ? `${hotel.rating} / 10 (${hotel.reviews_count} értékelés)`
        : `${hotel.rating} / 10`,
    },
  ].filter(Boolean);

  const primaryActionClass =
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-gold-light border border-gold/40 hover:opacity-90 transition-opacity text-xs font-semibold shadow-card';
  const secondaryActionClass =
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-card dark:bg-white/5 border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/10 text-slate-800 dark:text-zinc-100 text-xs font-semibold transition-colors';

  const actionsSlot = (
    <>
      {hotel.bookingUrl && (
        <a
          href={hotel.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={primaryActionClass}
        >
          <BedDouble className="w-4 h-4" />
          <span>Foglalás a Booking.com-on</span>
        </a>
      )}

      {hotel.coords && (
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${hotel.coords.lat},${hotel.coords.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className={hotel.bookingUrl ? secondaryActionClass : primaryActionClass}
        >
          <Navigation className={`w-4 h-4 ${hotel.bookingUrl ? 'text-gold-text dark:text-gold-light' : ''}`} />
          <span>Útvonal</span>
        </a>
      )}

      {hotel.phone && (
        <a href={`tel:${hotel.phone}`} className={secondaryActionClass}>
          <Phone className="w-4 h-4 text-gold-text dark:text-gold-light" />
          <span>Hívás</span>
        </a>
      )}

      {hotel.website && (
        <a
          href={hotel.website}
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
        onClick={() => (favorited ? removeFavorite(hotel.id) : addFavorite(hotel.id))}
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

  const descriptionText = hotel.description || hotel.shortDescription;

  return (
    <>
      <SEO
        title={hotel.name}
        description={(descriptionText || '').split('\n')[0].slice(0, 160) || `${hotel.name} – Szállás Kőszegen a visitKőszeg appban.`}
        url={`/hotels/${id}`}
        image={imgSrc || undefined}
      />
      {modalImage && (
        <ImageModal src={modalImage} alt={hotel.name} onClose={() => setModalImage(null)} />
      )}

      <DetailLayout
        backTo="/hotels"
        eyebrow={hotel.type || 'Szállás'}
        title={hotel.name}
        subtitle={hotel.address}
        image={imgSrc}
        imageFit={hotel.imageFit === 'contain' ? 'contain' : 'cover'}
        FallbackIcon={BedDouble}
        badges={badges}
        actionsSlot={actionsSlot}
        infoItems={infoItems}
      >
        {descriptionText && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              A szállásról
            </h2>
            <p className="text-slate-700 dark:text-zinc-300 leading-[1.75] text-[15px] sm:text-base whitespace-pre-wrap font-medium">
              {descriptionText}
            </p>
          </section>
        )}

        {hotel.notes && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-gold/30 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Hasznos tudnivaló</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-zinc-200 font-medium leading-relaxed">
              {hotel.notes}
            </p>
          </section>
        )}

        {hotel.bike_rental_prices && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-gold/30 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-2 flex items-center gap-2">
              <Bike className="w-4 h-4" />
              <span>Kerékpárbérlés</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-zinc-200 font-medium leading-relaxed">
              {stripEmojis(hotel.bike_rental_prices)}
            </p>
          </section>
        )}

        {hotel.amenities && hotel.amenities.length > 0 && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light mb-3">
              Szolgáltatások
            </h2>
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.map((item, idx) => (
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
                  aria-label={`${hotel.name} galéria kép ${idx + 1} nagyítása`}
                  className="min-w-[200px] sm:min-w-[220px] rounded-xl overflow-hidden snap-center border border-slate-200/80 dark:border-white/10 shrink-0 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-gold"
                >
                  <SmartMedia
                    src={img}
                    alt={`${hotel.name} kép ${idx + 1}`}
                    aspectClass="aspect-[4/3]"
                    imageFit="cover"
                    FallbackIcon={BedDouble}
                    overlay={false}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {hotel.coords && (
          <section className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-text dark:text-gold-light flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                <span>Helyszín</span>
              </h2>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${hotel.coords.lat},${hotel.coords.lng}`}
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
                title={`${hotel.name} térkép`}
                src={`https://www.google.com/maps?q=${hotel.coords.lat},${hotel.coords.lng}&z=16&output=embed`}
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
