import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import pkg from '../../package.json';

export default function Footer() {
    const location = useLocation();
    const isInGameMode = location.pathname.startsWith('/game/') || 
        location.pathname.startsWith('/gem/') || 
        location.pathname.startsWith('/menu'); // QR Platform – teljesen izolált


    if (isInGameMode) return null;

    return (
        <footer className="mt-auto bg-white/10 dark:bg-gray-900/10 backdrop-blur-3xl border-t-2 border-gold/40 text-center py-4 sm:py-5 z-40 transition-all duration-300 relative">
            <div className="space-y-2">
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center gap-1">
                    © 2026
                    <a
                        href="mailto:admin@visitkoszeg.hu"
                        className="font-bold text-brand dark:text-gold-light hover:opacity-80 transition-opacity"
                    >
                        SA Software & Network Solutions
                    </a>
                </p>
                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-400 flex items-center justify-center gap-2">
                    <span>Design: Hidalmasi Erik</span>
                    <span className="opacity-50">•</span>
                    <span>Pictures: Varga Zoltán</span>
                    <span className="opacity-50">•</span>
                    <Link to="/adatvedelem" className="opacity-50 hover:opacity-100 transition-opacity hover:text-gold-text dark:hover:text-gold-light">Adatvédelem</Link>
                    <span className="opacity-50">•</span>
                    <span className="opacity-70">AI with Antigravity</span>
                </p>
                <p className="text-[10px] sm:text-xs font-bold text-gold-text dark:text-gold-light tracking-wider pt-1">
                    v{pkg.version}
                </p>
            </div>
            {/* Extra spacing for FloatingNavbar */}
            <div className="h-20" />
        </footer>
    );
}
