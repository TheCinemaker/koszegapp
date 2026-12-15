import React, { useState, useRef, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { DarkModeContext } from '../contexts/DarkModeContext';
import { Settings, Moon, Sun, Globe, Contrast } from 'lucide-react';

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
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Beállítások"
        className={`
          w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full
          bg-surface-card/95 dark:bg-surface-card-dark/95
          sm:backdrop-blur-md
          border border-slate-200/80 dark:border-white/15
          text-slate-700 dark:text-zinc-200
          hover:bg-surface-card dark:hover:bg-surface-card-dark
          transition-all duration-300 hover:scale-105 active:scale-95 shadow-card
          ${isOpen ? 'ring-2 ring-gold/60' : ''}
        `}
      >
        <Settings
          className={`w-[18px] h-[18px] sm:w-5 sm:h-5 transition-transform duration-500 ${isOpen ? 'rotate-90 text-[#735e31] dark:text-gold-light' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Alkalmazás beállítások"
          className="absolute right-0 top-12 z-50 w-72 p-5 bg-surface-card dark:bg-surface-card-dark rounded-3xl border border-slate-200/80 dark:border-white/15 shadow-floating flex flex-col gap-4"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-white/15">
            <span className="text-xs font-bold text-[#735e31] dark:text-gold-light uppercase tracking-widest">
              Beállítások
            </span>
          </div>

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-slate-800 dark:text-zinc-200">
              {dark
                ? <Moon className="w-4 h-4 text-gold-light" aria-hidden="true" />
                : <Sun className="w-4 h-4 text-[#735e31]" aria-hidden="true" />
              }
              <span className="font-semibold text-sm">Sötét mód</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={dark}
              onClick={toggleDark}
              aria-label="Sötét mód váltása"
              className={`
                relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold
                ${dark ? 'bg-brand border border-gold/40' : 'bg-slate-300 dark:bg-zinc-700'}
              `}
            >
              <span
                className={`
                  block absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200
                  ${dark ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>

          {/* Ambient Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-slate-800 dark:text-zinc-200">
              <Contrast className="w-4 h-4 text-[#735e31] dark:text-gold-light" aria-hidden="true" />
              <span className="font-semibold text-sm">Élő háttér</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={ambientEnabled}
              onClick={() => {
                const newValue = !ambientEnabled;
                localStorage.setItem('ambientMode', newValue);
                window.dispatchEvent(new Event('ambient-mode-change'));
                setAmbientEnabled(newValue);
              }}
              aria-label="Élő háttér váltása"
              className={`
                relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold
                ${ambientEnabled ? 'bg-brand border border-gold/40' : 'bg-slate-300 dark:bg-zinc-700'}
              `}
            >
              <span
                className={`
                  block absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200
                  ${ambientEnabled ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>

          {/* Language Selector */}
          <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/80 dark:border-white/15">
            <div className="flex items-center gap-2 text-slate-800 dark:text-zinc-200 mb-1">
              <Globe className="w-4 h-4 text-[#735e31] dark:text-gold-light" aria-hidden="true" />
              <span className="font-semibold text-sm">Nyelv / Language</span>
            </div>

            <div className="flex flex-col gap-1">
              {languages.map((lang) => {
                const active = i18n.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => changeLanguage(lang.code)}
                    className={`
                      flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all
                      ${active
                        ? 'bg-brand/10 dark:bg-gold/15 text-brand dark:text-gold-light font-semibold'
                        : 'hover:bg-surface-light dark:hover:bg-white/5 text-slate-700 dark:text-zinc-300'}
                    `}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="w-7 h-5 rounded-lg bg-surface-light dark:bg-white/10 border border-slate-200/80 dark:border-white/15 text-[10px] font-bold tracking-wider flex items-center justify-center">
                        {lang.short}
                      </span>
                      {lang.label}
                    </span>
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand dark:bg-gold-light" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
