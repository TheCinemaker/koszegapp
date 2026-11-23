import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Link2,
  Scale,
  Send,
  ShieldAlert,
} from 'lucide-react';

function getInitialScrambledItems(items, correctOrder) {
  if (!Array.isArray(items) || items.length <= 1) return items || [];
  const currentIds = items.map((item) => item.id).join(',');
  const targetIds = Array.isArray(correctOrder) ? correctOrder.join(',') : '';

  if (currentIds !== targetIds) {
    return items;
  }

  // Deterministic scramble so the timeline does not start already solved
  if (items.length === 4) {
    return [items[2], items[0], items[3], items[1]];
  }
  return [...items.slice(1), items[0]];
}

export function TimelineOrderPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const rawItems = Array.isArray(data.items) ? data.items : [];
  const correctOrder = Array.isArray(data.correctOrder) ? data.correctOrder : [];
  const showYearHint = difficultyId !== 'mester';

  const [orderedItems, setOrderedItems] = useState(() =>
    getInitialScrambledItems(rawItems, correctOrder)
  );

  useEffect(() => {
    const initial = getInitialScrambledItems(rawItems, correctOrder);
    setOrderedItems(initial);
    onChange?.(initial.map((item) => item.id).join(','));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle?.id]);

  const moveItem = (index, delta) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= orderedItems.length) return;
    const next = [...orderedItems];
    const [removed] = next.splice(index, 1);
    next.splice(targetIndex, 0, removed);
    setOrderedItems(next);
    onChange?.(next.map((item) => item.id).join(','));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(orderedItems.map((item) => item.id).join(','));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <ClipboardList className="w-3.5 h-3.5" />
            Időrendi sorba rendezés
          </span>
          <span className="text-xs text-zinc-400">Nyilakkal mozgasd</span>
        </div>

        {orderedItems.map((item, idx) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-surface-card-dark p-3"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-brand-deep text-xs font-bold text-gold-light">
              {idx + 1}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white leading-snug">{item.label}</p>
              {showYearHint && item.yearHint && (
                <span className="mt-1 inline-block rounded-lg border border-white/10 bg-surface-dark px-2 py-0.5 text-[11px] font-medium text-gold-light">
                  Időpont: {item.yearHint}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1 shrink-0">
              <button
                type="button"
                onClick={() => moveItem(idx, -1)}
                disabled={idx === 0}
                aria-label="Feljebb mozgatás"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-surface-dark text-zinc-200 hover:border-gold/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => moveItem(idx, 1)}
                disabled={idx === orderedItems.length - 1}
                aria-label="Lejjebb mozgatás"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-surface-dark text-zinc-200 hover:border-gold/50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity"
      >
        <Send className="w-4 h-4 text-gold-light" />
        Időrend rögzítése
      </button>
    </form>
  );
}

export function LogicDeductionPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const clues = Array.isArray(data.clues) ? data.clues : [];
  const choices = Array.isArray(data.choices) ? data.choices : [];

  const handleSelectChoice = (choice) => {
    onChange?.(choice);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {data.isSimulatedStation && (
        <div className="rounded-xl border border-gold/40 bg-brand/60 px-3.5 py-2.5 text-xs text-gold-light flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Szimulált demó partnerállomás · Vásárlás nem szükséges</span>
        </div>
      )}

      {clues.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-surface-dark/90 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-light mb-2">
            Deduktív támpontok
          </p>
          {clues.map((clue, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-surface-card-dark p-3 text-xs sm:text-sm text-zinc-200 leading-relaxed"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-[11px] font-bold text-gold-light">
                {idx + 1}
              </span>
              <span>{clue}</span>
            </div>
          ))}
        </div>
      )}

      {choices.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Válaszd ki a pontos jelszó-mondatot
          </p>
          <div className="grid grid-cols-1 gap-2">
            {choices.map((choice) => {
              const isSelected = value === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                    isSelected
                      ? 'border-gold bg-brand text-white'
                      : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/40'
                  }`}
                >
                  <span className="font-medium leading-snug">{choice}</span>
                  {isSelected && <CheckCircle2 className="w-4 h-4 shrink-0 text-gold-light" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-xs text-zinc-400">
          {difficultyId === 'felfedezo'
            ? 'Vagy írd be kézzel a jelszót:'
            : 'Kézi bevitel (opcionális):'}
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder="Írd be vagy válaszd ki a jelszót..."
            className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
          >
            <Send className="w-4 h-4 text-gold-light" />
            Jelszó küldése
          </button>
        </div>
      </div>
    </form>
  );
}

export function MerchantLedgerPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const rows = Array.isArray(data.ledgerRows) ? data.ledgerRows : [];
  const highlightImbalance = difficultyId === 'felfedezo';

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <Scale className="w-3.5 h-3.5" />
            Officina főkönyvi kivonat
          </span>
          <span className="text-xs text-zinc-400">Ezüsttallér</span>
        </div>

        <div className="rounded-xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-12 gap-2 bg-surface-card-dark px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 border-b border-white/10">
            <div className="col-span-6">Tétel</div>
            <div className="col-span-3 text-right">Tartozik</div>
            <div className="col-span-3 text-right">Követel</div>
          </div>
          <div className="divide-y divide-white/10">
            {rows.map((row, idx) => {
              const unbalanced = Number(row.debit) !== Number(row.credit);
              return (
                <div
                  key={`${row.item}-${idx}`}
                  className={`grid grid-cols-12 gap-2 px-3 py-2.5 text-xs items-center ${
                    highlightImbalance && unbalanced
                      ? 'bg-gold/15 text-gold-light'
                      : 'bg-surface-dark/60 text-zinc-200'
                  }`}
                >
                  <div className="col-span-6 font-medium leading-snug break-words">
                    {row.item}
                  </div>
                  <div className="col-span-3 text-right font-mono tabular-nums">
                    {row.debit}
                  </div>
                  <div className="col-span-3 text-right font-mono tabular-nums">
                    {row.credit}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Írd be az eltérés összegét / évszámot..."
          className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm font-medium text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Ellenőrzés
        </button>
      </form>
    </div>
  );
}

export function EvidenceLinkPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const cards = Array.isArray(data.cards) ? data.cards : [];
  const showTags = difficultyId === 'felfedezo';

  const [mode, setMode] = useState('pair');
  const [selectedIds, setSelectedIds] = useState([]);
  const [pageNumber, setPageNumber] = useState('');

  useEffect(() => {
    setMode('pair');
    setSelectedIds([]);
    setPageNumber('');
  }, [puzzle?.id]);

  const toggleCard = (cardId) => {
    setMode('pair');
    setSelectedIds((prev) => {
      let next;
      if (prev.includes(cardId)) {
        next = prev.filter((id) => id !== cardId);
      } else if (prev.length >= 2) {
        next = [prev[1], cardId];
      } else {
        next = [...prev, cardId];
      }
      const formatted = [...next].sort().join(',');
      onChange?.(formatted);
      return next;
    });
  };

  const handlePageChange = (nextPage) => {
    setMode('page');
    setPageNumber(nextPage);
    onChange?.(nextPage);
  };

  const sortedPairValue = useMemo(() => [...selectedIds].sort().join(','), [selectedIds]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'page' && pageNumber.trim()) {
      onSubmitAnswer?.(pageNumber.trim());
      return;
    }
    if (selectedIds.length > 0) {
      onSubmitAnswer?.(sortedPairValue);
      return;
    }
    onSubmitAnswer?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {data.isSimulatedStation && (
        <div className="rounded-xl border border-gold/40 bg-brand/60 px-3.5 py-2.5 text-xs text-gold-light flex items-center gap-2">
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Szimulált demó antikvárium állomás · Vásárlás nem szükséges</span>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('pair');
            if (sortedPairValue) onChange?.(sortedPairValue);
          }}
          className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            mode === 'pair'
              ? 'border-gold bg-brand text-gold-light'
              : 'border-white/10 bg-surface-card-dark text-zinc-400 hover:text-white'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            Bizonyíték-pár ({selectedIds.length}/2)
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('page');
            if (pageNumber) onChange?.(pageNumber);
          }}
          className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            mode === 'page'
              ? 'border-gold bg-brand text-gold-light'
              : 'border-white/10 bg-surface-card-dark text-zinc-400 hover:text-white'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Oldalszám megadása
          </span>
        </button>
      </div>

      {mode === 'pair' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {cards.map((card) => {
            const isSelected = selectedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-gold bg-brand text-white'
                    : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-snug">{card.title}</p>
                  {showTags && card.tag && (
                    <span className="mt-1.5 inline-block rounded-lg border border-gold/30 bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold-light">
                      {card.tag}
                    </span>
                  )}
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border mt-0.5 ${
                    isSelected
                      ? 'border-gold bg-gold text-surface-dark'
                      : 'border-white/20 bg-surface-dark text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-surface-dark/90 p-4">
          <label className="block text-xs font-medium text-zinc-300 mb-2">
            Add meg a keresett könyvoldal számát:
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={pageNumber}
            onChange={(e) => handlePageChange(e.target.value)}
            placeholder="pl. 42"
            className="w-full rounded-xl border border-white/15 bg-surface-card-dark px-4 py-3 text-sm font-semibold text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
          />
        </div>
      )}

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity"
      >
        <Send className="w-4 h-4 text-gold-light" />
        Összevetés beküldése
      </button>
    </form>
  );
}

export const LOGIC_PUZZLES = {
  timeline_order: TimelineOrderPuzzle,
  logic_deduction: LogicDeductionPuzzle,
  merchant_ledger: MerchantLedgerPuzzle,
  evidence_link: EvidenceLinkPuzzle,
};

export default function LogicPuzzleRenderer(props) {
  const Component = LOGIC_PUZZLES[props?.puzzle?.type];
  if (!Component) return null;
  return <Component {...props} />;
}
