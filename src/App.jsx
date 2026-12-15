// src/App.jsx
import React, { useState, useEffect, useRef, useContext, useMemo, Suspense } from 'react';
import { Link, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'react-hot-toast';
import { DarkModeContext } from './contexts/DarkModeContext';
import { useFavorites } from './contexts/FavoritesContext.jsx';
import { fetchAttractions, fetchEvents, fetchSurroundingEvents, fetchLeisure, fetchRestaurants, fetchHotels, fetchParking } from './api';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { parseLocalDate } from './utils/dateLite';
import { Map, Heart, Home } from 'lucide-react';
import { triggerHaptic, HapticType } from './utils/haptics';
import { AIOrchestratorProvider } from './contexts/AIOrchestratorContext.jsx';

import FloatingNavbar from './components/FloatingNavbar';
import AmbientBackground from './components/AmbientBackground';
import AnimatedRoutes from './components/AnimatedRoutes';
import SettingsMenu from './components/SettingsMenu';

import { lazyWithRetry } from './utils/lazyWithRetry';

const UserMessageRibbon = lazyWithRetry(() => import('./components/UserMessageRibbon'));

const FavoritesDashboard = lazyWithRetry(() => import('./components/FavoritesDashboard.jsx'));
const SmartSpotlight = lazyWithRetry(() => import('./components/SmartSpotlight'));
const ResidentCheckModal = lazyWithRetry(() => import('./components/ResidentCheckModal'));
const AIDebugPanel = lazyWithRetry(() => import('./components/AIDebugPanel.jsx'));

const Admin = lazyWithRetry(() => import('./pages/Admin.jsx'));
const MaintenancePage = lazyWithRetry(() => import('./pages/Maintenance.jsx'));
const ARView = lazyWithRetry(() => import('./pages/ARView.jsx'));

import { LocationProvider } from './contexts/LocationContext';
import { updateInterest } from './ai/BehaviorEngine';

// A LÉNYEG: A FŐ APP KOMPONENS CSAK A PROVIDERT ÁLLÍTJA BE
export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <MainAppContent />
      </LocationProvider>
    </AuthProvider>
  );
}

import { fetchCurrentWeather, fetchUpcomingWeather } from './api/weather';

// ... (imports remain)

