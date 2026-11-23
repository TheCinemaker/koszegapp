import React, { useState, useRef, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { DarkModeContext } from '../contexts/DarkModeContext';
import {
    IoSettingsOutline,
    IoMoon,
    IoSunny,
    IoGlobeOutline,
    IoSparklesOutline
} from 'react-icons/io5';
import { motion, AnimatePresence } from 'framer-motion';

const languages = [
    { code: 'hu', label: 'Magyar', short: 'HU' },
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'de', label: 'Deutsch', short: 'DE' }
];

export default function SettingsMenu() {
    const { i18n } = useTranslation();
    const { dark, toggleDark } = useContext(DarkModeContext);
    const [isOpen, setIsOpen] = useState(false);
    const [ambientEnabled, setAmbientEnabled] = useState(localStorage.getItem('ambientMode') !== 'false');
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const changeLanguage = (code) => {
        i18n.changeLanguage(code);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={menuRef}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                  w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-full
                  bg-white/20 dark:bg-black/20
                  backdrop-blur-md
                  border border-white/20
                  text-slate-700 dark:text-zinc-200
                  hover:bg-white/40 dark:hover:bg-black/40
                  transition-all duration-300 hover:scale-105 active:scale-95
                  ${isOpen ? 'bg-white/40 dark:bg-black/40 ring-2 ring-gold/50' : ''}
                `}
                aria-label="Beállítások"
            >
                <IoSettingsOutline className={`text-lg sm:text-xl transition-transform duration-500 ${isOpen ? 'rotate-90 text-gold-text dark:text-gold-light' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 top-12 z-50 w-72 p-5
                       bg-surface-card dark:bg-surface-card-dark
                       rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-floating
                       flex flex-col gap-4"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between pb-2 border-b border-slate-200/70 dark:border-white/10">
                            <span className="text-[11px] font-bold text-gold-text dark:text-gold-light uppercase tracking-widest">
                                Beállítások
                            </span>
                        </div>

                        {/* Dark Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-slate-800 dark:text-zinc-200">
                                {dark
                                    ? <IoMoon className="text-gold-light text-base" />
                                    : <IoSunny className="text-gold-text text-base" />
                                }
                                <span className="font-semibold text-sm">Sötét mód</span>
                            </div>
                            <button
                                onClick={toggleDark}
                                aria-label="Sötét mód váltása"
                                className={`
                                  relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none
                                  ${dark ? 'bg-brand border border-gold/40' : 'bg-slate-300 dark:bg-zinc-700'}
                                `}
                            >
                                <motion.div
                                    layout
                                    className={`
                                      absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm
                                      ${dark ? 'translate-x-6' : 'translate-x-0'}
                                    `}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>

                        {/* Ambient Mode Toggle */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-slate-800 dark:text-zinc-200">
                                <IoSparklesOutline className="text-gold-text dark:text-gold-light text-base" />
                                <span className="font-semibold text-sm">Élő háttér</span>
                            </div>
                            <button
                                onClick={() => {
                                    const newValue = !ambientEnabled;
                                    localStorage.setItem('ambientMode', newValue);
                                    window.dispatchEvent(new Event('ambient-mode-change'));
                                    setAmbientEnabled(newValue);
                                }}
                                aria-label="Élő háttér váltása"
                                className={`
                                  relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none
                                  ${ambientEnabled ? 'bg-brand border border-gold/40' : 'bg-slate-300 dark:bg-zinc-700'}
                                `}
                            >
                                <motion.div
                                    layout
                                    className={`
                                      absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm
                                      ${ambientEnabled ? 'translate-x-6' : 'translate-x-0'}
                                    `}
                                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                />
                            </button>
                        </div>

                        {/* Language Selector */}
                        <div className="flex flex-col gap-2 pt-1 border-t border-slate-200/70 dark:border-white/10">
                            <div className="flex items-center gap-2 text-slate-800 dark:text-zinc-200 mb-1 pt-1">
                                <IoGlobeOutline className="text-gold-text dark:text-gold-light" />
                                <span className="font-semibold text-sm">Nyelv / Language</span>
                            </div>

                            <div className="flex flex-col gap-1">
                                {languages.map((lang) => {
                                    const active = i18n.language === lang.code;
                                    return (
                                        <button
                                            key={lang.code}
                                            onClick={() => changeLanguage(lang.code)}
                                            className={`
                                              flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all
                                              ${active
                                                    ? 'bg-brand/10 dark:bg-gold/15 text-brand dark:text-gold-light font-semibold'
                                                    : 'hover:bg-surface-light dark:hover:bg-white/5 text-slate-600 dark:text-zinc-300'}
                                            `}
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <span className="w-7 h-5 rounded-lg bg-surface-light dark:bg-white/10 border border-slate-200/80 dark:border-white/10 text-[10px] font-bold tracking-wider flex items-center justify-center">
                                                    {lang.short}
                                                </span>
                                                {lang.label}
                                            </span>
                                            {active && (
                                                <motion.div layoutId="activeLang" className="w-1.5 h-1.5 rounded-full bg-brand dark:bg-gold-light" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
