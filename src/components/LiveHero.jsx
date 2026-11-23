import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
    Cloud,
    CloudRain,
    Sun,
    Moon,
    CloudFog,
    Calendar,
    ArrowRight,
    Clock,
    MapPin,
    TrendingUp
} from 'lucide-react';
import { format, isAfter, isBefore, differenceInSeconds } from 'date-fns';
import { Link } from 'react-router-dom';
import { isParkingPaidNow } from '../utils/parkingUtils';

function getHeroPhotoForHour(hour) {
    if (hour >= 5 && hour < 12) return '/images/fo_ter.jpg';
    if (hour >= 12 && hour < 17) return '/images/jurisics_var.jpg';
    return '/images/attractions/attraction-1/jurisics_var_sunset.jpg';
}

function getWeatherIcon(iconCode) {
    if (!iconCode) return Sun;
    if (iconCode.includes('09') || iconCode.includes('10') || iconCode.includes('11')) return CloudRain;
    if (iconCode.includes('03') || iconCode.includes('04')) return Cloud;
    if (iconCode.includes('50')) return CloudFog;
    if (iconCode.endsWith('n')) return Moon;
    return Sun;
}

function EventCountdown({ targetDate, isRunning }) {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    if (isRunning) {
        return (
            <div className="flex items-center gap-1.5 text-rose-300 font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>ÉLŐBEN</span>
            </div>
        );
    }

    if (!targetDate) return null;
    const diff = differenceInSeconds(targetDate, now);
    if (diff < 0) return null;

    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    return (
        <div className="flex items-baseline gap-1 font-mono text-base sm:text-xl font-extrabold text-gold-light">
            {days > 0 && (
                <><span className="text-lg sm:text-2xl">{days}</span><span className="text-[11px] mr-1 font-bold opacity-80">nap</span></>
            )}
            {(days > 0 || hours > 0) && (
                <><span className="text-lg sm:text-2xl">{days > 0 ? String(hours).padStart(2, '0') : hours}</span><span className="text-[11px] mr-1 font-bold opacity-80">ó</span></>
            )}
            <span className="text-lg sm:text-2xl">{String(minutes).padStart(2, '0')}</span><span className="text-[11px] mr-1 font-bold opacity-80">p</span>
            <span className="text-lg sm:text-2xl">{String(seconds).padStart(2, '0')}</span><span className="text-[11px] font-bold opacity-80">mp</span>
        </div>
    );
}

