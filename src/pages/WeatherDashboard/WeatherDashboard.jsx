import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoArrowBack, IoCloudy, IoRefresh } from 'react-icons/io5';
import useWeatherData from './useWeatherData';
import SunBar from './SunBar';
import StatCard, { STAT_CARDS_CONFIG } from './StatCard';
import ChartCard, { CHART_CONFIGS } from './ChartCard';
import StatDetailModal from './StatDetailModal';
import { FadeUp } from '../../components/AppleMotion';
import { Mountain, AlertTriangle, MapPin, ExternalLink, Info, Moon, Clock } from 'lucide-react';

// Holdfázis a mai dátumból. phase: 0=újhold, 0.5=telihold; illumination: 0..1.
const SYNODIC = 29.530588853; // szinodikus hónap napokban
function getMoonPhase(date = new Date()) {
  const ref = Date.UTC(2000, 0, 6, 18, 14, 0); // ismert újhold
  let phase = (((date.getTime() - ref) / 86400000) % SYNODIC) / SYNODIC;
  if (phase < 0) phase += 1;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const waxing = phase < 0.5;
  let name;
  if (phase < 0.03 || phase > 0.97) name = 'Újhold';
  else if (phase < 0.22) name = 'Növő sarló';
  else if (phase < 0.28) name = 'Első negyed';
  else if (phase < 0.47) name = 'Növő hold';
  else if (phase < 0.53) name = 'Telihold';
  else if (phase < 0.72) name = 'Fogyó hold';
  else if (phase < 0.78) name = 'Utolsó negyed';
  else name = 'Fogyó sarló';
  return { phase, illumination, waxing, name };
}

