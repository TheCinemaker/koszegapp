import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Eye,
  FileText,
  FolderOpen,
  Info,
  KeyRound,
  Landmark,
  Leaf,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  Play,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Snowflake,
  Sparkles,
  Store,
  Sun,
  Unlock,
  User,
  Users,
  X,
} from 'lucide-react';
import { QuestProvider, useQuest } from '../context/QuestContext';
import {
  SEASON_LABELS,
  formatWalkTime,
  getCurrentSeason,
  getDistanceMeters,
  parseInviteCode,
} from '../utils/questHelpers';
import PuzzleEngine from '../components/PuzzleEngine';
import BusinessStationModal from '../components/BusinessStationModal';
import QuestMap from '../components/QuestMap';
import QuestEvidence from '../components/QuestEvidence';
import QuestMessages from '../components/QuestMessages';
import QuestCharacters from '../components/QuestCharacters';

const TABS = [
  { id: 'investigation', label: 'Nyomozás', icon: Compass },
  { id: 'map', label: 'Térkép', icon: MapPin },
  { id: 'dossier', label: 'Akták', icon: FolderOpen },
  { id: 'messages', label: 'Üzenetek', icon: MessageSquare },
  { id: 'profile', label: 'Profil', icon: User },
];

const SEASON_ICONS = {
  spring: Leaf,
  summer: Sun,
  autumn: Calendar,
  winter: Snowflake,
};

function getDetectiveRank(completedRunsCount, totalEvidenceCount) {
  if (completedRunsCount >= 3) {
    return {
      title: 'Kőszeg Nagymestere',
      subtitle: 'Mindhárom történelmi nyomvonalat és a város rejtett kódexét feltártad.',
    };
  }
  if (completedRunsCount >= 2 || totalEvidenceCount >= 10) {
    return {
      title: 'Levéltári Felügyelő',
      subtitle: 'Több dossziét egyesítettél, és átlátod a városi összeesküvés szálait.',
    };
  }
  if (completedRunsCount >= 1 || totalEvidenceCount >= 4) {
    return {
      title: 'Városi Nyomozó',
      subtitle: 'Már bizonyítottál a belvárosi helyszíneken, új szálak várnak rád.',
    };
  }
  return {
    title: 'Gyakornok',
    subtitle: 'A Levéltáros megbízásával most léptél be Kőszeg történelmi aktájába.',
  };
}

