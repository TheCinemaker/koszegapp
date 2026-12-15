import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import pkg from '../../package.json';
import FestiveGrinchPeek from './FestiveGrinchPeek';

export default function Footer() {
    const location = useLocation();
    const isInGameMode = location.pathname.startsWith('/game/') || 
        location.pathname.startsWith('/gem/') || 
        location.pathname.startsWith('/menu'); // QR Platform – teljesen izolált


    if (isInGameMode) return null;

    return (
        <footer className="mt-auto bg-surface-card/95 dark:bg-surface-card-dark/95 sm:backdrop-blur-md border-t border-gold/30 text-center py-4 sm:py-5 z-40 transition-all duration-300 relative">
            <FestiveGrinchPeek />
            <div className="max-w-5xl mx-auto px-4 space-y-2">
                <p className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 flex items-center justify-center gap-1">
                    © 2026
                    <a
                        href="https://sasoft.hu"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-brand dark:text-gold-light hover:opacity-80 transition-opacity"
                    >
                        SA Software & Network Solutions
                    </a>
                </p>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-zinc-300 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    <span>Design: Hidalmasi Erik</span>
                    <span className="text-gold/60" aria-hidden="true">•</span>
                    <span>Pictures: Varga Zoltán</span>
                    <span className="text-gold/60" aria-hidden="true">•</span>
                    <Link
                        to="/adatvedelem"
                        className="font-medium text-brand dark:text-gold-light underline-offset-2 hover:underline transition-colors"
                    >
                        Adatvédelem
                    </Link>
                    <span className="text-gold/60" aria-hidden="true">•</span>
                    <span>AI with Antigravity</span>
                </p>
                <p className="text-[10px] sm:text-xs font-bold text-brand dark:text-gold-light tracking-wider pt-0.5">
                    v{pkg.version}
                </p>
            </div>
            {/* Extra spacing for FloatingNavbar */}
            <div className="h-20" />
        </footer>
    );
}