export default function WeatherDashboard() {
  const navigate = useNavigate();
  const {
    currentData,
    historySeries,
    loading,
    error,
    lastUpdate,
    refresh
  } = useWeatherData();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const lastMeasure = currentData?.last_measure || {};
  const sunInfo = currentData?.sun_info || {};

  // Metrikánkénti grafikon-sorozatok: { [key]: { labels:[hh:mm], data:[] } }
  // (minden metrika a saját időbélyegeit hozza, mert eltérő ablakból jöhet)
  const chartSeries = useMemo(() => {
    const out = {};
    for (const k in historySeries) {
      const { ts, data } = historySeries[k];
      out[k] = {
        labels: ts.map(t =>
          new Date(t * 1000).toLocaleTimeString('hu-HU', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Budapest'
          })
        ),
        data
      };
    }
    return out;
  }, [historySeries]);

  // Részletező modal: mely metrikákhoz van előzmény-grafikon, és melyik aktív
  const [activeKey, setActiveKey] = useState(null);
  const chartableKeys = useMemo(() => new Set(CHART_CONFIGS.map(c => c.key)), []);
  const activeMetric = useMemo(() => CHART_CONFIGS.find(c => c.key === activeKey) || null, [activeKey]);

  // Napszakhoz igazodó égbolt + időjárás-állapot (VisitKőszeg paletta).
  const weatherState = useMemo(() => {
    const nowSec = Date.now() / 1000;
    const { sunrise, sunset } = sunInfo || {};
    const tw = 45 * 60; // szürkületi ablak (~45 perc)

    let timeOfDay;
    if (sunrise && sunset) {
      if (nowSec < sunrise - tw || nowSec > sunset + tw) timeOfDay = 'night';
      else if (nowSec < sunrise + tw) timeOfDay = 'dawn';
      else if (nowSec > sunset - tw) timeOfDay = 'dusk';
      else timeOfDay = 'day';
    } else {
      const h = new Date().getHours();
      timeOfDay = (h < 6 || h >= 21) ? 'night' : h < 8 ? 'dawn' : h >= 19 ? 'dusk' : 'day';
    }

    // Az állomásnak NINCS felhőzet-szenzora, ezért csak a ténylegesen mért
    // csapadékra és (extrém) páratartalomra támaszkodunk — nem találunk ki felhőzetet.
    const rr = lastMeasure.RR_1H || 0;
    const rate = lastMeasure.RR_RATE || 0;
    const u = lastMeasure.U ?? 50;
    const temp = lastMeasure.T;
    let condition = 'clear';
    if (rr > 1.0 || rate > 0.5) condition = 'rain';
    else if (rr > 0.1 || rate > 0) condition = 'drizzle';
    else if (u >= 92) condition = 'fog'; // telítettséghez közeli pára → köd/pára

    const SKY = {
      night: 'from-[#0a1a2e] via-[#123a57] to-[#020617]',
      dawn:  'from-[#123a57] via-[#0a97be] to-[#d68743]',
      day:   'from-[#0bc9f8] via-[#0a97be] to-[#123a57]',
      dusk:  'from-[#1a2a40] via-[#b36022] to-[#0a1a2e]',
    };
    const isMurky = condition === 'rain' || condition === 'fog';
    const sky = isMurky ? 'from-[#41535f] via-[#2a3a4a] to-[#0f1b2a]' : SKY[timeOfDay];

    let label;
    if (condition === 'rain') label = 'Esős időjárás';
    else if (condition === 'drizzle') label = 'Szemerkélő eső';
    else if (condition === 'fog') label = 'Párás, ködös';
    else if (timeOfDay === 'night') label = 'Tiszta éjszaka';
    else if (timeOfDay === 'dawn') label = 'Derült hajnal';
    else if (timeOfDay === 'dusk') label = 'Tiszta alkonyat';
    else label = temp && temp > 25 ? 'Meleg, napos idő' : 'Napsütéses idő';

    return {
      timeOfDay,
      condition,
      sky,
      label,
      isNight: timeOfDay === 'night',
      // Felhő-ikon csak valódi csapadéknál (nem páratartalomból kitalálva)
      showCloud: condition === 'rain' || condition === 'drizzle',
    };
  }, [lastMeasure, sunInfo]);

  // Holdfázis (éjjel jelenik meg) — naponta egyszer elég kiszámolni
  const moon = useMemo(() => getMoonPhase(new Date()), []);

  // Aktuális hőfok a hero kiemelt kijelzéséhez
  const heroTemp = typeof lastMeasure.T === 'number' ? lastMeasure.T.toFixed(1) : null;
  const heroFeels = typeof lastMeasure.HEAT_INDEX === 'number' ? lastMeasure.HEAT_INDEX.toFixed(1) : null;

  // Determine status dot class and text
  let statusColor = 'bg-emerald-500 shadow-[0_0_8px_#10b981]';
  let statusText = 'Kapcsolat stabil';
  if (loading && !currentData) {
    // Show premium page loading state with rotating square spinner
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-transparent dark:bg-surface-dark">
        <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-brand dark:border-gold-light border-t-transparent rounded-2xl animate-spin mb-4" />
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">Adatok betöltése...</p>
      </div>
    );
  } else if (loading) {
    statusColor = 'bg-amber-500 shadow-[0_0_8px_#f59e0b]';
    statusText = 'Adatok frissítése...';
  } else if (error) {
    statusColor = 'bg-rose-500 shadow-[0_0_8px_#f43f5e]';
    statusText = 'Hiba a lekérdezéskor';
  }

  return (
    <div className="min-h-screen bg-transparent dark:bg-surface-dark overflow-x-hidden pb-16 selection:bg-brand selection:text-gold-light relative">
      
      {/* Background Noise Layer */}
      <div className="fixed inset-0 opacity-[0.03] bg-[url('/noise.svg')] mix-blend-overlay pointer-events-none z-0"></div>

      {/* --- HERO SKY SECTION --- */}
      <div className="px-4 sm:px-6 mt-4 max-w-5xl mx-auto relative z-10">
        <div className="relative h-[34vh] md:h-[42vh] w-full rounded-2xl overflow-hidden shadow-card border border-slate-200/80 dark:border-white/10">
          {/* Napszakhoz igazodó égbolt-gradiens */}
          <div className={`absolute inset-0 bg-gradient-to-b ${weatherState.sky} transition-all duration-1000`} />

          {/* Csillagok éjjel */}
          {weatherState.isNight && (
            <div
              className="absolute inset-0 opacity-70 pointer-events-none"
              style={{
                backgroundImage:
                  'radial-gradient(1.2px 1.2px at 15% 25%, #fff, transparent), radial-gradient(1px 1px at 35% 15%, #fff, transparent), radial-gradient(1.4px 1.4px at 55% 30%, #fff, transparent), radial-gradient(1px 1px at 72% 18%, #fff, transparent), radial-gradient(1.2px 1.2px at 85% 35%, #fff, transparent), radial-gradient(1px 1px at 25% 45%, #fff, transparent), radial-gradient(1px 1px at 64% 48%, #fff, transparent)',
              }}
            />
          )}

          {/* Nap / Hold (holdfázissal) — finoman elmosva, a szöveg mögött */}
          <div className="absolute top-1/2 right-[12%] -translate-y-[60%] pointer-events-none">
            {weatherState.isNight ? (
              <div
                className="relative w-28 h-28 md:w-36 md:h-36 rounded-full blur-[2px]"
                style={{ boxShadow: '0 0 70px 14px rgba(207,232,245,0.22)' }}
              >
                <div
                  className="absolute inset-0 rounded-full overflow-hidden"
                  style={{ background: 'radial-gradient(circle at 38% 34%, #f6fbff 0%, #d7e8f2 58%, #b5cede 100%)' }}
                >
                  {/* Fázis-árnyék: azonos méretű korong eltolva → valódi sarló/dagadó terminátor */}
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: '#0b1a2b',
                      transform: `translateX(${(moon.waxing ? -1 : 1) * moon.illumination * 100}%)`,
                    }}
                  />
                </div>
                {/* halvány kráterek */}
                <div className="absolute top-[30%] left-[34%] w-2.5 h-2.5 rounded-full bg-[#9fbccd]/40" />
                <div className="absolute top-[52%] left-[52%] w-3.5 h-3.5 rounded-full bg-[#9fbccd]/30" />
                <div className="absolute top-[40%] left-[60%] w-2 h-2 rounded-full bg-[#9fbccd]/30" />
              </div>
            ) : (
              <div
                className={`w-32 h-32 md:w-44 md:h-44 rounded-full blur-[3px] ${weatherState.timeOfDay === 'day' ? 'opacity-80' : 'opacity-70'}`}
                style={{
                  background:
                    weatherState.timeOfDay === 'day'
                      ? 'radial-gradient(circle at 50% 50%, #fffaf0 0%, #ffe9b0 34%, #ffd27a 54%, rgba(255,210,122,0) 72%)'
                      : 'radial-gradient(circle at 50% 50%, #fff1d6 0%, #ffc98a 32%, #e08a4a 54%, rgba(224,138,74,0) 72%)',
                }}
              />
            )}
          </div>

          {/* Felhő csak valódi csapadéknál (nincs felhőzet-szenzor az állomáson) */}
          {weatherState.showCloud && (
            <IoCloudy className="absolute top-[14%] right-[6%] text-[8rem] md:text-[11rem] text-white/35 blur-md pointer-events-none" />
          )}

          <div className="absolute inset-0 opacity-10 mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url("/noise.svg")' }}></div>

          {/* Bottom legibility fade */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* --- NAVIGATION (BACK ARROW) --- */}
          <div className="absolute top-6 left-6 z-50">
            <button
              onClick={() => navigate('/')}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 dark:bg-surface-dark/40 dark:hover:bg-surface-dark/60 backdrop-blur-xl border border-white/20 text-white transition-all duration-300 group active:scale-95 shadow-card"
            >
              <IoArrowBack className="text-xl group-hover:-translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Live temperature badge (top-right) */}
          {heroTemp && (
            <div className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-black/30 backdrop-blur-md border border-white/15 px-3.5 py-1.5 rounded-full shadow-card">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span className="text-[10px] font-black text-white/90 uppercase tracking-widest">Élő mérés</span>
            </div>
          )}

          {/* Floating title, big temperature and station details */}
          <div className="absolute bottom-6 md:bottom-8 left-6 right-6 z-10">
            <FadeUp>
              <div className="inline-flex flex-wrap items-center gap-2.5 mb-3">
                <span className="text-[10px] font-black text-white/90 uppercase tracking-widest bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 shadow-sm flex items-center gap-1.5">
                  <Mountain className="w-3.5 h-3.5 text-gold-light" /> Kőszeg Helyi Állomás
                </span>
                {weatherState.isNight && (
                  <span className="text-[10px] font-black text-gold-light uppercase tracking-widest bg-brand-deep/60 px-3 py-1.5 rounded-full backdrop-blur-md border border-gold/30 shadow-sm flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5" /> {moon.name}
                  </span>
                )}
              </div>

              <div className="flex items-end gap-4 flex-wrap">
                <div>
                  <p className="text-gold-light text-xs md:text-sm font-bold uppercase tracking-[0.2em] mb-1 drop-shadow">
                    Kőszeg · Időjárás
                  </p>
                  {heroTemp ? (
                    <div className="flex items-start gap-1 text-white drop-shadow-lg leading-none">
                      <span className="text-6xl md:text-8xl font-black tracking-tighter">{heroTemp}</span>
                      <span className="text-2xl md:text-3xl font-bold mt-2 text-white/80">°C</span>
                    </div>
                  ) : (
                    <h1 className="text-4xl md:text-6xl font-black text-white drop-shadow-md tracking-tighter leading-tight">
                      Időjárás <span className="text-gold-light">Dashboard</span>
                    </h1>
                  )}
                </div>

                <div className="mb-1.5 space-y-1.5">
                  <span className="inline-block text-sm md:text-base font-bold text-white drop-shadow">
                    {weatherState.label}
                  </span>
                  {heroFeels && (
                    <p className="text-white/75 text-xs font-semibold">
                      Hőérzet: <span className="text-gold-light font-bold">{heroFeels} °C</span>
                    </p>
                  )}
                </div>
              </div>

              <p className="text-white/80 text-[11px] md:text-xs font-semibold max-w-lg flex items-center gap-3 mt-3">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gold-light" /> 47.3971°N, 16.546°E</span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                <span className="flex items-center gap-1"><Mountain className="w-3.5 h-3.5 text-gold-light" /> Magasság: 274 m</span>
              </p>
            </FadeUp>
          </div>
        </div>
      </div>

      {/* --- CONTENT SHEET (GLASS CARD) --- */}
      <div className="relative mt-4 px-4 sm:px-6 z-20 max-w-5xl mx-auto">
        <FadeUp delay={0.1} duration={1.0}>
          <div className="
            bg-surface-card dark:bg-surface-card-dark
            rounded-2xl
            border border-slate-200/80 dark:border-white/10
            shadow-card
            p-5 sm:p-8
            min-h-[50vh]
          ">

            {/* Quick Status Pill Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-5 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-3 bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/10 px-4 py-2 rounded-xl">
                <div className={`w-2 h-2 rounded-full ${statusColor}`} />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {statusText}
                </span>
                {lastUpdate && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-white/20" />
                    <span className="text-[10px] font-bold text-gold-text dark:text-gold-light">
                      Frissítve: {lastUpdate}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 tracking-wide flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Auto-frissítés: 5 perc
                </span>
                <button
                  onClick={refresh}
                  disabled={loading}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand hover:opacity-90 disabled:opacity-50 text-gold-light border border-gold/30 font-bold text-xs transition-all shadow-sm active:scale-95"
                >
                  <IoRefresh className={`text-sm ${loading ? 'animate-spin' : ''}`} />
                  Frissítés
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>API hiba történt: {error}</span>
              </div>
            )}

            {/* Solar Cycle Times Component */}
            <SunBar sunInfo={sunInfo} loading={loading} />

            {/* Current Measurements Section */}
            <div className="text-xs font-black tracking-widest uppercase text-gold-text dark:text-gold-light mt-8 mb-4 flex items-center gap-2">
              <span>Aktuális mérések</span>
              <div className="flex-1 h-[1px] bg-slate-200/80 dark:bg-white/10" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {STAT_CARDS_CONFIG.map(cfg => (
                <StatCard
                  key={cfg.key}
                  config={cfg}
                  val={lastMeasure[cfg.key]}
                  loading={loading && !currentData}
                  onClick={chartableKeys.has(cfg.key) ? () => setActiveKey(cfg.key) : undefined}
                />
              ))}
            </div>

            {/* Charts Section */}
            <div className="text-xs font-black tracking-widest uppercase text-gold-text dark:text-gold-light mt-10 mb-4 flex items-center gap-2">
              <span>24 órás előzmények</span>
              <div className="flex-1 h-[1px] bg-slate-200/80 dark:bg-white/10" />
            </div>

            {/* Adathiány-tájékoztató — a szerver nem küld folyamatos adatot */}
            <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-brand/5 dark:bg-white/5 border border-brand/15 dark:border-white/10 flex items-start gap-3">
              <Info className="w-4 h-4 text-brand dark:text-gold-light shrink-0 mt-0.5" />
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Az időjárás-állomás szervere <strong className="font-bold text-slate-900 dark:text-white">nem mindig küld folyamatos adatot</strong>, ezért egy-egy grafikon átmenetileg üres lehet — ez nem az alkalmazás hibája. Ilyenkor nyomd meg párszor a <strong className="font-bold text-brand dark:text-gold-light">Frissítés</strong> gombot, 2-3 percenként.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CHART_CONFIGS.map(cfg => (
                <ChartCard
                  key={cfg.key}
                  config={cfg}
                  timestamps={chartSeries[cfg.key]?.labels || []}
                  data={chartSeries[cfg.key]?.data || []}
                  loading={loading}
                />
              ))}
            </div>

            {/* Attribution Banner */}
            <div className="mt-10 p-5 sm:p-6 rounded-2xl bg-surface-light/80 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left transition-all duration-300">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Köszönjük az adatokat!</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  A mérések és adatok biztosításáért köszönet <strong className="text-gold-text dark:text-gold-light">Ráduly Lászlónak</strong> (Kőszegi Időjárás Előrejelzés)! Kövesd be a legfrissebb helyi elemzésekért!
                </p>
              </div>
              <a
                href="https://www.facebook.com/idojaraskoszeg.hu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:opacity-90 text-gold-light border border-gold/30 font-bold text-xs shadow-sm transition-all active:scale-95 shrink-0"
              >
                <span>Facebook oldal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* kiemet.hu link banner */}
            <div className="mt-4 p-5 sm:p-6 rounded-2xl bg-gold/10 dark:bg-gold/10 border border-gold/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left transition-all duration-300">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-gold-text dark:text-gold-light">Részletes Kőszegi Meteorológiai Adatok</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  Minden további mérési adatot, előrejelzést és részletes grafikont megtalálsz a kiemet.hu oldalon!
                </p>
              </div>
              <a
                href="https://kiemet.hu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:opacity-90 text-gold-light border border-gold/30 font-bold text-xs shadow-sm transition-all active:scale-95 shrink-0"
              >
                <span>kiemet.hu</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>
        </FadeUp>
      </div>

      {/* Részletező modal — a csempéből morfol elő */}
      <StatDetailModal
        metric={activeMetric}
        timestamps={activeKey ? (chartSeries[activeKey]?.labels || []) : []}
        data={activeKey ? (chartSeries[activeKey]?.data || []) : []}
        currentValue={activeKey ? lastMeasure[activeKey] : null}
        onClose={() => setActiveKey(null)}
      />

    </div>
  );
}
