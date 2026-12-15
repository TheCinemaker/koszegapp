import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, X } from 'lucide-react';
import { addDaysLite, diffCalendarDaysLite, parseLocalDate, toIsoDate } from '../utils/dateLite';

/**
 * SmartSpotlight Display (Floating Event Pill)
 * Promotes highlighted events (e.g. Ostromnapok, Várszínház) in Éjkék + Régi Arany.
 */
export default function SmartSpotlight({ appData }) {
    const navigate = useNavigate();
    const [isMinimized, setIsMinimized] = useState(false);

    const activeHighlight = useMemo(() => {
        if (!appData || !appData.events) return null;

        const today = new Date();
        const todayStr = toIsoDate(today);
        const highlightedEvents = appData.events.filter(event => event.highlight === true);

        const validHighlights = highlightedEvents.filter(event => {
            if (event.date && event.date < todayStr) return false;
            const startDate = event._s || parseLocalDate(event.date);
            const endDate = event._e || parseLocalDate(event.end_date || event.date);
            if (!startDate || !endDate) return false;

            const showFromDate = addDaysLite(startDate, -21);
            const hideAfterDate = addDaysLite(endDate, 1);

            return today > showFromDate && today < hideAfterDate;
        });

        validHighlights.sort((a, b) => {
            const dateA = a._s || parseLocalDate(a.date);
            const dateB = b._s || parseLocalDate(b.date);
            return dateA - dateB;
        });

        return validHighlights[0] || null;
    }, [appData]);

    if (!activeHighlight) return null;

    const startDate = activeHighlight._s || parseLocalDate(activeHighlight.date);
    const today = new Date();
    const daysLeft = diffCalendarDaysLite(startDate, today);

    let statusText = '';
    if (daysLeft < 0) statusText = 'Zajlik most';
    else if (daysLeft === 0) statusText = 'Ma kezdődik!';
    else if (daysLeft === 1) statusText = 'Holnap!';
    else statusText = `${daysLeft} nap múlva`;

    return (
        <div
            className={`fixed bottom-24 left-0 right-0 z-40 flex pointer-events-none px-4 transition-all duration-200 ${
                isMinimized ? 'justify-end sm:pr-6' : 'justify-center'
            }`}
        >
            {isMinimized ? (
                <button
                    type="button"
                    onClick={() => setIsMinimized(false)}
                    aria-label="Kiemelt rendezvény megnyitása"
                    className="
                      pointer-events-auto cursor-pointer relative
                      w-12 h-12 rounded-full
                      bg-brand dark:bg-brand
                      border border-gold/40
                      shadow-card
                      flex items-center justify-center
                      hover:scale-105 active:scale-95 transition-transform duration-200
                    "
                >
                    <Calendar className="w-4 h-4 text-gold-light" />
                    <div className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-gold rounded-full border-2 border-brand" />
                </button>
            ) : (
                <div
                    className="
                      pointer-events-auto
                      flex items-center gap-3 md:gap-4
                      bg-brand dark:bg-brand
                      border border-gold/40
                      pl-2 pr-2.5 py-2 rounded-full
                      shadow-card
                      group transition-all duration-200
                    "
                >
                    <button
                        type="button"
                        onClick={() => navigate(`/events/${activeHighlight.id}`)}
                        className="flex items-center gap-2 md:gap-3 cursor-pointer text-left"
                    >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gold/20 text-gold-light border border-gold/30">
                            <Calendar className="w-3.5 h-3.5 text-gold-light" />
                        </div>

                        <div className="flex flex-col min-w-[80px] max-w-[160px] sm:max-w-xs">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gold-light leading-none mb-0.5">
                                {(activeHighlight.highlightLabel || 'Kiemelt rendezvény').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').trim()}
                            </span>
                            <span className="text-xs md:text-sm font-bold text-white truncate leading-none">
                                {activeHighlight.name}
                            </span>
                        </div>

                        <div className="w-px h-6 bg-gold/20 mx-0.5 hidden sm:block" />

                        <div className="flex items-center bg-gold/15 px-2.5 py-1 rounded-full border border-gold/30 shrink-0 group-hover:bg-gold/25 transition-colors">
                            <span className="text-[10px] sm:text-xs font-bold text-gold-light whitespace-nowrap">
                                {statusText}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-gold-light ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMinimized(true);
                        }}
                        className="
                          w-7 h-7 flex items-center justify-center rounded-full
                          bg-white/10 hover:bg-white/20
                          transition-colors duration-200
                          text-gold-light hover:text-white
                          ml-1
                        "
                        aria-label="Bezárás"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
