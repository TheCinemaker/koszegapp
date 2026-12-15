import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchInfo } from '../api';
import { Link } from 'react-router-dom';
import {
  IoMedkitOutline,
  IoFlameOutline,
  IoPawOutline,
  IoInformationCircleOutline,
  IoCallOutline,
  IoPhonePortraitOutline,
  IoShieldCheckmarkOutline,
  IoLeafOutline,
  IoChevronForward,
  IoPeopleOutline,
  IoBusinessOutline,
  IoMailOutline
} from 'react-icons/io5';

import { FadeUp } from '../components/AppleMotion';
import EditorialPageHeader from '../components/EditorialPageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import SEO from '../components/SEO';
import SeasonalCornerAccent from '../components/SeasonalCornerAccent';

// Ikon-leképezés (Io5 verziók)
const iconMap = {
  'FaAmbulance': IoMedkitOutline,
  'FaFirstAid': IoMedkitOutline,
  'FaFireExtinguisher': IoFlameOutline,
  'FaShieldAlt': IoShieldCheckmarkOutline,
  'FaPills': IoMedkitOutline,
  'FaPaw': IoPawOutline,
  'FaInfoCircle': IoInformationCircleOutline,
  'FaBuilding': IoBusinessOutline,
  'FaEnvelope': IoMailOutline,
  'FaMobileAlt': IoPhonePortraitOutline,
  'FaRestroom': IoInformationCircleOutline,
  'FaPeople': IoPeopleOutline
};

