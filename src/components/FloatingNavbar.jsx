import { triggerHaptic } from '../utils/haptics';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import {
  IoHomeOutline, IoHome,
  IoCalendarOutline, IoCalendar,
  IoRestaurantOutline, IoRestaurant,
  IoMapOutline, IoMap
} from 'react-icons/io5';

export default function FloatingNavbar() {
  const { t } = useTranslation();

  const navItems = [
    { to: "/", icon: IoHomeOutline, activeIcon: IoHome, label: t('nav.home') },
    { to: "/events", icon: IoCalendarOutline, activeIcon: IoCalendar, label: t('nav.events') },
    { to: "/gastronomy", icon: IoRestaurantOutline, activeIcon: IoRestaurant, label: t('nav.gastronomy', { defaultValue: 'Gasztro' }) },
    { to: "/live-map", icon: IoMapOutline, activeIcon: IoMap, label: t('nav.map') },
  ];

  return (
    <nav className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-50 w-full max-w-[95vw] sm:max-w-md pointer-events-none">
      <div className="
        pointer-events-auto
        flex items-center justify-around gap-1
        px-2 py-1.5
        bg-surface-card/90 dark:bg-[#12141a]/90
        backdrop-blur-2xl backdrop-saturate-150 transform-gpu
        rounded-2xl
        border border-slate-200/80 dark:border-white/10
        shadow-[0_10px_35px_rgba(11,39,64,0.14)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.55)]
        transition-all duration-300
      ">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={() => triggerHaptic()}
            className={({ isActive }) => `
              relative group flex flex-col items-center justify-center flex-1
              h-11 rounded-xl
              transition-all duration-200 ease-out
              active:scale-95
              ${isActive
                ? 'bg-brand/10 dark:bg-gold/15 text-brand dark:text-gold-light font-semibold'
                : 'text-slate-600 dark:text-zinc-400 hover:text-brand dark:hover:text-white'
              }
            `}
          >
            {({ isActive }) => {
              const Icon = isActive && item.activeIcon ? item.activeIcon : item.icon;
              return (
                <>
                  <Icon className={`
                    text-[20px] mb-0.5 z-10 transition-transform duration-300
                    ${isActive ? 'scale-105' : 'group-hover:scale-105'}
                  `} />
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
