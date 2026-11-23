import React, { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import GastroCard from '../components/GastroCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useFavorites } from '../contexts/FavoritesContext';
import { FaSearch } from 'react-icons/fa';
import { FadeUp } from '../components/AppleMotion';
import SEO from '../components/SEO';
import EditorialPageHeader from '../components/EditorialPageHeader';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

export default function Gastronomy({ restaurants = [], loading }) {
  const { t } = useTranslation('gastronomy');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { isFavorite } = useFavorites();

  const saltRef = useRef(createFairSalt());

  const types = useMemo(() => {
    const base = Array.from(new Set(restaurants.map(r => r.type))).filter(Boolean);
    return ['Minden', 'Kedvenceim', ...base];
  }, [restaurants]);

  const finalList = useMemo(() => {
    const filtered = restaurants.filter(r => {
      const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.type?.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (filterType === 'Kedvenceim') return isFavorite(r.id);
      return filterType === 'all' || filterType === 'Minden' || r.type === filterType;
    });

    return fairOrderItems(filtered, saltRef.current, FEATURED_BY_CATEGORY.restaurants);
  }, [restaurants, filterType, searchTerm, isFavorite]);

  if (loading) {
    return (
      <LoadingSpinner fullScreen={true} label="Vendéglátás betöltése..." />
    );
  }

  return (
    <div className="min-h-screen pb-32 pt-4 px-4">
      <SEO
          title="Éttermek és gasztronómia Kőszegen"
          description="Kőszeg legjobb éttermeinek, borozóinak és kávézóinak listája. Helyi specialitások, Kőszegi bor, asztalfoglalás és ételrendelés egy helyen."
          url="/gastronomy"
          keywords="Kőszeg étterem, Kőszeg bor, kőszegi gasztronómia, Kőszeg kávézó, Kőszeg borozó"
      />
      <div className="max-w-5xl mx-auto">
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Ízek & Borok"
          image="/images/gastro/ibrahim.jpg"
          backTo="/"
          countLabel={`${finalList.length} hely`}
        />

        {/* Search Bar */}
        <div className="mb-4">
          <div className="h-12 p-1.5 rounded-2xl bg-surface-card dark:bg-surface-card-dark backdrop-blur-md border border-slate-200/80 dark:border-white/10 shadow-card flex items-center gap-2 focus-within:ring-2 focus-within:ring-brand/25 dark:focus-within:ring-gold/30 transition-all duration-300">
            <input
              type="search"
              placeholder={t('searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 h-full pl-3 pr-1 bg-transparent text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Keresés"
              className="w-9 h-9 rounded-xl flex items-center justify-center
                       bg-brand text-gold-light border border-gold/30 shadow-card
                       hover:opacity-90 active:scale-95 transition-all flex-shrink-0"
            >
              <FaSearch className="text-xs" />
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2 flex-nowrap scrollbar-hide">
          {types.map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type === 'Minden' ? 'all' : type)}
              className={`
                 flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-transform active:scale-95 border
                 ${(filterType === type || (filterType === 'all' && type === 'Minden'))
                  ? 'bg-brand dark:bg-brand text-gold-light border-gold/30 shadow-card'
                  : 'bg-surface-card dark:bg-surface-card-dark text-gray-600 dark:text-gray-400 border-slate-200/80 dark:border-white/10 hover:bg-gold/10'
                }
               `}
            >
              {type === 'Minden' ? t('all') : type === 'Kedvenceim' ? t('favorites') : type}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {finalList.length > 0 ? (
            finalList.map((restaurant, index) => (
              <FadeUp key={restaurant.id} delay={Math.min(index * 0.03, 0.25)} duration={0.4}>
                <GastroCard
                  restaurant={restaurant}
                />
              </FadeUp>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 opacity-60">
              <p className="text-sm font-semibold text-gray-500">{t('noResults')}</p>
              <button onClick={() => { setFilterType('all'); setSearchTerm('') }} className="mt-2 text-gold-text dark:text-gold-light text-xs font-semibold hover:underline">
                {t('clearFilters')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
