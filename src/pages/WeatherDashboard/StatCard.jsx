import React from 'react';
import { motion } from 'framer-motion';
import {
  Thermometer,
  Flame,
  Droplet,
  Droplets,
  CloudFog,
  Gauge,
  Wind,
  Compass,
  CloudRain,
  Umbrella,
  ArrowUp,
  ArrowDown,
  TrendingUp,
  TrendingDown,
  Maximize2
} from 'lucide-react';

// Wind direction helper
function ddToText(deg) {
  const dirs = ['É', 'ÉK', 'K', 'DK', 'D', 'DNy', 'Ny', 'ÉNy'];
  return dirs[Math.round(deg / 45) % 8] || '–';
}

// VisitKőszeg paletta: meleg metrikák terrakotta (#d68743 / #b36022 / #e0a05c),
// hűvös/légköri metrikák tengerkék–türkiz (#123a57 / #0a97be / #0bc9f8 / #3385a2).
export const STAT_CARDS_CONFIG = [
  { key: 'T',          label: 'Hőmérséklet',    icon: <Thermometer className="w-4 h-4 sm:w-5 sm:h-5 text-[#d68743]" />, unit: '°C', color: '#d68743', fmt: v => v.toFixed(1) },
  { key: 'HEAT_INDEX', label: 'Hőérzet',         icon: <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-[#b36022]" />, unit: '°C', color: '#b36022', fmt: v => v.toFixed(1) },
  { key: 'HUMIDEX',    label: 'Humidex',          icon: <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-[#0a97be]" />, unit: '',   color: '#0a97be', fmt: v => v.toFixed(1) },
  { key: 'U',          label: 'Páratartalom',    icon: <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-[#0bc9f8]" />, unit: '%',  color: '#0bc9f8', fmt: v => v.toFixed(0) },
  { key: 'DP',         label: 'Harmatpont',      icon: <CloudFog className="w-4 h-4 sm:w-5 sm:h-5 text-[#3385a2]" />, unit: '°C', color: '#3385a2', fmt: v => v.toFixed(1) },
  { key: 'SLP',        label: 'Légnyomás',       icon: <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-brand dark:text-brand-light" />, unit: 'hPa',color: '#0b2740', fmt: v => v.toFixed(1) },
  { key: 'FF',         label: 'Szélsebesség',    icon: <Wind className="w-4 h-4 sm:w-5 sm:h-5 text-[#0a97be]" />, unit: 'km/h',color: '#0a97be', fmt: v => v.toFixed(1) },
  { key: 'FXY',        label: 'Széllökés',       icon: <Wind className="w-4 h-4 sm:w-5 sm:h-5 text-[#3385a2]" />, unit: 'km/h',color: '#3385a2', fmt: v => v.toFixed(1) },
  { key: 'DD',         label: 'Szélirány',       icon: <Compass className="w-4 h-4 sm:w-5 sm:h-5 text-[#0a97be]" />, unit: '°',  color: '#0a97be', fmt: v => v.toFixed(0), isWind: true },
  { key: 'RR_1H',      label: '1h csapadék',     icon: <CloudRain className="w-4 h-4 sm:w-5 sm:h-5 text-[#0bc9f8]" />, unit: 'mm', color: '#0bc9f8', fmt: v => v.toFixed(1) },
  { key: 'RR_TODAY',   label: 'Mai csapadék',    icon: <Umbrella className="w-4 h-4 sm:w-5 sm:h-5 text-[#0a97be]" />, unit: 'mm', color: '#0a97be', fmt: v => v.toFixed(1) },
  { key: 'AIR_DENSITY',label: 'Levegősűrűség',   icon: <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-[#3385a2]" />, unit: 'kg/m³', color: '#3385a2', fmt: v => v.toFixed(4) },
  { key: 'T_MAX',      label: 'Napi max.',        icon: <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#b36022]" />, unit: '°C', color: '#b36022', fmt: v => v.toFixed(1) },
  { key: 'T_MIN',      label: 'Napi min.',        icon: <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5 text-[#0bc9f8]" />, unit: '°C', color: '#0bc9f8', fmt: v => v.toFixed(1) },
  { key: 'T_TREND',    label: 'Hőm. trend',       icon: <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#d68743]" />, unit: '',    color: '#d68743', fmt: v => typeof v === 'number' ? (v > 0 ? '+' : '') + v.toFixed(2) + ' °C/h' : v, isTrend: true },
  { key: 'SLP_TREND',  label: 'Légnyomás trend',  icon: <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-[#0a97be]" />, unit: '',    color: '#0a97be', fmt: v => typeof v === 'number' ? (v > 0 ? '+' : '') + v.toFixed(2) + ' hPa/h' : v, isTrend: true },
];

export default function StatCard({ config, val, loading, onClick }) {
  const { label, icon, unit, color, isWind, isTrend } = config;
  const clickable = typeof onClick === 'function';

  const hasValue = val !== undefined && val !== null;
  const isNum = hasValue && typeof val === 'number' && !isNaN(val);
  
  let displayVal = '–';
  if (hasValue) {
    try {
      displayVal = config.fmt(val);
    } catch {
      displayVal = String(val);
    }
  }

  // Determine sub label contents
  let subContent = null;
  if (!hasValue) {
    subContent = <span className="text-[11px] text-slate-600 dark:text-zinc-300 font-semibold italic">Nincs adat</span>;
  } else if (isWind && isNum) {
    subContent = (
      <div className="flex items-center gap-2 mt-1">
        <span className="px-1.5 py-0.5 rounded-full bg-brand-soft dark:bg-brand-light/15 text-brand dark:text-brand-light border border-brand/20 dark:border-brand-light/25 text-[10px] font-bold uppercase tracking-wider">
          {ddToText(val)} ({val}°)
        </span>
        <div className="w-5 h-5 rounded-full bg-brand/5 dark:bg-white/10 flex items-center justify-center border border-brand/15 dark:border-white/15 relative shrink-0">
          <div
            className="w-0.5 h-3 bg-gradient-to-t from-gold to-brand-light rounded-full origin-center"
            style={{ transform: `rotate(${val}deg)` }}
          />
        </div>
      </div>
    );
  } else if (isTrend) {
    if (isNum) {
      const isUp = val > 0.05;
      const isDown = val < -0.05;
      const cls = isUp
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
        : isDown
          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25'
          : 'bg-brand-soft dark:bg-brand-light/15 text-brand dark:text-brand-light border-brand/20 dark:border-brand-light/25';
      const arrow = isUp ? '↑' : isDown ? '↓' : '→';
      subContent = (
        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${cls}`}>
          {arrow} {displayVal}
        </span>
      );
    } else {
      const strVal = String(val).toLowerCase();
      const isUp = strVal === 'up';
      const isDown = strVal === 'down';
      const cls = isUp
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
        : isDown
          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25'
          : 'bg-brand-soft dark:bg-brand-light/15 text-brand dark:text-brand-light border-brand/20 dark:border-brand-light/25';
      const arrow = isUp ? '↑' : isDown ? '↓' : '→';
      const trendLabel = isUp ? 'emelkedő' : isDown ? 'csökkenő' : 'stabil';
      displayVal = arrow;
      subContent = (
        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${cls}`}>
          {trendLabel}
        </span>
      );
    }
  }

  return (
    <motion.div
      layoutId={clickable ? `metric-${config.key}` : undefined}
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={clickable ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
      transition={{ type: 'spring', stiffness: 30, damping: 9 }}
      className={`bg-surface-card dark:bg-surface-card-dark border rounded-2xl p-3.5 sm:p-4 shadow-sm flex flex-col justify-between h-[115px] sm:h-[135px] relative overflow-hidden transition-all ${clickable ? 'cursor-pointer group border-brand/10 dark:border-white/10 hover:border-gold/60 dark:hover:border-gold/50 hover:shadow-lg hover:shadow-brand/10' : 'border-brand/10 dark:border-white/10 hover:shadow-md'}`}
    >
      {/* Dynamic top line accent matching config color */}
      <div className="absolute top-0 left-0 right-0 h-[3px]" style={{ backgroundColor: color }} />

      {/* Kattinthatóság jelzése */}
      {clickable && (
        <Maximize2 className="absolute top-3 right-3 w-3.5 h-3.5 text-gold-text/60 dark:text-gold-light/60 group-hover:text-brand dark:group-hover:text-gold-light transition-colors" />
      )}

      <div className="flex items-center gap-2">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-brand/5 dark:bg-white/10 flex items-center justify-center">
          {icon}
        </div>
        <div className="text-[10px] font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider leading-none">
          {label}
        </div>
      </div>

      <div className="mt-1 flex flex-col">
        <div className="text-xl sm:text-2xl font-black text-brand dark:text-white flex items-baseline tracking-tight">
          {displayVal}
          {hasValue && unit && <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300 ml-0.5">{unit}</span>}
        </div>
        <div className="mt-0.5">
          {subContent}
        </div>
      </div>
    </motion.div>
  );
}
