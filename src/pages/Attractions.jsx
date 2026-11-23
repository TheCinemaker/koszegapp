import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchAttractions } from '../api';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import AttractionsMap from '../components/AttractionsMap';
import AttractionDetailModal from '../components/AttractionDetailModal';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { LocationContext } from '../contexts/LocationContext';
import {
  IoListOutline,
  IoMapOutline,
  IoHeart,
  IoHeartOutline,
  IoSearchOutline,
  IoLocationOutline,
  IoChevronForward
} from 'react-icons/io5';
import { AnimatePresence } from 'framer-motion';
import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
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
      .then(data => {
        setItems(data);
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [attractions, propLoading]);

  useEffect(() => {
    if (items.length === 0) return;
    let availableCategories = ['Minden', ...new Set(items.map(item => item.category))];
    if (favorites.length > 0) {
      if (!availableCategories.includes('Kedvenceim')) {
        availableCategories.splice(1, 0, 'Kedvenceim');
      }
    }
    setCategories(availableCategories);
  }, [items, favorites]);

  const filteredItems = useMemo(() => {
    const filtered = items
      .filter(item => {
        if (selectedCategory === 'Kedvenceim') {
          return isFavorite(item.id);
        }
        return selectedCategory === 'Minden' || item.category === selectedCategory;
      })
      .filter(item => {
        const query = searchQuery.toLowerCase().trim();
        if (query === '') return true;
        const nameMatch = (item.name || '').toLowerCase().includes(query);
        const descriptionMatch = (item.description || '').toLowerCase().includes(query);
        const tagsMatch = item.tags && item.tags.some(tag => (tag || '').toLowerCase().includes(query));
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

    setTimeout(() => {
      if (!location && isLocating) {
        // Optional timeout logic
      }
    }, 10000);
  };

  if (loading) return (
    <LoadingSpinner fullScreen={true} label="Látnivalók betöltése..." />
  );
  if (error) return <p className="text-red-500 p-8 text-center bg-red-50 m-4 rounded-xl">Hiba: {error}</p>;

  return (
    <div className="min-h-screen pb-32 pt-4 px-4 relative text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <SEO
        title="Kőszeg látnivalói és nevezetességei"
        description="Felfedeznivalók Kőszegen: Jurisics-vár, Hősök kapuja, Fő tér, Chernel-kert, Óház-kilátó. Interaktív térkép és részletes leírások."
        url="/attractions"
        keywords="Kőszeg látnivalók, Kőszeg vár, Kőszeg Fő tér, Kőszeg nevezetességek"
      />

      <div className="max-w-5xl mx-auto">
        {/* Editorial Header */}
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Történelmi kincsek"
          image="/images/hosok_tornya.jpg"
          backTo="/"
          countLabel={`${filteredItems.length} helyszín`}
          rightSlot={
            <div className="bg-white/15 backdrop-blur-md p-1 rounded-full border border-white/20 flex gap-1">
              <button
                type="button"
                onClick={() => setView('list')}
                aria-label="Lista nézet"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  view === 'list'
                    ? 'bg-white text-brand-deep shadow-card'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <IoListOutline className="text-sm" />
                <span className="hidden sm:inline">Lista</span>
              </button>
              <button
                type="button"
                onClick={() => setView('map')}
                aria-label="Térkép nézet"
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  view === 'map'
                    ? 'bg-white text-brand-deep shadow-card'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <IoMapOutline className="text-sm" />
                <span className="hidden sm:inline">Térkép</span>
              </button>
            </div>
          }
        />

        {/* Top Controls Area */}
        <FadeUp delay={0.1} className="mb-5">
          {/* Search Bar */}
          <div className="mb-4 group">
            <div className="h-12 p-1.5 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card flex items-center gap-2 focus-within:ring-2 focus-within:ring-brand/25 dark:focus-within:ring-gold/30 transition-all duration-300">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="flex-1 h-full pl-3 pr-1 bg-transparent text-xs sm:text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none font-medium"
              />
              <div className="w-9 h-9 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center shrink-0">
                <IoSearchOutline className="text-base" />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 border ${selectedCategory === category
                  ? 'bg-brand dark:bg-brand text-gold-light border-gold/30 shadow-card'
                  : 'bg-surface-card dark:bg-surface-card-dark text-gray-600 dark:text-gray-400 border-slate-200/80 dark:border-white/10 hover:bg-gold/10'
                  }`}
              >
                {category === 'Minden' ? t('all') : category === 'Kedvenceim' ? t('favorites') : category}
              </button>
            ))}
          </div>
        </FadeUp>

        {locationError && <p className="text-center text-red-500 mb-4 text-sm">{locationError}</p>}

        {view === 'list' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AnimatePresence>
              {filteredItems.length === 0 && !loading && (
                <FadeUp className="col-span-full text-center py-20 opacity-50">
                  <p className="text-xl font-light">{t('noResults')}</p>
                </FadeUp>
              )}
              {filteredItems.map((item, idx) => (
                <FadeUp
                  key={item.id}
                  delay={Math.min(idx * 0.03, 0.25)}
                  duration={0.4}
                  className="group relative"
                >
                  <div className="
                    relative h-full block rounded-2xl overflow-hidden
                    bg-surface-card dark:bg-surface-card-dark
                    backdrop-blur-md
                    border border-slate-200/80 dark:border-white/10
                    shadow-card hover:shadow-floating
                    transition-all duration-500 hover:scale-[1.02] active:scale-[0.99]
                    flex flex-col
                  ">

                    {/* Image Area */}
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 ease-out"
                        onError={(e) => { e.target.onerror = null; e.target.src = '/images/koeszeg_logo_nobg.png'; }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-700" />

                      {/* Category Badge - Solid non-transparent background for high contrast */}
                      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-brand text-gold-light border border-gold/40 text-[10px] font-bold uppercase tracking-widest shadow-card z-20">
                        {item.category}
                      </div>

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          isFavorite(item.id) ? removeFavorite(item.id) : addFavorite(item.id);
                        }}
                        className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white hover:bg-white hover:text-rose-500 transition-all duration-300 shadow-card"
                      >
                        {isFavorite(item.id)
                          ? <IoHeart className="text-xl text-rose-500" />
                          : <IoHeartOutline className="text-xl" />
                        }
                      </button>
                    </div>

                    {/* Content Area */}
                    <div className="p-6 lg:p-8 flex flex-col flex-grow relative">
                      <div className="mb-2 relative z-10">
                        <h3 className="text-xl font-semibold tracking-display text-gray-900 dark:text-white leading-tight mb-1">
                          {item.name}
                        </h3>
                        <div className="h-1 w-12 bg-gold rounded-full opacity-50 group-hover:w-20 transition-all duration-500" />
                      </div>

                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mt-2 mb-6 font-medium leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity">
                        {item.description}
                      </p>

                      <div className="mt-auto pt-4 flex items-center justify-between border-t border-gray-200/50 dark:border-gray-700/50 relative z-10">
                        <a
                          href={`https://www.google.com/maps?q=${item.coordinates.lat},${item.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold uppercase tracking-widest text-gray-400 hover:text-gold-text transition-colors flex items-center gap-1"
                        >
                          <IoLocationOutline className="text-lg" /> {t('mapLink')}
                        </a>

                        <Link
                          to={`/attractions/${item.id}`}
                          className="flex items-center gap-1 text-sm font-semibold tracking-display text-gold-text dark:text-gold-light hover:gap-2 transition-all duration-300"
                        >
                          {t('details')} <IoChevronForward />
                        </Link>
                      </div>
                    </div>

                  </div>
                </FadeUp>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="h-[60vh] rounded-2xl shadow-floating border border-slate-200/80 dark:border-white/10 overflow-hidden relative z-10">
            <AttractionsMap items={filteredItems} onMarkerClick={(id) => setModalAttractionId(id)} onLocateMe={handleLocateMe} userPosition={userPosition} isLocating={isLocating} />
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
