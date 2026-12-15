// src/components/FavoritesDashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../contexts/FavoritesContext.jsx';
import { FaTrash, FaTimes, FaMapMarkerAlt, FaCalendarAlt, FaWalking, FaUtensils, FaHeart } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

function buildCandidates(kind, rawName) {
  const name = rawName || '';
  if (!name) return [];

  const direct = (name.startsWith('http') || name.startsWith('/images/')) ? [name] : [];
  const primaryByKind = {
    events: `/images/events/${name}`,
    attractions: `/images/attractions/${name}`,
    leisure: `/images/leisure/${name}`,
    restaurants: `/images/gastro/${name}`,
  };
  const primary = primaryByKind[kind];
  const fallback = `/images/${name}`;

  const list = [];
  for (const src of [...(direct.length ? direct : []), primary, fallback]) {
    if (src && !list.includes(src)) list.push(src);
  }
  return list;
}

function ImgWithFallback({ kind, name, alt, className }) {
  const [idx, setIdx] = React.useState(0);
  const candidates = React.useMemo(() => buildCandidates(kind, name), [kind, name]);
  const src = candidates[idx] || '';

  if (!src) return <div className="w-full h-full bg-surface-light dark:bg-white/5" />;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setIdx((i) => (i + 1 < candidates.length ? i + 1 : i))}
    />
  );
}

function MiniTile({ kind, item, onClose, onRemove }) {
  if (!item) return null;

  const hrefMap = {
    events: `/events/${item.id}`,
    attractions: `/attractions/${item.id}`,
    leisure: `/leisure/${item.id}`,
    restaurants: `/gastronomy/${item.id}`,
  };

  const href = hrefMap[kind];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative w-32 shrink-0 snap-start flex flex-col gap-2"
    >
      <Link
        to={href}
        onClick={onClose}
        className="block relative aspect-square rounded-2xl overflow-hidden shadow-card hover:shadow-floating border border-slate-200/80 dark:border-white/15 transition-all duration-300 active:scale-95 group-hover:scale-[1.02]"
      >
        <ImgWithFallback
          kind={kind}
          name={item.image}
          alt={item.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/85 via-transparent to-transparent opacity-90" />

        <div className="absolute bottom-2 left-2.5 right-2.5">
          <span className="text-[10px] font-bold text-gold-light uppercase tracking-wider drop-shadow-sm">
            {kind === 'events' ? 'Esemény' : kind === 'attractions' ? 'Látnivaló' : kind === 'leisure' ? 'Szabadidő' : 'Gasztro'}
          </span>
        </div>
      </Link>

      <div className="flex justify-between items-start gap-2 px-1">
        <Link
          to={href}
          onClick={onClose}
          className="text-xs font-semibold text-slate-900 dark:text-white leading-tight line-clamp-2 hover:text-brand dark:hover:text-gold-light transition-colors"
        >
          {item.name}
        </Link>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onRemove(String(item.id)); }}
          className="shrink-0 w-6 h-6 rounded-full bg-surface-light dark:bg-white/10 border border-slate-200/70 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
          aria-label={`Eltávolítás a kedvencekből: ${item.name}`}
          title="Törlés"
        >
          <FaTrash size={9} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}

export default function FavoritesDashboard({
  attractions = [],
  events = [],
  leisure = [],
  restaurants = [],
  onClose
}) {
  const { removeFavorite } = useFavorites();

  const hasContent =
    (attractions?.length || 0) > 0 ||
    (events?.length || 0) > 0 ||
    (leisure?.length || 0) > 0 ||
    (restaurants?.length || 0) > 0;

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-label="Kedvencek"
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
        className="
          fixed left-4 right-4 top-20 z-[9999]
          md:absolute md:right-0 md:left-auto md:top-full md:mt-4 md:w-[480px]
        "
      >
        <div className="bg-surface-card dark:bg-surface-card-dark rounded-3xl shadow-floating border border-slate-200/80 dark:border-white/15 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand text-gold-light border border-gold/30 shadow-card flex items-center justify-center text-xs" aria-hidden="true">
                <FaHeart />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Kedvencek</h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Bezárás"
              className="w-8 h-8 rounded-full bg-surface-light dark:bg-white/10 border border-slate-200/70 dark:border-white/15 hover:bg-gold/15 transition-colors flex items-center justify-center text-slate-700 dark:text-zinc-200"
            >
              <FaTimes size={12} aria-hidden="true" />
            </button>
          </div>

          {/* Scrolling Content Area */}
          <div className="max-h-[70vh] overflow-y-auto p-6 space-y-7 scrollbar-hide">
            {hasContent ? (
              <>
                {events?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <FaCalendarAlt className="text-rose-600 dark:text-rose-400 text-xs" aria-hidden="true" />
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-zinc-300">Események</h3>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-3 -mx-2 px-2 snap-x scrollbar-hide">
                      {events.map(item => <MiniTile key={item.id} kind="events" item={item} onClose={onClose} onRemove={removeFavorite} />)}
                    </div>
                  </div>
                )}

                {attractions?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <FaMapMarkerAlt className="text-[#735e31] dark:text-gold-light text-xs" aria-hidden="true" />
                      <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-zinc-300">Látnivalók</h3>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-3 -mx-2 px-2 snap-x scrollbar-hide">
                      {attractions.map(item => <MiniTile key={item.id} kind="attractions" item={item} onClose={onClose} onRemove={removeFavorite} />)}
                    </div>
                  </div>
                )}

                {(leisure?.length > 0 || restaurants?.length > 0) && (
                  <div className="grid grid-cols-1 gap-7">
                    {leisure?.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 px-1">
                          <FaWalking className="text-emerald-700 dark:text-emerald-400 text-xs" aria-hidden="true" />
                          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-zinc-300">Szabadidő</h3>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-3 -mx-2 px-2 snap-x scrollbar-hide">
                          {leisure.map(item => <MiniTile key={item.id} kind="leisure" item={item} onClose={onClose} onRemove={removeFavorite} />)}
                        </div>
                      </div>
                    )}
                    {restaurants?.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 px-1">
                          <FaUtensils className="text-[#735e31] dark:text-gold-light text-xs" aria-hidden="true" />
                          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-zinc-300">Gasztro</h3>
                        </div>
                        <div className="flex gap-4 overflow-x-auto pb-3 -mx-2 px-2 snap-x scrollbar-hide">
                          {restaurants.map(item => <MiniTile key={item.id} kind="restaurants" item={item} onClose={onClose} onRemove={removeFavorite} />)}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="w-16 h-16 bg-brand/10 dark:bg-gold/15 border border-gold/30 rounded-2xl flex items-center justify-center mb-3" aria-hidden="true">
                  <FaHeart className="text-2xl text-[#735e31] dark:text-gold-light" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Még nincsenek kedvenceid</h3>
                <p className="text-xs text-slate-600 dark:text-zinc-300">Jelöld meg a szív ikonnal, ami tetszik.</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
