import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FastForward,
  HelpCircle,
  Lightbulb,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { normalizeAnswer } from '../utils/questHelpers';
import { CIPHER_PUZZLES } from './puzzles/CipherPuzzles';
import { LOGIC_PUZZLES } from './puzzles/LogicPuzzles';
import { VISUAL_PUZZLES } from './puzzles/VisualPuzzles';

const PUZZLE_REGISTRY = {
  ...CIPHER_PUZZLES,
  ...LOGIC_PUZZLES,
  ...VISUAL_PUZZLES,
};

function normalizeTokenList(raw, { sortTokens = false } = {}) {
  const parts = String(raw || '')
    .split(',')
    .map((part) => normalizeAnswer(part))
    .filter(Boolean);
  if (sortTokens) {
    parts.sort();
  }
  return parts.join('|');
}

export function isPuzzleAnswerCorrect(puzzle, rawInput, isSimplified = false) {
  if (!puzzle) return false;
  const userNorm = normalizeAnswer(rawInput);
  if (!userNorm) return false;

  const acceptable = Array.isArray(puzzle.acceptableAnswers)
    ? [...puzzle.acceptableAnswers]
    : [];

  if (isSimplified && puzzle.simplifiedAlternative?.answer) {
    acceptable.push(puzzle.simplifiedAlternative.answer);
  }

  if (puzzle.type === 'symbol_pattern' && puzzle.interactiveData?.expectedCode) {
    acceptable.push(puzzle.interactiveData.expectedCode);
  }

  if (puzzle.type === 'evidence_link') {
    const userSorted = normalizeTokenList(rawInput, { sortTokens: true });
    for (const candidate of acceptable) {
      if (normalizeAnswer(candidate) === userNorm) return true;
      if (
        String(candidate).includes(',') &&
        userSorted &&
        normalizeTokenList(candidate, { sortTokens: true }) === userSorted
      ) {
        return true;
      }
    }
    return false;
  }

  if (puzzle.type === 'timeline_order') {
    const userOrdered = normalizeTokenList(rawInput, { sortTokens: false });
    for (const candidate of acceptable) {
      if (normalizeAnswer(candidate) === userNorm) return true;
      if (
        String(candidate).includes(',') &&
        userOrdered &&
        normalizeTokenList(candidate, { sortTokens: false }) === userOrdered
      ) {
        return true;
      }
    }
    return false;
  }

  return acceptable.some((candidate) => normalizeAnswer(candidate) === userNorm);
}

