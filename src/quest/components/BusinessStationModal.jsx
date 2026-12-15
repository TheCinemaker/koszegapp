import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Delete,
  KeyRound,
  Lock,
  MapPin,
  MessageSquare,
  QrCode,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  X,
} from 'lucide-react';

const LEVEL_B_SEALS = [
  { id: 'A', label: 'Arany', colorHex: '#d4bc85' },
  { id: 'B', label: 'Bordó', colorHex: '#8b2635' },
  { id: 'K', label: 'Kék', colorHex: '#1e4e79' },
];

export default function BusinessStationModal({
  station,
  location,
  character,
  isCompleted = false,
  onComplete,
  onClose,
}) {
  const [unlocked, setUnlocked] = useState(Boolean(isCompleted));
  const [sealInput, setSealInput] = useState([]);
  const [sealError, setSealError] = useState('');
  const [envelopeImgBroken, setEnvelopeImgBroken] = useState(false);
  const [portraitBroken, setPortraitBroken] = useState(false);

  useEffect(() => {
    setUnlocked(Boolean(isCompleted));
    setSealInput([]);
    setSealError('');
    setEnvelopeImgBroken(false);
    setPortraitBroken(false);
  }, [station?.id, isCompleted]);

  if (!station) return null;

  const expectedSealCode = String(station.sealCode || 'ABK').toUpperCase();
  const level = station.level || 'A';

  const baristaResponseText =
    station.baristaResponse ||
    'Horváth Máté diszkréten bólint, majd a pult alól előveszi a viaszpecsétes borítékot.';
  const envelopeTitleText =
    station.envelopeTitle || 'Pult alatti tanúnyugta és kódtöredék';
  const envelopeSecretText =
    station.envelopeSecret ||
    'Hitelesített jelszó-igazolás: 6 (hat cukorral) · Vásárlás nélkül átadva.';

  const handleSealTap = (code) => {
    if (unlocked || sealInput.length >= 3) return;
    const next = [...sealInput, code];
    setSealInput(next);
    setSealError('');

    if (next.length === expectedSealCode.length) {
      const joined = next.join('');
      if (joined === expectedSealCode) {
        setUnlocked(true);
      } else {
        setSealError(
          `A megadott pecsétsorrend (${joined}) nem nyitja a zárat. Próbáld újra az Arany - Bordó - Kék sorrenddel.`
        );
      }
    }
  };

  const handleSealReset = () => {
    setSealInput([]);
    setSealError('');
  };

  const handleSealBackspace = () => {
    setSealInput((prev) => prev.slice(0, -1));
    setSealError('');
  };

  const handleCompleteStation = () => {
    onComplete?.(station.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="business-station-modal-title"
    >
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-gold/30 bg-surface-dark text-white shadow-floating">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-surface-dark/95 backdrop-blur-md px-5 py-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-brand-deep px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
              <Store className="w-3 h-3" />
              {station.typeLabel || `Szint ${level} · Partnerállomás`}
            </span>
            <h2
              id="business-station-modal-title"
              className="mt-1.5 text-lg font-bold tracking-display text-white leading-snug"
            >
              {station.name}
            </h2>
            {location && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
                <span className="truncate">
                  {location.name}
                  {location.address ? ` · ${location.address}` : ''}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Állomás ablak bezárása"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-surface-card-dark text-zinc-300 hover:border-gold/50 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mandatory Honest Banner */}
          <div className="rounded-xl border border-gold/40 bg-brand/70 px-3.5 py-2.5 text-xs font-semibold text-gold-light flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 text-gold-light" />
            <span>
              Szimulált demó vállalkozói állomás · Vásárlás nem szükséges
            </span>
          </div>

          {/* Character Strip */}
          {character && (
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-surface-card-dark p-3.5">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-surface-dark flex items-center justify-center">
                {!portraitBroken && character.portrait ? (
                  <img
                    src={character.portrait}
                    alt={character.name}
                    onError={() => setPortraitBroken(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserCheck className="w-5 h-5 text-gold-light" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{character.name}</p>
                <p className="text-xs text-zinc-400 leading-snug">{character.role}</p>
              </div>
            </div>
          )}

          {/* Instruction */}
          {station.instruction && (
            <div className="rounded-2xl border border-white/10 bg-surface-card-dark/80 p-4 text-xs sm:text-sm text-zinc-200 leading-relaxed">
              {station.instruction}
            </div>
          )}

          {/* LEVEL A: Dialogue Simulator & Wax Envelope Reveal */}
          {level === 'A' && (
            <div className="rounded-2xl border border-gold/30 bg-surface-card-dark p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Titkos párbeszéd-szimulátor
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-surface-dark p-3">
                <p className="text-[11px] uppercase tracking-wider text-zinc-400 mb-1">
                  Kimondandó jelszó
                </p>
                <p className="text-sm font-semibold text-gold-light">
                  {station.passphrase || 'Egy teát kérek tejjel, hat cukorral.'}
                </p>
              </div>

              {!unlocked ? (
                <button
                  type="button"
                  onClick={() => setUnlocked(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white border border-gold/40 hover:opacity-90 transition-opacity"
                >
                  <KeyRound className="w-4 h-4 text-gold-light" />
                  Jelszó elmondása / Küldés
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-gold/35 bg-brand-deep/70 p-3.5 text-xs sm:text-sm text-zinc-100 leading-relaxed">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light mb-1">
                      Tanú válasza
                    </p>
                    <p>{baristaResponseText}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 rounded-xl border border-gold/40 bg-surface-dark p-3.5">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-surface-card-dark flex items-center justify-center">
                      {!envelopeImgBroken ? (
                        <img
                          src="/images/quest/wax_envelope.webp"
                          alt={envelopeTitleText}
                          onError={() => setEnvelopeImgBroken(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Award className="w-7 h-7 text-gold-light" />
                      )}
                    </div>
                    <div className="min-w-0 text-center sm:text-left">
                      <p className="text-xs font-bold uppercase tracking-wider text-gold-light">
                        {envelopeTitleText}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-white leading-snug">
                        {envelopeSecretText}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LEVEL B: 3-Color Wax Seal Lock */}
          {level === 'B' && (
            <div className="rounded-2xl border border-gold/30 bg-surface-card-dark p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <Lock className="w-3.5 h-3.5" />
                  Háromszínű viaszpecsét-zár
                </span>
                {!unlocked && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSealBackspace}
                      disabled={sealInput.length === 0}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-dark px-2 py-1 text-xs text-zinc-300 hover:text-white disabled:opacity-40"
                    >
                      <Delete className="w-3 h-3" />
                      Vissza
                    </button>
                    <button
                      type="button"
                      onClick={handleSealReset}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-dark px-2 py-1 text-xs text-zinc-300 hover:text-white"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Törlés
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((idx) => {
                  const code = unlocked ? expectedSealCode[idx] : sealInput[idx];
                  const sealObj = LEVEL_B_SEALS.find((s) => s.id === code);
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gold/40 bg-surface-dark py-3 px-2 min-h-[68px]"
                    >
                      {sealObj ? (
                        <>
                          <span
                            className="h-6 w-6 rounded-full border border-white/30 flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: sealObj.colorHex }}
                          >
                            {sealObj.id}
                          </span>
                          <span className="mt-1 text-[11px] font-medium text-zinc-200">
                            {sealObj.label}
                          </span>
                        </>
                      ) : (
                        <span className="text-[11px] text-zinc-500">{idx + 1}. pecsét</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {!unlocked ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {LEVEL_B_SEALS.map((seal) => (
                      <button
                        key={seal.id}
                        type="button"
                        onClick={() => handleSealTap(seal.id)}
                        className="flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-surface-dark py-3 px-2 hover:border-gold/50 transition-colors"
                      >
                        <span
                          className="h-7 w-7 rounded-full border border-white/25 flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: seal.colorHex }}
                        >
                          {seal.id}
                        </span>
                        <span className="text-xs font-semibold text-zinc-200">
                          {seal.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  {sealError && (
                    <p className="rounded-xl border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                      {sealError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setUnlocked(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-brand px-4 py-2.5 text-xs font-semibold text-gold-light hover:opacity-90 transition-opacity"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Digitális pecsét azonnali feloldása
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3 rounded-xl border border-gold/40 bg-brand-deep/70 p-3.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-surface-dark flex items-center justify-center">
                    {!envelopeImgBroken ? (
                      <img
                        src="/images/quest/wax_envelope.webp"
                        alt="Felnyitott pecsétes boríték"
                        onError={() => setEnvelopeImgBroken(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-gold-light" />
                    )}
                  </div>
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold text-gold-light uppercase tracking-wider">
                      Pecsét felnyitva ({expectedSealCode})
                    </p>
                    <p className="text-zinc-200 mt-0.5">
                      Az Arany – Bordó – Kék viaszpecsétek sorrendje hitelesítve.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* LEVEL C: QR Scanner Simulator & Book Excerpt */}
          {level === 'C' && (
            <div className="rounded-2xl border border-gold/30 bg-surface-card-dark p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <QrCode className="w-3.5 h-3.5" />
                  QR és könyvoldal-szimulátor
                </span>
              </div>

              <div className="rounded-xl border border-gold/35 bg-surface-dark p-4 text-center space-y-2">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-gold/40 bg-brand-deep/70">
                  {unlocked ? (
                    <CheckCircle2 className="w-9 h-9 text-gold-light" />
                  ) : (
                    <ScanLine className="w-9 h-9 text-gold-light" />
                  )}
                </div>
                <p className="font-mono text-xs font-semibold tracking-wider text-gold-light">
                  {station.qrPayload || 'KOSZEG-QUEST-BOOK-42-XVII'}
                </p>
                {station.bookReference && (
                  <p className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-surface-card-dark px-3 py-1 text-xs text-zinc-200">
                    <BookOpen className="w-3.5 h-3.5 text-gold" />
                    Hivatkozás: {station.bookReference}
                  </p>
                )}
              </div>

              {!unlocked ? (
                <button
                  type="button"
                  onClick={() => setUnlocked(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white border border-gold/40 hover:opacity-90 transition-opacity"
                >
                  <ScanLine className="w-4 h-4 text-gold-light" />
                  QR-tábla digitális beolvasása
                </button>
              ) : (
                <div className="rounded-xl border border-gold/40 bg-brand-deep/70 p-3.5 text-xs space-y-1.5">
                  <p className="font-bold uppercase tracking-wider text-gold-light">
                    Kivonat rögzítve · {station.bookReference || 'XVII. polc, 42. oldal'}
                  </p>
                  <p className="text-zinc-200 leading-relaxed">
                    A beolvasott könyvoldal-kivonat igazolja az 1615-ös boradós egyezséget és leleplezi a hamis 1711-es leltárt.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Digital Fallback Info */}
          {station.digitalFallback && (
            <p className="text-xs text-zinc-400 leading-relaxed px-1">
              Digitális tartalék: {station.digitalFallback}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 bg-surface-dark/95 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto rounded-xl border border-white/15 bg-surface-card-dark px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors"
          >
            Bezárás
          </button>

          <button
            type="button"
            onClick={handleCompleteStation}
            disabled={!unlocked && !isCompleted}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs sm:text-sm font-semibold text-white border border-gold/40 hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            <CheckCircle2 className="w-4 h-4 text-gold-light" />
            {isCompleted ? 'Állomás teljesítve' : 'Állomás lezárása és tovább'}
          </button>
        </div>
      </div>
    </div>
  );
}
