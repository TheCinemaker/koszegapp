import React, { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  KeyRound,
  AlertTriangle,
  Lock,
  MapPin,
  Link2,
  X,
  Calendar,
  BookOpen,
  Layers,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import { QUEST_STORAGE_KEY } from '../context/QuestContext';

const FILTER_TABS = [
  { id: 'all', label: 'Összes' },
  { id: 'active_story', label: 'Aktív történet' },
  { id: 'codes', label: 'Kódtöredékek' },
  { id: 'seasonal', label: 'Szezonális' },
  { id: 'red_herring', label: 'Téves nyomok' },
];

const BRANCH_LABELS = {
  military: 'Katonai szál',
  merchant: 'Kereskedői szál',
  confession: 'Egyházi szál',
  seasonal: 'Szezonális kódex',
};

function readActiveStoryIdSafely() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.activeRun?.storyId || null;
  } catch {
    return null;
  }
}

export default function QuestEvidence({
  evidence = [],
  locations = [],
  collectedEvidenceIds = [],
  seasonalEvidenceIds = [],
  difficultyId = 'nyomozo',
  activeBranchId = null,
}) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState(null);
  const [failedImages, setFailedImages] = useState({});

  const resolvedBranchId = activeBranchId || readActiveStoryIdSafely();

  const collectedIdSet = useMemo(() => {
    const ids = [
      ...(Array.isArray(collectedEvidenceIds) ? collectedEvidenceIds : []),
      ...(Array.isArray(seasonalEvidenceIds) ? seasonalEvidenceIds : []),
    ];
    return new Set(ids.filter(Boolean));
  }, [collectedEvidenceIds, seasonalEvidenceIds]);

  const locationMap = useMemo(() => {
    const map = new Map();
    for (const loc of locations) {
      if (loc?.id) map.set(loc.id, loc);
    }
    return map;
  }, [locations]);

  const evidenceMap = useMemo(() => {
    const map = new Map();
    for (const item of evidence) {
      if (item?.id) map.set(item.id, item);
    }
    return map;
  }, [evidence]);

  const collectedItems = useMemo(
    () => evidence.filter((item) => item?.id && collectedIdSet.has(item.id)),
    [evidence, collectedIdSet]
  );

  const filteredItems = useMemo(() => {
    return collectedItems.filter((item) => {
      if (activeFilter === 'active_story') {
        if (resolvedBranchId) {
          return item.branchId === resolvedBranchId;
        }
        return !item.season && item.branchId !== 'seasonal';
      }
      if (activeFilter === 'codes') {
        return Boolean(item.codeFragment) && !item.isRedHerring;
      }
      if (activeFilter === 'seasonal') {
        return Boolean(item.season) || item.branchId === 'seasonal';
      }
      if (activeFilter === 'red_herring') {
        return Boolean(item.isRedHerring);
      }
      return true;
    });
  }, [collectedItems, activeFilter, resolvedBranchId]);

  const lockedCount = useMemo(() => {
    const relevantPool = evidence.filter((item) => {
      if (!item?.id) return false;
      if (activeFilter === 'active_story') {
        return resolvedBranchId
          ? item.branchId === resolvedBranchId
          : !item.season && item.branchId !== 'seasonal';
      }
      if (activeFilter === 'codes') {
        return Boolean(item.codeFragment) && !item.isRedHerring;
      }
      if (activeFilter === 'seasonal') {
        return Boolean(item.season) || item.branchId === 'seasonal';
      }
      if (activeFilter === 'red_herring') {
        return Boolean(item.isRedHerring);
      }
      return true;
    });
    return Math.max(
      0,
      relevantPool.filter((item) => !collectedIdSet.has(item.id)).length
    );
  }, [evidence, activeFilter, resolvedBranchId, collectedIdSet]);

  const selectedItem = selectedEvidenceId
    ? evidenceMap.get(selectedEvidenceId) || null
    : null;

  useEffect(() => {
    if (!selectedItem) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedEvidenceId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  const selectedLocation = selectedItem?.foundAtLocationId
    ? locationMap.get(selectedItem.foundAtLocationId) || null
    : null;

  return (
    <div className="w-full space-y-4 overflow-x-hidden">
      {/* Dossier Header & Progress Summary */}
      <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-brand border border-gold/35 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-gold-light" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                Bizonyíték-dosszié
              </h2>
              <p className="text-xs text-zinc-400">
                Összegyűjtött akták: {collectedItems.length} / {evidence.length}
                {difficultyId === 'mester' ? ' · Mesterdetektív szigorú mód' : ''}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-dark border border-gold/30 text-xs font-semibold text-gold-light">
            <Lock className="w-3.5 h-3.5" />
            <span>Még {lockedCount} feltáratlan akta</span>
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isActive
                    ? 'bg-brand border-gold/50 text-gold-light'
                    : 'bg-surface-dark border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collected Evidence Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredItems.map((item) => {
            const foundLoc = item.foundAtLocationId
              ? locationMap.get(item.foundAtLocationId)
              : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedEvidenceId(item.id)}
                className={`group text-left rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  item.isRedHerring
                    ? 'bg-rose-950/20 border-rose-500/35 hover:border-rose-400/60'
                    : 'bg-surface-card-dark border-white/10 hover:border-gold/40'
                }`}
              >
                <div className="space-y-3 w-full">
                  <div className="flex items-start gap-3">
                    {item.image && !failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-brand/60 border border-gold/30 flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6 text-gold-light" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.isRedHerring ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/70 border border-rose-500/40 text-rose-300 text-[11px] font-bold tracking-wide">
                            <AlertTriangle className="w-3 h-3" />
                            TÉVES NYOM
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-dark border border-white/10 text-zinc-300 text-[11px] font-medium capitalize">
                            {item.category || 'akta'}
                          </span>
                        )}

                        {item.codeFragment && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[11px] font-bold">
                            <KeyRound className="w-3 h-3" />
                            {item.codeFragment}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-white leading-snug break-words group-hover:text-gold-light transition-colors">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>

                  {item.isRedHerring && (
                    <div className="rounded-xl bg-rose-950/50 border border-rose-500/30 p-2.5 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-rose-200 leading-relaxed">
                        Cáfolt vagy hamisított bizonyíték — ne használd a végső kombinációhoz.
                      </p>
                    </div>
                  )}
                </div>

                <div className="w-full pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1 min-w-0 truncate">
                    <MapPin className="w-3.5 h-3.5 text-gold-light shrink-0" />
                    <span className="truncate">
                      {foundLoc?.name || BRANCH_LABELS[item.branchId] || 'Kőszegi archívum'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-gold-light font-semibold shrink-0">
                    <span>Olvasás</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-6 text-center space-y-2">
          <div className="w-11 h-11 rounded-lg bg-brand/70 border border-gold/30 flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5 text-gold-light" />
          </div>
          <h3 className="text-sm font-bold text-white">
            Még nincs összegyűjtött bizonyíték ebben a nézetben
          </h3>
          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
            Oldj meg állomás-rejtvényeket, ellenőrizd a karakterek üzeneteit, vagy teljesíts szezonális kódexeket a dosszié feltöltéséhez.
          </p>
        </div>
      )}

      {/* Sealed Locked Placeholders Banner */}
      {lockedCount > 0 && (
        <div className="rounded-2xl bg-surface-dark border border-dashed border-gold/30 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-surface-card-dark border border-white/10 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-zinc-200">
                Még {lockedCount} feltáratlan akta vár feloldásra
              </p>
              <p className="text-[11px] text-zinc-500">
                A lezárt dokumentumok címe és tartalma rejtve marad a nyomozás előrehaladásáig.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Archival Document Reader Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedEvidenceId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl bg-surface-card-dark border border-gold/40 p-5 sm:p-6 space-y-5 shadow-2xl"
          >
            {/* Modal Top Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand border border-gold/30 text-gold-light text-[11px] font-semibold">
                    <FileText className="w-3 h-3" />
                    {BRANCH_LABELS[selectedItem.branchId] || 'Levéltári akta'}
                  </span>

                  {selectedItem.season && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-dark border border-white/15 text-zinc-300 text-[11px] font-medium">
                      <Calendar className="w-3 h-3 text-gold-light" />
                      Szezonális kiadás
                    </span>
                  )}

                  {selectedItem.isRedHerring && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/70 border border-rose-500/40 text-rose-300 text-[11px] font-bold">
                      <AlertTriangle className="w-3 h-3" />
                      TÉVES NYOM
                    </span>
                  )}

                  {selectedItem.codeFragment && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[11px] font-bold">
                      <KeyRound className="w-3 h-3" />
                      Kódtöredék: {selectedItem.codeFragment}
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug break-words">
                  {selectedItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvidenceId(null)}
                aria-label="Dokumentum bezárása"
                className="p-2 rounded-xl bg-surface-dark border border-white/10 text-zinc-400 hover:text-white hover:border-white/25 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Full Image */}
            {selectedItem.image && !failedImages[selectedItem.id] && (
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-surface-dark">
                <img
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [selectedItem.id]: true,
                    }))
                  }
                  className="w-full h-52 sm:h-60 object-cover"
                />
              </div>
            )}

            {/* Location Found */}
            {selectedLocation && (
              <div className="rounded-xl bg-surface-dark border border-white/10 p-3 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand border border-gold/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-gold-light" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Fellelési helyszín
                  </p>
                  <p className="text-xs font-semibold text-white truncate">
                    {selectedLocation.name} · {selectedLocation.address}
                  </p>
                </div>
              </div>
            )}

            {/* Red Herring Explanation Banner */}
            {selectedItem.isRedHerring && (
              <div className="rounded-2xl bg-rose-950/60 border border-rose-500/40 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Miért téves nyom ez a dokumentum?
                </p>
                <p className="text-xs sm:text-sm text-rose-100 leading-relaxed">
                  {selectedItem.summary}
                </p>
              </div>
            )}

            {/* Archival Summary & Transcript */}
            <div className="space-y-3">
              {!selectedItem.isRedHerring && (
                <div className="rounded-2xl bg-surface-dark border border-white/10 p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                    Levéltári összegzés
                  </p>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {selectedItem.summary}
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-brand/30 border border-gold/30 p-4 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  Eredeti iratszöveg / Kivonat
                </p>
                <p className="text-sm text-zinc-100 leading-relaxed font-serif italic">
                  „{selectedItem.documentText}”
                </p>
              </div>
            </div>

            {/* Linked Evidence Cross-References */}
            {Array.isArray(selectedItem.linkedEvidenceIds) &&
              selectedItem.linkedEvidenceIds.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-gold-light" />
                    Kapcsolódó bizonyítékok és kereszthivatkozások
                  </p>
                  <div className="flex flex-col gap-2">
                    {selectedItem.linkedEvidenceIds.map((linkedId) => {
                      const linkedItem = evidenceMap.get(linkedId);
                      const isUnlocked = collectedIdSet.has(linkedId);

                      if (!isUnlocked || !linkedItem) {
                        return (
                          <div
                            key={linkedId}
                            className="rounded-xl bg-surface-dark border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-zinc-500"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>Lezárt kapcsolódó akta — még feltáratlan nyom</span>
                            </span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={linkedId}
                          type="button"
                          onClick={() => setSelectedEvidenceId(linkedItem.id)}
                          className="rounded-xl bg-surface-dark hover:bg-brand/40 border border-gold/30 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <Link2 className="w-3.5 h-3.5 text-gold-light shrink-0" />
                            <span className="text-xs font-semibold text-white truncate">
                              {linkedItem.title}
                            </span>
                          </div>
                          {linkedItem.codeFragment && (
                            <span className="px-2 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[10px] font-bold shrink-0">
                              {linkedItem.codeFragment}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
}
