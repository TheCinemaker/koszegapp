import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

const THEME_STORAGE_KEY = 'themePreference';

export const DarkModeContext = createContext({
  dark: true,
  toggleDark: () => {},
  setDark: () => {},
  clearPreference: () => {},
});

export function DarkModeProvider({ children }) {
  // Alapértelmezés: Sötét mód, kivéve ha a felhasználó kifejezetten világos módot választott
  const getInitial = () => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
    } catch {
      return true;
    }
  };

  const [dark, setDarkState] = useState(getInitial);

  // Sync <html>.class with state
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const setDark = useCallback((nextVal) => {
    const resolved = typeof nextVal === 'function' ? nextVal(dark) : Boolean(nextVal);
    setDarkState(resolved);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  const toggleDark = useCallback(() => {
    setDarkState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const clearPreference = useCallback(() => {
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setDarkState(true);
  }, []);

  const value = useMemo(
    () => ({ dark, toggleDark, setDark, clearPreference }),
    [dark, toggleDark, setDark, clearPreference]
  );

  return <DarkModeContext.Provider value={value}>{children}</DarkModeContext.Provider>;
}
