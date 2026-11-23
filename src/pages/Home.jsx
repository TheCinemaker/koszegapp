import React, { useMemo, useRef, useLayoutEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import SearchBar from '../components/SearchBar';
import { isParkingPaidNow } from '../utils/parkingUtils';
import {
  IoCalendarOutline,
  IoMapOutline,
  IoRestaurantOutline,
  IoWalkOutline,
  IoBedOutline,
  IoCarSportOutline,
  IoInformationCircleOutline,
  IoChevronForward
} from 'react-icons/io5';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion
} from 'framer-motion';
import { FadeUp, SpringUp } from '../components/AppleMotion';
import { useTranslation } from 'react-i18next';

import LiveHero from '../components/LiveHero';
import NearbyDiscoveryCard from '../components/NearbyDiscoveryCard';
import HomeEventsRail from '../components/HomeEventsRail';
import HomeSpotlightRail from '../components/HomeSpotlightRail';
import SEO from '../components/SEO';
import ZahiraVideoModal from '../components/ZahiraVideoModal';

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
    const todayStr = format(new Date(), 'yyyy-MM-dd');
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
        text-[10px] font-bold uppercase tracking-wider shadow-card border
        ${isLive
          ? 'bg-emerald-600 text-white border-emerald-400/40'
          : featured
            ? 'bg-black/40 backdrop-blur-md text-gold-light border-gold/40'
            : 'bg-surface-light dark:bg-white/10 text-gold-text dark:text-gold-light border-slate-200/80 dark:border-white/10'}
      `}
    >
      {isLive && <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
      {badge.text}
    </span>
  );
}

export default function Home({ appData, weather }) {
  const { t } = useTranslation('home');
  const prefersReducedMotion = useReducedMotion();
  const [showZahiraVideo, setShowZahiraVideo] = useState(false);

  const rootRef = useRef(null);
  const scrollContainerRef = useRef(null);

  useLayoutEffect(() => {
    let el = rootRef.current?.parentElement;
    while (el) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') break;
      el = el.parentElement;
    }
    scrollContainerRef.current = el || null;
  }, []);

  const { scrollY } = useScroll({ container: scrollContainerRef });
  const heroScale = useTransform(scrollY, [0, 260], [1, 0.94]);
  const heroOpacity = useTransform(scrollY, [0, 260], [1, 0.5]);
  const heroY = useTransform(scrollY, [0, 260], [0, -24]);

  const heroStyle = prefersReducedMotion
    ? {}
    : { scale: heroScale, opacity: heroOpacity, y: heroY };

  const liveBadges = useMemo(() => getLiveBadges(appData), [appData]);

  const sections = [
    {
      to: '/events',
      label: t('sections.events.label'),
      desc: t('sections.events.desc'),
      icon: IoCalendarOutline,
      featured: true,
      bgPhoto: '/images/events/koszegi_advent_2026.jpg',
      span: 'col-span-2 sm:col-span-2',
      delay: 0.05
    },
    {
      to: '/surrounding-events',
      label: t('sections.surroundingEvents.label') || 'Hegyaljai programok',
      desc: t('sections.surroundingEvents.desc') || 'Közeli települések rendezvényei',
      icon: IoCalendarOutline,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.07
    },
    {
      to: '/attractions',
      label: t('sections.attractions.label'),
      desc: t('sections.attractions.desc'),
      icon: IoMapOutline,
      featured: true,
      bgPhoto: '/images/hosok_tornya.jpg',
      span: 'col-span-1 sm:col-span-1',
      delay: 0.09
    },
    {
      to: '/gastronomy',
      label: t('sections.food.label'),
      desc: t('sections.food.desc'),
      icon: IoRestaurantOutline,
      featured: true,
      bgPhoto: '/images/gastro/ibrahim.jpg',
      span: 'col-span-2 sm:col-span-2',
      delay: 0.11
    },
    {
      to: '/hotels',
      label: t('sections.hotels.label'),
      desc: t('sections.hotels.desc'),
      icon: IoBedOutline,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.13
    },
    {
      to: '/leisure',
      label: t('sections.leisure.label'),
      desc: t('sections.leisure.desc'),
      icon: IoWalkOutline,
      span: 'col-span-1 sm:col-span-1',
      delay: 0.15
    },
    {
      to: '/parking',
      label: t('sections.parking.label'),
      desc: t('sections.parking.desc'),
      icon: IoCarSportOutline,
      span: 'col-span-2 sm:col-span-1',
      delay: 0.17
    },
    {
      to: '/info',
      label: t('sections.info.label'),
      desc: t('sections.info.desc'),
      icon: IoInformationCircleOutline,
      span: 'col-span-2 sm:col-span-3',
      delay: 0.19
    }
  ];

  return (
    <div ref={rootRef} className="min-h-screen pb-32 pt-2 sm:pt-4 px-4 overflow-x-hidden selection:bg-brand selection:text-gold-light relative">
      <SEO
        title=""
        description="visitKőszeg – Élmények. Élőben. Kőszeg digitális útitársa: élő térkép, rendezvények, látnivalók, vendéglátás és szállások egy helyen."
        url="/"
        keywords="visitKőszeg, Élmények. Élőben., Kőszeg, Kőszeg app, Kőszeg program, Kőszeg látnivalók"
      />

      {/* GLOBAL BACKGROUND NOISE (Subtle) */}
      <div className="fixed inset-0 opacity-[0.03] bg-[url('/noise.svg')] mix-blend-overlay pointer-events-none z-0" />

      <div className="max-w-5xl mx-auto relative z-10 space-y-6">

        {/* 1. CINEMATIC EDITORIAL HERO */}
        <motion.div style={heroStyle} className="origin-top">
          <LiveHero appData={appData} weather={weather} />
        </motion.div>

        {/* 2. INSTANT UNIVERSAL SEARCH */}
        <div className="relative z-40">
          <FadeUp delay={0.1}>
            <SearchBar appData={appData} />
          </FadeUp>
        </div>

        {/* 3. UPCOMING EVENTS MAGAZINE RAIL */}
        <FadeUp delay={0.14}>
          <HomeEventsRail events={appData?.events} />
        </FadeUp>

        {/* 4. SMART LOCAL VS. NATIONAL TRIP PLANNER */}
        <FadeUp delay={0.18}>
          <NearbyDiscoveryCard appData={appData} />
        </FadeUp>

        {/* 5. INTERACTIVE PHOTO SHOWCASE RAIL */}
        <FadeUp delay={0.22}>
          <HomeSpotlightRail appData={appData} />
        </FadeUp>

        {/* 5B. KŐSZEG QUEST – INTERAKTÍV VÁROSI NYOMOZÁS (szándékosan rejtett, amíg a sztori nincs kész) */}

        {/* 6. EDITORIAL BENTO DIRECTORY */}
        <section aria-label="Fedezd fel Kőszeget">
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-gold-text dark:text-gold-light mb-0.5">
              Városi kalauz
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-display text-slate-900 dark:text-white leading-tight">
              Fedezd fel Kőszeget
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sections.map((sec) => (
              <SpringUp key={sec.to} delay={sec.delay} className={sec.span}>
                <Link to={sec.to} className="block h-full cursor-pointer">
                  <motion.div
                    whileHover={prefersReducedMotion ? {} : { scale: 1.015, y: -2 }}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.985 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className={`
                      relative h-full min-h-[145px] sm:min-h-[168px] rounded-2xl p-4 sm:p-6 overflow-hidden
                      flex flex-col justify-between group transition-shadow duration-300
                      hover:shadow-floating
                      ${sec.featured
                        ? 'bg-brand dark:bg-brand-deep border border-gold/30 text-white shadow-card'
                        : 'bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card'}
                    `}
                  >
                    {/* Subtle Photographic Backdrop for Featured Editorial Tiles */}
                    {sec.bgPhoto && (
                      <>
                        <img
                          src={sec.bgPhoto}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand/75 to-brand/55" />
                      </>
                    )}

                    {/* LIVE BADGE */}
                    <LiveBadge badge={liveBadges[sec.to]} featured={sec.featured} />

                    {/* ICON */}
                    <div
                      className={`
                        relative z-10 w-10 h-10 rounded-lg flex items-center justify-center text-xl mb-3
                        transition-transform duration-300 group-hover:scale-105
                        ${sec.featured
                          ? 'bg-gold/25 text-gold-light border border-gold/30 backdrop-blur-md'
                          : 'bg-brand/10 dark:bg-white/10 text-brand dark:text-gold-light group-hover:bg-brand group-hover:text-gold-light'}
                      `}
                    >
                      <sec.icon />
                    </div>

                    {/* CONTENT */}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className={`text-base sm:text-lg font-bold tracking-display leading-snug ${sec.featured ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                          {sec.label}
                        </h3>
                        <IoChevronForward
                          className={`
                            text-sm shrink-0 transition-all duration-300
                            opacity-50 sm:opacity-0 sm:group-hover:opacity-100 sm:-translate-x-1 sm:group-hover:translate-x-0
                            ${sec.featured ? 'text-gold-light' : 'text-brand dark:text-gold-light'}
                          `}
                        />
                      </div>
                      <p className={`text-xs font-medium leading-snug ${sec.featured ? 'text-white/85' : 'text-slate-500 dark:text-zinc-400'}`}>
                        {sec.desc}
                      </p>
                    </div>
                  </motion.div>
                </Link>
              </SpringUp>
            ))}
          </div>
        </section>
      </div>

      {showZahiraVideo && <ZahiraVideoModal onClose={() => setShowZahiraVideo(false)} />}
    </div>
  );
}
