import React, { useMemo, useState, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { toIsoDate } from '../utils/dateLite';
import SearchBar from '../components/SearchBar';
import { isParkingPaidNow } from '../utils/parkingUtils';
import {
  Calendar,
  Map,
  Utensils,
  Footprints,
  Bed,
  Car,
  Info,
  ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import LiveHero from '../components/LiveHero';
import NearbyDiscoveryCard from '../components/NearbyDiscoveryCard';
import HomeEventsRail from '../components/HomeEventsRail';
import HomeSpotlightRail from '../components/HomeSpotlightRail';
import SEO from '../components/SEO';
import SeasonalCornerAccent from '../components/SeasonalCornerAccent';
import { lazyWithRetry } from '../utils/lazyWithRetry';

const ZahiraVideoModal = lazyWithRetry(() => import('../components/ZahiraVideoModal'));

function getLiveBadges(appData) {
  const badges = {};

  if (Array.isArray(appData?.parking) && appData.parking.length > 0) {
    const isPaid = isParkingPaidNow(appData.parking[0]?.hours);
    if (isPaid === false) {
      badges['/parking'] = { type: 'live', text: 'Most ingyenes' };
    } else if (isPaid === true) {
      badges['/parking'] = { type: 'count', text: 'Most fizetős' };
    }
  }

  const events = appData?.events;
  if (Array.isArray(events)) {
    const todayStr = toIsoDate(new Date());
    const todayCount = events.filter((e) => e?.date === todayStr).length;
    if (todayCount > 0) {
      badges['/events'] = { type: 'live', text: `Ma ${todayCount} program` };
    } else {
      const upcomingCount = events.filter((e) => e?.date && e.date > todayStr).length;
      if (upcomingCount > 0) {
        badges['/events'] = { type: 'count', text: `${upcomingCount} program` };
      }
    }
  }

  if (Array.isArray(appData?.attractions) && appData.attractions.length > 0) {
    badges['/attractions'] = { type: 'count', text: `${appData.attractions.length} hely` };
  }
  if (Array.isArray(appData?.restaurants) && appData.restaurants.length > 0) {
    badges['/gastronomy'] = { type: 'count', text: `${appData.restaurants.length} hely` };
  }
  if (Array.isArray(appData?.hotels) && appData.hotels.length > 0) {
    badges['/hotels'] = { type: 'count', text: `${appData.hotels.length} szállás` };
  }
  if (Array.isArray(appData?.leisure) && appData.leisure.length > 0) {
    badges['/leisure'] = { type: 'count', text: `${appData.leisure.length} túra` };
  }

  return badges;
}

function LiveBadge({ badge, featured }) {
  if (!badge) return null;
  const isLive = badge.type === 'live';

  return (
    <span
      className={`
        absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full
        text-[10px] font-semibold uppercase tracking-wider border
        ${isLive
          ? 'bg-emerald-700 text-white border-emerald-500/40'
          : featured
            ? 'bg-white/10 text-gold-light border-gold/35'
            : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 border-slate-200/80 dark:border-white/[0.08]'}
      `}
    >
      {isLive && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
      {badge.text}
    </span>
  );
}

export default function Home({ appData, weather }) {
  const { t } = useTranslation('home');
  const [showZahiraVideo, setShowZahiraVideo] = useState(false);

  const liveBadges = useMemo(() => getLiveBadges(appData), [appData]);

  const sections = [
    {
      to: '/events',
      label: t('sections.events.label'),
      desc: t('sections.events.desc'),
      icon: Calendar,
      featured: true,
      span: 'col-span-2 sm:col-span-2',
      delay: 0.05
    },
    {
      to: '/surrounding-events',
      label: t('sections.surroundingEvents.label') || 'Hegyaljai programok',
      desc: t('sections.surroundingEvents.desc') || 'Közeli települések rendezvényei',
      icon: Calendar,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.07
    },
    {
      to: '/attractions',
      label: t('sections.attractions.label'),
      desc: t('sections.attractions.desc'),
      icon: Map,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.09
    },
    {
      to: '/gastronomy',
      label: t('sections.food.label'),
      desc: t('sections.food.desc'),
      icon: Utensils,
      span: 'col-span-2 sm:col-span-2',
      delay: 0.11
    },
    {
      to: '/hotels',
      label: t('sections.hotels.label'),
      desc: t('sections.hotels.desc'),
      icon: Bed,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.13
    },
    {
      to: '/leisure',
      label: t('sections.leisure.label'),
      desc: t('sections.leisure.desc'),
      icon: Footprints,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.15
    },
    {
      to: '/parking',
      label: t('sections.parking.label'),
      desc: t('sections.parking.desc'),
      icon: Car,
      span: 'col-span-2 sm:col-span-1',
      delay: 0.17
    },
    {
      to: '/info',
      label: t('sections.info.label'),
      desc: t('sections.info.desc'),
      icon: Info,
      span: 'col-span-2 sm:col-span-3',
      delay: 0.19
    }
  ];

  return (
    <div className="min-h-screen pb-32 pt-2 sm:pt-4 px-4 overflow-x-hidden selection:bg-brand selection:text-gold-light relative">
      <SEO
        title=""
        description="visitKőszeg – Élmények. Élőben. Kőszeg digitális útitársa: élő térkép, rendezvények, látnivalók, vendéglátás és szállások egy helyen."
        url="/"
        keywords="visitKőszeg, Élmények. Élőben., Kőszeg, Kőszeg app, Kőszeg program, Kőszeg látnivalók"
      />

      <div className="max-w-5xl mx-auto relative z-10 space-y-7">

        {/* 1. CINEMATIC EDITORIAL HERO */}
        <div className="origin-top">
          <LiveHero appData={appData} weather={weather} />
        </div>

        {/* 2. INSTANT UNIVERSAL SEARCH */}
        <div className="relative z-40">
          <SearchBar appData={appData} />
        </div>

        {/* 3. UPCOMING EVENTS MAGAZINE RAIL */}
        <HomeEventsRail events={appData?.events} loading={Boolean(appData?.loading)} />

        {/* 4. SMART LOCAL VS. NATIONAL TRIP PLANNER */}
        <NearbyDiscoveryCard appData={appData} />

        {/* 5. INTERACTIVE PHOTO SHOWCASE RAIL */}
        <div>
          <HomeSpotlightRail appData={appData} />
        </div>

        {/* 5B. KŐSZEG QUEST – INTERAKTÍV VÁROSI NYOMOZÁS (szándékosan rejtett, amíg a sztori nincs kész) */}

        {/* 6. EDITORIAL BENTO DIRECTORY */}
        <section aria-label="Fedezd fel Kőszeget">
          <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight mb-4">
            Fedezd fel Kőszeget
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sections.map((sec) => (
              <div key={sec.to} className={sec.span}>
                <Link to={sec.to} className="block h-full cursor-pointer">
                  <div
                    className={`
                      relative h-full min-h-[136px] sm:min-h-[156px] rounded-2xl p-4 sm:p-5 overflow-hidden
                      flex flex-col justify-between group transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99]
                      hover:shadow-floating
                      ${sec.featured
                        ? 'bg-brand text-white border border-gold/30 hover:border-gold/55 shadow-card'
                        : 'bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/[0.08] hover:border-gold/45 shadow-card'}
                    `}
                  >
                    {/* LIVE BADGE */}
                    <LiveBadge badge={liveBadges[sec.to]} featured={sec.featured} />
                    <SeasonalCornerAccent position="bottom-right" />

                        {/* ICON */}
                    <div
                      className={`
                        w-10 h-10 rounded-lg flex items-center justify-center mb-3
                        transition-colors duration-200
                        ${sec.featured
                          ? 'bg-white/10 text-gold-light border border-gold/30'
                          : 'bg-slate-100 dark:bg-white/[0.06] text-brand dark:text-gold-light border border-slate-200/70 dark:border-white/[0.08] group-hover:border-gold/40'}
                      `}
                    >
                      <sec.icon className="w-5 h-5" />
                    </div>

                    {/* CONTENT */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className={`text-base sm:text-lg font-bold tracking-display leading-snug ${sec.featured ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                          {sec.label}
                        </h3>
                        <ChevronRight
                          className={`
                            w-4 h-4 shrink-0 transition-all duration-200
                            opacity-45 sm:opacity-0 sm:group-hover:opacity-100 sm:-translate-x-1 sm:group-hover:translate-x-0
                            ${sec.featured ? 'text-gold-light' : 'text-slate-500 dark:text-gold-light'}
                          `}
                        />
                      </div>
                      <p className={`text-xs font-medium leading-snug line-clamp-1 ${sec.featured ? 'text-white/85' : 'text-slate-600 dark:text-zinc-300'}`}>
                        {sec.desc}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>

      {showZahiraVideo && (
        <Suspense fallback={null}>
          <ZahiraVideoModal onClose={() => setShowZahiraVideo(false)} />
        </Suspense>
      )}
    </div>
  );
}
