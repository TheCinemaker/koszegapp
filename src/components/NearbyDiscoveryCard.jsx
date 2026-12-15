import React, { useContext, useMemo, useEffect, useState } from 'react';
import {
    MapPin,
    ArrowRight,
    Navigation,
    Coffee,
    Utensils,
    Pizza,
    Beer,
    IceCream,
    Landmark,
    Camera,
    Footprints,
    RotateCcw,
    Compass
} from 'lucide-react';
import { LocationContext } from '../contexts/LocationContext';
import { Link } from 'react-router-dom';

const KOSZEG_CENTER = { lat: 47.3895, lng: 16.5410 };
const IN_TOWN_RADIUS_KM = 25;

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const formatInTownDistance = (distKm) => {
    const m = distKm * 1000;
    if (m < 60) return 'Itt melletted • ~1 perc';
    if (m < 1000) {
        const mins = Math.max(1, Math.round(m / 75));
        return `${Math.round(m)} m • ~${mins} perc séta`;
    }
    return `${distKm.toFixed(1)} km távolságra`;
};

const formatDriveTime = (roadKm) => {
    const hours = roadKm / 78;
    const totalMins = Math.max(15, Math.round(hours * 60));
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if (h === 0) return `${m} perc`;
    return m > 0 ? `${h} óra ${m} perc` : `${h} óra`;
};

const getContextualSettings = (mode) => {
    const hour = new Date().getHours();

    if (mode === 'walking') {
        return {
            categories: ['attraction'],
            icon: Landmark,
            greetings: [
                'Kőszegi látnivaló a közeledben',
                'Séta közben érdemes benézni',
                'Történelmi érték pár lépésre'
            ]
        };
    }

    if (hour >= 5 && hour < 10) return {
        categories: ['pékség', 'tejivó'],
        icon: Coffee,
        greetings: ['Reggeli kávé & friss pékáru a közeledben', 'Indítsd a napot itt a közelben']
    };

    if ((hour >= 10 && hour < 12) || (hour >= 15 && hour < 17)) return {
        categories: ['kávézó', 'cukrászda'],
        icon: Coffee,
        greetings: ['Egy jó kávé vagy sütemény pár lépésre', 'Hangulatos kávészünet a közelben']
    };

    if (hour >= 12 && hour < 15) return {
        categories: ['étterem', 'pizzéria'],
        icon: Utensils,
        greetings: ['Ebédidő — ajánlatunk a közeledből', 'Finom ebéd pár perc sétára']
    };

    if (hour >= 17 && hour < 18) return {
        categories: ['fagyizó', 'cukrászda'],
        icon: IceCream,
        greetings: ['Délutáni édesség a közelben', 'Fagylalt vagy sütemény a közeledben']
    };

    if (hour >= 18 && hour < 21) return {
        categories: ['étterem', 'pizzéria'],
        icon: Pizza,
        greetings: ['Vacsoraötlet a közeledben', 'Hangulatos esti asztal vár']
    };

    return {
        categories: ['borozó', 'söröző'],
        icon: Beer,
        greetings: ['Esti kőszegi borozás a közeledben', 'Zárás előtt egy jó pohár bor']
    };
};

