import React from 'react';

/**
 * VisitKőszeg közös UI alapkomponensek.
 * Helye: src/components/ui.jsx
 *
 * Cél: a kézzel újraépített mintákat egy helyre húzni.
 * Egy stílusdöntés = egy fájl módítás.
 */

// ---------------------------------------------------------------------------
// Card — az alap Pergamen/Obsidian kártya.
// ---------------------------------------------------------------------------
export function Card({ variant = 'default', className = '', children, ...rest }) {
  const base = {
    default:
      'bg-surface-card dark:bg-surface-card-dark rounded-2xl border border-slate-200/80 dark:border-white/15 shadow-card',
    featured:
      'bg-brand rounded-2xl border border-gold/30 text-white shadow-card',
    surface:
      'bg-surface-card dark:bg-surface-card-dark rounded-3xl border border-slate-200/80 dark:border-white/15 shadow-card',
  }[variant];

  return (
    <div className={`${base} ${className}`} {...rest}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// IconButton — a 44px-es kör gomb (vissza, kedvenc, bezárás).
// ---------------------------------------------------------------------------
export function IconButton({ variant = 'default', className = '', children, ...rest }) {
  const base = {
    default:
      'bg-surface-card dark:bg-surface-card-dark border border-slate-200/80 dark:border-white/15 text-slate-800 dark:text-white shadow-card hover:opacity-90',
    glass:
      'bg-black/35 backdrop-blur-xl border border-white/20 text-white hover:bg-black/45',
  }[variant];

  return (
    <button
      className={`w-11 h-11 rounded-full flex items-center justify-center active:scale-95 transition-all ${base} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Badge — pill címke (uppercase, tracking-widest).
// ---------------------------------------------------------------------------
export function Badge({ tone = 'neutral', className = '', children, ...rest }) {
  const base = {
    brand:
      'bg-brand/10 dark:bg-brand/40 text-brand dark:text-brand-light border border-brand/25 dark:border-brand-light/25',
    neutral:
      'bg-slate-900/[0.06] dark:bg-white/10 text-slate-700 dark:text-zinc-200 border border-slate-900/[0.08] dark:border-white/15',
    live:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
    gold:
      'bg-gold/15 dark:bg-gold/20 text-[#735e31] dark:text-gold-light border border-gold/35',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest ${base} ${className}`}
      {...rest}
    >
      {tone === 'live' && (
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
      )}
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// SectionLabel — eyebrow felirat szekciók fölé.
// ---------------------------------------------------------------------------
export function SectionLabel({ className = '', children, ...rest }) {
  return (
    <p
      className={`text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-zinc-400 ${className}`}
      {...rest}
    >
      {children}
    </p>
  );
}

// ---------------------------------------------------------------------------
// PrimaryButton / SecondaryButton — gomb komponensek.
// ---------------------------------------------------------------------------
export function PrimaryButton({ className = '', children, ...rest }) {
  return (
    <button
      className={`h-11 px-6 rounded-xl bg-brand hover:opacity-90 text-gold-light border border-gold/30 font-bold text-sm flex items-center justify-center gap-2 transition-opacity shadow-card ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ className = '', children, ...rest }) {
  return (
    <button
      className={`h-11 px-6 rounded-xl bg-surface-light dark:bg-white/10 text-slate-800 dark:text-white border border-slate-200/80 dark:border-white/15 hover:bg-gold/10 dark:hover:bg-white/15 font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
