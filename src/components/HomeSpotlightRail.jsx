import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import GhostImage from './GhostImage';
import { createFairSalt, fairOrderItems, FEATURED_BY_CATEGORY } from '../utils/fairShuffle';

const TABS = [
  { key: 'attractions', label: 'Látnivalók', route: '/attractions', imgPrefix: '/images/' },
  { key: 'restaurants', label: 'Gasztro', route: '/gastronomy', imgPrefix: '/images/gastro/' },
  { key: 'hotels', label: 'Szállás', route: '/hotels', imgPrefix: '/images/hotels/' },
  { key: 'leisure', label: 'Túrák', route: '/leisure', imgPrefix: '/images/leisure/' }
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-text dark:text-gold-light mb-0.5">
            Válogatás
          </p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight">
            Kőszeg felfedezése
          </h2>
        </div>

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
                    : 'bg-surface-card dark:bg-surface-card-dark text-slate-600 dark:text-zinc-300 border-slate-200/80 dark:border-white/10 hover:bg-gold/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <Link
            to={currentTab.route}
            className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-gold-text dark:text-gold-light hover:opacity-80 transition-opacity"
          >
            Mind <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="relative group/rail">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Előző kártyák"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-brand/95 text-gold-light border-2 border-gold/50 shadow-floating hover:opacity-90 active:scale-95 transition-all absolute left-1 sm:-left-3 top-1/2 -translate-y-1/2 z-30"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Következő kártyák"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-brand/95 text-gold-light border-2 border-gold/50 shadow-floating hover:opacity-90 active:scale-95 transition-all absolute right-1 sm:-right-3 top-1/2 -translate-y-1/2 z-30"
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

          return (
            <Link
              key={`${activeTab}-${item.id}`}
              to={`${currentTab.route}/${item.id}`}
              className={`group relative w-[225px] sm:w-[250px] h-[265px] shrink-0 snap-start rounded-2xl overflow-hidden bg-brand-deep border shadow-card hover:shadow-floating transition-all duration-300 ${
                isFeatured ? 'border-gold/60 ring-1 ring-gold/30' : 'border-slate-200/80 dark:border-white/10'
              }`}
            >
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={item.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <GhostImage className="absolute inset-0 w-full h-full opacity-60" />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand-deep/35 to-black/20" />

              <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-wider text-gold-light">
                    {badge}
                  </span>
                  {isFeatured && (
                    <span className="inline-block px-2.5 py-1 rounded-full bg-brand/90 backdrop-blur-md border border-gold/40 text-[10px] font-bold uppercase tracking-wider text-gold-light">
                      Kiemelt
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-white leading-snug line-clamp-2 mb-1 drop-shadow-sm">
                    {item.name}
                  </h3>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-white/80 line-clamp-1">
                      {subtitle}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-white/15 group-hover:bg-gold group-hover:text-brand-deep text-white flex items-center justify-center shrink-0 transition-colors">
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      </div>
    </section>
  );
}
