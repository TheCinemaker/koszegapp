import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';

const STATIC_SOURCES = [
  { key: "attractions", dataKey: "attractions", url: "/data/attractions.json", label: "Látnivalók", route: "/attractions" },
  { key: "events", dataKey: "events", url: "/data/events.json", label: "Programok", route: "/events" },
  { key: "surrounding_events", dataKey: "surroundingEvents", url: "/data/surrounding_events.json", label: "Hegyaljai programok", route: "/surrounding-events" },
  { key: "hotels", dataKey: "hotels", url: "/data/hotels.json", label: "Szállások", route: "/hotels" },
  { key: "restaurants", dataKey: "restaurants", url: "/data/restaurants.json", label: "Vendéglátás", route: "/gastronomy" },
  { key: "leisure", dataKey: "leisure", url: "/data/leisure.json", label: "Szabadidő", route: "/leisure" },
  { key: "parking", dataKey: "parking", url: "/data/parking.json", label: "Parkolás", route: "/parking" },
  { key: "info", dataKey: null, url: "/data/info.json", label: "Info", route: "/info" }
];

function normalizeText(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getSearchableTitle(item) {
  return item?.nev?.hu || item?.name || item?.title || "";
}

function getSearchableSubtitle(item) {
  return item?.address || item?.helyszin?.nev?.hu || item?.location || item?.date || item?.type || "";
}

function matchesItem(item, normQ) {
  const title = normalizeText(getSearchableTitle(item));
  const content = normalizeText(item?.content || item?.description || item?.leiras?.hu);
  const address = normalizeText(item?.address || item?.location || item?.helyszin?.nev?.hu);
  const type = normalizeText(item?.type || item?.category);
  const tags = Array.isArray(item?.tags) ? normalizeText(item.tags.join(" ")) : "";
  return (
    title.includes(normQ) ||
    content.includes(normQ) ||
    address.includes(normQ) ||
    type.includes(normQ) ||
    tags.includes(normQ)
  );
}

export default function SearchBar({ appData }) {
  const { t } = useTranslation();
  const [q, setQ] = useState("");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const ref = useRef(null);
  const infoCacheRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults({});
      setShowResults(false);
      setLoading(false);
      return;
    }

    setShowResults(true);
    const hasInMemory = Boolean(appData && !appData.loading);

    if (!hasInMemory) setLoading(true);

    const timer = setTimeout(async () => {
      const normQ = normalizeText(trimmed);
      const found = {};

      for (const src of STATIC_SOURCES) {
        try {
          let listData = null;

          if (hasInMemory && src.dataKey && Array.isArray(appData[src.dataKey])) {
            listData = appData[src.dataKey];
          } else if (src.key === "info" && infoCacheRef.current) {
            listData = infoCacheRef.current;
          } else {
            const resp = await fetch(src.url);
            listData = await resp.json();
            if (src.key === "info") infoCacheRef.current = listData;
          }

          if (Array.isArray(listData)) {
            const matched = listData.filter(item => matchesItem(item, normQ)).slice(0, 5);
            if (matched.length > 0) {
              found[src.key] = { label: src.label, items: matched, route: src.route };
            }
          }
        } catch (error) {
          console.error(`Hiba a(z) ${src.url} keresésekor:`, error);
        }
      }

      setResults(found);
      setLoading(false);
    }, hasInMemory ? 120 : 250);

    return () => clearTimeout(timer);
  }, [q, appData]);

  useEffect(() => {
    function clickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", clickOutside);
    return () => document.removeEventListener("mousedown", clickOutside);
  }, []);

  const handleFormSubmit = (e) => {
    e.preventDefault();
  };

  function handleItemClick(item, route) {
    if (route === '/info') {
      navigate('/info');
    } else {
      navigate(`${route}/${item.id}`);
    }
    setShowResults(false);
    setQ("");
  }

  return (
    <div className="relative" ref={ref}>
      <form
        onSubmit={handleFormSubmit}
        className="h-12 p-1.5 rounded-2xl bg-surface-card dark:bg-surface-card-dark border border-slate-200/90 dark:border-white/10 shadow-card flex items-center gap-2 focus-within:ring-2 focus-within:ring-brand/25 dark:focus-within:ring-gold/30 transition-all duration-300"
      >
        <input
          type="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          onFocus={() => { if (q.trim().length > 1) setShowResults(true); }}
          placeholder={t('search.placeholder')}
          aria-label={t('search.placeholder') || 'Keresés'}
          className="flex-1 h-full pl-3 pr-1 bg-transparent text-sm font-medium text-slate-900 dark:text-gray-100 placeholder-slate-500 dark:placeholder-zinc-400 focus:outline-none"
        />
        {q && (
          <button
            type="button"
            aria-label="Keresés törlése"
            onClick={() => { setQ(""); setResults({}); setShowResults(false); }}
            className="w-7 h-7 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-zinc-300 flex items-center justify-center shrink-0 hover:opacity-80 transition-opacity"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Keresés"
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0
                     bg-brand text-gold-light shadow-card border border-gold/30
                     hover:opacity-90
                     transition-all duration-200 active:scale-95
                     focus:outline-none"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {showResults && (
        <div className="absolute z-[100] w-full max-h-96 overflow-auto mt-2
                         bg-surface-card dark:bg-surface-card-dark
                         border border-slate-200/90 dark:border-white/10
                         rounded-2xl shadow-floating p-2">
          {loading && <div className="p-4 text-xs font-medium text-slate-600 dark:text-zinc-300">Keresés…</div>}
          {Object.keys(results).length === 0 && !loading && q.trim().length > 1 && (
            <div className="p-4 text-xs font-medium text-slate-600 dark:text-zinc-300">Nincs találat erre: „{q}”.</div>
          )}
          {Object.entries(results).map(([cat, { label, items, route }]) => (
            <div key={cat} className="mb-1 last:mb-0">
              <div className="px-3 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-brand dark:text-gold-light">
                {label}
              </div>
              <ul>
                {items.map(item => {
                  const title = getSearchableTitle(item);
                  const subtitle = getSearchableSubtitle(item);
                  return (
                    <li key={`${cat}-${item.id}`}>
                      <button
                        type="button"
                        onClick={() => handleItemClick(item, route)}
                        className="w-full text-left px-3 py-2.5
                                   rounded-xl
                                   transition-colors duration-200
                                   hover:bg-gold/10
                                   text-slate-900 dark:text-gray-100 flex items-center justify-between gap-3"
                      >
                        <span className="font-semibold text-sm line-clamp-1">{title}</span>
                        {subtitle && (
                          <span className="text-[11px] text-slate-600 dark:text-zinc-300 truncate max-w-[45%] shrink-0">
                            {subtitle}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