const LiveHero = ({ appData, weather }) => {
    const { t, i18n } = useTranslation('home');
    const now = useMemo(() => new Date(), [appData?.events]);
    const hour = now.getHours();

    const greeting = useMemo(() => {
        if (hour >= 5 && hour < 10) return t('liveHero.greetingMorning');
        if (hour >= 10 && hour < 18) return t('liveHero.greetingDay');
        if (hour >= 18 && hour < 22) return t('liveHero.greetingEvening');
        return t('liveHero.greetingNight');
    }, [hour, t]);

    const heroPhoto = useMemo(() => getHeroPhotoForHour(hour), [hour]);
    const WeatherIcon = getWeatherIcon(weather?.icon);

    const { upcomingEvents, runningEvents, nextEvent, otherEventsCount, isRunning } = useMemo(() => {
        if (!appData?.events || appData.events.length === 0) {
            return { upcomingEvents: [], runningEvents: [], nextEvent: null, otherEventsCount: 0, isRunning: false };
        }
        const current = new Date();
        const todayStr = format(current, 'yyyy-MM-dd');
        const active = appData.events
            .filter(e => e._e && isAfter(e._e, current))
            .sort((a, b) => a._s - b._s);

        const running = active.filter(e => {
            const isMultiDay = Boolean(e.end_date && e.end_date !== e.date);
            return !isMultiDay && e._s && isBefore(e._s, current) && isAfter(e._e, current);
        });
        const upcoming = active.filter(e => e._s && isAfter(e._s, current) && (!e.date || e.date >= todayStr));
        const next = running[0] || upcoming[0] || null;

        let others = 0;
        if (running.length > 0) {
            others = running.length - 1;
        } else if (upcoming.length > 0) {
            const firstStart = upcoming[0]._s;
            others = upcoming.filter(e => e.id !== upcoming[0].id && e._s.getTime() === firstStart.getTime()).length;
        }

        const nextIsMultiDay = Boolean(next && next.end_date && next.end_date !== next.date);
        const liveNow = Boolean(next && !nextIsMultiDay && next._s && isBefore(next._s, current) && isAfter(next._e, current));
        return {
            upcomingEvents: upcoming,
            runningEvents: running,
            nextEvent: next,
            otherEventsCount: others,
            isRunning: liveNow
        };
    }, [appData?.events]);

    const parkingPaid = useMemo(() => {
        if (!Array.isArray(appData?.parking) || appData.parking.length === 0) return null;
        return isParkingPaidNow(appData.parking[0]?.hours);
    }, [appData?.parking]);

    const upcomingCount = runningEvents.length + upcomingEvents.length;
    const hasTemp = weather && weather.temp !== '--' && weather.temp !== undefined && weather.temp !== null;

    return (
        <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full"
        >
            <div className="relative overflow-hidden rounded-2xl min-h-[370px] sm:min-h-[420px] bg-brand-deep border border-gold/25 shadow-floating flex flex-col justify-between p-5 sm:p-8">
                {/* Full-bleed Editorial Kőszeg Photo */}
                <img
                    src={heroPhoto}
                    alt="Kőszeg látképe"
                    className="absolute inset-0 w-full h-full object-cover scale-[1.01]"
                />

                {/* Layered Éjkék Scrim for High Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand/60 to-brand-deep/45" />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-deep/80 via-transparent to-transparent" />

                {/* TOP BAR: Eyebrow + Live Weather Pill */}
                <div className="relative z-10 flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 pt-1">
                        <span className="h-px w-5 bg-gold-light/80" />
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-gold-light">
                            visitKőszeg • Élmények. Élőben.
                        </span>
                    </div>

                    <div className="flex flex-col items-end">
                        <Link
                            to="/weather"
                            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/20 text-white transition-all active:scale-95"
                        >
                            <WeatherIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gold-light shrink-0" />
                            <div className="text-left leading-tight">
                                <div className="text-xs sm:text-sm font-bold text-white">
                                    {hasTemp ? `${weather.temp}°C` : 'Időjárás'}
                                </div>
                                <div className="text-[10px] font-medium text-white/80 max-w-[130px] truncate">
                                    {weather?.description && weather.description !== 'Nincs adat' ? weather.description : 'Kőszeg élőben'}
                                </div>
                            </div>
                        </Link>
                        <a
                            href="https://kiemet.hu"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 text-[10px] font-medium text-white/65 hover:text-gold-light transition-colors px-1"
                        >
                            kiemet.hu
                        </a>
                    </div>
                </div>

                {/* CENTER / BOTTOM EDITORIAL CONTENT */}
                <div className="relative z-10 mt-8 sm:mt-10 space-y-4">
                    <div>
                        <h1 className="text-3xl sm:text-5xl font-bold tracking-display text-white leading-[1.06] drop-shadow-sm max-w-2xl">
                            {greeting}
                        </h1>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            {upcomingCount > 0 && (
                                <Link
                                    to="/events"
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold transition-colors"
                                >
                                    <Calendar className="w-3 h-3 text-gold-light" />
                                    {upcomingCount} közelgő program
                                </Link>
                            )}
                            {parkingPaid !== null && (
                                <Link
                                    to="/parking"
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold transition-colors ${
                                        parkingPaid === false
                                            ? 'bg-emerald-500/25 border-emerald-300/40 text-emerald-100 hover:bg-emerald-500/35'
                                            : 'bg-gold/25 border-gold-light/40 text-gold-light hover:bg-gold/35'
                                    }`}
                                >
                                    <span className={`w-1.5 h-1.5 rounded-full ${parkingPaid === false ? 'bg-emerald-300' : 'bg-gold-light'}`} />
                                    {parkingPaid === false ? 'Parkolás most ingyenes' : 'Parkolás most fizetős'}
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* NEXT / LIVE EVENT GLASS TICKET STRIP */}
                    {nextEvent ? (
                        <Link
                            to={`/events/${nextEvent.id}`}
                            className="group flex items-center gap-3.5 sm:gap-4 p-3 sm:p-4 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-xl border border-white/20 transition-all duration-300"
                        >
                            {/* Event Thumbnail */}
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 bg-brand border border-white/15 flex items-center justify-center relative">
                                {nextEvent.image ? (
                                    <img
                                        src={`/images/events/${nextEvent.image}`}
                                        alt={nextEvent.nev?.[i18n.language] || nextEvent.nev?.hu || nextEvent.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : isRunning ? (
                                    <Clock className="w-5 h-5 text-rose-300" />
                                ) : (
                                    <Calendar className="w-5 h-5 text-gold-light" />
                                )}
                            </div>

                            {/* Event Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isRunning ? 'text-rose-300' : 'text-gold-light'}`}>
                                        {isRunning ? t('liveHero.nowAt') : t('liveHero.nextEvent')}
                                    </span>
                                    {otherEventsCount > 0 && (
                                        <span className="text-[10px] bg-gold/25 text-gold-light px-1.5 py-0.5 rounded-full border border-gold/30 font-semibold">
                                            +{otherEventsCount}
                                        </span>
                                    )}
                                </div>
                                <h2 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                                    {nextEvent.nev?.[i18n.language] || nextEvent.nev?.hu || nextEvent.name}
                                </h2>
                                <div className="flex items-center gap-1 text-[11px] text-white/75 mt-0.5">
                                    <MapPin className="w-3 h-3 shrink-0 text-gold-light/80" />
                                    <span className="line-clamp-1">
                                        {nextEvent.helyszin?.nev?.[i18n.language] || nextEvent.helyszin?.nev?.hu || nextEvent.location || 'Kőszeg'}
                                    </span>
                                </div>
                            </div>

                            {/* Live Countdown + Arrow */}
                            <div className="hidden xs:flex sm:flex items-center gap-3 shrink-0">
                                <EventCountdown targetDate={nextEvent._s} isRunning={isRunning} />
                                <ArrowRight className="w-4 h-4 text-gold-light group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                    ) : (
                        <Link to="/events" className="inline-block">
                            <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-gold-light border border-gold/40 font-semibold text-sm hover:opacity-90 transition-opacity shadow-card">
                                {t('liveHero.ctaEvents')}
                                <ArrowRight className="w-4 h-4" />
                            </span>
                        </Link>
                    )}
                </div>
            </div>
        </motion.section>
    );
};

export default LiveHero;
