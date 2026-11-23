import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoTrashOutline, IoWarningOutline, IoArrowForward, IoLeafOutline, IoWaterOutline, IoInformationCircleOutline, IoSearchOutline, IoCheckmarkCircle, IoLogIn, IoLogOut, IoPerson, IoCalendar, IoQrCode, IoSyncOutline, IoMedkitOutline, IoBookOutline, IoCartOutline, IoBusinessOutline, IoBusOutline } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import toast from 'react-hot-toast';
import EditorialPageHeader from '../components/EditorialPageHeader';

import { useAuth } from '../contexts/AuthContext';
import { format, parseISO, isAfter, isSameDay, addDays, getDay, startOfDay } from 'date-fns';
import { hu } from 'date-fns/locale';

import scheduleData from '../data/wasteSchedule.json';

import DoctorsModal from '../components/DoctorsModal';
import ProvidersModal from '../components/ProvidersModal';
import CityServicesModal from '../components/CityServicesModal';
import ShopsModal from '../components/ShopsModal';
import TransportModal from '../components/TransportModal';
import MassScheduleModal from '../components/MassScheduleModal';

import UserBookingsRibbon from '../components/UserBookingsRibbon';
import UserMessageRibbon from '../components/UserMessageRibbon';

import { FadeUp, ParallaxImage } from '../components/AppleMotion';

const DAY_MAP_HU = {
    'Vasárnap': 0, 'Hétfő': 1, 'Kedd': 2, 'Szerda': 3, 'Csütörtök': 4, 'Péntek': 5, 'Szombat': 6
};