const PHONE_SPLIT_RE = /(\+\d{2}[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{3,4}|\b(?:112|1830|1818)\b)/g;
const PHONE_MATCH_RE = /^(\+\d{2}[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{3,4}|112|1830|1818)$/;

// Segédfüggvény: Telefonszámok és segélyhívók linkké alakítása
const linkifyPhones = (text) => {
  if (!text) return '';
  const parts = text.split(PHONE_SPLIT_RE);

  return parts.map((part, i) => {
    if (PHONE_MATCH_RE.test(part)) {
      return (
        <a
          key={i}
          href={`tel:${part.replace(/[\s-]/g, '')}`}
          className="inline-flex items-center gap-1.5 bg-brand/10 dark:bg-gold/15 text-brand dark:text-gold-light px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-all hover:bg-brand/15 dark:hover:bg-gold/25 mx-1 align-middle border border-brand/20 dark:border-gold/30"
        >
          <IoCallOutline className="text-sm" aria-hidden="true" />
          {part}
        </a>
      );
    }
    return <span key={i}>{part}</span>;
  });
};

export default function Info() {
  const { t } = useTranslation('info');
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInfo()
      .then(data => setItems(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const groupedItems = useMemo(() => {
    return items.reduce((acc, item) => {
      const category = item.category || 'other';
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {});
  }, [items]);

  const categoryOrder = [
    { key: 'emergency', title: t('categories.emergency'), color: 'bg-rose-600 text-white', icon: IoShieldCheckmarkOutline },
    { key: 'health', title: t('categories.health'), color: 'bg-emerald-700 text-white', icon: IoMedkitOutline },
    { key: 'tourism', title: t('categories.tourism'), color: 'bg-gradient-to-br from-brand to-brand-deep text-gold-light border border-gold/30', icon: IoLeafOutline },
    { key: 'app', title: t('categories.app'), color: 'bg-gradient-to-br from-brand to-brand-deep text-gold-light border border-gold/30', icon: IoInformationCircleOutline },
    { key: 'organizers', title: 'Programszervezőknek', color: 'bg-gradient-to-br from-brand to-brand-deep text-gold-light border border-gold/30', icon: IoPeopleOutline }
  ];

  if (loading) {
    return <LoadingSpinner fullScreen={true} label="Információk betöltése..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-surface-light dark:bg-surface-dark flex items-center justify-center p-4">
        <p className="text-rose-700 dark:text-rose-400 font-semibold text-center bg-surface-card dark:bg-surface-card-dark border border-rose-500/30 rounded-2xl px-6 py-4 shadow-card">
          Hiba: {error}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark pb-32 pt-4 px-4 relative text-slate-900 dark:text-white transition-colors duration-300">
      <SEO
        title="Kőszeg – Hasznos információk"
        description="Minden, amit Kőszegről tudni érdemes: nyitvatartások, tömegközlekedés, vészhelyzeti elérhetőségek, turisztikai iroda és praktikus tanácsok."
        url="/info"
        keywords="Kőszeg info, Kőszeg turisztikai iroda, Kőszeg közlekedés, Kőszeg nyitvatartás"
      />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* 1. EDITORIAL HEADER */}
        <EditorialPageHeader
          title={t('title')}
          subtitle={t('subtitle')}
          eyebrow="Hasznos tudnivalók"
          image="/images/fo_ter.webp"
          backTo="/"
        />

        <div className="space-y-8">
          {categoryOrder.map(({ key, title, color, icon: CatIcon }) => (
            groupedItems[key] && (
              <section key={key} className="relative">
                {/* Section Title */}
                <FadeUp delay={0.1} className="flex items-center gap-3 mb-4 pl-1">
                  <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center shadow-card`} aria-hidden="true">
                    <CatIcon className="text-lg" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h2>
                </FadeUp>

                {/* Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {groupedItems[key].map((item, idx) => {
                    const fallbackIcon = IoInformationCircleOutline;
                    const IconComponent = item.icon && iconMap[item.icon] ? iconMap[item.icon] : fallbackIcon;

                    const isFeature = item.id === 'info-99'; // "Rólunk" card
                    const isPartner = item.id === 'info-100'; // "Partners" card

                    // --- FEATURE CARD (Rólunk) ---
                    if (isFeature) {
                      return (
                        <FadeUp key={item.id} delay={Math.min(idx * 0.04, 0.25)} className="md:col-span-2">
                          <Link
                            to="/showcase"
                            className="
                              relative overflow-hidden group block
                              bg-gradient-to-br from-brand to-brand-deep border border-gold/30
                              rounded-2xl p-6 sm:p-8 text-white shadow-card hover:shadow-floating
                              transition-all duration-500 hover:scale-[1.01]
                            "
                          >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-gold/25 to-brand-light/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 group-hover:scale-110 transition-transform duration-1000 pointer-events-none" />

                            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 flex items-center justify-center shadow-card group-hover:rotate-6 transition-transform duration-500 shrink-0" aria-hidden="true">
                                <IconComponent className="text-3xl sm:text-4xl text-gold-light drop-shadow-lg" />
                              </div>
                              <div className="flex-1">
                                <h3 className="text-2xl sm:text-3xl font-bold mb-2 tracking-tight text-white">{t('aboutCard.title')}</h3>
                                <p className="text-white/90 text-sm leading-relaxed max-w-lg mb-6 font-medium">
                                  {t('aboutCard.desc')}
                                </p>
                                <span className="inline-flex items-center gap-2 bg-white text-brand-deep px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-transform duration-300 group-hover:scale-105 shadow-card">
                                  {t('aboutCard.button')} <IoChevronForward aria-hidden="true" />
                                </span>
                              </div>
                            </div>
                          </Link>
                        </FadeUp>
                      );
                    }

                    // --- PARTNER CARD ---
                    if (isPartner) {
                      return (
                        <FadeUp key={item.id} delay={Math.min(idx * 0.04, 0.25)} className="md:col-span-2">
                          <Link
                            to="/partners"
                            className="
                              relative overflow-hidden group block
                              bg-gradient-to-br from-brand-deep to-brand border border-gold/30
                              rounded-2xl p-6 sm:p-8 text-white shadow-card hover:shadow-floating
                              transition-all duration-500 hover:scale-[1.01]
                            "
                          >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-brand-light/20 to-gold/25 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 group-hover:scale-110 transition-transform duration-1000 pointer-events-none" />

                            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 flex items-center justify-center shadow-card group-hover:rotate-6 transition-transform duration-500 shrink-0" aria-hidden="true">
                                <IconComponent className="text-3xl sm:text-4xl text-gold-light drop-shadow-lg" />
                              </div>
                              <div className="flex-1">
                                <h3 className="text-2xl sm:text-3xl font-bold mb-2 tracking-tight text-white">{item.title}</h3>
                                <p className="text-white/90 text-sm leading-relaxed max-w-lg mb-6 font-medium">
                                  {item.content}
                                </p>
                                <span className="inline-flex items-center gap-2 bg-white text-brand-deep px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-transform duration-300 group-hover:scale-105 shadow-card">
                                  Megismerem <IoChevronForward aria-hidden="true" />
                                </span>
                              </div>
                            </div>
                          </Link>
                        </FadeUp>
                      );
                    }

                    // --- STANDARD CARD ---
                    return (
                      <FadeUp key={item.id} delay={Math.min(idx * 0.04, 0.25)}>
                        <div className="
                          group relative h-full
                          bg-surface-card dark:bg-surface-card-dark
                          border border-slate-200/80 dark:border-white/15
                          rounded-2xl p-6 shadow-card hover:shadow-floating
                          transition-all duration-500 hover:scale-[1.01] active:scale-[0.99]
                          flex flex-col
                        ">
                          <SeasonalCornerAccent position="top-right" />
                          <div className="flex items-start gap-4">
                            {/* Icon Box */}
                            <div
                              className={`
                                w-12 h-12 rounded-xl flex items-center justify-center shadow-card shrink-0
                                ${color} group-hover:scale-105 group-hover:rotate-3 transition-all duration-500
                              `}
                              aria-hidden="true"
                            >
                              <IconComponent className="text-xl" />
                            </div>

                            <div className="flex-1 min-w-0 pt-0.5">
                              <h3 className="pr-8 font-bold text-slate-900 dark:text-white mb-2 leading-tight">
                                {item.title}
                              </h3>
                              <div className="text-sm font-medium text-slate-600 dark:text-zinc-300 leading-relaxed break-words">
                                {linkifyPhones(item.content)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </FadeUp>
                    );
                  })}
                </div>
              </section>
            )
          ))}
        </div>
      </div>
    </div>
  );
}
