import React, { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { UtensilsCrossed } from 'lucide-react';
import GastroCard from '../components/GastroCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useFavorites } from '../contexts/FavoritesContext';
import { FadeUp } from '../components/AppleMotion';
import SEO from '../components/SEO';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

export default function Gastronomy({ restaurants = [], loading }) {
  const { t } = useTranslation('gastronomy');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { isFavorite } = useFavorites();

  const saltRef = useRef(createFairSalt());

  const types = useMemo(() => {
    const base = Array.from(new Set(restaurants.map((r) => r.type))).filter(Boolean);
    return ['Minden', 'Kedvenceim', ...base];
  }, [restaurants]);

  const filterOptions = useMemo(
    () =>
      types.map((type) => ({
        id: type === 'Minden' ? 'all' : type,
        label: type === 'Minden' ? t('all') : type === 'Kedvenceim' ? t('favorites') : type,
      })),
    [types, t]
  );

  const finalList = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    const filtered = restaurants.filter((r) => {
      const matchesSearch =
        !query ||
        (r.name || '').toLowerCase().includes(query) ||
        (r.type || '').toLowerCase().includes(query) ||
        (r.address || '').toLowerCase().includes(query);
      if (!matchesSearch) return false;

      if (filterType === 'Kedvenceim') return isFavorite(r.id);
      return filterType === 'all' || filterType === 'Minden' || r.type === filterType;
    });

    return fairOrderItems(filtered, saltRef.current, FEATURED_BY_CATEGORY.restaurants);
  }, [restaurants, filterType, searchTerm, isFavorite]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Vendéglátás betöltése..." />;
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
          image="/images/gastro/toth.webp"
          backTo="/"
          countLabel={`${finalList.length} hely`}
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
          {finalList.length > 0 ? (
            finalList.map((restaurant, index) => (
              <FadeUp key={restaurant.id} delay={Math.min(index * 0.03, 0.25)} duration={0.4}>
                <GastroCard restaurant={restaurant} priority={index < 3} />
              </FadeUp>
            ))
          ) : (
            <div className="col-span-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
                <UtensilsCrossed className="w-5 h-5" />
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
