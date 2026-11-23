import React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../contexts/FavoritesContext';
import { IoHeart, IoHeartOutline, IoRestaurantOutline, IoBeerOutline, IoCafeOutline } from 'react-icons/io5';
import GhostImage from './GhostImage';

// Prefixelt ID-k
const featuredIds = ['gastro-10'];

const getIconForType = (type) => {
  const t = type?.toLowerCase() || '';
  if (t.includes('kávé') || t.includes('cukrász')) return <IoCafeOutline />;
  if (t.includes('bár') || t.includes('pub')) return <IoBeerOutline />;
  return <IoRestaurantOutline />;
};

export default function GastroCard({ restaurant }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const isFeatured = featuredIds.includes(restaurant.id);
  const typeIcon = getIconForType(restaurant.type);

  return (
    <Link
      to={`/gastronomy/${restaurant.id}`}
      className={`
        group relative flex flex-col
        rounded-2xl overflow-hidden
        border transition-all duration-300 ease-out
        hover:scale-[1.02] active:scale-[0.98]
        bg-surface-card dark:bg-surface-card-dark
        backdrop-blur-md
        ${isFeatured
          ? 'border-gold/50 ring-1 ring-gold/30'
          : 'border-slate-200/80 dark:border-white/10'
        }
        shadow-card hover:shadow-floating
      `}
    >
      {/* Image Container */}
      <div className="relative h-48 w-full overflow-hidden">
        {isFeatured && (
          <div className="absolute top-3 left-3 z-20">
            <span className="px-3 py-1 rounded-full bg-brand text-gold-light border border-gold/30 text-[10px] font-bold uppercase tracking-widest shadow-card flex items-center gap-1">
              ★ Kiemelt
            </span>
          </div>
        )}


        {/* Favorite Button (Floating) */}
        <button
          aria-label={isFavorite(restaurant.id) ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            isFavorite(restaurant.id) ? removeFavorite(restaurant.id) : addFavorite(restaurant.id);
          }}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80 dark:bg-black/40 backdrop-blur-md border border-white/60 dark:border-white/20 flex items-center justify-center text-rose-500 hover:scale-110 active:scale-95 transition-all shadow-sm"
        >
          {isFavorite(restaurant.id) ? <IoHeart /> : <IoHeartOutline />}
        </button>

        {restaurant.image ? (
          <img
            src={`/images/gastro/${restaurant.image}`}
            alt={restaurant.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <GhostImage className="w-full h-full" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col grow relative">
        {/* Decorative Type Icon */}
        <div className="absolute -top-6 right-5 w-11 h-11 bg-white dark:bg-zinc-900 rounded-xl shadow-card flex items-center justify-center text-xl text-brand dark:text-gold-light rotate-6 group-hover:rotate-0 transition-transform duration-300 border border-slate-200/80 dark:border-white/10">
          {typeIcon}
        </div>

        <div className="mb-2">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold/15 dark:bg-gold/20 text-gold-text dark:text-gold-light border border-gold/25 text-[10px] font-bold uppercase tracking-wider">
            {restaurant.type}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight mb-2 group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
          {restaurant.name}
        </h3>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-200/60 dark:border-white/10">
          <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-widest group-hover:text-brand dark:group-hover:text-gold-light transition-colors">
            Részletek
          </span>
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/10 text-brand dark:text-gold-light flex items-center justify-center group-hover:bg-brand group-hover:text-gold-light group-hover:opacity-90 border border-transparent group-hover:border-gold/30 transition-all duration-300">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
