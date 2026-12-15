import React, { useEffect, useState } from 'react';
import { fetchAttractionById } from '../api';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';

export default function AttractionDetailModal({ attractionId, onClose, isFavorite, addFavorite, removeFavorite }) {
  const [attr, setAttr] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isShowing, setIsShowing] = useState(false);

  useEffect(() => {
    const fadeInTimer = setTimeout(() => setIsShowing(true), 10);

    if (!attractionId) return;
    setLoading(true);
    fetchAttractionById(attractionId)
      .then(data => setAttr(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));

    return () => clearTimeout(fadeInTimer);
  }, [attractionId]);

  const handleClose = () => {
    setIsShowing(false);
  };

  const handleTransitionEnd = () => {
    if (!isShowing) {
      onClose();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      onTransitionEnd={handleTransitionEnd}
      role="dialog"
      aria-modal="true"
      aria-labelledby={attr ? 'attraction-modal-title' : undefined}
      className={`fixed inset-0 bg-black/60 backdrop-blur-xl z-50 flex justify-center items-end sm:items-center sm:p-4 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
                  ${isShowing ? 'opacity-100' : 'opacity-0'}`}
    >
      <div
        className={`bg-surface-card/95 dark:bg-surface-dark/95 backdrop-blur-3xl rounded-t-3xl sm:rounded-3xl shadow-2xl border border-brand/10 dark:border-white/10 w-full max-w-2xl max-h-[95vh] h-[90vh] sm:h-auto overflow-hidden relative transition-all duration-500 cubic-bezier(0.19, 1, 0.22, 1)
                    ${isShowing ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-full sm:translate-y-24 opacity-0 scale-90'}`}
      >
        {/* Floating Close Button (Glass Orb) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Bezárás"
          className="absolute top-6 right-6 z-30 w-12 h-12 bg-brand-deep/75 hover:bg-brand-deep backdrop-blur-xl border border-gold/30 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {loading && (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center p-6">
            <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-brand dark:border-gold-light border-t-transparent rounded-2xl animate-spin" />
            <p className="text-xs font-medium text-slate-600 dark:text-zinc-300 mt-3 tracking-wide">Betöltés...</p>
          </div>
        )}
        {error && <div className="h-full min-h-[200px] flex items-center justify-center p-6"><p className="text-rose-700 dark:text-rose-300 font-bold">Hiba: {error}</p></div>}

        {attr && (
          <div className="h-full flex flex-col overflow-y-auto scrollbar-hide bg-transparent">

            {/* 1. HERO SECTION (Massive Image) */}
            <div className="relative shrink-0 h-[45vh] w-full">
              <img
                src={attr.image}
                alt={attr.name}
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/85" />

              {/* Title Overlay - Massive & Bold */}
              <div className="absolute bottom-0 left-0 w-full p-8 pb-12 translate-y-8 z-10 pointer-events-none">
                <h2 id="attraction-modal-title" className="text-4xl sm:text-5xl font-black text-white leading-[0.9] tracking-tight drop-shadow-2xl">
                  {attr.name}
                </h2>
                <div className="flex items-center gap-3 mt-4">
                  <span className="px-3 py-1 rounded-full bg-brand-deep/80 backdrop-blur-md border border-gold/35 text-xs font-bold uppercase tracking-widest text-gold-light">
                    {attr.category || 'Látnivaló'}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. CONTENT BODY (Overlapping 'Glass Sheet') */}
            <div className="relative -mt-10 z-20 flex-grow bg-surface-card dark:bg-surface-card-dark rounded-t-3xl px-8 pt-12 pb-24 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] border-t border-brand/10 dark:border-white/10">

              {/* Floating Favorite Button (Between Segments) */}
              <button
                type="button"
                onClick={() => isFavorite(attr.id) ? removeFavorite(attr.id) : addFavorite(attr.id)}
                aria-label={isFavorite(attr.id) ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
                className="absolute -top-8 right-8 w-16 h-16 bg-surface-card dark:bg-surface-card-dark rounded-2xl shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-90 border border-brand/15 dark:border-gold/30 group ring-4 ring-transparent hover:ring-gold/25"
              >
                {isFavorite(attr.id)
                  ? <FaHeart size={28} className="text-rose-500 animate-heart-pop drop-shadow-lg" />
                  : <FaRegHeart size={28} className="text-slate-600 dark:text-zinc-300 group-hover:text-gold-text dark:group-hover:text-gold-light transition-colors" />
                }
              </button>

              {/* Text Content */}
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-lg sm:text-xl text-slate-700 dark:text-zinc-200 leading-relaxed font-medium first-letter:text-5xl first-letter:font-black first-letter:float-left first-letter:mr-3 first-letter:text-brand dark:first-letter:text-gold-light">
                  {attr.details}
                </p>
              </div>

              {/* 3. FUTURE ACTIONS */}
              <div className="mt-12 flex flex-col gap-4">
                <Link
                  to={`/attractions/${attr.id}`}
                  onClick={handleClose}
                  className="group relative w-full py-4 rounded-xl bg-brand dark:bg-brand-deep hover:opacity-90 border border-gold/30 shadow-lg shadow-brand/25 transition-all duration-300 hover:scale-[1.01] active:scale-[0.98]"
                >
                  <div className="relative flex items-center justify-center gap-2">
                    <span className="text-white font-black uppercase tracking-widest text-sm">Felfedezés</span>
                    <svg className="w-5 h-5 text-gold-light transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-4 rounded-xl border border-brand/15 dark:border-white/15 text-slate-700 dark:text-zinc-300 font-bold uppercase tracking-widest text-xs hover:bg-brand-soft/60 dark:hover:bg-white/5 transition-colors"
                >
                  Bezárás
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