// --- HELPER COMPONENT: Feature Card ---
const FeatureCard = ({ title, subtitle, icon, onClick, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className="
            cursor-pointer 
            relative overflow-hidden
            bg-surface-card dark:bg-surface-card-dark
            rounded-2xl 
            border border-slate-200/80 dark:border-white/10 
            shadow-card hover:shadow-floating
            transition-all duration-300
            p-5
            flex flex-col justify-between 
            h-full min-h-[110px]
            group
        "
    >
        {/* Subtle Gold Ambient Glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-gold/10 blur-[50px] rounded-full group-hover:bg-gold/20 transition-colors duration-500 pointer-events-none" />

        <div className="relative z-10">
            <div className="w-12 h-12 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center text-2xl shadow-sm mb-3 transform group-hover:scale-105 transition-transform duration-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight mb-1">
                {title}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {subtitle}
            </p>
        </div>

        <div className="relative z-10 flex justify-end mt-4">
            <div className="w-10 h-10 rounded-full bg-brand/10 dark:bg-white/10 flex items-center justify-center text-brand dark:text-gold-light group-hover:bg-brand group-hover:text-gold-light transition-all duration-300">
                <IoArrowForward className="text-lg" />
            </div>
        </div>
    </motion.div>
);

export default function LocalDashboard() {
    const [searchTerm, setSearchTerm] = useState('');
    const [showTomorrowDetails, setShowTomorrowDetails] = useState(false);
    const [providers, setProviders] = useState([]);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProviders = async () => {
            const { data, error } = await supabase.from('providers').select('*');
            if (error) console.error("Error fetching providers:", error);
            else setProviders(data || []);
        };
        fetchProviders();
    }, []);

    // Modals
    const [isProvidersModalOpen, setIsProvidersModalOpen] = useState(false);
    const [showDoctorsModal, setShowDoctorsModal] = useState(false);
    const [showCityServicesModal, setShowCityServicesModal] = useState(false);
    const [showShopsModal, setShowShopsModal] = useState(false);
    const [showTransportModal, setShowTransportModal] = useState(false);
    const [showMassModal, setShowMassModal] = useState(false);

    // --- WASTE LOGIC ---
    const scheduleEndDate = useMemo(() => {
        const dates = Object.keys(scheduleData.schedule || {}).sort();
        return dates.length > 0 ? dates[dates.length - 1] : null;
    }, []);

    const isScheduleExpired = useMemo(() => {
        if (!scheduleEndDate) return true;
        return isAfter(startOfDay(new Date()), parseISO(scheduleEndDate));
    }, [scheduleEndDate]);

    const getNextDateForZone = (code) => {
        if (!code) return null;
        const today = startOfDay(new Date());
        const dates = Object.keys(scheduleData.schedule).sort();
        for (const dStr of dates) {
            const d = parseISO(dStr);
            if (isAfter(d, today) || isSameDay(d, today)) {
                const codes = scheduleData.schedule[dStr];
                if (codes.includes(code)) return d;
            }
        }
        return null;
    };
    const formatDate = (date) => {
        if (!date) return '-';
        if (typeof date === 'string') return date;
        return format(date, 'yyyy. MM. dd.', { locale: hu }) + ` (${format(date, 'EEEE', { locale: hu })})`;
    };

    const tomorrowInfo = useMemo(() => {
        const now = new Date();
        const tomorrow = addDays(now, 1);
        const tomorrowDoW = format(tomorrow, 'EEEE', { locale: hu });
        const blackDay = tomorrowDoW.charAt(0).toUpperCase() + tomorrowDoW.slice(1);

        const dateStr = format(tomorrow, 'yyyy-MM-dd');
        const isExpired = Boolean(scheduleEndDate) && isAfter(startOfDay(tomorrow), parseISO(scheduleEndDate));

        const scheduleCodes = scheduleData.schedule[dateStr] || [];
        const activeYellow = scheduleCodes.filter(z => z.startsWith('SZ'));
        const activeGreen = scheduleCodes.filter(z => z.startsWith('Z') || z.startsWith('K'));

        const blackStreets = [];
        const yellowStreets = [];
        const greenStreets = [];

        Object.entries(scheduleData.streets).forEach(([street, codes]) => {
            if (codes.black === blackDay) blackStreets.push(street);
            if (codes.yellow && activeYellow.includes(codes.yellow)) yellowStreets.push(street);
            if (codes.green && activeGreen.includes(codes.green)) greenStreets.push(street);
        });

        return {
            date: formatDate(tomorrow),
            blackDay,
            yellowZones: activeYellow,
            greenZones: activeGreen,
            blackStreets: blackStreets.sort(),
            yellowStreets: yellowStreets.sort(),
            greenStreets: greenStreets.sort(),
            hasPickup: blackStreets.length > 0 || yellowStreets.length > 0 || greenStreets.length > 0,
            isExpired
        };
    }, [scheduleEndDate]);

    const filteredStreets = useMemo(() => {
        if (!searchTerm || searchTerm.length < 2) return [];
        const term = searchTerm.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const entries = Object.entries(scheduleData.streets);

        return entries
            .filter(([name]) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(term))
            .slice(0, 30)
            .map(([name, codes]) => {
                const nextYellowDate = getNextDateForZone(codes.yellow);
                const nextGreenDate = getNextDateForZone(codes.green);
                return {
                    street: name,
                    nextBlack: codes.black,
                    nextYellow: nextYellowDate ? formatDate(nextYellowDate) : null,
                    nextGreen: nextGreenDate ? formatDate(nextGreenDate) : null,
                    yellowCode: codes.yellow,
                    greenCode: codes.green
                };
            });
    }, [searchTerm]);


    return (
        <div className="min-h-screen bg-transparent dark:bg-surface-dark overflow-x-hidden pt-4 pb-28">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
                {/* --- HERO SECTION --- */}
                <EditorialPageHeader
                    title="Kőszegieknek"
                    subtitle="Helyi információk és városi szolgáltatások"
                    eyebrow="Helyieknek"
                    image="/images/fo_ter.jpg"
                    backTo="/"
                />

                {/* --- WASTE MONITOR SECTION (FEATURED) --- */}
                <FadeUp delay={0.1}>
                    <motion.div
                        className="
                            relative overflow-hidden
                            bg-surface-card dark:bg-surface-card-dark
                            rounded-2xl
                            border border-slate-200/80 dark:border-white/10
                            shadow-card hover:shadow-floating
                            transition-shadow duration-300
                        "
                    >
                        {/* Subtle ambient glow */}
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-gold/15 to-transparent dark:from-gold/10 pointer-events-none blur-3xl rounded-full translate-x-1/3 -translate-y-1/3" />

                        <div className="p-6 sm:p-10 relative z-10">
                            <div className="flex flex-col md:flex-row md:items-start gap-8">

                                {/* Left: Search & Info */}
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center text-2xl shadow-sm">
                                                <IoSyncOutline />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Hulladéknaptár</h2>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 border border-emerald-600/20 text-[11px] font-bold uppercase tracking-wider">
                                            <IoLeafOutline className="text-xs" /> Öko
                                        </span>
                                    </div>

                                    {/* Search Input */}
                                    <div className="relative group">
                                        <IoSearchOutline className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand dark:group-focus-within:text-gold-light transition-colors text-lg" />
                                        <input
                                            type="text"
                                            placeholder="Keresd meg az utcádat..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="
                                                w-full h-14 pl-12 pr-4 rounded-xl
                                                bg-slate-100/80 dark:bg-white/5
                                                border border-slate-200/80 dark:border-white/10 focus:border-gold/60
                                                text-slate-900 dark:text-white font-medium
                                                placeholder-slate-400
                                                focus:outline-none focus:ring-4 focus:ring-gold/15
                                                transition-all
                                            "
                                        />
                                    </div>

                                    {/* Quick Status / Global Info */}
                                    {!searchTerm && (
                                        <div className="bg-surface-light/80 dark:bg-white/5 rounded-xl p-5 border border-slate-200/70 dark:border-white/10">
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className="w-2 h-2 rounded-full bg-emerald-600" />
                                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Holnapi körkép</span>
                                            </div>

                                            {(isScheduleExpired || tomorrowInfo.isExpired) ? (
                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-2.5 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200/80 dark:border-amber-500/30 rounded-xl p-3.5">
                                                        <IoWarningOutline className="text-lg shrink-0 mt-0.5" />
                                                        <div className="text-xs leading-relaxed space-y-2">
                                                            <p className="font-semibold">
                                                                A 2026-os szelektív és zöldhulladék naptár lejárt ({scheduleEndDate}), a 2027-es menetrend feltöltés alatt áll. A heti kommunális szállítási nap utcakeresővel továbbra is lekérdezhető.
                                                            </p>
                                                            <div className="flex flex-wrap gap-2 pt-0.5">
                                                                <a
                                                                    href="https://stkh.hu"
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand text-gold-light border border-gold/30 font-semibold hover:opacity-90 transition-opacity"
                                                                >
                                                                    STKH.hu <IoArrowForward className="text-[10px]" />
                                                                </a>
                                                                <a
                                                                    href="https://mohu.hu"
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface-card dark:bg-surface-card-dark text-brand dark:text-gold-light border border-slate-200/80 dark:border-white/10 font-semibold hover:opacity-90 transition-opacity"
                                                                >
                                                                    MOHU.hu <IoArrowForward className="text-[10px]" />
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : tomorrowInfo.hasPickup ? (
                                                <div className="space-y-3">
                                                    <p className="text-slate-600 dark:text-slate-300 font-medium text-sm">
                                                        Holnap (<span className="text-slate-900 dark:text-white font-bold">{tomorrowInfo.date}</span>) az alábbi hulladékokat szállítják:
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {tomorrowInfo.blackStreets.length > 0 && (
                                                            <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5">
                                                                <IoTrashOutline className="text-sm" /> Vegyes ({tomorrowInfo.blackDay})
                                                            </span>
                                                        )}
                                                        {tomorrowInfo.yellowStreets.length > 0 && (
                                                            <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5">
                                                                <IoSyncOutline className="text-sm" /> Szelektív
                                                            </span>
                                                        )}
                                                        {tomorrowInfo.greenStreets.length > 0 && (
                                                            <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold inline-flex items-center gap-1.5">
                                                                <IoLeafOutline className="text-sm" /> Zöld
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => setShowTomorrowDetails(!showTomorrowDetails)}
                                                        className="text-xs text-brand dark:text-gold-light font-bold hover:underline mt-1 inline-flex items-center gap-1"
                                                    >
                                                        <IoInformationCircleOutline />
                                                        {showTomorrowDetails ? 'Részletes utcalista elrejtése' : 'Melyik utcákban?'}
                                                    </button>

                                                    <AnimatePresence>
                                                        {showTomorrowDetails && (
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: "auto", opacity: 1 }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                className="overflow-hidden"
                                                            >
                                                                <div className="pt-3 text-xs text-slate-500 dark:text-slate-400 space-y-2 border-t border-slate-200 dark:border-white/10 mt-3">
                                                                    {tomorrowInfo.blackStreets.length > 0 && <p><strong className="text-slate-700 dark:text-slate-200">Vegyes:</strong> {tomorrowInfo.blackStreets.join(', ')}</p>}
                                                                    {tomorrowInfo.yellowStreets.length > 0 && <p><strong className="text-amber-700 dark:text-amber-400">Szelektív:</strong> {tomorrowInfo.yellowStreets.join(', ')}</p>}
                                                                    {tomorrowInfo.greenStreets.length > 0 && <p><strong className="text-emerald-600 dark:text-emerald-400">Zöld:</strong> {tomorrowInfo.greenStreets.join(', ')}</p>}
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                                                    <IoCheckmarkCircle className="text-xl text-emerald-600" />
                                                    <span className="text-sm">Holnap nincs tervezett szállítás Kőszegen.</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Right: Result Cards (Scrollable) */}
                                <div className="w-full md:w-[45%] md:max-h-[300px] md:overflow-y-auto custom-scrollbar md:pl-2">
                                    <div className="space-y-3">
                                        <AnimatePresence>
                                            {filteredStreets.map((item, idx) => (
                                                <motion.div
                                                    key={item.street}
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, scale: 0.9 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="bg-surface-light/80 dark:bg-white/5 rounded-xl p-4 border border-slate-200/70 dark:border-white/10"
                                                >
                                                    <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-lg">{item.street}</h3>
                                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                                                        <div className="bg-surface-card dark:bg-surface-card-dark rounded-lg p-2 flex flex-col items-center justify-center text-center border border-slate-200/70 dark:border-white/10">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase">Kommunális</span>
                                                            <span className="font-bold text-slate-700 dark:text-slate-200">{item.nextBlack}</span>
                                                        </div>
                                                        {item.yellowCode && (
                                                            <div className="rounded-lg p-2 flex flex-col items-center justify-center text-center border bg-amber-50 dark:bg-amber-900/15 border-amber-200/80 dark:border-amber-500/20">
                                                                <span className="text-[10px] font-bold text-amber-800 dark:text-amber-400 uppercase">Szelektív ({item.yellowCode})</span>
                                                                <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{item.nextYellow || '2027-es naptár hamarosan'}</span>
                                                            </div>
                                                        )}
                                                        {item.greenCode && (
                                                            <div className="rounded-lg p-2 flex flex-col items-center justify-center text-center border bg-emerald-50 dark:bg-emerald-900/15 border-emerald-200/80 dark:border-emerald-500/20">
                                                                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase">Zöld ({item.greenCode})</span>
                                                                <span className="font-bold text-xs text-slate-800 dark:text-slate-100">{item.nextGreen || '2027-es naptár hamarosan'}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>

                                        {searchTerm.length >= 2 && filteredStreets.length === 0 && (
                                            <div className="text-center py-8 text-slate-400">
                                                Nincs találat...
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    </motion.div>
                </FadeUp>

                {/* --- SERVICES GRID --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                    <FeatureCard
                        title="Orvosi Rendelők"
                        subtitle="Háziorvosok, szakrendelések és ügyeleti információk"
                        icon={<IoMedkitOutline />}
                        delay={0.2}
                        onClick={() => setShowDoctorsModal(true)}
                    />

                    <FeatureCard
                        title="Templomok & Hitélet"
                        subtitle="Miserendek és egyházi hírek"
                        icon={<IoBookOutline />}
                        delay={0.25}
                        onClick={() => setShowMassModal(true)}
                    />

                    <FeatureCard
                        title="Boltok & Üzletek"
                        subtitle="Nyitvatartások, elérhetőségek és helyi vállalkozások"
                        icon={<IoCartOutline />}
                        delay={0.3}
                        onClick={() => setShowShopsModal(true)}
                    />

                    <FeatureCard
                        title="Városi Szolgáltatások"
                        subtitle="Posta, Kormányablak, Piac és egyéb hivatalok"
                        icon={<IoBusinessOutline />}
                        delay={0.4}
                        onClick={() => setShowCityServicesModal(true)}
                    />

                    <FeatureCard
                        title="Menetrendek"
                        subtitle="Busz és vonat indulások, helyi közlekedés"
                        icon={<IoBusOutline />}
                        delay={0.5}
                        onClick={() => setShowTransportModal(true)}
                    />
                </div>
            </div>

            {/* Modals */}
            <DoctorsModal isOpen={showDoctorsModal} onClose={() => setShowDoctorsModal(false)} />
            <CityServicesModal isOpen={showCityServicesModal} onClose={() => setShowCityServicesModal(false)} />
            <ShopsModal isOpen={showShopsModal} onClose={() => setShowShopsModal(false)} />
            <TransportModal isOpen={showTransportModal} onClose={() => setShowTransportModal(false)} />
            <MassScheduleModal isOpen={showMassModal} onClose={() => setShowMassModal(false)} />

            {/* Providers Selection Modal */}
            <AnimatePresence>
                {isProvidersModalOpen && (
                    <ProvidersModal
                        isOpen={isProvidersModalOpen}
                        onClose={() => setIsProvidersModalOpen(false)}
                    />
                )}
            </AnimatePresence>

            <UserBookingsRibbon />
            <UserMessageRibbon />
        </div >
    );
}
