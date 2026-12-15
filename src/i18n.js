import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// HU (critical initial bundle)
import huCommon from './locales/hu/common.json';
import huHome from './locales/hu/home.json';
import huPass from './locales/hu/pass.json';
import huScanner from './locales/hu/scanner.json';
import huEvents from './locales/hu/events.json';
import huAttractions from './locales/hu/attractions.json';
import huGastronomy from './locales/hu/gastronomy.json';
import huInfo from './locales/hu/info.json';
import huHotels from './locales/hu/hotels.json';
import huLeisure from './locales/hu/leisure.json';
import huParking from './locales/hu/parking.json';
import huAuth from './locales/hu/auth.json';
import huPrivacy from './locales/hu/privacy.json';
import huBooking from './locales/hu/booking.json';

const NS_LIST = [
  'common', 'home', 'pass', 'scanner', 'events', 'attractions',
  'gastronomy', 'info', 'hotels', 'leisure', 'parking', 'auth',
  'privacy', 'booking'
];

const localeLoaders = {
  en: () => Promise.all([
    import('./locales/en/common.json'),
    import('./locales/en/home.json'),
    import('./locales/en/pass.json'),
    import('./locales/en/scanner.json'),
    import('./locales/en/events.json'),
    import('./locales/en/attractions.json'),
    import('./locales/en/gastronomy.json'),
    import('./locales/en/info.json'),
    import('./locales/en/hotels.json'),
    import('./locales/en/leisure.json'),
    import('./locales/en/parking.json'),
    import('./locales/en/auth.json'),
    import('./locales/en/privacy.json'),
    import('./locales/en/booking.json'),
  ]),
  de: () => Promise.all([
    import('./locales/de/common.json'),
    import('./locales/de/home.json'),
    import('./locales/de/pass.json'),
    import('./locales/de/scanner.json'),
    import('./locales/de/events.json'),
    import('./locales/de/attractions.json'),
    import('./locales/de/gastronomy.json'),
    import('./locales/de/info.json'),
    import('./locales/de/hotels.json'),
    import('./locales/de/leisure.json'),
    import('./locales/de/parking.json'),
    import('./locales/de/auth.json'),
    import('./locales/de/privacy.json'),
    import('./locales/de/booking.json'),
  ]),
};

const resources = {
  hu: {
    common: huCommon,
    home: huHome,
    pass: huPass,
    scanner: huScanner,
    events: huEvents,
    attractions: huAttractions,
    gastronomy: huGastronomy,
    info: huInfo,
    hotels: huHotels,
    leisure: huLeisure,
    parking: huParking,
    auth: huAuth,
    privacy: huPrivacy,
    booking: huBooking
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'hu',
    fallbackLng: 'hu',
    defaultNS: 'common',
    interpolation: { escapeValue: false }
  });

const loadedLangs = new Set(['hu']);
const originalChangeLanguage = i18n.changeLanguage.bind(i18n);

export async function ensureLanguageLoaded(lng) {
  if (!lng || loadedLangs.has(lng) || !localeLoaders[lng]) return;
  const mods = await localeLoaders[lng]();
  mods.forEach((mod, idx) => {
    i18n.addResourceBundle(lng, NS_LIST[idx], mod.default || mod, true, true);
  });
  loadedLangs.add(lng);
}

i18n.changeLanguage = async (lng, callback) => {
  await ensureLanguageLoaded(lng);
  return originalChangeLanguage(lng, callback);
};

export default i18n;