const NearbyDiscoveryCard = ({ appData }) => {
    const { location, requestLocation, startWatching, stopWatching } = useContext(LocationContext);
    const [greetingIndex, setGreetingIndex] = useState(0);
    const [mode, setMode] = useState('contextual');
    const [thumbFailed, setThumbFailed] = useState(false);

    useEffect(() => {
        let active = true;
        if (navigator.permissions?.query) {
            navigator.permissions.query({ name: 'geolocation' }).then((res) => {
                if (active && res.state === 'granted') startWatching();
            }).catch(() => {});
        }
        const interval = setInterval(() => {
            setGreetingIndex(prev => (prev + 1) % 3);
        }, 15000);
        return () => {
            active = false;
            stopWatching();
            clearInterval(interval);
        };
    }, []);

    const distFromKoszeg = useMemo(() => {
        if (!location?.lat || !location?.lng) return null;
        return calculateDistance(location.lat, location.lng, KOSZEG_CENTER.lat, KOSZEG_CENTER.lng);
    }, [location]);

    const isInTown = distFromKoszeg !== null && distFromKoszeg <= IN_TOWN_RADIUS_KM;

    const closestItem = useMemo(() => {
        if (!isInTown || (!appData?.restaurants && !appData?.attractions)) return null;

        const settings = getContextualSettings(mode);
        let pool = [];

        if (mode === 'walking') {
            pool = (appData.attractions || []).map(a => ({ ...a, kind: 'attraction', to: `/attractions/${a.id}`, icon: Camera }));
        } else {
            pool = (appData.restaurants || [])
                .filter(r => settings.categories.includes(r.type))
                .map(r => ({ ...r, kind: 'gastro', to: `/gastronomy/${r.id}`, icon: settings.icon }));

            if (pool.length === 0) {
                pool = (appData.attractions || []).map(a => ({ ...a, kind: 'attraction', to: `/attractions/${a.id}`, icon: Camera }));
            }
        }

        if (pool.length === 0) return null;

        const sorted = [...pool].sort((a, b) => {
            const latA = a.coords?.lat || a.coordinates?.lat;
            const lngA = a.coords?.lng || a.coordinates?.lng;
            const latB = b.coords?.lat || b.coordinates?.lat;
            const lngB = b.coords?.lng || b.coordinates?.lng;
            return calculateDistance(location.lat, location.lng, latA, lngA) - calculateDistance(location.lat, location.lng, latB, lngB);
        });

        const closest = sorted[0];
        const latCl = closest.coords?.lat || closest.coordinates?.lat;
        const lngCl = closest.coords?.lng || closest.coordinates?.lng;
        const dist = calculateDistance(location.lat, location.lng, latCl, lngCl);

        const thumbSrc = closest.image
            ? (closest.image.startsWith('/') ? closest.image : closest.kind === 'gastro' ? `/images/gastro/${closest.image}` : `/images/${closest.image}`)
            : null;

        return {
            ...closest,
            thumbSrc,
            humanDist: formatInTownDistance(dist),
            greeting: settings.greetings[greetingIndex % settings.greetings.length],
            settingsIcon: closest.icon || settings.icon || Landmark
        };
    }, [isInTown, location, appData, greetingIndex, mode]);

    // IN-TOWN DISCOVERY MODE
    if (isInTown && closestItem) {
        const Icon = closestItem.settingsIcon || Landmark;
        return (
            <div className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/[0.08] hover:border-gold/45 shadow-card hover:shadow-floating transition-all duration-300 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <Link to={closestItem.to} className="group flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-white/[0.06] text-brand dark:text-gold-light flex items-center justify-center border border-slate-200/80 dark:border-white/[0.08]">
                            {closestItem.thumbSrc && !thumbFailed ? (
                                <img
                                    src={closestItem.thumbSrc}
                                    alt={closestItem.name}
                                    loading="lazy"
                                    decoding="async"
                                    onError={() => setThumbFailed(true)}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Icon className="w-6 h-6" />
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-text dark:text-gold-light mb-0.5 truncate">
                                {closestItem.greeting}
                            </p>
                            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug mb-1 truncate group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
                                {closestItem.name}
                            </h2>
                            <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
                                <MapPin className="w-3.5 h-3.5 text-gold-text dark:text-gold-light shrink-0" />
                                <span className="text-xs font-medium">
                                    {closestItem.humanDist}
                                </span>
                            </div>
                        </div>
                    </Link>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => {
                                setThumbFailed(false);
                                setMode(mode === 'contextual' ? 'walking' : 'contextual');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-[11px] font-semibold text-slate-700 dark:text-zinc-200 border border-slate-200/80 dark:border-white/[0.08] hover:border-gold/45 transition-colors active:scale-95"
                        >
                            {mode === 'contextual' ? (
                                <><Footprints className="w-3.5 h-3.5 text-gold-text dark:text-gold-light" /> Séta mód</>
                            ) : (
                                <><RotateCcw className="w-3.5 h-3.5 text-gold-text dark:text-gold-light" /> Most ajánlott</>
                            )}
                        </button>

                        <Link
                            to={closestItem.to}
                            aria-label={`${closestItem.name} megnyitása`}
                            className="hidden md:flex w-9 h-9 rounded-xl bg-brand text-gold-light border border-gold/30 items-center justify-center hover:opacity-90 transition-opacity shrink-0"
                        >
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // NATIONAL / REMOTE VISITOR & DEFAULT TRIP PLANNER MODE
    const roadKm = distFromKoszeg !== null ? Math.max(25, Math.round(distFromKoszeg * 1.18)) : null;

    return (
        <div className="rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/[0.08] shadow-card p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-brand dark:text-gold-light border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center shrink-0">
                        <Compass className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-text dark:text-gold-light mb-0.5">
                            {roadKm ? `Kőszegtől ~${roadKm} km-re jársz` : 'Tervezd meg a kőszegi utad'}
                        </p>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                            {roadKm
                                ? `Kb. ${formatDriveTime(roadKm)} autóval az Alpokalja ékszerdobozáig`
                                : 'Hétvégi kiruccanás, borozók és történelmi séták egy helyen'}
                        </h2>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {roadKm ? (
                        <a
                            href="https://www.google.com/maps/dir/?api=1&destination=47.3895,16.5410"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-gold-light border border-gold/30 text-xs font-semibold hover:opacity-90 transition-opacity shadow-card"
                        >
                            <Navigation className="w-3.5 h-3.5" />
                            Útvonal Kőszegre
                        </a>
                    ) : (
                        <button
                            type="button"
                            onClick={requestLocation}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand text-gold-light border border-gold/30 text-xs font-semibold hover:opacity-90 transition-opacity shadow-card"
                        >
                            <Navigation className="w-3.5 h-3.5" />
                            Közelemben (GPS)
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NearbyDiscoveryCard;
