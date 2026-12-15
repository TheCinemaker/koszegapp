import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { IoSend, IoArrowBack, IoLocateOutline, IoSparkles } from 'react-icons/io5';
import { FaUserTie } from 'react-icons/fa';

// KőszegAI – szituációs, adat-földelt chatbot felülete.
// A /.netlify/functions/koszeg-chat végpontot hívja (Claude Sonnet 5).
// Küld GPS-kontextust; kezeli a strukturált profilt és a moderációs lezárást.

const ENDPOINT = '/.netlify/functions/koszeg-chat';
const LS_MESSAGES = 'koszegai_messages';
const LS_PROFILE = 'koszegai_profile';

const GREETING = {
  role: 'assistant',
  content:
    'Szervusz! Dimitryj vagyok, Kőszeg kalauza – öröm, hogy itt vagy.\n' +
    'Mondd csak: kivel jöttél, mennyi időd van, mihez volna kedved? Program, látnivaló, ' +
    'egy jó ebéd vagy épp egy legenda a régi falak közül – állok rendelkezésedre.'
};

function loadMessages() {
  try {
    const raw = localStorage.getItem(LS_MESSAGES);
    const arr = raw ? JSON.parse(raw) : null;
    if (Array.isArray(arr) && arr.length) return arr;
  } catch { /* korrupt/nincs → alap */ }
  return [GREETING];
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(LS_PROFILE);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export default function KoszegChat() {
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  const [profile, setProfile] = useState(loadProfile);
  const [coords, setCoords] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem(LS_MESSAGES, JSON.stringify(messages.slice(-24))); } catch { /* ignore */ }
  }, [messages]);

  useEffect(() => {
    try { if (profile) localStorage.setItem(LS_PROFILE, JSON.stringify(profile)); } catch { /* ignore */ }
  }, [profile]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, speed: pos.coords.speed || 0 }),
      () => { /* csendes elutasítás */ },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || loading || ended) return;

    const userMsg = { role: 'user', content: text };
    const history = messages.filter((m) => m.role === 'user' || m.role === 'assistant');
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          conversationHistory: history.slice(-12),
          context: coords ? { location: coords } : {},
          knownProfile: profile || null
        })
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.content || '…' }]);
      if (data.profile) setProfile(data.profile);
      if (data.ended) setEnded(true);
    } catch (err) {
      console.error('[KoszegChat] Hiba történt:', err);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Elnézést, épp nem érem el a szolgáltatást. Kérlek, próbáld meg kicsit később.' }
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [input, loading, ended, messages, coords, profile]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark pt-4 pb-32 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="h-[calc(100dvh-168px)] min-h-[460px] flex flex-col overflow-hidden bg-surface-card dark:bg-surface-card-dark text-slate-900 dark:text-white rounded-2xl shadow-floating border border-slate-200/80 dark:border-white/15">
          {/* Compact Editorial Back Header */}
          <header className="shrink-0 relative overflow-hidden border-b border-gold/25 bg-brand-deep text-white">
            <img
              src="/images/fo_ter.webp"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-deep via-brand-deep/90 to-brand/85" />
            <div className="relative z-10 px-4 sm:px-6 h-16 flex items-center gap-3">
              <Link
                to="/"
                className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition-colors shrink-0"
                aria-label="Vissza a főoldalra"
              >
                <IoArrowBack size={18} aria-hidden="true" />
              </Link>
              <div className="w-10 h-10 rounded-xl bg-gold/20 border border-gold/35 flex items-center justify-center shrink-0" aria-hidden="true">
                <FaUserTie className="text-gold-light text-lg" />
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base tracking-tight leading-tight text-white">Dimitryj</h1>
                <p className="text-xs text-gold-light leading-tight font-medium">Kőszeg kalauza · béta</p>
              </div>
              {coords && (
                <span className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-gold-light bg-white/10 border border-white/15 px-3 py-1 rounded-full" title="Helyzet ismert">
                  <IoLocateOutline size={14} aria-hidden="true" /> helyzet ismert
                </span>
              )}
            </div>
          </header>

          {/* Üzenetek */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'assistant' && (
                  <div className="w-8 h-8 shrink-0 rounded-lg bg-brand text-gold-light border border-gold/30 flex items-center justify-center mr-2.5 mt-0.5 shadow-card" aria-hidden="true">
                    <FaUserTie className="text-sm" />
                  </div>
                )}
                <div
                  className={
                    m.role === 'user'
                      ? 'max-w-[82%] bg-brand border border-gold/30 text-white font-medium rounded-2xl rounded-br-sm px-4 py-2.5 text-sm whitespace-pre-line shadow-card leading-relaxed'
                      : 'max-w-[85%] bg-surface-light dark:bg-white/10 border border-slate-200/80 dark:border-white/15 rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm whitespace-pre-line text-slate-900 dark:text-white leading-relaxed shadow-card'
                  }
                >
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start items-start">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-brand text-gold-light border border-gold/30 flex items-center justify-center mr-2.5 shadow-card" aria-hidden="true">
                  <FaUserTie className="text-sm" />
                </div>
                <div className="bg-surface-light dark:bg-white/10 border border-slate-200/80 dark:border-white/15 rounded-2xl rounded-bl-sm px-4 py-3 shadow-card flex items-center gap-2.5">
                  <div className="w-4 h-4 border-2 border-brand dark:border-gold-light border-t-transparent rounded-md animate-spin" aria-hidden="true" />
                  <span className="text-xs font-medium text-slate-600 dark:text-zinc-300">Gondolkodom...</span>
                </div>
              </div>
            )}
          </div>

          {/* Bemenet / lezárás */}
          <div className="shrink-0 border-t border-slate-200/80 dark:border-white/15 bg-surface-card dark:bg-surface-card-dark px-4 sm:px-6 pt-3 pb-3">
            {ended ? (
              <div className="text-center py-2">
                <p className="text-xs text-slate-600 dark:text-zinc-300 mb-3">A beszélgetést lezártuk.</p>
                <button
                  type="button"
                  onClick={() => {
                    setMessages([GREETING]);
                    setEnded(false);
                    setProfile(null);
                    try { localStorage.removeItem(LS_MESSAGES); localStorage.removeItem(LS_PROFILE); } catch { /* ignore */ }
                  }}
                  className="inline-flex items-center gap-2 bg-brand border border-gold/30 hover:opacity-90 text-gold-light font-bold px-5 py-2.5 rounded-xl text-sm transition-opacity shadow-card"
                >
                  <IoSparkles size={16} aria-hidden="true" /> Új beszélgetés
                </button>
              </div>
            ) : (
              <div className="flex items-end gap-2.5">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={1}
                  aria-label="Üzenet írása Dimitryjnek"
                  placeholder="Írjon nekem… pl. esős napon, gyerekekkel, mit ajánl?"
                  className="flex-1 resize-none max-h-32 bg-surface-light dark:bg-white/5 border border-slate-200/80 dark:border-white/15 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-gold transition-colors"
                />
                <button
                  type="button"
                  onClick={send}
                  disabled={!input.trim() || loading}
                  className="shrink-0 w-12 h-12 rounded-full bg-brand border border-gold/30 hover:opacity-90 text-gold-light flex items-center justify-center transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shadow-card"
                  aria-label="Küldés"
                >
                  <IoSend size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <p className="text-xs text-slate-600 dark:text-zinc-400 text-center mt-2">
              Dimitryj hibázhat — fontos részleteket érdemes ellenőrizni.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
