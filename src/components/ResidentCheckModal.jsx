import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
    IoClose,
    IoArrowForward,
    IoTrashOutline,
    IoMedkitOutline,
    IoBusOutline
} from 'react-icons/io5';

export default function ResidentCheckModal({ onClose }) {
    const navigate = useNavigate();

    const handleYes = () => {
        navigate('/koszegieknek');
        onClose();
    };

    const handleNo = () => {
        onClose();
        toast('Jó nézelődést Kőszegen!', {
            style: {
                borderRadius: '14px',
                background: '#0b2740',
                color: '#fffdf9',
                border: '1px solid rgba(179,152,94,0.4)'
            },
        });
    };

    return createPortal(
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-deep/55 backdrop-blur-md"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.92, opacity: 0, y: 12 }}
                    animate={{
                        scale: 1,
                        opacity: 1,
                        y: 0,
                        transition: { type: 'spring', damping: 26, stiffness: 320 }
                    }}
                    exit={{ scale: 0.94, opacity: 0, transition: { duration: 0.15 } }}
                    onClick={(e) => e.stopPropagation()}
                    className="
                        relative w-full max-w-[380px]
                        bg-surface-card dark:bg-surface-card-dark
                        border border-slate-200/80 dark:border-white/10
                        rounded-3xl
                        shadow-floating
                        overflow-hidden
                    "
                >
                    {/* Editorial Photo Header */}
                    <div className="relative h-36 bg-brand-deep flex flex-col justify-between p-5">
                        <img
                            src="/images/fo_ter.jpg"
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/95 via-brand/60 to-brand-deep/35" />

                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-px w-4 bg-gold-light/80" />
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">
                                    Helyi felület
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Bezárás"
                                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors"
                            >
                                <IoClose className="text-base" />
                            </button>
                        </div>

                        <h2 className="relative z-10 text-2xl font-bold tracking-display text-white leading-tight drop-shadow-sm">
                            Kőszegen élsz?
                        </h2>
                    </div>

                    {/* Modal Body */}
                    <div className="p-6">
                        <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed font-medium mb-4">
                            Hulladéknaptár, orvosi rendelők, városi szolgáltatások és menetrendek — kőszegi lakosoknak összeállítva.
                        </p>

                        {/* Clean Vector Feature Pills */}
                        <div className="flex flex-wrap gap-2 mb-6">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                                <IoTrashOutline className="text-gold-text dark:text-gold-light" />
                                Hulladéknaptár
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                                <IoMedkitOutline className="text-gold-text dark:text-gold-light" />
                                Rendelők
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                                <IoBusOutline className="text-gold-text dark:text-gold-light" />
                                Menetrendek
                            </span>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <button
                                type="button"
                                onClick={handleYes}
                                className="
                                    w-full h-12 rounded-xl
                                    bg-brand text-gold-light border border-gold/30
                                    font-semibold text-sm
                                    hover:opacity-90 active:scale-[0.98]
                                    transition-all flex items-center justify-center gap-2 shadow-card
                                "
                            >
                                <span>Igen, megnyitom</span>
                                <IoArrowForward className="text-base" />
                            </button>

                            <button
                                type="button"
                                onClick={handleNo}
                                className="
                                    w-full h-11 rounded-xl
                                    bg-surface-light dark:bg-white/5
                                    hover:bg-gold/10
                                    text-slate-700 dark:text-zinc-300
                                    border border-slate-200/80 dark:border-white/10
                                    font-medium text-sm
                                    transition-colors
                                "
                            >
                                Nem, látogatóként nézelődöm
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>,
        document.body
    );
}
