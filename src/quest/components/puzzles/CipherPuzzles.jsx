import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { normalizeAnswer } from '../../utils/questHelpers';

const DEFAULT_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function decodeCaesarText(text, shiftAmount, direction = 'backward', alphabet = DEFAULT_ALPHABET) {
  if (!text) return '';
  const alpha = alphabet || DEFAULT_ALPHABET;
  const len = alpha.length;
  const normalizedShift = ((shiftAmount % len) + len) % len;
  const delta = direction === 'forward' ? normalizedShift : -normalizedShift;

  return String(text)
    .split('')
    .map((ch) => {
      const upper = ch.toUpperCase();
      const idx = alpha.indexOf(upper);
      if (idx === -1) return ch;
      const nextIdx = (idx + delta + len) % len;
      const decoded = alpha[nextIdx];
      return ch === upper ? decoded : decoded.toLowerCase();
    })
    .join('');
}

export function CaesarCipherPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const cipherText = data.cipherText || '';
  const direction = data.direction === 'forward' ? 'forward' : 'backward';
  const alphabet = data.alphabet || DEFAULT_ALPHABET;
  const examplePair = data.examplePair || '';
  const prefilledLetters = puzzle?.difficultyConfig?.[difficultyId]?.prefilledLetters || [];

  const [testShift, setTestShift] = useState(0);

  useEffect(() => {
    setTestShift(0);
  }, [puzzle?.id]);

  const decodedPreview = useMemo(
    () => decodeCaesarText(cipherText, testShift, direction, alphabet),
    [cipherText, testShift, direction, alphabet]
  );

  const handleStep = (delta) => {
    setTestShift((prev) => (prev + delta + 26) % 26);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <KeyRound className="w-3.5 h-3.5" />
            Caesar-eltolás dekóder
          </span>
          <span className="text-xs text-zinc-400">
            Irány: {direction === 'backward' ? 'Visszafelé (-)' : 'Előre (+)'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="rounded-xl border border-white/10 bg-surface-card-dark p-3">
            <p className="text-[11px] uppercase tracking-widest text-zinc-400 mb-1">
              Titkosított szó
            </p>
            <p className="font-mono text-xl font-bold tracking-[0.25em] text-white break-all">
              {cipherText}
            </p>
          </div>
          <div className="rounded-xl border border-gold/30 bg-brand-deep/60 p-3">
            <p className="text-[11px] uppercase tracking-widest text-gold-light/80 mb-1">
              Élő előnézet ({direction === 'backward' ? `-${testShift}` : `+${testShift}`})
            </p>
            <p className="font-mono text-xl font-bold tracking-[0.25em] text-gold-light break-all">
              {decodedPreview}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-surface-card-dark/80 p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Eltolás csökkentése"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-surface-dark text-zinc-200 hover:border-gold/50 hover:text-gold-light transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-[84px] text-center">
              <div className="text-[11px] uppercase tracking-wider text-zinc-400">Eltolás</div>
              <div className="font-mono text-lg font-bold text-white">{testShift}</div>
            </div>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Eltolás növelése"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-surface-dark text-zinc-200 hover:border-gold/50 hover:text-gold-light transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onChange?.(decodedPreview)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-gold/15 px-3 py-2 text-xs font-semibold text-gold-light hover:bg-gold/25 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Előnézet átvétele
          </button>
        </div>

        {difficultyId === 'felfedezo' && (examplePair || prefilledLetters.length > 0) && (
          <div className="mt-3 rounded-xl border border-gold/25 bg-gold/10 px-3 py-2 text-xs text-gold-light">
            {examplePair && <p>Minta: {examplePair}</p>}
            {prefilledLetters.length > 0 && (
              <p className="mt-0.5">
                Felfedező támpont betűk: {prefilledLetters.join(', ')}
              </p>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Írd be a megfejtett kódszót..."
          className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm font-medium text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Beküldés
        </button>
      </form>
    </div>
  );
}

export function NumberLetterPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const numbers = Array.isArray(data.numbers) ? data.numbers : [];
  const referenceTableSample = data.referenceTableSample || '';
  const showFullDefault = Boolean(puzzle?.difficultyConfig?.[difficultyId]?.showFullAlphabetHelper);
  const [showTable, setShowTable] = useState(showFullDefault);

  useEffect(() => {
    setShowTable(Boolean(puzzle?.difficultyConfig?.[difficultyId]?.showFullAlphabetHelper));
  }, [puzzle?.id, difficultyId, puzzle?.difficultyConfig]);

  const cleanLetters = normalizeAnswer(value).replace(/[^a-z0-9]/g, '').toUpperCase();

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  const handleAppendLetter = (letter) => {
    const next = `${value || ''}${letter}`.slice(0, Math.max(12, numbers.length + 2));
    onChange?.(next);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            {data.alphabetType || 'A=1..Z=26'}
          </span>
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-surface-card-dark px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-gold/40 transition-colors"
          >
            {showTable ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showTable ? 'Kódtábla elrejtése' : 'A=1..Z=26 kódtábla'}
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 py-2">
          {numbers.map((num, idx) => (
            <div
              key={`${num}-${idx}`}
              className="flex flex-col items-center rounded-xl border border-white/15 bg-surface-card-dark px-3 py-2 min-w-[48px]"
            >
              <span className="font-mono text-xs font-semibold text-gold-light">{num}</span>
              <div className="my-1 h-px w-6 bg-white/10" />
              <span className="font-mono text-lg font-bold text-white min-h-[28px] flex items-center">
                {cleanLetters[idx] || '_'}
              </span>
            </div>
          ))}
        </div>

        {difficultyId === 'felfedezo' && referenceTableSample && (
          <p className="mt-2 text-center text-xs text-gold-light/90">
            Minta: {referenceTableSample}
          </p>
        )}

        {showTable && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <p className="text-[11px] uppercase tracking-wider text-zinc-400 mb-2">
              Érintsd meg a betűt a beíráshoz
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
              {DEFAULT_ALPHABET.split('').map((letter, idx) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handleAppendLetter(letter)}
                  className="flex flex-col items-center rounded-lg border border-white/10 bg-surface-card-dark py-1.5 text-xs hover:border-gold/50 hover:bg-brand-deep/60 transition-colors"
                >
                  <span className="font-bold text-white">{letter}</span>
                  <span className="font-mono text-[10px] text-zinc-400">{idx + 1}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Írd be a számokból kiolvasott szót..."
          className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm font-medium uppercase text-white placeholder-zinc-500 placeholder:normal-case focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Beküldés
        </button>
      </form>
    </div>
  );
}

export function EncryptedLetterPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const cipherMessage = data.cipherMessage || '';
  const substitutionHints = Array.isArray(data.substitutionHints) ? data.substitutionHints : [];
  const hintMap = useMemo(() => {
    const map = {};
    for (const entry of substitutionHints) {
      if (entry?.cipher) {
        map[String(entry.cipher).toUpperCase()] = String(entry.plain || '').toUpperCase();
      }
    }
    return map;
  }, [substitutionHints]);

  const tokens = useMemo(
    () => cipherMessage.split(/\s+/).filter(Boolean),
    [cipherMessage]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gold/35 bg-surface-dark/95 p-4 shadow-gold-line">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            Levéltári rejtjel-kivonat
          </span>
          <span className="text-xs text-zinc-400">Helyettesítéses kód</span>
        </div>

        <div className="flex flex-wrap justify-center gap-2 py-2">
          {tokens.map((tok, idx) => {
            const upper = tok.toUpperCase();
            const mapped = hintMap[upper];
            return (
              <div
                key={`${tok}-${idx}`}
                className={`flex flex-col items-center rounded-xl border px-3 py-2 min-w-[40px] ${
                  mapped
                    ? 'border-gold/50 bg-brand-deep/70'
                    : 'border-white/10 bg-surface-card-dark'
                }`}
              >
                <span className="font-mono text-base font-bold text-white">{upper}</span>
                <span className="mt-1 font-mono text-xs font-semibold text-gold-light">
                  {mapped || '?'}
                </span>
              </div>
            );
          })}
        </div>

        {substitutionHints.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {substitutionHints.map((item) => (
              <span
                key={`${item.cipher}-${item.plain}`}
                className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-xs font-semibold text-gold-light"
              >
                {item.cipher} = {item.plain}
              </span>
            ))}
          </div>
        )}

        {data.hintNote && (
          <div
            className={`mt-3 rounded-xl border px-3 py-2 text-xs leading-relaxed ${
              difficultyId === 'felfedezo'
                ? 'border-gold/40 bg-gold/10 text-gold-light'
                : 'border-white/10 bg-surface-card-dark/70 text-zinc-300'
            }`}
          >
            {data.hintNote}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Írd be a megfejtett szót..."
          className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm font-medium uppercase text-white placeholder-zinc-500 placeholder:normal-case focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Beküldés
        </button>
      </form>
    </div>
  );
}

export function FinalVaultLockPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const dials = Array.isArray(data.dials) ? data.dials : [];
  const separator = data.separator ?? '-';
  const showDialHints = difficultyId === 'felfedezo';

  const [dialValues, setDialValues] = useState(() => dials.map(() => ''));

  useEffect(() => {
    setDialValues(dials.map(() => ''));
  }, [puzzle?.id, dials.length]);

  const updateDial = (index, nextVal) => {
    const cleaned = nextVal.replace(/\s+/g, '');
    const updated = dialValues.map((v, i) => (i === index ? cleaned : v));
    setDialValues(updated);
    const joined = updated.join(separator);
    onChange?.(joined);
  };

  const handleReset = () => {
    const empty = dials.map(() => '');
    setDialValues(empty);
    onChange?.('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const joined = dialValues.some((v) => v.trim() !== '')
      ? dialValues.map((v) => v.trim()).join(separator)
      : value;
    onSubmitAnswer?.(joined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-gold/40 bg-surface-dark/95 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <Lock className="w-3.5 h-3.5" />
            Háromtárcsás páncélzár
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-card-dark px-2.5 py-1 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Nullázás
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {dials.map((dial, idx) => (
            <div
              key={dial.id || idx}
              className="rounded-xl border border-white/15 bg-surface-card-dark p-3"
            >
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                {dial.label}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={dialValues[idx] ?? ''}
                onChange={(e) => updateDial(idx, e.target.value)}
                placeholder={showDialHints ? dial.placeholder || '----' : '----'}
                className="w-full rounded-xl border border-gold/30 bg-surface-dark px-3 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-gold-light placeholder-zinc-600 focus:border-gold focus:outline-none"
              />
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-surface-card-dark/70 px-3.5 py-2.5">
          <span className="text-xs text-zinc-400">Összeállított kód:</span>
          <span className="font-mono text-sm font-bold tracking-widest text-white">
            {dialValues.map((v) => v || '----').join(` ${separator} `)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white border border-gold/40 hover:opacity-90 transition-opacity"
      >
        <ShieldCheck className="w-4 h-4 text-gold-light" />
        Zár kinyitása
      </button>
    </form>
  );
}

export const CIPHER_PUZZLES = {
  caesar: CaesarCipherPuzzle,
  number_letter: NumberLetterPuzzle,
  encrypted_letter: EncryptedLetterPuzzle,
  final_vault_lock: FinalVaultLockPuzzle,
};

export default function CipherPuzzleRenderer(props) {
  const Component = CIPHER_PUZZLES[props?.puzzle?.type];
  if (!Component) return null;
  return <Component {...props} />;
}
