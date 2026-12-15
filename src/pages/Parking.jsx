import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Car, ChevronRight, Map as MapIcon, MapPin } from 'lucide-react';
import { fetchParking } from '../api';
import { isParkingPaidNow } from '../utils/parkingUtils';
import { FadeUp } from '../components/AppleMotion';
import SMSParkingCard from '../components/SMSParkingCard';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';
import EditorialPageHeader from '../components/EditorialPageHeader';
import EditorialSearchFilter from '../components/EditorialSearchFilter';
import EditorialCard from '../components/EditorialCard';

export default function Parking({ parking: propParking = [], loading: propLoading = false }) {
  const { t } = useTranslation('parking');
  const [parkingSpots, setParkingSpots] = useState(propParking);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(propLoading && propParking.length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (propParking.length > 0) {
      setParkingSpots(propParking);
      setLoading(false);
      return;
    }
    if (propLoading) {
      setLoading(true);
      return;
    }
    setLoading(true);
    fetchParking()
      .then((data) => setParkingSpots(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [propParking, propLoading]);

  const filterOptions = useMemo(
    () => [
      { id: 'all', label: t('all') },
      { id: 'paid', label: t('paid') },
      { id: 'free', label: t('free') },
    ],
    [t]
  );

  const filteredSpots = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();
    return parkingSpots.filter((spot) => {
      const isPaid = Boolean(isParkingPaidNow(spot.hours));
      if (statusFilter === 'paid' && !isPaid) return false;
      if (statusFilter === 'free' && isPaid) return false;

      if (!query) return true;
      const zonesMatch =
        Array.isArray(spot.zones) &&
        spot.zones.some((z) => String(z).toLowerCase().includes(query));
      return (
        (spot.name || '').toLowerCase().includes(query) ||
        (spot.address || '').toLowerCase().includes(query) ||
        (spot.price || '').toLowerCase().includes(query) ||
        zonesMatch
      );
    });
  }, [parkingSpots, searchTerm, statusFilter]);

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Parkolási adatok betöltése..." />;
  }

  if (error) {
    return (
      <p className="text-rose-500 p-8 text-center bg-surface-card dark:bg-surface-card-dark border border-rose-500/30 m-4 rounded-2xl">
        Hiba: {error}
      </p>
    );
  }

  const isPaidNow = isParkingPaidNow(parkingSpots[0]?.hours);
  const statusLabel =
    isPaidNow === null ? undefined : `Jelenleg: ${isPaidNow ? t('paid') : t('free')}`;

  return (
    <div className="min-h-screen pb-32 pt-4 px-4 relative text-slate-900 dark:text-zinc-100 transition-colors duration-300">
      <SEO
        title="Parkolás Kőszegen"
        description="Parkolóhelyek, zónák, díjak és SMS parkolási információk Kőszegen."
        url="/parking"
        keywords="Kőszeg parkolás, Kőszeg parkoló, SMS parkolás Kőszeg"
      />

      <div className="max-w-5xl mx-auto relative z-10">
        <EditorialPageHeader
          title={t('title')}
          eyebrow="Közlekedés"
          image="/images/jurisics_var.webp"
          backTo="/"
          countLabel={statusLabel}
          rightSlot={
            <Link
              to="/parking-map"
              className="h-10 px-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95"
            >
              <MapIcon className="w-4 h-4" />
              <span>Térkép</span>
            </Link>
          }
        />

        <FadeUp delay={0.05} className="mb-6">
          <SMSParkingCard />
        </FadeUp>

        <EditorialSearchFilter
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder={t('searchPlaceholder')}
          filters={filterOptions}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSpots.length > 0 ? (
            filteredSpots.map((spot, index) => {
              const isPaid = Boolean(isParkingPaidNow(spot.hours));
              const imageSrc = spot.image
                ? spot.image.startsWith('/')
                  ? spot.image
                  : `/images/parking/${spot.image}`
                : '';

              return (
                <FadeUp
                  key={`${spot.id}-${index}`}
                  delay={Math.min(index * 0.04, 0.2)}
                  duration={0.4}
                >
                  <EditorialCard
                    to={`/parking/${spot.id}`}
                    image={imageSrc}
                    imageFit={spot.imageFit || 'cover'}
                    title={spot.name}
                    subtitle={spot.price || spot.hours}
                    FallbackIcon={Car}
                    priority={index < 3}
                    topLeftSlot={
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-md ${
                          isPaid
                            ? 'bg-rose-600/90 text-white border-rose-300/30'
                            : 'bg-emerald-600/90 text-white border-emerald-300/30'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        {isPaid ? t('paid') : t('free')}
                      </span>
                    }
                    meta={
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                        <span className="truncate">{spot.address || 'Kőszeg'}</span>
                      </span>
                    }
                    footerRight={
                      <div className="flex items-center gap-2 shrink-0">
                        {spot.capacity && (
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-300">
                            {spot.capacity} {t('spots')}
                          </span>
                        )}
                        <span className="w-7 h-7 rounded-full bg-brand/10 dark:bg-white/10 text-brand dark:text-gold-light group-hover:bg-brand group-hover:text-gold-light flex items-center justify-center shrink-0 transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    }
                  />
                </FadeUp>
              );
            })
          ) : (
            <div className="col-span-full rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 py-16 px-6 text-center shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand/10 dark:bg-gold/15 border border-gold/25 flex items-center justify-center text-brand dark:text-gold-light mx-auto mb-3">
                <Car className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-zinc-200">{t('noResults')}</p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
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
