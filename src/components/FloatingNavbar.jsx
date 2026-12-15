import { triggerHaptic } from '../utils/haptics';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, Utensils, Map } from 'lucide-react';

export default function FloatingNavbar() {
  const { t } = useTranslation();

  const navItems = [
    { to: "/", icon: Home, label: t('nav.home') },
    { to: "/events", icon: Calendar, label: t('nav.events') },
    { to: "/gastronomy", icon: Utensils, label: t('nav.gastronomy', { defaultValue: 'Gasztro' }) },
    { to: "/live-map", icon: Map, label: t('nav.map') },
  ];

  return (
    <nav aria-label="Fő navigáció" className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-50 w-full max-w-[95vw] sm:max-w-md pointer-events-none">
      <div className="
        pointer-events-auto
        flex items-center justify-around gap-1
        px-2 py-1.5
        bg-surface-card/95 dark:bg-surface-card-dark/95
        sm:backdrop-blur-md
        rounded-2xl
        border border-slate-200/80 dark:border-white/10
        shadow-floating
        transition-all duration-300
      ">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            aria-label={item.label}
            onClick={() => triggerHaptic()}
            className={({ isActive }) => `
              relative group flex flex-col items-center justify-center flex-1
              h-11 rounded-xl
              transition-all duration-200 ease-out
              active:scale-95
              ${isActive
                ? 'bg-brand/10 dark:bg-gold/15 text-brand dark:text-gold-light font-semibold'
                : 'text-slate-700 dark:text-zinc-300 hover:text-brand dark:hover:text-white'
              }
            `}
          >
            {({ isActive }) => {
              const Icon = item.icon;
              return (
                <>
                  <Icon
                    strokeWidth={isActive ? 2.4 : 1.9}
                    className={`
                      w-[18px] h-[18px] mb-0.5 z-10 transition-transform duration-300
                      ${isActive ? 'scale-105' : 'group-hover:scale-105'}
                    `}
                  />
                  <span className="text-[10px] sm:text-[11px] font-medium tracking-tight z-10 leading-none whitespace-nowrap">
                    {item.label}
                  </span>
                </>
              );
            }}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
