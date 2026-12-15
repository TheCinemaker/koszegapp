import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, MapPin, Route, Trees } from 'lucide-react';
import { fetchLeisure } from '../api';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { FadeUp } from '../components/AppleMotion';
import SEO from '../components/SEO';
import LoadingSpinner from '../components/LoadingSpinner';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import EditorialCard from '../components/EditorialCard';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

export default function Leisure({ leisure: propLeisure = [], loading: propLoading = false }) {
  const { t } = useTranslation('leisure');
  const [list, setList] = useState(propLeisure);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(propLoading && propLeisure.length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const saltRef = useRef(createFairSalt());

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    if (propLeisure.length > 0) {
      setList(propLeisure);
      setLoading(false);
      return;
    }
    if (propLoading) {
      setLoading(true);
      return;
    }
    setLoading(true);
    fetchLeisure()
      .then((data) => setList(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propLeisure, propLoading]);

  const types = useMemo(() => {
    const base = Array.from(new Set(list.map((item) => item.category || 'Egyéb'))).filter(Boolean);
    const sortedBase = base.sort((a, b) => {
      if (a.toLowerCase().includes('alpannonia')) return -1;
      if (b.toLowerCase().includes('alpannonia')) return 1;
      return a.localeCompare(b, 'hu');
    });
    return ['Minden', 'Kedvenceim', ...sortedBase];
  }, [list]);

  const filterOptions = useMemo(
    () =>
      types.map((type) => ({
        id: type === 'Minden' ? 'all' : type,
        label:
          type === 'Minden'
            ? t('all')
            : type === 'Kedvenceim'
              ? t('favorites')
              : type,
      })),
    [types, t]
  );

  const filteredList = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    const filtered = list.filter((item) => {
      const matchesSearch =
        !query ||
        (item.name || '').toLowerCase().includes(query) ||
        (item.shortDescription || '').toLowerCase().includes(query) ||
        (item.location || '').toLowerCase().includes(query);

      const itemCategory = item.category || 'Egyéb';

      let matchesType = true;
      if (filterType === 'Kedvenceim') {
        matchesType = isFavorite(item.id);
      } else {
        matchesType =
          filterType === 'all' || filterType === 'Minden' || itemCategory === filterType;
      }

      return matchesSearch && matchesType;
    });
    return fairOrderItems(filtered, saltRef.current, FEATURED_BY_CATEGORY.leisure);
  }, [list, searchTerm, filterType, isFavorite]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Szabadidő betöltése..." />;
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
        title="Szabadidő és aktív kikapcsolódás Kőszegen"
        description="Túraútvonalak, tanösvények, Alpannonia túrák, kerékpárutak és aktív pihenés Kőszegen."
        url="/leisure"
        keywords="Kőszeg túra, Kőszeg kirándulás, Alpannonia Kőszeg, Kőszeg szabadidő"
      />

      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Alpokalja & Természet"
          image="/images/leisure/irottko.webp"
          backTo="/"
          countLabel={`${filteredList.length} útvonal`}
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
          {filteredList.length > 0 ? (
            filteredList.map((item, index) => {
              const fav = isFavorite(item.id);
              const isFeatured = FEATURED_BY_CATEGORY.leisure.includes(String(item.id));
              const imageSrc = item.image
                ? item.image.startsWith('/')
                  ? item.image
                  : `/images/leisure/${item.image}`
                : '';
              const isAlpannonia = item.category?.toLowerCase().includes('alpannonia');

              return (
                <FadeUp
                  key={`${item.id}-${index}`}
                  delay={Math.min(index * 0.03, 0.25)}
                  duration={0.4}
                >
                  <EditorialCard
                    to={`/leisure/${item.id}`}
                    image={imageSrc}
                    imageFit={item.imageFit || 'cover'}
                    title={item.name}
                    subtitle={item.shortDescription || item.description}
                    badge={item.category || t('defaultCategory')}
                    featured={isFeatured}
                    isFavorite={fav}
                    onToggleFavorite={() => (fav ? removeFavorite(item.id) : addFavorite(item.id))}
                    FallbackIcon={Trees}
                    priority={index < 3}
                    topLeftSlot={
                      <>
                        {isAlpannonia && (
                          <img
                            src={`/images/leisure/${
                              item.category.toLowerCase().includes('hard')
                                ? 'alpannonia-hard-index10.jpg'
                                : 'alpannonia-light-index9.jpg'
                            }`}
                            alt="Alpannonia index"
                            loading="lazy"
                            decoding="async"
                            className="w-7 h-7 rounded-full border border-white/40 shadow-card object-cover shrink-0"
                          />
                        )}
                        {item.lengthKm && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-dark/80 backdrop-blur-md border border-gold/35 text-[10px] font-bold text-gold-light shadow-sm">
                            <Route className="w-3 h-3" />
                            {item.lengthKm} km
                          </span>
                        )}
                      </>
                    }
                    meta={
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                        <span className="truncate">
                          {item.location || (item.lengthKm ? `${item.lengthKm} km túra` : 'Kőszegi-hegység')}
                        </span>
                      </span>
                    }
                    footerRight={
                      item.external ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gold/20 text-gold-text dark:text-gold-light border border-gold/35 text-[10px] font-bold uppercase tracking-wider shrink-0">
                          Külső oldal
                          <ExternalLink className="w-3 h-3" />
                        </span>
                      ) : undefined
                    }
                  />
                </FadeUp>
              );
            })
          ) : (
            <div className="col-span-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
                <Trees className="w-5 h-5" />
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
