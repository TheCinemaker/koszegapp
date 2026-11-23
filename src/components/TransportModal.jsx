import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IoClose, IoBusOutline, IoTrainOutline, IoCalendarOutline, IoArrowForward } from "react-icons/io5";

export default function TransportModal({ isOpen, onClose }) {

    if (!isOpen) return null;

    const links = [
        {
            title: "MÁV (Vonat)",
            subtitle: "Szombathely - Kőszeg vonal",
            icon: <IoTrainOutline className="text-2xl" />,
            url: "https://jegy.mav.hu/",
            color: "bg-brand text-gold-light border border-gold/30"
        },
        {
            title: "Utas.hu (Busz)",
            subtitle: "Helyi és távolsági buszok",
            icon: <IoBusOutline className="text-2xl" />,
            url: "https://utas.hu/",
            color: "bg-gold/15 text-gold-text dark:bg-gold/20 dark:text-gold-light border border-gold/30"
        },
        {
            title: "Volánbusz.hu",
            subtitle: "Hivatalos menetrend",
            icon: <IoCalendarOutline className="text-2xl" />,
            url: "https://www.volanbusz.hu/hu",
            color: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 border border-slate-200/80 dark:border-white/10"
        }
    ];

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
                                <IoBusOutline />
                            </span>
                            Menetrendek
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        >
                            <IoClose className="text-2xl text-slate-500 dark:text-slate-400" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                        <div className="space-y-4">
                            {links.map((link, idx) => (
                                <a
                                    key={idx}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between p-5 rounded-2xl bg-surface-light/60 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 shadow-card hover:shadow-floating hover:border-gold/40 transition-all"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${link.color}`}>
                                            {link.icon}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">{link.title}</h3>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">{link.subtitle}</p>
                                        </div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-brand/10 dark:bg-white/10 text-brand dark:text-gold-light flex items-center justify-center group-hover:bg-brand group-hover:text-gold-light transition-all">
                                        <IoArrowForward className="text-xl" />
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 bg-surface-light dark:bg-white/5 border-t border-slate-200/80 dark:border-white/10 text-center">
                        <p className="text-xs text-slate-400 dark:text-slate-500">
                            A linkek külső oldalakra mutatnak.
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
