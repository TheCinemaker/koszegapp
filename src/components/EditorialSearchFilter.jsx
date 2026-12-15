import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * Unified Search bar + horizontal filter pills for directory pages.
 */
export default function EditorialSearchFilter({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Keresés...',
  filters = [],
  activeFilter,
  onFilterChange,
  rightSlot,
}) {
  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center gap-2.5">
        <div className="flex-1 h-12 p-1.5 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/10 shadow-card flex items-center gap-2 focus-within:ring-2 focus-within:ring-brand/25 dark:focus-within:ring-gold/35 transition-all">
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="flex-1 h-full pl-3 pr-1 bg-transparent text-xs sm:text-sm font-medium text-slate-900 dark:text-zinc-100 placeholder-slate-500 dark:placeholder-zinc-400 focus:outline-none min-w-0"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              aria-label="Keresés törlése"
              className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500 dark:text-zinc-300 hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-brand text-gold-light border border-gold/30 shadow-card shrink-0"
          >
            <Search className="w-4 h-4" />
          </span>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      {filters.length > 0 && (
        <div className="relative">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-8 scrollbar-hide">
            {filters.map((f) => {
              const key = typeof f === 'string' ? f : f.id;
              const label = typeof f === 'string' ? f : f.label;
              const isActive = activeFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onFilterChange?.(key)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all active:scale-95 border ${
                    isActive
                      ? 'bg-brand text-gold-light border-gold/40 shadow-card'
                      : 'bg-surface-card dark:bg-surface-card-dark text-slate-700 dark:text-zinc-300 border-slate-200/80 dark:border-white/10 hover:border-gold/30'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface-light dark:from-surface-dark to-transparent"
          />
        </div>
      )}
    </div>
  );
}
