import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Landmark, List, Map as MapIcon, MapPin } from 'lucide-react';
import { fetchAttractions } from '../api';
import LoadingSpinner from '../components/LoadingSpinner';
import AttractionsMap from '../components/AttractionsMap';
import AttractionDetailModal from '../components/AttractionDetailModal';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { LocationContext } from '../contexts/LocationContext';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import EditorialCard from '../components/EditorialCard';
import SEO from '../components/SEO';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

export default function Attractions({ attractions = [], loading: propLoading = false }) {
  const { t } = useTranslation('attractions');
  const [items, setItems] = useState(attractions);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(propLoading && attractions.length === 0);
  const [categories, setCategories] = useState(['Minden']);
  const [selectedCategory, setSelectedCategory] = useState('Minden');
  const [view, setView] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalAttractionId, setModalAttractionId] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const saltRef = useRef(createFairSalt());

  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    if (attractions.length > 0) {
      setItems(attractions);
      setLoading(false);
      return;
    }
    if (propLoading) {
      setLoading(true);
      return;
    }
    setLoading(true);
    fetchAttractions()
      .then((data) => setItems(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [attractions, propLoading]);

  useEffect(() => {
    if (items.length === 0) return;
    const availableCategories = ['Minden', ...new Set(items.map((item) => item.category).filter(Boolean))];
    if (favorites.length > 0 && !availableCategories.includes('Kedvenceim')) {
      availableCategories.splice(1, 0, 'Kedvenceim');
    }
    setCategories(availableCategories);
  }, [items, favorites]);

  const filterOptions = useMemo(
    () =>
      categories.map((category) => ({
        id: category,
        label:
          category === 'Minden'
            ? t('all')
            : category === 'Kedvenceim'
              ? t('favorites')
              : category,
      })),
    [categories, t]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    const filtered = items
      .filter((item) => {
        if (selectedCategory === 'Kedvenceim') {
          return isFavorite(item.id);
        }
        return selectedCategory === 'Minden' || item.category === selectedCategory;
      })
      .filter((item) => {
        if (query === '') return true;
        const nameMatch = (item.name || '').toLowerCase().includes(query);
        const descriptionMatch = (item.description || '').toLowerCase().includes(query);
        const tagsMatch =
          item.tags && item.tags.some((tag) => (tag || '').toLowerCase().includes(query));
        return nameMatch || descriptionMatch || tagsMatch;
      });
    return fairOrderItems(filtered, saltRef.current, FEATURED_BY_CATEGORY.attractions);
  }, [items, selectedCategory, searchQuery, isFavorite]);

  const { location, requestLocation } = React.useContext(LocationContext);

  useEffect(() => {
    if (location) {
      setUserPosition([location.lat, location.lng]);
      setIsLocating(false);
    }
  }, [location]);

  const handleLocateMe = () => {
    setIsLocating(true);
    setLocationError('');
    requestLocation();
  };

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Látnivalók betöltése..." />;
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
        title="Kőszeg látnivalói és nevezetességei"
        description="Felfedeznivalók Kőszegen: Jurisics-vár, Hősök kapuja, Fő tér, Chernel-kert, Óház-kilátó. Interaktív térkép és részletes leírások."
        url="/attractions"
        keywords="Kőszeg látnivalók, Kőszeg vár, Kőszeg Fő tér, Kőszeg nevezetességek"
      />

      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Történelmi kincsek"
          image="/images/hosok_tornya.webp"
          backTo="/"
          countLabel={`${filteredItems.length} helyszín`}
          rightSlot={
            <div className="bg-white/15 backdrop-blur-md p-1 rounded-full border border-white/20 flex gap-1">
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="Lista nézet"
                aria-pressed={view === 'list'}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  view === 'list'
                    ? 'bg-white text-brand-deep shadow-card'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lista</span>
              </button>
              <button
                type="button"
                onClick={() => setView('map')}
                aria-label="Térkép nézet"
                aria-pressed={view === 'map'}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  view === 'map'
                    ? 'bg-white text-brand-deep shadow-card'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Térkép</span>
              </button>
            </div>
          }
        />

        <EditorialSearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={t('searchPlaceholder')}
          filters={filterOptions}
          activeFilter={selectedCategory}
          onFilterChange={setSelectedCategory}
        />

        {locationError && (
          <p className="text-center text-rose-500 mb-4 text-sm font-medium">{locationError}</p>
        )}

        {view === 'list' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredItems.length === 0 ? (
              <div className="col-span-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
                <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
                  <Landmark className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">{t('noResults')}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Minden');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-4 py-2 rounded-xl bg-brand text-gold-light text-xs font-semibold border border-gold/30 hover:opacity-90 transition-opacity"
                >
                  Szűrők törlése
                </button>
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const fav = isFavorite(item.id);
                const isFeatured = FEATURED_BY_CATEGORY.attractions.includes(String(item.id));
                return (
                  <FadeUp key={item.id} delay={Math.min(idx * 0.03, 0.25)} duration={0.4}>
                    <EditorialCard
                      to={`/attractions/${item.id}`}
                      image={item.image}
                      imageFit={item.imageFit || 'cover'}
                      title={item.name}
                      subtitle={item.description}
                      badge={item.category}
                      featured={isFeatured}
                      isFavorite={fav}
                      onToggleFavorite={() => (fav ? removeFavorite(item.id) : addFavorite(item.id))}
                      FallbackIcon={Landmark}
                      priority={idx < 3}
                      meta={
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                          <span className="truncate">{item.location || item.address || 'Kőszeg'}</span>
                        </span>
                      }
                    />
                  </FadeUp>
                );
              })
            )}
          </div>
        ) : (
          <div className="h-[60vh] rounded-2xl shadow-floating border border-slate-200/80 dark:border-white/10 overflow-hidden relative z-10">
            <AttractionsMap
              items={filteredItems}
              onMarkerClick={(id) => setModalAttractionId(id)}
              onLocateMe={handleLocateMe}
              userPosition={userPosition}
              isLocating={isLocating}
            />
          </div>
        )}

        {modalAttractionId && (
          <AttractionDetailModal
            attractionId={modalAttractionId}
            onClose={() => setModalAttractionId(null)}
            isFavorite={isFavorite}
            addFavorite={addFavorite}
            removeFavorite={removeFavorite}
          />
        )}
      </div>
    </div>
  );
}