// AZ ÖSSZES TÖBBI LOGIKA ÉS JSX ÁTKÖLTÖZIK IDE, EZ A KOMPONENS MÁR A PROVIDEREN BELÜL VAN
function MainAppContent() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { dark, toggleDark } = useContext(DarkModeContext);
  const { favorites, isFavorite, pruneFavorites } = useFavorites();
  const { user } = useAuth();
  const isKioskMode = localStorage.getItem('kiosk_mode') === 'true';

  // 🧠 Page Tracking for Behavior Engine & Google Analytics
  useEffect(() => {
    // Clear kiosk mode if we navigate away from the kiosk/purchase flow
    if (!location.pathname.startsWith('/pass') && !location.pathname.startsWith('/buy-pass')) {
      localStorage.removeItem('kiosk_mode');
    }

    // Google Analytics 4 - Pageview Event (SPA route handling)
    if (typeof window.gtag === 'function') {
      window.gtag('config', 'G-D0XMCLKMTC', {
        page_path: location.pathname + location.search
      });
    }

    // Google Tag Manager - Custom Pageview Event
    if (window.dataLayer) {
      window.dataLayer.push({
        event: 'page_view',
        page_path: location.pathname + location.search,
        page_title: document.title || 'visitKőszeg'
      });
    }

    const start = Date.now();

    return () => {
      const duration = Date.now() - start;

      // If spent > 10s on specific pages, boost interest
      if (duration > 10000) {
        if (location.pathname.includes("food") || location.pathname.includes("gasztro")) {
          updateInterest("foodInterest", 2);
        }
        if (location.pathname.includes("events")) {
          updateInterest("eventInterest", 2);
        }
        if (location.pathname.includes("attractions")) {
          updateInterest("attractionInterest", 2);
        }
      }
    };
  }, [location.pathname]);

  const favoritesRef = useRef(null);

  const [weather, setWeather] = useState({ icon: '', temp: '--' });
  const [upcomingWeather, setUpcomingWeather] = useState([]);
  const [appData, setAppData] = useState({
    attractions: [],
    events: [],
    surroundingEvents: [],
    leisure: [],
    restaurants: [],
    hotels: [],
    parking: [],
    loading: true
  });
  const [showFavorites, setShowFavorites] = useState(false);
  const [showResidentModal, setShowResidentModal] = useState(false);
  const [spotlightReady, setSpotlightReady] = useState(false);

  useEffect(() => {
    if (appData.loading) return;
    let shown = false;
    const trigger = () => {
      if (shown) return;
      shown = true;
      setSpotlightReady(true);
    };
    const timer = setTimeout(trigger, 3500);
    window.addEventListener('pointerdown', trigger, { once: true, passive: true });
    window.addEventListener('scroll', trigger, { once: true, passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', trigger);
      window.removeEventListener('scroll', trigger);
    };
  }, [appData.loading]);
  const isHome = location.pathname === '/';
  // Treat food-auth + QR Platform + Kőszeg Quest as "game mode" to hide the global header/UI
  const isInGameMode = location.pathname.startsWith('/game/') ||
    location.pathname.startsWith('/gem/') ||
    location.pathname.startsWith('/quest') ||
    location.pathname === '/eats-auth' ||
    location.pathname.startsWith('/kiosk') ||
    location.pathname.startsWith('/menu');  // QR Platform – teljesen izolált

  // --- MAINTENANCE MODE LOGIC ---
  const [maintenanceMode, setMaintenanceMode] = useState(false); // Devben nyitva, élesben karbantartás

  // 🧑‍💻 Developer Mode Flag
  const [devMode, setDevMode] = useState(
    localStorage.getItem("dev_mode") === "true"
  );
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef(null);

  const handleSecretTap = () => {
    navigate('/');

    // 5 taps within 2 seconds toggles dev mode
    logoTapCount.current += 1;
    clearTimeout(logoTapTimer.current);

    logoTapTimer.current = setTimeout(() => {
      logoTapCount.current = 0;
    }, 2000);

    if (logoTapCount.current === 5) {
      const newState = !devMode;
      setDevMode(newState);
      localStorage.setItem("dev_mode", newState);
      if (newState) alert("👨‍💻 Developer Mode Activated");
      else alert("Developer Mode Deactivated");
      logoTapCount.current = 0;
    }
  };


  useEffect(() => {
    const handleDevModeChange = (e) => {
      setDevMode(e.detail);
    };
    window.addEventListener('dev-mode-change', handleDevModeChange);
    return () => window.removeEventListener('dev-mode-change', handleDevModeChange);
  }, []);
  useEffect(() => {
    // 1. Ellenőrizzük, hogy van-e bypass kulcs a localStorage-ban
    const isBypassed = localStorage.getItem('maintenance_bypass') === 'true';

    // 2. Ellenőrizzük az URL query paramétert (pl. ?dev=1234)
    const params = new URLSearchParams(location.search);
    if (params.get('dev') === 'start' || isBypassed) {
      if (!isBypassed) {
        localStorage.setItem('maintenance_bypass', 'true');
        window.history.replaceState({}, document.title, "/");
      }
      setMaintenanceMode(false);
    }
  }, [location.search]);
  // --- END MAINTENANCE LOGIC ---

  // Adatbetöltés + globális kedvenc-prune (egyszer)
  useEffect(() => {
    let isMounted = true;

    // --- BIZTONSÁGI IDŐZÍTŐ (Safety Timeout) ---
    // Ha 5 másodperc után még mindig töltenénk (pl. lógó hálózat), 
    // erőszakkal továbbengedjük a felhasználót.
    const safetyTimer = setTimeout(() => {
      if (isMounted && appData.loading) {
        // console.warn('[AppInit] Safety timeout reached! Forcing loading: false to prevent blank screen.');
        setAppData(prev => ({ ...prev, loading: false }));
      }
    }, 5000);

    const fetchData = async () => {
      // --- IZOLÁLT ÚTVONAL BYPASS ---
      // A Digitális Pincér (/menu, /menu-admin) teljesen független, 
      // felesleges neki a több száz városi adatot letölteni.
      if (window.location.pathname.startsWith('/menu')) {
        // console.log('[AppInit] Isolated QR route detected, skipping heavy global fetch for speed.');
        clearTimeout(safetyTimer);
        setAppData(prev => ({ ...prev, loading: false }));
        return;
      }

      // console.log('[AppInit] Starting data fetch sequence...');
      
      const normalizeEvent = (evt) => {
        if (!evt) return null;
        let s, e;
        const parseLocal = (dateStr) => {
          if (!dateStr) return null;
          let base = dateStr;
          if (base.length === 10) base += 'T00:00:00';
          base = base.replace(' ', 'T');
          return parseLocalDate(base);
        };

        let isMultiDay = false;

        if (evt.startDate) {
          s = parseLocal(evt.startDate);
          isMultiDay = Boolean(evt.endDate && evt.endDate !== evt.startDate);
          e = evt.endDate ? parseLocal(evt.endDate) : (s ? new Date(s) : null);
        } else if (evt.date?.includes('/')) {
          const p = evt.date.split('/');
          s = parseLocal(p[0]);
          e = parseLocal(p[1] || p[0]);
          isMultiDay = Boolean(p[1] && p[1] !== p[0]);
        } else {
          s = parseLocal(evt.date);
          isMultiDay = Boolean(evt.end_date && evt.end_date !== evt.date);
          e = evt.end_date ? parseLocal(evt.end_date) : (s ? new Date(s) : null);
        }

        if (evt.time && s) {
          const timePart = evt.time.split('-')[0].trim();
          if (timePart.includes(':')) {
            const [h, m] = timePart.split(':');
            s.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
          }
        }

        if (e) {
          if (isMultiDay) {
            e.setHours(23, 59, 59, 999);
          } else if (evt.time && s) {
            e.setTime(s.getTime());
            e.setHours(e.getHours() + 3);
          } else {
            e.setHours(23, 59, 59, 999);
          }
        }

        return { ...evt, _s: s, _e: e };
      };

      const fetchList = async (endpoints) => {
        const results = await Promise.allSettled(endpoints.map(e => e.fetch()));
        const out = {};
        results.forEach((res, i) => {
          const key = endpoints[i].name;
          if (res.status === 'fulfilled') {
            out[key] = res.value;
          } else {
            console.error(`[AppInit] Failed to load ${key}:`, res.reason);
            out[key] = [];
          }
        });
        return out;
      };

      const homeCriticalEndpoints = [
        { name: 'events', fetch: fetchEvents },
        { name: 'attractions', fetch: fetchAttractions },
        { name: 'parking', fetch: fetchParking }
      ];
      const secondaryEndpoints = [
        { name: 'surroundingEvents', fetch: fetchSurroundingEvents },
        { name: 'leisure', fetch: fetchLeisure },
        { name: 'restaurants', fetch: fetchRestaurants },
        { name: 'hotels', fetch: fetchHotels }
      ];

      let data = {};
      if (window.location.pathname === '/') {
        const primary = await fetchList(homeCriticalEndpoints);
        if (!isMounted) return;
        clearTimeout(safetyTimer);
        const normEvents = (primary.events || []).map(normalizeEvent).filter(Boolean);
        setAppData(prev => ({
          ...prev,
          events: normEvents,
          attractions: primary.attractions || [],
          parking: primary.parking || [],
          loading: false
        }));

        await new Promise(r => setTimeout(r, 100));
        if (!isMounted) return;
        const secondary = await fetchList(secondaryEndpoints);
        if (!isMounted) return;
        data = { ...primary, ...secondary };
      } else {
        data = await fetchList([...homeCriticalEndpoints, ...secondaryEndpoints]);
        if (!isMounted) return;
        clearTimeout(safetyTimer);
      }

      const normalizedEvents = (data.events || []).map(normalizeEvent).filter(Boolean);
      const normalizedSurroundingEvents = (data.surroundingEvents || []).map(normalizeEvent).filter(Boolean);

      setAppData({
        attractions: data.attractions || [],
        events: normalizedEvents,
        surroundingEvents: normalizedSurroundingEvents,
        leisure: data.leisure || [],
        restaurants: data.restaurants || [],
        hotels: data.hotels || [],
        parking: data.parking || [],
        loading: false
      });

      // Prune favorites
      const validIds = new Set([
        ...(data.attractions || []).map(a => String(a.id)),
        ...normalizedEvents.map(e => String(e.id)),
        ...normalizedSurroundingEvents.map(e => String(e.id)),
        ...(data.leisure || []).map(l => String(l.id)),
        ...(data.restaurants || []).map(r => String(r.id)),
        ...(data.hotels || []).map(h => String(h.id)),
        ...(data.parking || []).map(p => String(p.id))
      ]);
      pruneFavorites(validIds, () => true);
      
      // console.log('[AppInit] Initialization complete.');
    };

    fetchData().catch(err => {
      console.error('[AppInit] Fatal initialization error:', err);
      if (isMounted) setAppData(prev => ({ ...prev, loading: false }));
    });

    // Weather fetches (independent)
    fetchCurrentWeather().then(setWeather).catch(console.error);
    fetchUpcomingWeather().then(setUpcomingWeather).catch(console.error);

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [pruneFavorites]);

  // kedvencek panel kinti kattintásra záródjon
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (favoritesRef.current && !favoritesRef.current.contains(event.target)) {
        setShowFavorites(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // kedvencek szétválogatása (és opcionális rendezés)
  const favoriteAttractions = useMemo(
    () =>
      appData.attractions
        .filter(item => isFavorite(item.id))
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'hu')),
    [appData.attractions, favorites, isFavorite]
  );

  const favoriteEvents = useMemo(
    () =>
      appData.events
        .filter(item => isFavorite(item.id))
        .slice()
        .sort((a, b) => a._s - b._s),
    [appData.events, favorites, isFavorite]
  );

  const favoriteLeisure = useMemo(
    () =>
      appData.leisure
        .filter(item => isFavorite(item.id))
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'hu')),
    [appData.leisure, favorites, isFavorite]
  );

  const favoriteRestaurants = useMemo(
    () =>
      appData.restaurants
        .filter(item => isFavorite(item.id))
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, 'hu')),
    [appData.restaurants, favorites, isFavorite]
  );

  const favoritesCount = useMemo(
    () =>
      favoriteAttractions.length +
      favoriteEvents.length +
      favoriteLeisure.length +
      favoriteRestaurants.length,
    [favoriteAttractions, favoriteEvents, favoriteLeisure, favoriteRestaurants]
  );

  // Loading állapot REMOVED to allow non-dependent pages (like Auth, Home) to load instantly.
  // Individual pages handle loading state via the 'loading' prop.
  // if (!appData || appData.loading) {
  //   return <div className="flex h-screen items-center justify-center bg-beige-50 dark:bg-gray-900"><div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div></div>;
  // }

  // MAINTENANCE PAGE RENDER
  if (maintenanceMode) {
    return <Suspense fallback={<div>...</div>}><MaintenancePage /></Suspense>;
  }

  return (
    <>
      {/* Deepest fallback layer (also covers iOS rubber-band overscroll area) */}
      <div className="fixed inset-0 bg-surface-light dark:bg-surface-dark -z-50 transition-colors duration-500" />
      {/* Live atmospheric sky — the colored surface the frosted UI blurs against */}
      <AmbientBackground weather={weather} upcoming={upcomingWeather} dark={dark} />
      <div className="min-h-screen flex flex-col text-gray-900 dark:text-gray-100 font-sans transition-colors duration-500 relative">
        <AIOrchestratorProvider appData={appData} weather={weather}>
          {!isInGameMode && !isKioskMode && !location.pathname.startsWith('/eats') && !location.pathname.startsWith('/scanner') && !location.pathname.startsWith('/buy-pass') && !location.pathname.startsWith('/adatbekero') && !location.pathname.startsWith('/admin') && (
            <>
              <header className="fixed top-2 left-2 right-2 sm:top-6 sm:left-4 sm:right-4 h-12 sm:h-16 z-50 transition-all duration-300 pointer-events-none flex justify-center">
                <div className="
                pointer-events-auto
                w-full max-w-5xl
                h-full
                flex items-center justify-between px-3 sm:px-6
                bg-surface-card/95 dark:bg-[#12141a]/95
                sm:backdrop-blur-md
                rounded-2xl
                border border-slate-200/80 dark:border-white/10
                shadow-[0_8px_32px_rgba(11,39,64,0.08)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]
                relative
                ">
                  {/* Apple Glass Trick (Glossy Edge) */}
                  <div className="apple-glass-border" />

                  <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                    <div
                      onClick={handleSecretTap}
                      className="flex items-center cursor-pointer whitespace-nowrap select-none active:scale-95 transition-all duration-300 group"
                    >
                      <span className="text-xl sm:text-2xl font-medium text-slate-800 dark:text-white items-center tracking-tight uppercase text-readability-shadow">
                        visit
                      </span>
                      <span className="text-xl sm:text-2xl font-semibold text-gold-text dark:text-gold-light tracking-tighter uppercase text-readability-shadow">
                        Kőszeg
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">

                    {/* Local Resident Info Button */}
                    <button
                      onClick={() => { setShowResidentModal(true); triggerHaptic(); }}
                      className="flex items-center gap-1.5 h-8 px-2.5 sm:h-10 sm:px-4 rounded-full
                                bg-white/80 dark:bg-black/35
                                sm:backdrop-blur-md
                                text-gray-700 dark:text-gray-200
                                border border-white/20
                                hover:bg-white/95 dark:hover:bg-black/50
                                transition-all duration-300 hover:scale-105 active:scale-95"
                      aria-label="Helyi lakossági infók"
                    >
                      <Home className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-gold-text dark:text-gold-light" />
                      <span className="text-[10px] sm:text-xs font-bold hidden md:inline">Helyi</span>
                    </button>



                    {/* Map Button */}
                    <Link
                      to="/live-map"
                      onClick={() => triggerHaptic()}
                      className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full
                                bg-white/80 dark:bg-black/35
                                sm:backdrop-blur-md
                                text-gray-700 dark:text-gray-200
                                border border-white/20
                                hover:bg-white/95 dark:hover:bg-black/50
                                transition-all duration-300 hover:scale-105 active:scale-95"
                      aria-label="Térkép"
                    >
                      <Map className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-gold-text dark:text-gold-light" />
                    </Link>

                    {/* Favorites Button */}
                    <div className="relative" ref={favoritesRef}>
                      <button
                        onClick={() => { setShowFavorites(!showFavorites); triggerHaptic(HapticType.MEDIUM); }}
                        className="relative w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full
                                bg-white/80 dark:bg-black/35
                                sm:backdrop-blur-md
                                text-gray-700 dark:text-gray-200
                                border border-white/20
                                hover:bg-white/95 dark:hover:bg-black/50
                                transition-all duration-300 hover:scale-105 active:scale-95 group"
                        aria-label="Kedvencek megnyitása"
                      >
                        {favoritesCount > 0 ? (
                          <Heart fill="currentColor" className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-rose-500 drop-shadow-sm" />
                        ) : (
                          <Heart className="w-4 h-4 sm:w-[18px] sm:h-[18px] group-hover:text-gold-text dark:group-hover:text-gold-light transition-colors" />
                        )}

                        {favoritesCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-brand text-gold-light text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center shadow-sm">
                            {favoritesCount}
                          </span>
                        )}
                      </button>

                      {showFavorites && (
                        <Suspense fallback={null}>
                          <FavoritesDashboard
                            attractions={favoriteAttractions}
                            events={favoriteEvents}
                            leisure={favoriteLeisure}
                            restaurants={favoriteRestaurants}
                            onClose={() => setShowFavorites(false)}
                          />
                        </Suspense>
                      )}
                    </div>

                    {/* Settings Menu (Language + Dark Mode) */}
                    <SettingsMenu />
                  </div>
                </div>
              </header>
            </>
          )}

          <main className={`flex-1 container mx-auto relative w-full h-full min-h-screen ${isInGameMode ? '' : 'px-4'}`}>
            {/* <Routes> (Moved to AnimatedRoutes) </Routes> */}
            <AnimatedRoutes appData={appData} weather={weather} />
          </main>

          {!isInGameMode && (
            <>
              <Toaster position="bottom-center" />
              {showResidentModal && (
                <Suspense fallback={null}>
                  <ResidentCheckModal onClose={() => setShowResidentModal(false)} />
                </Suspense>
              )}
              {user && (
                <Suspense fallback={null}>
                  <UserMessageRibbon />
                </Suspense>
              )}

              {!isKioskMode && !location.pathname.startsWith('/eats') && !location.pathname.startsWith('/scanner') && !location.pathname.startsWith('/buy-pass') && !location.pathname.startsWith('/adatbekero') && !location.pathname.startsWith('/admin') && <FloatingNavbar />}
              {spotlightReady &&
                !isKioskMode &&
                !location.pathname.startsWith('/koszegieknek') &&
                !location.pathname.startsWith('/business') &&
                !location.pathname.startsWith('/auth') &&
                !location.pathname.startsWith('/eats') &&
                !location.pathname.startsWith('/pass') &&
                !location.pathname.startsWith('/scanner') &&
                !location.pathname.startsWith('/buy-pass') &&
                !location.pathname.startsWith('/adatbekero') &&
                !location.pathname.startsWith('/admin') && (
                  <Suspense fallback={null}>
                    <SmartSpotlight appData={appData} />
                  </Suspense>
                )}
            </>
          )}

          {devMode && (
            <Suspense fallback={null}>
              <AIDebugPanel />
            </Suspense>
          )}
        </AIOrchestratorProvider>
      </div>
    </>
  );
}