function QuestHubInner() {
  const {
    questData,
    activeRun,
    completedRuns,
    collectedEvidenceIds,
    seasonalEvidenceIds,
    completedSeasonalIds,
    visitedLocationIds,
    solvedPuzzleIds,
    skippedPuzzleIds,
    metCharacterIds,
    repliedMessageIds,
    unreadMessageIds,
    demoGpsBypass,
    selectedDifficultyId,
    startNewRun,
    setDifficulty,
    arriveAtStep,
    completeBusinessStation,
    useHint,
    enableSimplifiedPuzzle,
    solvePuzzle,
    skipPuzzle,
    completeSeasonalTask,
    replyToMessage,
    markMessagesRead,
    submitFinaleTheory,
    abandonActiveRun,
    toggleDemoGpsBypass,
    resetAllQuestProgress,
  } = useQuest();

  const [activeTab, setActiveTab] = useState('investigation');
  const [dossierSubTab, setDossierSubTab] = useState('evidence');
  const [inviteCodeInput, setInviteCodeInput] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState(null);
  const [finaleResult, setFinaleResult] = useState(null);
  const [stationModalOpen, setStationModalOpen] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [userCoords, setUserCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('idle');
  const [expandedSeasonId, setExpandedSeasonId] = useState(() => getCurrentSeason());
  const [seasonalHintsByPuzzle, setSeasonalHintsByPuzzle] = useState({});
  const [seasonalSimplifiedByPuzzle, setSeasonalSimplifiedByPuzzle] = useState({});
  const [resetConfirmStep, setResetConfirmStep] = useState(0);

  const stories = questData.stories || [];
  const locations = questData.locations || [];
  const characters = questData.characters || [];
  const evidenceList = questData.evidence || [];
  const puzzles = questData.puzzles || [];
  const seasonalChallenges = questData.seasonalChallenges || [];
  const businessStations = questData.businessStations || [];
  const difficultyLevels = questData.difficultyLevels || [];
  const messages = questData.messages || [];

  const activeStory = useMemo(() => {
    if (!activeRun) return null;
    return stories.find((s) => s.id === activeRun.storyId) || stories[0] || null;
  }, [activeRun, stories]);

  const activeDifficulty = useMemo(() => {
    const targetId = activeRun?.difficultyId || selectedDifficultyId;
    return difficultyLevels.find((d) => d.id === targetId) || difficultyLevels[0] || null;
  }, [activeRun, selectedDifficultyId, difficultyLevels]);

  const currentStep = useMemo(() => {
    if (!activeRun || !activeStory || !Array.isArray(activeStory.steps)) {
      return null;
    }
    return activeStory.steps[activeRun.currentStepIndex] || null;
  }, [activeRun, activeStory]);

  const previousStep = useMemo(() => {
    if (!activeRun || !activeStory || activeRun.currentStepIndex <= 0) {
      return null;
    }
    return activeStory.steps[activeRun.currentStepIndex - 1] || null;
  }, [activeRun, activeStory]);

  const stepLocation = useMemo(() => {
    if (!currentStep?.locationId) return null;
    return locations.find((l) => l.id === currentStep.locationId) || null;
  }, [currentStep, locations]);

  const stepPuzzle = useMemo(() => {
    if (!currentStep?.puzzleId) return null;
    return puzzles.find((p) => p.id === currentStep.puzzleId) || null;
  }, [currentStep, puzzles]);

  const stepStation = useMemo(() => {
    if (!currentStep?.businessStationId) return null;
    return businessStations.find((b) => b.id === currentStep.businessStationId) || null;
  }, [currentStep, businessStations]);

  const stepStationCharacter = useMemo(() => {
    if (!stepStation?.characterId) return null;
    return characters.find((c) => c.id === stepStation.characterId) || null;
  }, [stepStation, characters]);

  const archivistCharacter = useMemo(() => {
    return characters.find((c) => c.id === 'char-archivist') || characters[0] || null;
  }, [characters]);

  const currentSeasonKey = useMemo(() => getCurrentSeason(), []);

  const requestUserLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGpsStatus('ready');
      },
      () => {
        setGpsStatus('error');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  }, []);

  useEffect(() => {
    if (activeRun && !demoGpsBypass && !userCoords && gpsStatus === 'idle') {
      requestUserLocation();
    }
  }, [activeRun, demoGpsBypass, userCoords, gpsStatus, requestUserLocation]);

  const distanceToCurrentStop = useMemo(() => {
    if (!userCoords || !stepLocation?.coords) return null;
    const dist = getDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      stepLocation.coords.lat,
      stepLocation.coords.lng
    );
    return Number.isFinite(dist) ? dist : null;
  }, [userCoords, stepLocation]);

  const handleCopyInviteCode = useCallback(async (code) => {
    if (!code) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? '' : prev));
      }, 2000);
    } catch {
      setCopiedCode(code);
    }
  }, []);

  const handleJoinWithInviteCode = (e) => {
    e.preventDefault();
    const trimmed = inviteCodeInput.trim().toUpperCase();
    if (!trimmed) {
      setInviteFeedback({
        type: 'error',
        text: 'Adj meg egy meghívókódot (például: KQ-MER-8F4A).',
      });
      return;
    }

    const parsed = parseInviteCode(trimmed, stories);
    if (!parsed.valid) {
      setInviteFeedback({
        type: 'error',
        text: 'Érvénytelen kódformátum. Használd a KQ-XXX-XXXX mintát (pl. KQ-MER-8F4A).',
      });
      return;
    }

    const targetStoryId =
      parsed.recommendedStoryId ||
      parsed.storyId ||
      parsed.senderStoryId ||
      stories[0]?.id ||
      'military';

    setFinaleResult(null);
    setInviteFeedback({
      type: 'success',
      text: parsed.bonusNote || 'Meghívókód elfogadva, kiegészítő nyomozás indul.',
    });
    startNewRun(targetStoryId, selectedDifficultyId, trimmed);
    setInviteCodeInput('');
  };

  const handleStartBranch = (storyId) => {
    setFinaleResult(null);
    setInviteFeedback(null);
    startNewRun(storyId, selectedDifficultyId);
  };

  const handleFinalizeTheory = (theory) => {
    if (!activeStory || !theory) return;
    const record = submitFinaleTheory(theory);
    setFinaleResult({
      record,
      theory,
      story: activeStory,
    });
  };

  const isArrivedAtCurrentStep = Boolean(
    activeRun && activeRun.arrivedSteps?.includes(activeRun.currentStepIndex)
  );

  const isCurrentStepDone = Boolean(
    stepPuzzle &&
      (solvedPuzzleIds.includes(stepPuzzle.id) ||
        skippedPuzzleIds.includes(stepPuzzle.id))
  );

  const collectedStoryFragments = useMemo(() => {
    if (!activeStory) return [];
    return evidenceList.filter(
      (ev) =>
        ev.branchId === activeStory.id &&
        ev.codeFragment &&
        collectedEvidenceIds.includes(ev.id)
    );
  }, [activeStory, evidenceList, collectedEvidenceIds]);

  const totalUniqueEvidenceCount = useMemo(() => {
    return new Set([...collectedEvidenceIds, ...seasonalEvidenceIds]).size;
  }, [collectedEvidenceIds, seasonalEvidenceIds]);

  const detectiveRank = useMemo(
    () => getDetectiveRank(completedRuns.length, totalUniqueEvidenceCount),
    [completedRuns.length, totalUniqueEvidenceCount]
  );

  const unreadCount = unreadMessageIds.length;

  return (
    <div className="min-h-screen bg-surface-dark text-zinc-100 overflow-x-hidden pb-28">
      {/* Sticky Top Noir Header */}
      <header className="sticky top-0 z-30 bg-surface-dark/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-2 text-xs font-medium text-zinc-200 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-gold-light" />
              <span className="hidden sm:inline">Vissza a városba</span>
              <span className="sm:hidden">Város</span>
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-deep border border-gold/40 px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase text-gold-light">
                  <Compass className="w-3 h-3" />
                  KŐSZEG QUEST
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                Egy város. Egy titok. Végtelen nyomozás.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleDemoGpsBypass}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold border transition-colors ${
                demoGpsBypass
                  ? 'bg-gold/15 border-gold/50 text-gold-light'
                  : 'bg-white/5 border-white/15 text-zinc-400 hover:text-zinc-200'
              }`}
              title="Demo GPS ellenőrzés átkapcsolása"
            >
              Demo GPS: {demoGpsBypass ? 'BE' : 'KI'}
            </button>

            <Link
              to="/quest/admin"
              className="inline-flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/40 p-2 text-zinc-300 hover:text-gold-light transition-colors"
              aria-label="Quest Admin CMS"
              title="Quest Admin CMS"
            >
              <Shield className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        {/* TAB 1: INVESTIGATION */}
        {activeTab === 'investigation' && (
          <div className="space-y-5">
            {/* STATE D: FINALE EPILOGUE RESULT */}
            {finaleResult && (
              <section className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-b from-brand-deep via-brand to-surface-card-dark border border-gold/40 p-5 space-y-4 shadow-floating">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 border border-gold/40 px-3 py-1 text-[11px] font-semibold text-gold-light">
                        <Award className="w-3.5 h-3.5" />
                        Aktazárás teljesítve
                      </span>
                      <h1 className="text-xl font-bold text-white mt-2.5">
                        {finaleResult.story.title}
                      </h1>
                      <p className="text-xs text-gold-light font-medium mt-1">
                        Választott elmélet: {finaleResult.theory.title}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-surface-dark/70 border border-white/10 p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-light">
                      Levéltári epilógus
                    </p>
                    <p className="text-sm text-zinc-200 leading-relaxed">
                      {finaleResult.theory.epilogue}
                    </p>
                  </div>

                  {finaleResult.story.metaClueReveal && (
                    <div className="rounded-xl bg-gold/10 border border-gold/30 p-4 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-light">
                        <Sparkles className="w-4 h-4" />
                        <span>Átívelő kódex-nyom</span>
                      </div>
                      <p className="text-xs text-zinc-200 leading-relaxed">
                        {finaleResult.story.metaClueReveal}
                      </p>
                    </div>
                  )}

                  {/* Run Metrics */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">Megoldott rejtvény</p>
                      <p className="text-lg font-bold text-white mt-0.5">
                        {finaleResult.record.solvedCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">Átugrott feladat</p>
                      <p className="text-lg font-bold text-white mt-0.5">
                        {finaleResult.record.skippedCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">Felhasznált súgó</p>
                      <p className="text-lg font-bold text-white mt-0.5">
                        {finaleResult.record.hintsUsedCount}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3">
                      <p className="text-[11px] text-zinc-400">Bizonyíték</p>
                      <p className="text-lg font-bold text-gold-light mt-0.5">
                        {finaleResult.record.evidenceCount} db
                      </p>
                    </div>
                  </div>

                  {/* Generated Invite Code */}
                  <div className="rounded-xl bg-surface-dark border border-gold/35 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-light">
                        <KeyRound className="w-4 h-4" />
                        <span>Társas meghívókód</span>
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        Kiegészítő szál ajánlása
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-surface-card-dark border border-white/10 px-3.5 py-2.5">
                      <code className="text-sm font-mono font-bold tracking-wider text-white">
                        {finaleResult.record.generatedInviteCode}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyInviteCode(finaleResult.record.generatedInviteCode)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold-light hover:opacity-90"
                      >
                        {copiedCode === finaleResult.record.generatedInviteCode ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Másolva</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Másolás</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFinaleResult(null)}
                    className="w-full rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 py-3.5 px-4 text-sm font-semibold text-gold-light flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Új nyomozói szál választása</span>
                  </button>
                </div>
              </section>
            )}

            {/* STATE A: ONBOARDING, DIFFICULTY, INVITE CODE, BRANCH PICKER */}
            {!activeRun && !finaleResult && (
              <>
                {/* Editorial Hero Banner */}
                <section className="rounded-2xl bg-gradient-to-br from-brand-deep via-brand to-surface-card-dark border border-gold/30 overflow-hidden shadow-card">
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src="/images/quest/secret_codex.webp"
                      alt="Az elveszett kód – A Jurisics-titok"
                      className="w-full h-full object-cover opacity-75"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/65 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-dark/80 border border-gold/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                        <BookOpen className="w-3 h-3" />
                        Interaktív városi nyomozás
                      </span>
                      <h1 className="text-xl font-bold text-white mt-1.5 leading-snug">
                        Az elveszett kód – A Jurisics-titok
                      </h1>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="flex items-start gap-3 rounded-xl bg-surface-dark/70 border border-white/10 p-3">
                      <img
                        src={archivistCharacter?.portrait || '/images/quest/archivist.webp'}
                        alt={archivistCharacter?.name || 'A Levéltáros'}
                        className="w-12 h-12 rounded-full object-cover border border-gold/50 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-gold-light">
                            {archivistCharacter?.name || 'A Levéltáros'}
                          </p>
                          <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] text-zinc-300">
                            Megbízó
                          </span>
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                          Három történelmi szál, valós belvárosi műemlékek és titkosított iratok
                          őrzik az 1532-es kódex kulcsát. Válassz nyomvonalat, és fejtsd meg
                          Kőszeg rejtélyét.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Invite Code Box */}
                <section className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-brand-deep border border-gold/30 flex items-center justify-center text-gold-light">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white">
                          Csatlakozás meghívókóddal
                        </h2>
                        <p className="text-[11px] text-zinc-400">
                          A társad kódja automatikusan kiegészítő szálat ajánl.
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleJoinWithInviteCode} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={inviteCodeInput}
                      onChange={(e) => {
                        setInviteCodeInput(e.target.value);
                        if (inviteFeedback) setInviteFeedback(null);
                      }}
                      placeholder="pl. KQ-MER-8F4A"
                      className="flex-1 rounded-xl bg-surface-dark border border-white/15 focus:border-gold/50 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 uppercase tracking-wider"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 px-4 py-2.5 text-xs font-semibold text-gold-light transition-colors shrink-0"
                    >
                      Csatlakozás kóddal
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-zinc-400">Gyors minta:</span>
                    {['KQ-MER-8F4A', 'KQ-OST-1532'].map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setInviteCodeInput(sample);
                          setInviteFeedback(null);
                        }}
                        className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/40 px-2.5 py-1 text-[11px] font-mono text-zinc-300 transition-colors"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>

                  {inviteFeedback && (
                    <div
                      className={`rounded-xl px-3 py-2 text-xs border ${
                        inviteFeedback.type === 'error'
                          ? 'bg-red-500/10 border-red-400/30 text-red-200'
                          : 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                      }`}
                    >
                      {inviteFeedback.text}
                    </div>
                  )}
                </section>

                {/* 3-Tier Difficulty Selector */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-gold-light" />
                      <h2 className="text-sm font-bold text-white">
                        Nehézségi szint
                      </h2>
                    </div>
                    <span className="text-[11px] text-zinc-400">3 választható fokozat</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {difficultyLevels.map((diff) => {
                      const isSelected = selectedDifficultyId === diff.id;
                      return (
                        <button
                          key={diff.id}
                          type="button"
                          onClick={() => setDifficulty(diff.id)}
                          className={`w-full text-left rounded-2xl p-3.5 border transition-all ${
                            isSelected
                              ? 'bg-brand-deep/90 border-gold/60 shadow-gold-line'
                              : 'bg-surface-card-dark border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="text-sm font-bold text-white">
                                {diff.label}
                              </span>
                              <p className="text-xs text-gold-light font-medium mt-0.5">
                                {diff.subtitle}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border shrink-0 ${
                                diff.hintPenaltyPoints === 0
                                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                                  : 'bg-white/5 border-white/15 text-zinc-300'
                              }`}
                            >
                              {diff.hintPenaltyPoints === 0
                                ? '0 pont súgó'
                                : `-${diff.hintPenaltyPoints} pt / súgó`}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 leading-relaxed mt-2">
                            {diff.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3 Playable Story Branches */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-gold-light" />
                      <h2 className="text-sm font-bold text-white">
                        Választható nyomozói szálak
                      </h2>
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      {stories.length} történet
                    </span>
                  </div>

                  <div className="space-y-3">
                    {stories.map((story) => {
                      const startLoc = locations.find(
                        (l) => l.id === story.startLocationId
                      );
                      const isCompleted = completedRuns.some(
                        (r) => r.storyId === story.id
                      );
                      const stepCount = Array.isArray(story.steps)
                        ? story.steps.length
                        : 0;

                      return (
                        <article
                          key={story.id}
                          className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="text-base font-bold text-white leading-snug">
                                {story.title}
                              </h3>
                              <p className="text-xs text-gold-light mt-0.5">
                                {story.subtitle}
                              </p>
                            </div>
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Kész
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-300">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
                              <Clock className="w-3 h-3 text-gold-light" />
                              ~{story.estimatedMinutes} perc
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
                              <MapPin className="w-3 h-3 text-gold-light" />
                              Indulás: {startLoc?.name || story.startLocationId}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-2.5 py-1">
                              <FileText className="w-3 h-3 text-gold-light" />
                              {stepCount} állomás
                            </span>
                          </div>

                          <p className="text-xs text-zinc-300 leading-relaxed">
                            {story.archivistIntro}
                          </p>

                          <button
                            type="button"
                            onClick={() => handleStartBranch(story.id)}
                            className="w-full rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 py-3 px-4 text-sm font-semibold text-gold-light flex items-center justify-center gap-2 transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            <span>Nyomozás indítása</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* STATE B: ACTIVE STEP INVESTIGATION FLOW */}
            {activeRun &&
              activeStory &&
              activeRun.currentStepIndex < activeStory.steps.length &&
              currentStep && (
                <div className="space-y-4">
                  {/* Top Run Header */}
                  <section className="rounded-2xl bg-surface-card-dark border border-gold/30 p-4 space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-wider text-gold-light font-semibold">
                          Aktív nyomozás
                        </p>
                        <h1 className="text-base font-bold text-white leading-snug mt-0.5">
                          {activeStory.title}
                        </h1>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setShowDifficultyModal(true)}
                          className="inline-flex items-center gap-1 rounded-full bg-brand-deep border border-gold/40 px-2.5 py-1 text-[11px] font-semibold text-gold-light hover:opacity-90"
                        >
                          <Sliders className="w-3 h-3" />
                          <span>{activeDifficulty?.label || activeRun.difficultyId}</span>
                        </button>

                        <button
                          type="button"
                          onClick={abandonActiveRun}
                          className="inline-flex items-center gap-1 rounded-full bg-red-500/10 hover:bg-red-500/20 border border-red-400/30 px-2.5 py-1 text-[11px] font-semibold text-red-200 transition-colors"
                        >
                          <X className="w-3 h-3" />
                          <span>Megszakítás</span>
                        </button>
                      </div>
                    </div>

                    {/* 5-step progress indicator WITHOUT leaking locked step names */}
                    <div className="space-y-2">
                      <div className="grid grid-cols-5 gap-1.5">
                        {activeStory.steps.map((step, idx) => {
                          const isDone =
                            idx < activeRun.currentStepIndex ||
                            solvedPuzzleIds.includes(step.puzzleId) ||
                            skippedPuzzleIds.includes(step.puzzleId);
                          const isCurrent = idx === activeRun.currentStepIndex;

                          return (
                            <div
                              key={step.id}
                              className={`rounded-xl px-2 py-2 border text-center transition-colors ${
                                isDone
                                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                  : isCurrent
                                    ? 'bg-brand-deep border-gold/60 text-gold-light'
                                    : 'bg-surface-dark border-white/10 text-zinc-500'
                              }`}
                              title={
                                isDone || isCurrent
                                  ? `${idx + 1}. állomás`
                                  : `Zárolt állomás (${idx + 1})`
                              }
                            >
                              <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                                {isDone ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : isCurrent ? (
                                  <Navigation className="w-3.5 h-3.5" />
                                ) : (
                                  <Lock className="w-3 h-3" />
                                )}
                                <span>{idx + 1}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between text-xs text-zinc-300">
                        <span>
                          {activeRun.currentStepIndex + 1}. / {activeStory.steps.length} állomás:{' '}
                          <strong className="text-white">{currentStep.title}</strong>
                        </span>
                        {activeRun.inviteCodeUsed && (
                          <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-mono text-gold-light">
                            {activeRun.inviteCodeUsed}
                          </span>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* BEFORE ARRIVAL */}
                  {!isArrivedAtCurrentStep && (
                    <section className="rounded-2xl bg-brand-deep/75 border border-gold/35 p-4 space-y-4">
                      <div className="flex items-start gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light shrink-0">
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider font-semibold text-gold-light">
                            Útmutató nyom
                          </p>
                          <h2 className="text-base font-bold text-white mt-0.5">
                            {stepLocation?.name || currentStep.title}
                          </h2>
                        </div>
                      </div>

                      <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3.5 text-sm text-zinc-200 leading-relaxed">
                        {activeRun.currentStepIndex === 0
                          ? activeStory.openingMessage
                          : previousStep?.clueForNextStop || activeStory.openingMessage}
                      </div>

                      {stepLocation && (
                        <div className="rounded-xl bg-surface-card-dark/90 border border-white/10 p-3.5 space-y-2 text-xs">
                          <div className="flex items-center gap-2 text-zinc-200">
                            <MapPin className="w-4 h-4 text-gold-light shrink-0" />
                            <span>{stepLocation.address}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">
                              Környezet: {stepLocation.environment}
                            </span>
                            <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">
                              {stepLocation.hours}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 leading-relaxed">
                            {stepLocation.accessibility}
                          </p>
                        </div>
                      )}

                      {/* Live GPS / Demo GPS Status */}
                      <div className="rounded-xl bg-surface-dark/70 border border-white/10 p-3 flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <Navigation className="w-4 h-4 text-gold-light shrink-0" />
                          {demoGpsBypass ? (
                            <span className="text-gold-light font-medium">
                              Demo GPS aktív – azonnali belépés engedélyezve
                            </span>
                          ) : distanceToCurrentStop !== null ? (
                            <span className="text-zinc-200">
                              Távolság: <strong>{formatWalkTime(distanceToCurrentStop)}</strong>
                            </span>
                          ) : (
                            <span className="text-zinc-400">
                              {gpsStatus === 'locating'
                                ? 'Helyzet lekérése...'
                                : 'GPS távolság nem érhető el – manuális / QR opció aktív'}
                            </span>
                          )}
                        </div>
                        {!demoGpsBypass && (
                          <button
                            type="button"
                            onClick={requestUserLocation}
                            className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300 shrink-0"
                          >
                            GPS frissítés
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          arriveAtStep(activeRun.currentStepIndex, stepLocation?.id)
                        }
                        className="w-full rounded-xl bg-brand hover:bg-brand-deep border border-gold/50 py-3.5 px-4 text-sm font-semibold text-gold-light flex items-center justify-center gap-2 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Érkezés igazolása (GPS / Manuális / QR)</span>
                      </button>
                    </section>
                  )}

                  {/* AFTER ARRIVAL */}
                  {isArrivedAtCurrentStep && (
                    <>
                      {/* Historical Location Dossier Card */}
                      {stepLocation && (
                        <section className="rounded-2xl bg-surface-card-dark border border-white/10 overflow-hidden">
                          {stepLocation.image && (
                            <div className="relative h-44 w-full bg-surface-dark">
                              <img
                                src={stepLocation.image}
                                alt={stepLocation.name}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-surface-card-dark via-transparent to-transparent" />
                              <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap gap-1.5">
                                <span className="rounded-full bg-surface-dark/85 border border-white/15 px-2.5 py-0.5 text-[11px] text-zinc-200">
                                  {stepLocation.environment}
                                </span>
                                <span className="rounded-full bg-surface-dark/85 border border-white/15 px-2.5 py-0.5 text-[11px] text-zinc-200">
                                  {stepLocation.hours}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="p-4 space-y-3">
                            <div>
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                                <Landmark className="w-3.5 h-3.5" />
                                <span>Helyszíni akta</span>
                              </div>
                              <h2 className="text-lg font-bold text-white mt-0.5">
                                {stepLocation.name}
                              </h2>
                              <p className="text-xs text-zinc-400">{stepLocation.address}</p>
                            </div>

                            <p className="text-xs text-zinc-200 leading-relaxed">
                              {stepLocation.shortHistory}
                            </p>

                            {currentStep.historicalFact && (
                              <div className="rounded-xl bg-surface-dark/70 border border-white/10 p-3 text-xs text-zinc-300 leading-relaxed">
                                <span className="font-semibold text-gold-light">
                                  Történelmi tény:{' '}
                                </span>
                                {currentStep.historicalFact}
                              </div>
                            )}

                            {stepLocation.architecturalClue && (
                              <div className="rounded-xl bg-gold/10 border border-gold/30 p-3 space-y-1">
                                <p className="text-[11px] font-semibold text-gold-light flex items-center gap-1.5">
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Építészeti megfigyelési nyom</span>
                                </p>
                                <p className="text-xs text-zinc-200 leading-relaxed">
                                  {stepLocation.architecturalClue}
                                </p>
                              </div>
                            )}

                            <div className="space-y-1 text-[11px] text-zinc-400">
                              <p>
                                <strong className="text-zinc-300">Akadálymentesség:</strong>{' '}
                                {stepLocation.accessibility}
                              </p>
                              {stepLocation.fallbackNote && (
                                <p>
                                  <strong className="text-zinc-300">Alternatív hozzáférés:</strong>{' '}
                                  {stepLocation.fallbackNote}
                                </p>
                              )}
                            </div>
                          </div>
                        </section>
                      )}

                      {/* Simulated Business Station Trigger */}
                      {stepStation && (
                        <section className="rounded-2xl bg-brand-deep/85 border border-gold/40 p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-9 rounded-lg bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light shrink-0">
                                <Store className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded-full bg-gold/15 border border-gold/40 px-2.5 py-0.5 text-[10px] font-semibold text-gold-light">
                                    {stepStation.typeLabel}
                                  </span>
                                  {stepStation.isSimulated && (
                                    <span className="rounded-full bg-white/10 border border-white/15 px-2 py-0.5 text-[10px] text-zinc-200">
                                      Szimulált állomás
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-sm font-bold text-white mt-1">
                                  {stepStation.name}
                                </h3>
                              </div>
                            </div>
                            {activeRun.completedBusinessStations?.includes(stepStation.id) && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Teljesítve
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-zinc-200 leading-relaxed">
                            {stepStation.instruction}
                          </p>

                          <button
                            type="button"
                            onClick={() => setStationModalOpen(true)}
                            className="w-full rounded-xl bg-brand hover:bg-surface-dark border border-gold/50 py-2.5 px-4 text-xs font-semibold text-gold-light flex items-center justify-center gap-2 transition-colors"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Partnerállomás interakció megnyitása</span>
                          </button>
                        </section>
                      )}

                      {/* Interactive Puzzle Card */}
                      {stepPuzzle && (
                        <section className="rounded-2xl bg-surface-card-dark border border-white/10 p-3 sm:p-4">
                          <PuzzleEngine
                            puzzle={stepPuzzle}
                            difficultyId={activeRun.difficultyId}
                            usedHintsCount={
                              activeRun.usedHintsByPuzzle?.[stepPuzzle.id] || 0
                            }
                            isSimplified={Boolean(
                              activeRun.simplifiedModeByPuzzle?.[stepPuzzle.id]
                            )}
                            isSolved={solvedPuzzleIds.includes(stepPuzzle.id)}
                            isSkipped={skippedPuzzleIds.includes(stepPuzzle.id)}
                            onUseHint={() => useHint(stepPuzzle.id)}
                            onEnableSimplified={() =>
                              enableSimplifiedPuzzle(stepPuzzle.id)
                            }
                            onSolve={(pid, evid) =>
                              solvePuzzle(
                                pid || stepPuzzle.id,
                                evid || stepPuzzle.rewardEvidenceId
                              )
                            }
                            onSkip={(pid, evid) =>
                              skipPuzzle(
                                pid || stepPuzzle.id,
                                evid || stepPuzzle.rewardEvidenceId
                              )
                            }
                          />

                          {isCurrentStepDone && (
                            <div className="mt-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3 text-xs text-emerald-200 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>Állomás teljesítve, a következő nyom feloldva.</span>
                            </div>
                          )}
                        </section>
                      )}
                    </>
                  )}
                </div>
              )}

            {/* STATE C: FINALE DEDUCTION & THEORY CHOICE */}
            {activeRun &&
              activeStory &&
              activeRun.currentStepIndex >= activeStory.steps.length && (
                <section className="space-y-4">
                  <div className="rounded-2xl bg-gradient-to-br from-brand-deep to-surface-card-dark border border-gold/40 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 border border-gold/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                          <Unlock className="w-3 h-3" />
                          Végső következtetés
                        </span>
                        <h1 className="text-lg font-bold text-white mt-1.5">
                          {activeStory.title}
                        </h1>
                        <p className="text-xs text-zinc-300 mt-0.5">
                          Válaszd ki a bizonyítékok alapján helytálló elméletet az akta lezárásához.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={abandonActiveRun}
                        className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300 shrink-0"
                      >
                        Kilépés
                      </button>
                    </div>

                    {/* Collected Code Fragments */}
                    <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                        Összegyűjtött kódtöredékek
                      </p>
                      {collectedStoryFragments.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {collectedStoryFragments.map((ev) => (
                            <span
                              key={ev.id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep border border-gold/40 px-3 py-1 text-xs font-mono font-bold text-gold-light"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              {ev.codeFragment}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-400">
                          Nem gyűjtöttél kódolt töredéket, de a következtetés így is lezárható.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Final Theories */}
                  <div className="space-y-3">
                    {(activeStory.finalTheories || []).map((theory) => {
                      const reqIds = theory.requiresEvidenceIds || [];
                      return (
                        <article
                          key={theory.id}
                          className="rounded-2xl bg-surface-card-dark border border-white/10 hover:border-gold/40 p-4 space-y-3 transition-colors"
                        >
                          <h2 className="text-base font-bold text-white">
                            {theory.title}
                          </h2>
                          <p className="text-xs text-zinc-200 leading-relaxed">
                            {theory.thesis}
                          </p>

                          {reqIds.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-semibold text-zinc-400">
                                Kapcsolódó bizonyítékok állapota:
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {reqIds.map((evId) => {
                                  const evObj = evidenceList.find((e) => e.id === evId);
                                  const hasIt = collectedEvidenceIds.includes(evId);
                                  return (
                                    <span
                                      key={evId}
                                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] border ${
                                        hasIt
                                          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                                          : 'bg-white/5 border-white/10 text-zinc-400'
                                      }`}
                                    >
                                      {hasIt ? (
                                        <CheckCircle2 className="w-3 h-3" />
                                      ) : (
                                        <AlertTriangle className="w-3 h-3 text-amber-300" />
                                      )}
                                      <span>{evObj?.title || evId}</span>
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleFinalizeTheory(theory)}
                            className="w-full rounded-xl bg-brand hover:bg-brand-deep border border-gold/45 py-3 px-4 text-sm font-semibold text-gold-light flex items-center justify-center gap-2 transition-colors"
                          >
                            <Award className="w-4 h-4" />
                            <span>Elmélet véglegesítése és lezárás</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
          </div>
        )}

        {/* TAB 2: MAP */}
        {activeTab === 'map' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-light" />
                <span>Kőszeg Nyomozói Térkép</span>
              </h1>
              <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">
                {visitedLocationIds.length} / {locations.length} helyszín
              </span>
            </div>

            <QuestMap
              locations={locations}
              activeStory={activeStory}
              activeRun={activeRun}
              visitedLocationIds={visitedLocationIds}
              selectedDifficulty={activeDifficulty}
              demoGpsBypass={demoGpsBypass}
              userCoords={userCoords}
              onArriveStep={(idx, locId) => {
                arriveAtStep(idx, locId);
                setActiveTab('investigation');
              }}
            />
          </div>
        )}

        {/* TAB 3: DOSSIER (EVIDENCE & CHARACTERS) */}
        {activeTab === 'dossier' && (
          <div className="space-y-4">
            <div className="rounded-full bg-surface-card-dark border border-white/10 p-1 grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => setDossierSubTab('evidence')}
                className={`rounded-full py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  dossierSubTab === 'evidence'
                    ? 'bg-brand border border-gold/40 text-gold-light'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Bizonyítéktár</span>
              </button>
              <button
                type="button"
                onClick={() => setDossierSubTab('characters')}
                className={`rounded-full py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  dossierSubTab === 'characters'
                    ? 'bg-brand border border-gold/40 text-gold-light'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Szereplők</span>
              </button>
            </div>

            {dossierSubTab === 'evidence' ? (
              <QuestEvidence
                evidence={evidenceList}
                collectedEvidenceIds={collectedEvidenceIds}
                seasonalEvidenceIds={seasonalEvidenceIds}
                locations={locations}
                activeStoryId={activeRun?.storyId || null}
              />
            ) : (
              <QuestCharacters
                characters={characters}
                metCharacterIds={metCharacterIds}
                stories={stories}
                businessStations={businessStations}
              />
            )}
          </div>
        )}

        {/* TAB 4: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-3">
            <QuestMessages
              messages={messages}
              characters={characters}
              activeRun={activeRun}
              repliedMessageIds={repliedMessageIds}
              unreadMessageIds={unreadMessageIds}
              onReply={(msgId, option) => replyToMessage(msgId, option)}
              onMarkRead={(ids) => markMessagesRead(ids)}
            />
          </div>
        )}

        {/* TAB 5: PROFILE & SEASONAL CHALLENGES */}
        {activeTab === 'profile' && (
          <div className="space-y-5">
            {/* Detective Rank Card */}
            <section className="rounded-2xl bg-gradient-to-br from-brand-deep via-brand to-surface-card-dark border border-gold/35 p-4 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gold/15 border border-gold/40 flex items-center justify-center text-gold-light shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-gold-light font-semibold">
                      Nyomozói rang
                    </p>
                    <h1 className="text-lg font-bold text-white">{detectiveRank.title}</h1>
                  </div>
                </div>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {detectiveRank.subtitle}
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-surface-dark/75 border border-white/10 p-2.5 text-center">
                  <p className="text-base font-bold text-white">{completedRuns.length}</p>
                  <p className="text-[11px] text-zinc-400">Lezárt ág</p>
                </div>
                <div className="rounded-xl bg-surface-dark/75 border border-white/10 p-2.5 text-center">
                  <p className="text-base font-bold text-gold-light">
                    {totalUniqueEvidenceCount}
                  </p>
                  <p className="text-[11px] text-zinc-400">Bizonyíték</p>
                </div>
                <div className="rounded-xl bg-surface-dark/75 border border-white/10 p-2.5 text-center">
                  <p className="text-base font-bold text-white">
                    {visitedLocationIds.length}
                  </p>
                  <p className="text-[11px] text-zinc-400">Helyszín</p>
                </div>
              </div>
            </section>

            {/* Seasonal Challenges (4 Seasons) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gold-light" />
                  <span>Szezonális kihívások (4 évszak)</span>
                </h2>
                <span className="text-[11px] text-zinc-400">
                  {completedSeasonalIds.length} / {seasonalChallenges.length} kész
                </span>
              </div>

              <div className="space-y-2.5">
                {seasonalChallenges.map((challenge) => {
                  const SeasonIcon = SEASON_ICONS[challenge.season] || Calendar;
                  const isCurrent = challenge.season === currentSeasonKey;
                  const isDone = completedSeasonalIds.includes(challenge.season);
                  const isExpanded = expandedSeasonId === challenge.season;
                  const seasonalPuzzle = puzzles.find(
                    (p) => p.id === challenge.puzzleId
                  );
                  const seasonalLocation = locations.find(
                    (l) => l.id === challenge.locationId
                  );

                  return (
                    <div
                      key={challenge.id}
                      className={`rounded-2xl border overflow-hidden transition-colors ${
                        isCurrent
                          ? 'bg-brand-deep/60 border-gold/45'
                          : 'bg-surface-card-dark border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSeasonId(isExpanded ? null : challenge.season)
                        }
                        className="w-full p-4 text-left flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gold-light shrink-0">
                            <SeasonIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                                {SEASON_LABELS[challenge.season] || challenge.season} ·{' '}
                                {challenge.monthsLabel}
                              </span>
                              {isCurrent && (
                                <span className="rounded-full bg-gold/20 border border-gold/40 px-2 py-0.5 text-[10px] font-semibold text-gold-light">
                                  Aktuális évszak
                                </span>
                              )}
                              {isDone && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Teljesítve
                                </span>
                              )}
                            </div>
                            <h3 className="text-sm font-bold text-white mt-1.5">
                              {challenge.title}
                            </h3>
                          </div>
                        </div>

                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0 mt-1" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 mt-1" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
                          <p className="text-xs text-zinc-300 leading-relaxed">
                            {challenge.summary}
                          </p>

                          <div className="rounded-xl bg-surface-dark/80 border border-white/10 p-3 space-y-1 text-xs">
                            <p className="text-zinc-200 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-gold-light shrink-0" />
                              <span>
                                Helyszín: {seasonalLocation?.name || challenge.locationId}
                              </span>
                            </p>
                            <p className="text-zinc-400 flex items-start gap-1.5">
                              <Info className="w-3.5 h-3.5 text-gold-light shrink-0 mt-0.5" />
                              <span>{challenge.digitalAlternativeNote}</span>
                            </p>
                          </div>

                          {seasonalPuzzle && (
                            <PuzzleEngine
                              puzzle={seasonalPuzzle}
                              difficultyId={selectedDifficultyId}
                              usedHintsCount={
                                seasonalHintsByPuzzle[seasonalPuzzle.id] || 0
                              }
                              isSimplified={Boolean(
                                seasonalSimplifiedByPuzzle[seasonalPuzzle.id]
                              )}
                              isSolved={
                                isDone || solvedPuzzleIds.includes(seasonalPuzzle.id)
                              }
                              isSkipped={false}
                              onUseHint={() => {
                                if (activeRun) {
                                  return useHint(seasonalPuzzle.id);
                                }
                                let nextVal = 1;
                                setSeasonalHintsByPuzzle((prev) => {
                                  nextVal = Math.min(
                                    3,
                                    (Number(prev[seasonalPuzzle.id]) || 0) + 1
                                  );
                                  return { ...prev, [seasonalPuzzle.id]: nextVal };
                                });
                                return nextVal;
                              }}
                              onEnableSimplified={() => {
                                if (activeRun) {
                                  enableSimplifiedPuzzle(seasonalPuzzle.id);
                                }
                                setSeasonalSimplifiedByPuzzle((prev) => ({
                                  ...prev,
                                  [seasonalPuzzle.id]: true,
                                }));
                              }}
                              onSolve={(pid, evid) =>
                                completeSeasonalTask(
                                  challenge.season,
                                  pid || challenge.puzzleId,
                                  evid || challenge.rewardEvidenceId
                                )
                              }
                              onSkip={(pid, evid) =>
                                completeSeasonalTask(
                                  challenge.season,
                                  pid || challenge.puzzleId,
                                  evid || challenge.rewardEvidenceId
                                )
                              }
                            />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Completed Runs & Invite Codes */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-gold-light" />
                <span>Korábbi nyomozások és meghívókódok</span>
              </h2>

              {completedRuns.length === 0 ? (
                <div className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 text-xs text-zinc-400">
                  Még nincs lezárt nyomozói szálad. Teljesíts egy történetet a Nyomozás fülön a
                  meghívókód feloldásához.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {[...completedRuns].reverse().map((run) => {
                    const diffLabel =
                      difficultyLevels.find((d) => d.id === run.difficultyId)?.label ||
                      run.difficultyId;
                    return (
                      <div
                        key={run.runId}
                        className="rounded-2xl bg-surface-card-dark border border-white/10 p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-white">
                              {run.storyTitle}
                            </h3>
                            <p className="text-xs text-gold-light mt-0.5">
                              {run.chosenTheoryTitle}
                            </p>
                          </div>
                          <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300 shrink-0">
                            {diffLabel}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 text-[11px] text-zinc-400">
                          <span>Megoldva: {run.solvedCount}</span>
                          <span>· Átugorva: {run.skippedCount}</span>
                          <span>· Súgó: {run.hintsUsedCount}</span>
                          <span>· Bizonyíték: {run.evidenceCount}</span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <code className="rounded-lg bg-surface-dark border border-white/10 px-2.5 py-1 text-xs font-mono text-gold-light">
                              {run.generatedInviteCode}
                            </code>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyInviteCode(run.generatedInviteCode)
                              }
                              className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] text-zinc-200 inline-flex items-center gap-1"
                            >
                              {copiedCode === run.generatedInviteCode ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-300" />
                                  <span>Másolva</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Másolás</span>
                                </>
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setFinaleResult(null);
                              startNewRun(run.storyId, selectedDifficultyId);
                              setActiveTab('investigation');
                            }}
                            className="rounded-xl bg-brand hover:bg-brand-deep border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold-light shrink-0"
                          >
                            Újrajátszás
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Reset All Progress with 2-Step Confirmation */}
            <section className="rounded-2xl bg-surface-card-dark border border-red-400/20 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <RotateCcw className="w-4 h-4 text-red-300" />
                <span>Haladás törlése / Újrakezdés</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Törli az összes aktív és lezárt nyomozást, a gyűjtött bizonyítékokat és a
                szezonális pecséteket a böngészőből.
              </p>

              {resetConfirmStep === 0 ? (
                <button
                  type="button"
                  onClick={() => setResetConfirmStep(1)}
                  className="rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-400/30 px-4 py-2.5 text-xs font-semibold text-red-200 transition-colors"
                >
                  Haladás törlése
                </button>
              ) : (
                <div className="rounded-xl bg-red-500/10 border border-red-400/35 p-3 space-y-2.5">
                  <p className="text-xs font-semibold text-red-200">
                    Biztosan törlöd az összes kőszegi nyomozási eredményedet?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetAllQuestProgress();
                        setFinaleResult(null);
                        setResetConfirmStep(0);
                      }}
                      className="rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      Igen, minden törlése
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetConfirmStep(0)}
                      className="rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-zinc-200"
                    >
                      Mégse
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Inline Difficulty Switch Modal */}
      {showDifficultyModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-surface-card-dark border border-gold/40 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-gold-light" />
                <span>Nehézségi szint módosítása</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowDifficultyModal(false)}
                className="rounded-xl p-1.5 bg-white/5 text-zinc-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {difficultyLevels.map((diff) => {
                const isSelected =
                  (activeRun?.difficultyId || selectedDifficultyId) === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => {
                      setDifficulty(diff.id);
                      setShowDifficultyModal(false);
                    }}
                    className={`w-full text-left rounded-2xl p-3.5 border transition-colors ${
                      isSelected
                        ? 'bg-brand-deep border-gold/60 text-white'
                        : 'bg-surface-dark border-white/10 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{diff.label}</span>
                      <span className="text-[11px] text-gold-light">
                        {diff.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Business Station Modal */}
      {stationModalOpen && stepStation && (
        <BusinessStationModal
          isOpen={stationModalOpen}
          station={stepStation}
          character={stepStationCharacter}
          location={stepLocation}
          puzzle={stepPuzzle}
          isCompleted={Boolean(
            activeRun?.completedBusinessStations?.includes(stepStation.id)
          )}
          onClose={() => setStationModalOpen(false)}
          onComplete={(sid, evid) => {
            completeBusinessStation(sid || stepStation.id, evid || null);
            setStationModalOpen(false);
          }}
        />
      )}

      {/* Sticky Mobile Bottom Dock */}
      <nav
        aria-label="Kőszeg Quest navigáció"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-md z-40 rounded-2xl bg-brand-deep/95 backdrop-blur-xl border border-gold/30 shadow-floating px-1.5 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative rounded-xl py-2 px-1 flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive
                    ? 'bg-brand border border-gold/40 text-gold-light'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="relative">
                  <Icon className="w-4 h-4" />
                  {tab.id === 'messages' && unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-gold text-surface-dark text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function QuestHub() {
  return (
    <QuestProvider>
      <QuestHubInner />
    </QuestProvider>
  );
}
