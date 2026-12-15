import React, { useState, useEffect } from 'react';

/**
 * Lightweight, zero-layout-shift atmospheric sky backdrop.
 * Avoids continuous CPU/GPU blur-filter and particle animation loops on mobile.
 */
export default function AmbientBackground({ dark }) {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem('ambientMode') !== 'false';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const handleToggle = () => {
      try {
        setEnabled(localStorage.getItem('ambientMode') === 'true');
      } catch {}
    };
    window.addEventListener('ambient-mode-change', handleToggle);
    return () => window.removeEventListener('ambient-mode-change', handleToggle);
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-40 pointer-events-none select-none transition-colors duration-500"
      style={{
        background: dark
          ? 'linear-gradient(to bottom, #071b2e 0%, #0d0e10 42%, #0d0e10 100%)'
          : 'linear-gradient(to bottom, #e9eef4 0%, #f6f4ef 40%, #f6f4ef 100%)',
      }}
    />
  );
}
