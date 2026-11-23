import React from 'react';
import { motion } from 'framer-motion';
import { IoClose, IoLocationOutline, IoTimeOutline, IoInformationCircleOutline, IoGlobeOutline, IoBookOutline } from 'react-icons/io5';
import massData from '../data/massSchedule.json';

export default function MassScheduleModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-md pointer-events-auto"
            />

            {/* Modal Content */}
            <motion.div
                initial={{ y: "100%", scale: 0.95 }}
                animate={{ y: 0, scale: 1 }}
                exit={{ y: "100%", scale: 0.95 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="
                    relative w-full max-w-lg 
                    bg-surface-card dark:bg-surface-card-dark 
                    border border-slate-200/80 dark:border-white/10
                    rounded-t-3xl sm:rounded-3xl 
                    shadow-2xl overflow-hidden 
                    pointer-events-auto
                    h-[85vh] flex flex-col
                "
            >
                {/* Header */}
                <div className="relative p-6 bg-surface-card dark:bg-surface-card-dark shrink-0 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand text-gold-light border border-gold/30 flex items-center justify-center shrink-0">
                            <IoBookOutline className="text-xl" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 dark:text-white leading-none">Miserend</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">Kőszegi templomok & rendházak</p>
                        </div>
                    </div>

                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-slate-500 dark:text-slate-300">
                        <IoClose className="text-xl" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-surface-light/40 dark:bg-transparent scrollbar-hide space-y-6">
                    {massData.churches.map((church, i) => (
                        <motion.div
                            key={church.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-surface-card dark:bg-white/5 rounded-2xl p-6 shadow-card border border-slate-200/80 dark:border-white/10"
                        >
                            <div className="flex gap-4 mb-4">
                                {church.image && (
                                    <img 
                                        src={church.image} 
                                        alt={church.name} 
                                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0 border border-slate-200/80 dark:border-white/10"
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                )}
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1 leading-tight">{church.name}</h3>
                                    <div className="flex flex-col gap-1 text-xs text-slate-500 dark:text-slate-400">
                                        <div className="flex items-center gap-1">
                                            <IoLocationOutline className="shrink-0" />
                                            <span>{church.address}</span>
                                        </div>
                                        {church.website && (
                                            <a 
                                                href={church.website.startsWith('http') ? church.website : `https://${church.website}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-gold-text dark:text-gold-light hover:underline font-semibold mt-0.5"
                                            >
                                                <IoGlobeOutline className="shrink-0" />
                                                <span>{church.website.replace(/^https?:\/\//, '')}</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Schedule Grid */}
                            <div className="space-y-3">
                                {church.schedule.map((dayItem, idx) => (
                                    <div key={idx} className="flex gap-4 border-b border-slate-100 dark:border-white/5 last:border-0 pb-3 last:pb-0">
                                        <div className="w-20 shrink-0 font-bold text-slate-500 dark:text-slate-400 text-sm py-1">
                                            {dayItem.day}
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            {dayItem.times.map((t, tIdx) => (
                                                <div key={tIdx} className="flex items-center gap-2">
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand text-gold-light border border-gold/30 rounded-lg font-bold text-sm">
                                                        <IoTimeOutline className="text-xs" />
                                                        {t.time}
                                                    </span>
                                                    {t.note && (
                                                        <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                                                            {t.note}
                                                        </span>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Info Note */}
                            {church.info && (
                                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 flex gap-2">
                                    <IoInformationCircleOutline className="shrink-0 text-gold-text dark:text-gold-light mt-0.5" />
                                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        {church.info}
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
