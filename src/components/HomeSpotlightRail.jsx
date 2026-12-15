import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Bed, Compass, Landmark, Utensils } from 'lucide-react';
import SmartMedia from './SmartMedia';
import SeasonalCornerAccent from './SeasonalCornerAccent';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

const TABS = [
  { key: 'attractions', label: 'Látnivalók', route: '/attractions', imgPrefix: '/images/', icon: Landmark },
  { key: 'restaurants', label: 'Gasztro', route: '/gastronomy', imgPrefix: '/images/gastro/', icon: Utensils },
  { key: 'hotels', label: 'Szállás', route: '/hotels', imgPrefix: '/images/hotels/', icon: Bed },
  { key: 'leisure', label: 'Túrák', route: '/leisure', imgPrefix: '/images/leisure/', icon: Compass }
];

function resolveItemImage(item, prefix) {
  if (!item?.image) return null;
  if (item.image.startsWith('/')) return item.image;
  return `${prefix}${item.image}`;
}

export default function HomeSpotlightRail({ appData }) {
  const [activeTab, setActiveTab] = useState('attractions');
  const saltRef = useRef(createFairSalt());
  const railRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const currentTab = TABS.find(t => t.key === activeTab) || TABS[0];
  const featuredIds = FEATURED_BY_CATEGORY[activeTab] || [];

  const items = useMemo(() => {
    const raw = Array.isArray(appData?.[activeTab]) ? appData[activeTab] : [];
    return fairOrderItems(raw, `${saltRef.current}:${activeTab}`, featuredIds).slice(0, 8);
  }, [appData, activeTab, featuredIds]);

  const updateScrollButtons = () => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    if (railRef.current) {
      railRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
    const raf = requestAnimationFrame(updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [activeTab, items.length]);

  const scrollRail = (dir) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.72), behavior: 'smooth' });
  };

  if (appData?.loading) {
    return (
      <section aria-label="Kőszeg legjava" className="min-h-[336px]">
        <div className="h-8 w-52 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] mb-4" />
        <div className="flex gap-3 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-[225px] sm:w-[250px] h-[270px] shrink-0 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/[0.08]" />
          ))}
        </div>
      </section>
    );
  }

  if (!appData || (
    (!appData.attractions || appData.attractions.length === 0) &&
    (!appData.restaurants || appData.restaurants.length === 0) &&
    (!appData.hotels || appData.hotels.length === 0) &&
    (!appData.leisure || appData.leisure.length === 0)
  )) {
    return null;
  }

  return (
    <section aria-label="Kőszeg legjava">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight">
          Kőszeg felfedezése
        </h2>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
          {TABS.map(tab => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  active
                    ? 'bg-brand text-gold-light border-gold/40 shadow-card'
                    : 'bg-surface-card dark:bg-surface-card-dark text-slate-700 dark:text-zinc-300 border-slate-200/90 dark:border-white/[0.08] hover:border-gold/40'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <Link
            to={currentTab.route}
            className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-brand dark:text-gold-light hover:opacity-80 transition-opacity"
          >
            Összes <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="relative group/rail">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Előző kártyák"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-surface-card/95 dark:bg-[#1a1c22]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-white/20 shadow-floating hover:border-gold/50 active:scale-95 transition-all absolute left-1 sm:-left-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Következő kártyák"
            className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-surface-card/95 dark:bg-[#1a1c22]/95 text-slate-900 dark:text-white border border-slate-200 dark:border-white/20 shadow-floating hover:border-gold/50 active:scale-95 transition-all absolute right-1 sm:-right-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

      <div
        ref={railRef}
        onScroll={updateScrollButtons}
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-hide"
      >
        {items.map((item) => {
          const imgSrc = resolveItemImage(item, currentTab.imgPrefix);
          const subtitle = item.address || item.location || item.category || item.type || 'Kőszeg';
          const badge = item.type || item.category || currentTab.label;
          const isFeatured = featuredIds.includes(String(item.id));
          const FallbackIcon = currentTab.icon;

          return (
            <Link
              key={`${activeTab}-${item.id}`}
              to={`${currentTab.route}/${item.id}`}
              className={`group w-[225px] sm:w-[250px] shrink-0 snap-start rounded-2xl overflow-hidden bg-surface-card dark:bg-surface-card-dark border shadow-card hover:shadow-floating transition-all duration-300 hover:-translate-y-0.5 flex flex-col ${
                isFeatured ? 'border-gold/50 ring-1 ring-gold/25' : 'border-slate-200/90 dark:border-white/[0.08] hover:border-gold/45'
              }`}
            >
              <SmartMedia
                src={imgSrc}
                alt={item.name}
                imageFit={item.imageFit === 'contain' ? 'contain' : 'cover'}
                aspectClass="h-[195px]"
                fallbackTitle={item.name}
                FallbackIcon={FallbackIcon}
                overlay={item.imageFit !== 'contain'}
                imgClassName="group-hover:scale-105"
              >
                <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-black/70 sm:backdrop-blur-md border border-white/15 text-[10px] font-semibold uppercase tracking-wider text-white truncate max-w-[140px]">
                    {badge}
                  </span>
                  {isFeatured && (
                    <span className="inline-block px-2.5 py-1 rounded-full bg-brand/95 sm:backdrop-blur-md border border-gold/45 text-[10px] font-semibold uppercase tracking-wider text-gold-light shrink-0">
                      Kiemelt
                    </span>
                  )}
                </div>
              </SmartMedia>

              <div className="relative p-3.5 flex-1 flex flex-col justify-between gap-1.5">
                <SeasonalCornerAccent position="top-right" />
                <h3 className="pr-8 text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-1">
                  {subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      </div>
    </section>
  );
}