export default function PuzzleEngine({
  puzzle,
  difficultyId = 'nyomozo',
  usedHintsCount = 0,
  isSimplified = false,
  isSolved = false,
  isSkipped = false,
  onUseHint,
  onEnableSimplified,
  onSolve,
  onSkip,
}) {
  const [inputValue, setInputValue] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [falseClueExpanded, setFalseClueExpanded] = useState(false);
  const [selectedSimplifiedOption, setSelectedSimplifiedOption] = useState('');

  useEffect(() => {
    setInputValue('');
    setErrorMessage('');
    setShowSolution(false);
    setConfirmSkip(false);
    setFalseClueExpanded(false);
    setSelectedSimplifiedOption('');
  }, [puzzle?.id]);

  const hints = useMemo(
    () => (Array.isArray(puzzle?.hints) ? puzzle.hints.slice(0, 3) : []),
    [puzzle?.hints]
  );

  const clampedUsedHints = Math.max(0, Math.min(hints.length, Number(usedHintsCount) || 0));
  const visibleHints = hints.slice(0, clampedUsedHints);

  if (!puzzle) {
    return (
      <div className="rounded-2xl border border-white/10 bg-surface-card-dark p-5 text-sm text-zinc-400">
        Nincs aktív feladvány kiválasztva.
      </div>
    );
  }

  const ActiveRenderer = PUZZLE_REGISTRY[puzzle.type];

  const handleInputChange = (nextVal) => {
    setInputValue(nextVal);
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmitAnswer = (candidateRaw) => {
    const submitted = candidateRaw !== undefined ? candidateRaw : inputValue;
    if (!String(submitted || '').trim()) {
      setErrorMessage('Adj meg egy választ vagy válassz egy lehetőséget a beküldés előtt!');
      return;
    }

    if (isPuzzleAnswerCorrect(puzzle, submitted, isSimplified)) {
      setErrorMessage('');
      onSolve?.(puzzle.id, puzzle.rewardEvidenceId);
      return;
    }

    setErrorMessage(
      'Ez a nyom még nem pontos. Ellenőrizd az adatokat, vagy kérj segítséget alább.'
    );
  };

  const handleSimplifiedChoice = (option) => {
    setSelectedSimplifiedOption(option);
    const correctAns = puzzle.simplifiedAlternative?.answer;
    if (correctAns && normalizeAnswer(option) === normalizeAnswer(correctAns)) {
      setErrorMessage('');
      onSolve?.(puzzle.id, puzzle.rewardEvidenceId);
    } else {
      setErrorMessage('Ez az opció nem egyezik a levéltári adattal — próbálj egy másikat!');
    }
  };

  const handleRevealNextHint = () => {
    if (clampedUsedHints >= hints.length) return;
    onUseHint?.(puzzle.id);
  };

  const handleConfirmSkip = () => {
    setConfirmSkip(false);
    onSkip?.(puzzle.id, puzzle.rewardEvidenceId);
  };

  return (
    <div className="rounded-2xl border border-gold/30 bg-surface-card-dark p-4 sm:p-6 space-y-5 shadow-card">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-brand-deep px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
            <ShieldCheck className="w-3.5 h-3.5" />
            Nyomozói feladvány
          </span>
          {puzzle.rewardEvidenceId && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-dark px-2.5 py-1 text-[11px] font-medium text-zinc-400">
              <Award className="w-3 h-3 text-gold" />
              Bizonyíték: {puzzle.rewardEvidenceId}
            </span>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-bold tracking-display text-white leading-snug">
          {puzzle.title}
        </h3>

        {puzzle.storyContext && (
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {puzzle.storyContext}
          </p>
        )}

        {puzzle.prompt && (
          <div className="rounded-xl border border-gold/25 bg-brand/40 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-gold-light leading-snug">
            {puzzle.prompt}
          </div>
        )}
      </div>

      {/* False Clue Archivist Note */}
      {puzzle.falseClueNote && difficultyId === 'felfedezo' && (
        <div className="rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-gold-light flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-gold-light" />
          <div>
            <p className="font-semibold uppercase tracking-wider text-[11px] mb-0.5">
              Levéltári téves nyom figyelmeztetés
            </p>
            <p className="leading-relaxed text-zinc-200">{puzzle.falseClueNote}</p>
          </div>
        </div>
      )}

      {puzzle.falseClueNote && difficultyId === 'nyomozo' && (
        <div className="rounded-xl border border-white/10 bg-surface-dark/80 overflow-hidden">
          <button
            type="button"
            onClick={() => setFalseClueExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:text-gold-light transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-gold" />
              Levéltári óvatossági jegyzet
            </span>
            {falseClueExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {falseClueExpanded && (
            <div className="px-3.5 pb-3 text-xs text-zinc-300 leading-relaxed border-t border-white/10 pt-2.5">
              {puzzle.falseClueNote}
            </div>
          )}
        </div>
      )}

      {/* Solved / Skipped States */}
      {isSolved ? (
        <div className="rounded-2xl border border-gold/50 bg-brand-deep/80 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-gold-light">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <div>
              <p className="text-sm font-bold text-white">Sikeres megfejtés</p>
              {puzzle.solutionDisplay && (
                <p className="text-xs font-mono text-gold-light">
                  Igazolt kód: {puzzle.solutionDisplay}
                </p>
              )}
            </div>
          </div>
          {puzzle.explanation && (
            <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
              {puzzle.explanation}
            </p>
          )}
          {puzzle.rewardEvidenceId && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold-light">
              <Award className="w-3.5 h-3.5" />
              Dossziéba rögzítve: {puzzle.rewardEvidenceId}
            </div>
          )}
        </div>
      ) : isSkipped ? (
        <div className="rounded-2xl border border-white/15 bg-surface-dark p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-zinc-200">
            <Archive className="w-5 h-5 shrink-0 text-gold" />
            <div>
              <p className="text-sm font-bold text-white">
                Levéltári tartalék-összegzéssel archiválva
              </p>
              {puzzle.solutionDisplay && (
                <p className="text-xs font-mono text-gold-light">
                  Rögzített megoldás: {puzzle.solutionDisplay}
                </p>
              )}
            </div>
          </div>
          {puzzle.explanation && (
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {puzzle.explanation}
            </p>
          )}
          {puzzle.rewardEvidenceId && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-surface-card-dark px-3 py-1 text-xs font-medium text-zinc-300">
              <Award className="w-3.5 h-3.5 text-gold" />
              Tartalék bizonyíték rögzítve: {puzzle.rewardEvidenceId}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Interactive Puzzle Body or Simplified 4-Option Mode */}
          {isSimplified && puzzle.simplifiedAlternative ? (
            <div className="rounded-2xl border border-gold/40 bg-surface-dark/95 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Egyszerűsített változat
                </span>
                <span className="text-[11px] text-zinc-400">Válassz egyet</span>
              </div>
              <p className="text-sm font-semibold text-white">
                {puzzle.simplifiedAlternative.prompt}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(puzzle.simplifiedAlternative.options || []).map((option) => {
                  const isPicked = selectedSimplifiedOption === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSimplifiedChoice(option)}
                      className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                        isPicked
                          ? 'border-gold bg-brand text-white'
                          : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/50'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : ActiveRenderer ? (
            <ActiveRenderer
              puzzle={puzzle}
              difficultyId={difficultyId}
              value={inputValue}
              onChange={handleInputChange}
              onSubmitAnswer={handleSubmitAnswer}
            />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitAnswer(inputValue);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Írd be a megoldást..."
                className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
              >
                <Send className="w-4 h-4 text-gold-light" />
                Beküldés
              </button>
            </form>
          )}

          {/* Error Feedback */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2.5 text-xs sm:text-sm text-red-200 flex items-start gap-2"
            >
              <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 6-Stage Help / Cheat System */}
          <div className="rounded-2xl border border-white/10 bg-surface-dark/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                <HelpCircle className="w-3.5 h-3.5 text-gold-light" />
                Nyomozói segítségrendszer
              </span>
              <span className="text-[11px] text-zinc-400">
                Tippek: {clampedUsedHints}/{hints.length}
              </span>
            </div>

            {/* Stages 1-3: Revealed Hints */}
            {visibleHints.length > 0 && (
              <div className="space-y-2">
                {visibleHints.map((hintText, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gold/25 bg-surface-card-dark px-3.5 py-2.5 text-xs text-zinc-200 flex items-start gap-2"
                  >
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-gold-light" />
                    <div>
                      <span className="font-semibold text-gold-light mr-1.5">
                        {idx + 1}. támpont:
                      </span>
                      <span>{hintText}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Stage 4: Solution Reveal Panel */}
            {showSolution && (
              <div className="rounded-xl border border-gold/40 bg-brand-deep/70 p-3.5 text-xs space-y-1.5">
                <p className="font-semibold uppercase tracking-wider text-gold-light">
                  Levéltári kulcs és levezetés
                </p>
                <p className="font-mono text-sm font-bold text-white">
                  Elfogadott válasz: {puzzle.acceptableAnswers?.[0] || puzzle.solutionDisplay}
                </p>
                {puzzle.explanation && (
                  <p className="text-zinc-300 leading-relaxed">{puzzle.explanation}</p>
                )}
              </div>
            )}

            {/* Action Buttons for Stages 1-6 */}
            <div className="flex flex-wrap gap-2">
              {/* Stages 1-3 */}
              {clampedUsedHints < hints.length && (
                <button
                  type="button"
                  onClick={handleRevealNextHint}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold/35 bg-surface-card-dark px-3 py-2 text-xs font-semibold text-gold-light hover:border-gold transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Segítség kérése ({clampedUsedHints}/{hints.length})
                </button>
              )}

              {/* Stage 4 */}
              <button
                type="button"
                onClick={() => setShowSolution((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-surface-card-dark px-3 py-2 text-xs font-medium text-zinc-200 hover:border-gold/40 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-gold" />
                {showSolution ? 'Megoldás elrejtése' : 'Megoldás mutatása'}
              </button>

              {/* Stage 5 */}
              {!isSimplified && puzzle.simplifiedAlternative && (
                <button
                  type="button"
                  onClick={() => onEnableSimplified?.(puzzle.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-surface-card-dark px-3 py-2 text-xs font-medium text-zinc-200 hover:border-gold/40 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-gold" />
                  Egyszerűsített változat
                </button>
              )}

              {/* Stage 6 */}
              {puzzle.allowSkip !== false && !confirmSkip && (
                <button
                  type="button"
                  onClick={() => setConfirmSkip(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-surface-card-dark px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:border-white/30 transition-colors"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  Feladat átugrása
                </button>
              )}
            </div>

            {/* Stage 6 Confirmation */}
            {confirmSkip && (
              <div className="rounded-xl border border-gold/40 bg-surface-card-dark p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-xs text-zinc-200">
                  Átugrod a feladatot, és rögzíted a tartalék bizonyítékot?
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmSkip(false)}
                    className="rounded-xl border border-white/15 bg-surface-dark px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
                  >
                    Mégsem
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSkip}
                    className="rounded-xl bg-brand border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold-light hover:opacity-90"
                  >
                    Igen, ugorjuk át
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
