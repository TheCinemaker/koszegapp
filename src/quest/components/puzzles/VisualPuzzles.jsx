import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Delete,
  Eye,
  Image as ImageIcon,
  MapPin,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

function buildPolygonPoints(sides = 6, cx = 32, cy = 32, radius = 24) {
  const count = Math.max(3, Number(sides) || 6);
  const points = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const x = (cx + radius * Math.cos(angle)).toFixed(2);
    const y = (cy + radius * Math.sin(angle)).toFixed(2);
    points.push(`${x},${y}`);
  }
  return points.join(' ');
}

export function MapCoordinatePuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const polygons = Array.isArray(data.polygons) ? data.polygons : [];
  const targetCoords = data.targetCoords || {};
  const radiusMeters = data.radiusMeters || 45;
  const highlightTarget = Boolean(
    difficultyId === 'felfedezo' && puzzle?.difficultyConfig?.felfedezo?.highlightTargetZone
  );

  const [selectedPolyId, setSelectedPolyId] = useState('');

  useEffect(() => {
    setSelectedPolyId('');
  }, [puzzle?.id]);

  const handleSelectPoly = (polyId) => {
    setSelectedPolyId(polyId);
    onChange?.(polyId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(selectedPolyId || value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <Compass className="w-3.5 h-3.5" />
            Taktikai háromszögelés
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400">
            <MapPin className="w-3.5 h-3.5 text-gold" />
            {Number.isFinite(targetCoords.lat) ? targetCoords.lat.toFixed(4) : '47.3881'}° N,{' '}
            {Number.isFinite(targetCoords.lng) ? targetCoords.lng.toFixed(4) : '16.5396'}° E ·{' '}
            {radiusMeters} m
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {polygons.map((poly) => {
            const isSelected = selectedPolyId === poly.id || value === poly.id;
            const isTargetHighlight =
              highlightTarget && poly.id === data.requiredSelectionId;
            return (
              <button
                key={poly.id}
                type="button"
                onClick={() => handleSelectPoly(poly.id)}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-colors ${
                  isSelected
                    ? 'border-gold bg-brand text-white'
                    : isTargetHighlight
                      ? 'border-gold/50 bg-gold/10 text-zinc-100 hover:border-gold'
                      : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/40'
                }`}
              >
                <svg
                  viewBox="0 0 64 64"
                  className="h-14 w-14 mb-2"
                  aria-hidden="true"
                >
                  <polygon
                    points={buildPolygonPoints(poly.sides)}
                    fill={isSelected ? 'rgba(212, 188, 133, 0.22)' : 'rgba(255,255,255,0.04)'}
                    stroke={isSelected ? '#d4bc85' : '#8fb3d1'}
                    strokeWidth="2.2"
                  />
                  <text
                    x="32"
                    y="36"
                    textAnchor="middle"
                    className="fill-white text-[13px] font-bold"
                  >
                    {poly.sides}
                  </text>
                </svg>
                <span className="text-xs font-semibold leading-snug">{poly.label}</span>
                {poly.quadrant && (
                  <span className="mt-1 rounded-lg border border-white/10 bg-surface-dark/80 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
                    {poly.quadrant}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity"
      >
        <Send className="w-4 h-4 text-gold-light" />
        Bástya azonosítása
      </button>
    </form>
  );
}

export function ArchitectureObservePuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const checklist = Array.isArray(data.observationChecklist) ? data.observationChecklist : [];
  const markers = Array.isArray(data.visualMarkers) ? data.visualMarkers : [];
  const inputUnit = data.inputUnit || '';

  const [checkedSteps, setCheckedSteps] = useState({});

  useEffect(() => {
    setCheckedSteps({});
  }, [puzzle?.id]);

  const toggleCheck = (idx) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <div className="space-y-4">
      {checklist.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-surface-dark/90 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-light mb-1 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            Helyszíni megfigyelési lépések
          </p>
          {checklist.map((step, idx) => {
            const checked = Boolean(checkedSteps[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCheck(idx)}
                className={`w-full flex items-start gap-2.5 rounded-xl border p-3 text-left text-xs sm:text-sm transition-colors ${
                  checked
                    ? 'border-gold/40 bg-brand-deep/50 text-zinc-100'
                    : 'border-white/10 bg-surface-card-dark text-zinc-300 hover:border-white/20'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    checked
                      ? 'border-gold bg-gold text-surface-dark'
                      : 'border-zinc-500 bg-transparent text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
                <span className="leading-snug">{step}</span>
              </button>
            );
          })}
        </div>
      )}

      {markers.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {markers.map((marker, idx) => (
            <div
              key={`${marker.label}-${idx}`}
              className="rounded-xl border border-gold/25 bg-surface-card-dark px-3.5 py-2.5"
            >
              <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                {marker.label}
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-gold-light">
                {marker.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {difficultyId === 'felfedezo' && puzzle?.difficultyConfig?.felfedezo?.showCalculationHint && (
        <div className="rounded-xl border border-gold/30 bg-gold/10 px-3.5 py-2 text-xs text-gold-light">
          Felfedező támpont: vesd össze a két történelmi évszámot!
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder="Írd be a megfigyelt számértéket..."
            className="w-full rounded-xl border border-white/15 bg-surface-dark px-4 py-3 pr-24 text-sm font-semibold text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
          />
          {inputUnit && (
            <span className="pointer-events-none absolute right-3 rounded-lg border border-white/10 bg-surface-card-dark px-2 py-0.5 text-[11px] font-medium text-zinc-400">
              {inputUnit}
            </span>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Rögzítés
        </button>
      </form>
    </div>
  );
}

export function ImageMatchPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const galleryOptions = Array.isArray(data.galleryOptions) ? data.galleryOptions : [];
  const showCaptions = difficultyId === 'felfedezo';

  const [selectedCardId, setSelectedCardId] = useState('');
  const [hourText, setHourText] = useState('');
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    setSelectedCardId('');
    setHourText('');
  }, [puzzle?.id]);

  const handleSelectCard = (optId) => {
    setSelectedCardId(optId);
    onChange?.(optId);
  };

  const handleHourInput = (nextVal) => {
    setHourText(nextVal);
    onChange?.(nextVal);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (hourText.trim()) {
      onSubmitAnswer?.(hourText.trim());
      return;
    }
    if (selectedCardId) {
      onSubmitAnswer?.(selectedCardId);
      return;
    }
    onSubmitAnswer?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {galleryOptions.map((opt) => {
          const isSelected = selectedCardId === opt.id || value === opt.id;
          const imgBroken = Boolean(brokenImages[opt.id]);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectCard(opt.id)}
              className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-colors ${
                isSelected
                  ? 'border-gold bg-brand text-white'
                  : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/40'
              }`}
            >
              <div className="relative h-32 w-full bg-surface-dark overflow-hidden">
                {!imgBroken && opt.image ? (
                  <img
                    src={opt.image}
                    alt={opt.label}
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [opt.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-500">
                    <ImageIcon className="w-8 h-8" />
                  </div>
                )}
                {isSelected && (
                  <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-surface-dark">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="text-xs font-semibold leading-snug">{opt.label}</p>
                {showCaptions && opt.detail && (
                  <p className="mt-1 text-[11px] text-gold-light/90 leading-snug">
                    {opt.detail}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-white/10 bg-surface-dark/90 p-3.5">
        <label className="block text-xs font-medium text-zinc-300 mb-2 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-gold-light" />
          Vagy add meg a harangszó óráját (pl. 11):
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            inputMode="numeric"
            value={hourText}
            onChange={(e) => handleHourInput(e.target.value)}
            placeholder="Óraszám (pl. 11)"
            className="w-full flex-1 rounded-xl border border-white/15 bg-surface-card-dark px-4 py-2.5 text-sm font-semibold text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
          >
            <Send className="w-4 h-4 text-gold-light" />
            Ellenőrzés
          </button>
        </div>
      </div>
    </form>
  );
}

export function SymbolPatternPuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const rawSymbols = Array.isArray(data.symbols) ? data.symbols : [];
  const hideDecoy = Boolean(
    difficultyId === 'felfedezo' && puzzle?.difficultyConfig?.felfedezo?.hideDecoySymbol
  );

  const symbols = useMemo(() => {
    if (!hideDecoy) return rawSymbols;
    return rawSymbols.filter(
      (s) => !String(s.id || '').includes('zold') && !String(s.label || '').toLowerCase().includes('csali')
    );
  }, [rawSymbols, hideDecoy]);

  const [selectedIds, setSelectedIds] = useState([]);
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    setSelectedIds([]);
    setManualCode('');
  }, [puzzle?.id]);

  const symbolMap = useMemo(() => {
    const map = {};
    for (const sym of rawSymbols) {
      map[sym.id] = sym;
    }
    return map;
  }, [rawSymbols]);

  const handleTapSymbol = (symId) => {
    if (selectedIds.length >= 3) return;
    const next = [...selectedIds, symId];
    setSelectedIds(next);
    setManualCode('');
    onChange?.(next.join(','));
  };

  const handleBackspace = () => {
    const next = selectedIds.slice(0, -1);
    setSelectedIds(next);
    onChange?.(next.join(','));
  };

  const handleClear = () => {
    setSelectedIds([]);
    setManualCode('');
    onChange?.('');
  };

  const handleManualChange = (txt) => {
    setManualCode(txt);
    onChange?.(txt);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      onSubmitAnswer?.(manualCode.trim());
      return;
    }
    if (selectedIds.length > 0) {
      onSubmitAnswer?.(selectedIds.join(','));
      return;
    }
    onSubmitAnswer?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {data.isSimulatedStation && (
        <div className="rounded-xl border border-gold/40 bg-brand/60 px-3.5 py-2.5 text-xs text-gold-light flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Szimulált demó B-állomás · Vásárlás nem szükséges</span>
        </div>
      )}

      <div className="rounded-2xl border border-gold/30 bg-surface-dark/90 p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light">
            <Award className="w-3.5 h-3.5" />
            Viaszpecsét sorrend ({selectedIds.length}/3)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleBackspace}
              disabled={selectedIds.length === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-card-dark px-2.5 py-1 text-xs text-zinc-300 hover:text-white disabled:opacity-35"
            >
              <Delete className="w-3.5 h-3.5" />
              Vissza
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-surface-card-dark px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
            >
              <RotateCcw className="w-3 h-3" />
              Törlés
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {[0, 1, 2].map((slotIdx) => {
            const symId = selectedIds[slotIdx];
            const sym = symId ? symbolMap[symId] : null;
            return (
              <div
                key={slotIdx}
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gold/35 bg-surface-card-dark p-3 min-h-[76px]"
              >
                {sym ? (
                  <>
                    <span
                      className="h-7 w-7 rounded-full border border-white/30 flex items-center justify-center text-xs font-bold text-white"
                      style={{ backgroundColor: sym.colorHex || '#b3985e' }}
                    >
                      {sym.code}
                    </span>
                    <span className="mt-1.5 text-[11px] font-medium text-zinc-200 text-center leading-tight">
                      {sym.label}
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] text-zinc-500">{slotIdx + 1}. pecsét</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {symbols.map((sym) => (
            <button
              key={sym.id}
              type="button"
              onClick={() => handleTapSymbol(sym.id)}
              disabled={selectedIds.length >= 3}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-surface-card-dark p-3 text-left hover:border-gold/50 disabled:opacity-45 transition-colors"
            >
              <span
                className="h-8 w-8 shrink-0 rounded-full border border-white/25 flex items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: sym.colorHex || '#b3985e' }}
              >
                {sym.code}
              </span>
              <span className="text-xs sm:text-sm font-medium text-zinc-100 leading-tight">
                {sym.label}
              </span>
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-white/10">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => handleManualChange(e.target.value)}
            placeholder="Vagy írd be a betűkódot (pl. ABK)"
            className="w-full rounded-xl border border-white/15 bg-surface-card-dark px-3.5 py-2.5 text-xs sm:text-sm uppercase text-white placeholder-zinc-500 placeholder:normal-case focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity"
      >
        <Send className="w-4 h-4 text-gold-light" />
        Pecsétsorrend ellenőrzése
      </button>
    </form>
  );
}

export function SeasonalChallengePuzzle({
  puzzle,
  difficultyId = 'nyomozo',
  value = '',
  onChange,
  onSubmitAnswer,
}) {
  const data = puzzle?.interactiveData || {};
  const options = Array.isArray(data.options) ? data.options : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswer?.(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {data.digitalAlternativeNote && (
        <div className="rounded-xl border border-gold/35 bg-brand/60 px-3.5 py-2.5 text-xs text-gold-light flex items-start gap-2">
          <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{data.digitalAlternativeNote}</span>
        </div>
      )}

      {options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {options.map((opt) => {
            const isSelected = value === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onChange?.(opt)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-gold bg-brand text-white'
                    : 'border-white/10 bg-surface-card-dark text-zinc-200 hover:border-gold/40'
                }`}
              >
                <span className="font-medium">{opt}</span>
                {isSelected && <CheckCircle2 className="w-4 h-4 shrink-0 text-gold-light" />}
              </button>
            );
          })}
        </div>
      )}

      {difficultyId === 'felfedezo' && (
        <div className="flex items-center gap-2 text-xs text-gold-light/90">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Válassz a fenti lehetőségek közül, vagy add meg pontosan a választ.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="Írd be a szezonális kódot..."
          className="w-full flex-1 rounded-xl border border-white/15 bg-surface-dark px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-gold focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white border border-gold/30 hover:opacity-90 transition-opacity shrink-0"
        >
          <Send className="w-4 h-4 text-gold-light" />
          Beküldés
        </button>
      </div>
    </form>
  );
}

export const VISUAL_PUZZLES = {
  map_coordinate: MapCoordinatePuzzle,
  architecture_observe: ArchitectureObservePuzzle,
  image_match: ImageMatchPuzzle,
  symbol_pattern: SymbolPatternPuzzle,
  seasonal_challenge: SeasonalChallengePuzzle,
};

export default function VisualPuzzleRenderer(props) {
  const Component = VISUAL_PUZZLES[props?.puzzle?.type];
  if (!Component) return null;
  return <Component {...props} />;
}
