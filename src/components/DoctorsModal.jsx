import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose, IoCallOutline, IoTimeOutline, IoLocationOutline, IoMailOutline, IoMedkitOutline, IoPersonOutline, IoFitnessOutline, IoWarningOutline, IoGlobeOutline } from 'react-icons/io5';
import doctorsData from '../data/doctors.json';

export default function DoctorsModal({ isOpen, onClose }) {
    const [activeTab, setActiveTab] = useState('gps'); // gps, pediatrics, dentists, onCall

    const tabs = [
        { id: 'gps', label: 'Háziorvos', icon: <IoPersonOutline /> },
        { id: 'pediatrics', label: 'Gyermek', icon: <IoFitnessOutline /> },
        { id: 'dentists', label: 'Fogorvos', icon: <IoMedkitOutline /> },
        { id: 'pharmacies', label: 'Gyógyszertár', icon: <IoMedkitOutline /> },
        { id: 'onCall', label: 'Ügyelet', icon: <IoWarningOutline /> },
    ];

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="bg-surface-card dark:bg-surface-card-dark rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="p-6 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                            <span className="w-10 h-10 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center text-xl shrink-0">
                                <IoMedkitOutline />
                            </span>
                            Orvosi Rendelők
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        >
                            <IoClose className="text-2xl text-slate-500 dark:text-slate-400" />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex p-2 gap-2 bg-surface-light dark:bg-white/5 border-b border-slate-200/80 dark:border-white/10 overflow-x-auto shrink-0">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                  flex-1 min-w-[100px] py-2.5 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all whitespace-nowrap
                  ${activeTab === tab.id
                                        ? 'bg-brand text-gold-light border border-gold/30 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10'}
                `}
                            >
                                <span className="text-lg">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">

                        {/* On Call Special View */}
                        {activeTab === 'onCall' && (
                            <div className="space-y-6">
                                <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-900/15 border border-rose-200/80 dark:border-rose-500/30">
                                    <h3 className="text-xl font-bold text-rose-700 dark:text-rose-400 mb-2">{doctorsData.onCall.title}</h3>
                                    <div className="flex items-center gap-2 text-rose-600 dark:text-rose-300 font-bold mb-4">
                                        <IoCallOutline className="text-xl" />
                                        <a href={`tel:${doctorsData.onCall.phone}`} className="hover:underline">{doctorsData.onCall.phone}</a>
                                    </div>
                                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300 mb-4">
                                        <IoLocationOutline className="text-xl shrink-0 mt-0.5" />
                                        <span>{doctorsData.onCall.address}</span>
                                    </div>
                                    <div className="space-y-2 mb-4">
                                        {doctorsData.onCall.hours.map((h, i) => (
                                            <div key={i} className="flex justify-between text-sm border-b border-rose-200/50 dark:border-rose-800/20 pb-1 last:border-0">
                                                <span className="font-medium">{h.days}</span>
                                                <span className="font-bold">{h.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-xs text-rose-600/80 dark:text-rose-400/80 italic">
                                        {doctorsData.onCall.note}
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-surface-light dark:bg-white/5 border border-slate-200/70 dark:border-white/10 text-center text-sm text-slate-600 dark:text-slate-300">
                                    Súlyos, életveszélyes esetben azonnal: <strong className="text-rose-600 dark:text-rose-400">112</strong>
                                </div>
                            </div>
                        )}

                        {/* List Views (GP, Ped, Dent, Pharmacies) */}
                        {activeTab !== 'onCall' && doctorsData[activeTab] && (
                            <div className="space-y-4">
                                {doctorsData[activeTab].map((doc, idx) => (
                                    <div
                                        key={idx}
                                        className="p-5 rounded-2xl bg-surface-light/60 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-card hover:shadow-floating transition-shadow"
                                    >
                                        <div className="flex justify-between items-start gap-2">
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                                                {doc.name}
                                            </h3>
                                            {doc.isOnline && (
                                                <span className="inline-block px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border border-emerald-600/20 text-[10px] font-bold uppercase tracking-wide">
                                                    Online
                                                </span>
                                            )}
                                        </div>

                                        {doc.district && (
                                            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-gold/15 dark:bg-gold/20 text-gold-text dark:text-gold-light border border-gold/30 text-xs font-bold mb-3">
                                                {doc.district}
                                            </span>
                                        )}

                                        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                                            {doc.address && (
                                                <div className="flex items-start gap-2">
                                                    <IoLocationOutline className="text-lg text-slate-400 shrink-0 mt-0.5" />
                                                    <span>{doc.address}</span>
                                                </div>
                                            )}
                                            {doc.phone && doc.phone !== '-' && (
                                                <div className="flex items-center gap-2">
                                                    <IoCallOutline className="text-lg text-slate-400 shrink-0" />
                                                    <a href={`tel:${doc.phone}`} className="hover:text-brand dark:hover:text-gold-light font-medium">{doc.phone}</a>
                                                </div>
                                            )}
                                            {doc.mobile && (
                                                <div className="flex items-center gap-2">
                                                    <IoCallOutline className="text-lg text-slate-400 shrink-0" />
                                                    <a href={`tel:${doc.mobile}`} className="hover:text-brand dark:hover:text-gold-light font-medium">{doc.mobile} (mobil)</a>
                                                </div>
                                            )}
                                            {doc.email && (
                                                <div className="flex items-center gap-2">
                                                    <IoMailOutline className="text-lg text-slate-400 shrink-0" />
                                                    <a href={`mailto:${doc.email}`} className="hover:text-brand dark:hover:text-gold-light font-medium break-all">{doc.email}</a>
                                                </div>
                                            )}
                                            {doc.link && (
                                                <div className="mt-2">
                                                    <a href={doc.link} target="_blank" rel="noopener noreferrer" className="text-brand dark:text-gold-light font-bold hover:underline inline-flex items-center gap-1.5">
                                                        <IoGlobeOutline className="text-base" /> Keresés megnyitása
                                                    </a>
                                                </div>
                                            )}
                                        </div>

                                        {doc.hours && (
                                            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/10">
                                                <div className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                                                    <IoTimeOutline /> Nyitvatartás / Rendelés
                                                </div>
                                                <ul className="space-y-1 text-sm">
                                                    {Array.isArray(doc.hours) ? doc.hours.map((h, i) => (
                                                        <li key={i} className="flex justify-between">
                                                            <span>{h.split(':')[0]}</span>
                                                            <span className="font-bold text-slate-800 dark:text-slate-200">{h.split(':').slice(1).join(':')}</span>
                                                        </li>
                                                    )) : (
                                                        <li>{doc.hours}</li> // Fallback if string
                                                    )}
                                                </ul>
                                            </div>
                                        )}

                                        {doc.consultation && (
                                            <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 italic">
                                                Tanácsadás: {doc.consultation.join(', ')}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Fallback if data missing */}
                        {activeTab !== 'onCall' && !doctorsData[activeTab] && (
                            <div className="text-center p-8 text-slate-500 dark:text-slate-400">Adatok feltöltés alatt...</div>
                        )}

                    </div>

                    {/* Disclaimer Footer */}
                    <div className="p-4 bg-surface-light dark:bg-white/5 border-t border-slate-200/80 dark:border-white/10 text-center">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                            Az adatok tájékoztató jellegűek. Utolsó ellenőrzés: 2026.01.08.
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
