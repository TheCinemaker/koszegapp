import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BedDouble, MapPin, Star } from 'lucide-react';
import { fetchHotels } from '../api';
import { FadeUp } from '../components/AppleMotion';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import EditorialCard from '../components/EditorialCard';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

function cleanDescription(text) {
  if (!text) return '';
  return String(text).replace(/:contentReference\[[^\]]*\]\{[^}]*\}/g, '').trim();
}

export default function Hotels({ hotels: propHotels = [], loading: propLoading = false }) {
  const { t } = useTranslation('hotels');
  const [hotels, setHotels] = useState(propHotels);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(propLoading && propHotels.length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const saltRef = useRef(createFairSalt());

  useEffect(() => {
    if (propHotels.length > 0) {
      setHotels(propHotels);
      setLoading(false);
      return;
    }
    if (propLoading) {
      setLoading(true);
      return;
    }
    setLoading(true);
    fetchHotels()
      .then((data) => setHotels(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propHotels, propLoading]);

  const types = useMemo(() => {
    const base = Array.from(new Set(hotels.map((h) => h.type))).filter(Boolean);
    return ['Minden', ...base.map((type) => type.charAt(0).toUpperCase() + type.slice(1))];
  }, [hotels]);

  const filterOptions = useMemo(
    () =>
      types.map((type) => ({
        id: type === 'Minden' ? 'all' : type,
        label: type === 'Minden' ? t('all') : type,
      })),
    [types, t]
  );

  const filteredHotels = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    const filtered = hotels.filter((hotel) => {
      const matchesSearch =
        !query ||
        (hotel.name || '').toLowerCase().includes(query) ||
        (hotel.address || '').toLowerCase().includes(query) ||
        (hotel.type || '').toLowerCase().includes(query);

      const normalizedType = hotel.type
        ? hotel.type.charAt(0).toUpperCase() + hotel.type.slice(1)
        : '';
      const matchesType =
        filterType === 'all' || filterType === 'Minden' || normalizedType === filterType;

      return matchesSearch && matchesType;
    });
    return fairOrderItems(filtered, saltRef.current, FEATURED_BY_CATEGORY.hotels);
  }, [hotels, searchTerm, filterType]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Szállások betöltése..." />;
  }

  if (error) {
    return (
      <p className="text-rose-500 p-8 text-center bg-surface-card dark:bg-surface-card-dark border border-rose-500/30 m-4 rounded-2xl">
        Hiba: {error}
      </p>
    );
  }

  return (
    <div className="min-h-screen pb-32 pt-4 px-4">
      <SEO
        title="Szállások Kőszegen"
        description="Kőszegi szálláshelyek listája: hotelek, panziók, vendégházak és apartmanok. Foglalj szállást közvetlenül Kőszegen."
        url="/hotels"
        keywords="Kőszeg szállás, Kőszeg hotel, Kőszeg panzió, Kőszeg vendégház"
      />

      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Pihenés Kőszegen"
          image="/images/fo_ter.webp"
          backTo="/"
          countLabel={`${filteredHotels.length} szállás`}
        />

        <EditorialSearchFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder={t('searchPlaceholder')}
          filters={filterOptions}
          activeFilter={filterType}
          onFilterChange={setFilterType}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredHotels.length > 0 ? (
            filteredHotels.map((hotel, index) => {
              const imageSrc = hotel.image
                ? hotel.image.startsWith('/')
                  ? hotel.image
                  : `/images/hotels/${hotel.image}`
                : '';
              const isFeatured = FEATURED_BY_CATEGORY.hotels.includes(String(hotel.id));

              return (
                <FadeUp
                  key={`${hotel.id}-${index}`}
                  delay={Math.min(index * 0.03, 0.25)}
                  duration={0.4}
                >
                  <EditorialCard
                    to={`/hotels/${hotel.id}`}
                    image={imageSrc}
                    imageFit={hotel.imageFit || 'cover'}
                    title={hotel.name}
                    subtitle={cleanDescription(hotel.description || hotel.notes)}
                    badge={hotel.type}
                    featured={isFeatured}
                    FallbackIcon={BedDouble}
                    priority={index < 3}
                    topLeftSlot={
                      hotel.rating ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-dark/80 backdrop-blur-md border border-gold/35 text-[10px] font-bold text-gold-light shadow-sm">
                          <Star className="w-3 h-3 fill-gold-light text-gold-light" />
                          {hotel.rating}
                        </span>
                      ) : null
                    }
                    meta={
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                        <span className="truncate">{hotel.address || 'Kőszeg'}</span>
                      </span>
                    }
                    footerRight={
                      hotel.price_from ? (
                        <span className="text-[11px] font-bold text-brand dark:text-gold-light shrink-0">
                          {hotel.price_from} {hotel.currency || 'EUR'}-tól
                        </span>
                      ) : null
                    }
                  />
                </FadeUp>
              );
            })
          ) : (
            <div className="col-span-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
                <BedDouble className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">{t('noResults')}</p>
              <button
                type="button"
                onClick={() => {
                  setFilterType('all');
                  setSearchTerm('');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-brand text-gold-light text-xs font-semibold border border-gold/30 hover:opacity-90 transition-opacity"
              >
                {t('clearFilters')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
