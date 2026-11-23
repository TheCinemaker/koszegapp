import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { getQuestData } from '../data/index';
import { generateInviteCode } from '../utils/questHelpers';

export const QUEST_STORAGE_KEY = 'koszeg_quest_state_v1';

const DEFAULT_MET_CHARACTERS = ['char-archivist'];

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function appendUnique(list, item) {
  if (item === null || item === undefined || item === '') {
    return list;
  }
  return list.includes(item) ? list : [...list, item];
}

function normalizeQuestData(raw) {
  const safe = isPlainObject(raw) ? raw : {};
  return {
    locations: Array.isArray(safe.locations) ? safe.locations : [],
    characters: Array.isArray(safe.characters) ? safe.characters : [],
    evidence: Array.isArray(safe.evidence) ? safe.evidence : [],
    puzzles: Array.isArray(safe.puzzles) ? safe.puzzles : [],
    stories: Array.isArray(safe.stories) ? safe.stories : [],
    seasonalChallenges: Array.isArray(safe.seasonalChallenges)
      ? safe.seasonalChallenges
      : [],
    businessStations: Array.isArray(safe.businessStations)
      ? safe.businessStations
      : [],
    difficultyLevels: Array.isArray(safe.difficultyLevels)
      ? safe.difficultyLevels
      : isPlainObject(safe.difficultyLevels)
        ? Object.values(safe.difficultyLevels)
        : [],
    messages: Array.isArray(safe.messages) ? safe.messages : [],
  };
}

function createInitialState() {
  return {
    activeRun: null,
    completedRuns: [],
    collectedEvidenceIds: [],
    seasonalEvidenceIds: [],
    completedSeasonalIds: [],
    visitedLocationIds: [],
    solvedPuzzleIds: [],
    skippedPuzzleIds: [],
    metCharacterIds: [...DEFAULT_MET_CHARACTERS],
    repliedMessageIds: {},
    unreadMessageIds: [],
    demoGpsBypass: true,
    selectedDifficultyId: 'nyomozo',
  };
}

function sanitizeDifficultyId(rawDiff) {
  const str = typeof rawDiff === 'string' ? rawDiff.trim() : '';
  if (!str || str === 'standard') return 'nyomozo';
  return str;
}

function sanitizeActiveRun(rawRun) {
  if (!isPlainObject(rawRun) || !rawRun.storyId) {
    return null;
  }

  return {
    storyId: String(rawRun.storyId),
    difficultyId: sanitizeDifficultyId(rawRun.difficultyId),
    currentStepIndex:
      typeof rawRun.currentStepIndex === 'number' &&
      Number.isFinite(rawRun.currentStepIndex) &&
      rawRun.currentStepIndex >= 0
        ? rawRun.currentStepIndex
        : 0,
    arrivedSteps: Array.isArray(rawRun.arrivedSteps) ? rawRun.arrivedSteps : [],
    completedBusinessStations: Array.isArray(rawRun.completedBusinessStations)
      ? rawRun.completedBusinessStations
      : [],
    usedHintsByPuzzle: isPlainObject(rawRun.usedHintsByPuzzle)
      ? rawRun.usedHintsByPuzzle
      : {},
    simplifiedModeByPuzzle: isPlainObject(rawRun.simplifiedModeByPuzzle)
      ? rawRun.simplifiedModeByPuzzle
      : {},
    startedAt:
      typeof rawRun.startedAt === 'string' && rawRun.startedAt
        ? rawRun.startedAt
        : new Date().toISOString(),
    inviteCodeUsed:
      typeof rawRun.inviteCodeUsed === 'string' ? rawRun.inviteCodeUsed : '',
  };
}

function sanitizeState(rawState) {
  const defaults = createInitialState();
  if (!isPlainObject(rawState)) {
    return defaults;
  }

  const metCharacters = Array.isArray(rawState.metCharacterIds)
    ? rawState.metCharacterIds
    : defaults.metCharacterIds;

  return {
    activeRun: sanitizeActiveRun(rawState.activeRun),
    completedRuns: Array.isArray(rawState.completedRuns)
      ? rawState.completedRuns
      : defaults.completedRuns,
    collectedEvidenceIds: Array.isArray(rawState.collectedEvidenceIds)
      ? rawState.collectedEvidenceIds
      : defaults.collectedEvidenceIds,
    seasonalEvidenceIds: Array.isArray(rawState.seasonalEvidenceIds)
      ? rawState.seasonalEvidenceIds
      : defaults.seasonalEvidenceIds,
    completedSeasonalIds: Array.isArray(rawState.completedSeasonalIds)
      ? rawState.completedSeasonalIds
      : defaults.completedSeasonalIds,
    visitedLocationIds: Array.isArray(rawState.visitedLocationIds)
      ? rawState.visitedLocationIds
      : defaults.visitedLocationIds,
    solvedPuzzleIds: Array.isArray(rawState.solvedPuzzleIds)
      ? rawState.solvedPuzzleIds
      : defaults.solvedPuzzleIds,
    skippedPuzzleIds: Array.isArray(rawState.skippedPuzzleIds)
      ? rawState.skippedPuzzleIds
      : defaults.skippedPuzzleIds,
    metCharacterIds: metCharacters.includes('char-archivist')
      ? metCharacters
      : ['char-archivist', ...metCharacters],
    repliedMessageIds: isPlainObject(rawState.repliedMessageIds)
      ? rawState.repliedMessageIds
      : defaults.repliedMessageIds,
    unreadMessageIds: Array.isArray(rawState.unreadMessageIds)
      ? rawState.unreadMessageIds
      : defaults.unreadMessageIds,
    demoGpsBypass:
      typeof rawState.demoGpsBypass === 'boolean'
        ? rawState.demoGpsBypass
        : defaults.demoGpsBypass,
    selectedDifficultyId: sanitizeDifficultyId(rawState.selectedDifficultyId),
  };
}

/**
 * Storage adapter: isolated behind loadSavedState / saveState
 * so localStorage can later be swapped for Supabase sync cleanly.
 */
export function loadSavedState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialState();
    }
    const serialized = window.localStorage.getItem(QUEST_STORAGE_KEY);
    if (!serialized) {
      return createInitialState();
    }
    return sanitizeState(JSON.parse(serialized));
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors cleanly
  }
}

function advanceStepForPuzzle(activeRun, stories, puzzleId) {
  if (!activeRun || !puzzleId || !Array.isArray(stories)) {
    return activeRun;
  }

  const activeStory = stories.find((s) => s?.id === activeRun.storyId);
  if (!activeStory || !Array.isArray(activeStory.steps)) {
    return activeRun;
  }

  const matchedStepIndex = activeStory.steps.findIndex(
    (step) => step?.puzzleId === puzzleId
  );

  if (matchedStepIndex >= 0 && matchedStepIndex >= activeRun.currentStepIndex) {
    return {
      ...activeRun,
      currentStepIndex: matchedStepIndex + 1,
    };
  }

  return activeRun;
}

const QuestContext = createContext(null);

export function QuestProvider({ children }) {
  const [questData, setQuestData] = useState(() => {
    try {
      return normalizeQuestData(getQuestData());
    } catch {
      return normalizeQuestData(null);
    }
  });

  const [playerState, setPlayerState] = useState(() => loadSavedState());

  const stateRef = useRef(playerState);
  stateRef.current = playerState;

  const questDataRef = useRef(questData);
  questDataRef.current = questData;

  useEffect(() => {
    saveState(playerState);
  }, [playerState]);

  const refreshQuestData = useCallback(() => {
    try {
      const fresh = normalizeQuestData(getQuestData());
      setQuestData(fresh);
      return fresh;
    } catch {
      const fallback = normalizeQuestData(null);
      setQuestData(fallback);
      return fallback;
    }
  }, []);

  const startNewRun = useCallback((storyId, difficultyId, inviteCode = '') => {
    const stories = questDataRef.current.stories;
    const difficulties = questDataRef.current.difficultyLevels;

    const resolvedStoryId =
      storyId || stories[0]?.id || 'military';
    const resolvedDifficultyId = sanitizeDifficultyId(
      difficultyId ||
      stateRef.current.selectedDifficultyId ||
      difficulties[0]?.id
    );
    const cleanInviteCode =
      typeof inviteCode === 'string' ? inviteCode.trim().toUpperCase() : '';

    const matchedStory = stories.find((s) => s?.id === resolvedStoryId);
    const allMessages = questDataRef.current.messages || [];
    const openingMessages = allMessages.filter(
      (m) => m && (m.branchId === resolvedStoryId || m.branchId === 'all') && m.stepTrigger === 0
    );
    const openingMessageIds = [
      ...(matchedStory?.openingMessageId ? [matchedStory.openingMessageId] : []),
      ...openingMessages.map((m) => m.id),
    ].filter(Boolean);
    const openingCharacterIds = [
      ...(matchedStory?.openingCharacterId ? [matchedStory.openingCharacterId] : []),
      ...openingMessages.map((m) => m.characterId),
    ].filter(Boolean);

    setPlayerState((prev) => {
      let nextUnread = [...prev.unreadMessageIds];
      for (const msgId of openingMessageIds) {
        if (!prev.repliedMessageIds[msgId] && !nextUnread.includes(msgId)) {
          nextUnread.push(msgId);
        }
      }

      let nextMet = [...prev.metCharacterIds];
      for (const charId of openingCharacterIds) {
        nextMet = appendUnique(nextMet, charId);
      }

      return {
        ...prev,
        selectedDifficultyId: resolvedDifficultyId,
        metCharacterIds: nextMet,
        unreadMessageIds: nextUnread,
        activeRun: {
          storyId: resolvedStoryId,
          difficultyId: resolvedDifficultyId,
          currentStepIndex: 0,
          arrivedSteps: [],
          completedBusinessStations: [],
          usedHintsByPuzzle: {},
          simplifiedModeByPuzzle: {},
          startedAt: new Date().toISOString(),
          inviteCodeUsed: cleanInviteCode,
        },
      };
    });
  }, []);

  const setDifficulty = useCallback((difficultyId) => {
    if (!difficultyId) return;
    const normalizedId = String(difficultyId);

    setPlayerState((prev) => ({
      ...prev,
      selectedDifficultyId: normalizedId,
      activeRun: prev.activeRun
        ? {
            ...prev.activeRun,
            difficultyId: normalizedId,
          }
        : null,
    }));
  }, []);

  const arriveAtStep = useCallback((stepIndex, locationId) => {
    const numericStep = Number(stepIndex);
    const hasValidStep = Number.isFinite(numericStep) && numericStep >= 0;

    setPlayerState((prev) => {
      const nextVisited = locationId
        ? appendUnique(prev.visitedLocationIds, locationId)
        : prev.visitedLocationIds;

      if (!prev.activeRun) {
        return {
          ...prev,
          visitedLocationIds: nextVisited,
        };
      }

      const targetIndex = hasValidStep
        ? numericStep
        : prev.activeRun.currentStepIndex;

      const stories = questDataRef.current.stories;
      const locations = questDataRef.current.locations;
      const activeStory = stories.find(
        (s) => s?.id === prev.activeRun.storyId
      );
      const stepObj = activeStory?.steps?.[targetIndex] || null;
      const locationObj = locationId
        ? locations.find((l) => l?.id === locationId)
        : null;
      const msgList = questDataRef.current.messages || [];
      const bizList = questDataRef.current.businessStations || [];

      const unlockedMsg =
        stepObj?.messageId ||
        stepObj?.unlockMessageId ||
        locationObj?.messageId;
      const unlockedMsgObj = unlockedMsg
        ? msgList.find((m) => m?.id === unlockedMsg)
        : null;
      const stationObj = stepObj?.businessStationId
        ? bizList.find((b) => b?.id === stepObj.businessStationId)
        : null;

      let nextMet = prev.metCharacterIds;
      const charCandidates = [
        stepObj?.characterId,
        stepObj?.unlockCharacterId,
        locationObj?.characterId,
        unlockedMsgObj?.characterId,
        stationObj?.characterId,
      ].filter(Boolean);
      for (const charId of charCandidates) {
        nextMet = appendUnique(nextMet, charId);
      }

      let nextUnread = prev.unreadMessageIds;
      if (
        unlockedMsg &&
        !prev.repliedMessageIds[unlockedMsg] &&
        !nextUnread.includes(unlockedMsg)
      ) {
        nextUnread = [...nextUnread, unlockedMsg];
      }

      return {
        ...prev,
        visitedLocationIds: nextVisited,
        metCharacterIds: nextMet,
        unreadMessageIds: nextUnread,
        activeRun: {
          ...prev.activeRun,
          currentStepIndex: Math.max(
            prev.activeRun.currentStepIndex,
            targetIndex
          ),
          arrivedSteps: appendUnique(prev.activeRun.arrivedSteps, targetIndex),
        },
      };
    });
  }, []);

  const completeBusinessStation = useCallback(
    (stationId, rewardEvidenceId) => {
      if (!stationId) return;

      setPlayerState((prev) => ({
        ...prev,
        collectedEvidenceIds: rewardEvidenceId
          ? appendUnique(prev.collectedEvidenceIds, rewardEvidenceId)
          : prev.collectedEvidenceIds,
        activeRun: prev.activeRun
          ? {
              ...prev.activeRun,
              completedBusinessStations: appendUnique(
                prev.activeRun.completedBusinessStations,
                stationId
              ),
            }
          : null,
      }));
    },
    []
  );

  const useHint = useCallback((puzzleId) => {
    if (!puzzleId || !stateRef.current.activeRun) {
      return 0;
    }

    const currentCount =
      Number(stateRef.current.activeRun.usedHintsByPuzzle?.[puzzleId]) || 0;
    const revealedHintIndex = Math.min(3, Math.max(1, currentCount + 1));

    setPlayerState((prev) => {
      if (!prev.activeRun) return prev;
      const prevCount =
        Number(prev.activeRun.usedHintsByPuzzle?.[puzzleId]) || 0;
      const nextCount = Math.min(3, Math.max(1, prevCount + 1));

      return {
        ...prev,
        activeRun: {
          ...prev.activeRun,
          usedHintsByPuzzle: {
            ...prev.activeRun.usedHintsByPuzzle,
            [puzzleId]: nextCount,
          },
        },
      };
    });

    return revealedHintIndex;
  }, []);

  const enableSimplifiedPuzzle = useCallback((puzzleId) => {
    if (!puzzleId) return;

    setPlayerState((prev) => {
      if (!prev.activeRun) return prev;
      return {
        ...prev,
        activeRun: {
          ...prev.activeRun,
          simplifiedModeByPuzzle: {
            ...prev.activeRun.simplifiedModeByPuzzle,
            [puzzleId]: true,
          },
        },
      };
    });
  }, []);

  const solvePuzzle = useCallback((puzzleId, rewardEvidenceId) => {
    const resolvedEvidenceId =
      rewardEvidenceId ||
      questDataRef.current.puzzles.find((p) => p?.id === puzzleId)?.rewardEvidenceId ||
      null;
    setPlayerState((prev) => {
      const nextSolved = puzzleId
        ? appendUnique(prev.solvedPuzzleIds, puzzleId)
        : prev.solvedPuzzleIds;
      const nextSkipped = puzzleId
        ? prev.skippedPuzzleIds.filter((id) => id !== puzzleId)
        : prev.skippedPuzzleIds;
      const nextEvidence = resolvedEvidenceId
        ? appendUnique(prev.collectedEvidenceIds, resolvedEvidenceId)
        : prev.collectedEvidenceIds;

      return {
        ...prev,
        solvedPuzzleIds: nextSolved,
        skippedPuzzleIds: nextSkipped,
        collectedEvidenceIds: nextEvidence,
        activeRun: advanceStepForPuzzle(
          prev.activeRun,
          questDataRef.current.stories,
          puzzleId
        ),
      };
    });
  }, []);

  const skipPuzzle = useCallback((puzzleId, rewardEvidenceId) => {
    const resolvedEvidenceId =
      rewardEvidenceId ||
      questDataRef.current.puzzles.find((p) => p?.id === puzzleId)?.rewardEvidenceId ||
      null;
    setPlayerState((prev) => {
      const alreadySolved = puzzleId && prev.solvedPuzzleIds.includes(puzzleId);
      const nextSkipped =
        puzzleId && !alreadySolved
          ? appendUnique(prev.skippedPuzzleIds, puzzleId)
          : prev.skippedPuzzleIds;
      const nextEvidence = resolvedEvidenceId
        ? appendUnique(prev.collectedEvidenceIds, resolvedEvidenceId)
        : prev.collectedEvidenceIds;

      return {
        ...prev,
        skippedPuzzleIds: nextSkipped,
        collectedEvidenceIds: nextEvidence,
        activeRun: advanceStepForPuzzle(
          prev.activeRun,
          questDataRef.current.stories,
          puzzleId
        ),
      };
    });
  }, []);

  const completeSeasonalTask = useCallback(
    (seasonId, puzzleId, rewardEvidenceId) => {
      setPlayerState((prev) => ({
        ...prev,
        completedSeasonalIds: seasonId
          ? appendUnique(prev.completedSeasonalIds, seasonId)
          : prev.completedSeasonalIds,
        solvedPuzzleIds: puzzleId
          ? appendUnique(prev.solvedPuzzleIds, puzzleId)
          : prev.solvedPuzzleIds,
        seasonalEvidenceIds: rewardEvidenceId
          ? appendUnique(prev.seasonalEvidenceIds, rewardEvidenceId)
          : prev.seasonalEvidenceIds,
      }));
    },
    []
  );

  const replyToMessage = useCallback((messageId, replyOption) => {
    if (!messageId) return;

    const replyRecord = isPlainObject(replyOption)
      ? {
          replyId:
            replyOption.id ?? replyOption.replyId ?? 'reply-default',
          replyText:
            replyOption.text ??
            replyOption.label ??
            replyOption.replyText ??
            '',
          botFollowup:
            replyOption.botFollowup ?? replyOption.followup ?? '',
        }
      : {
          replyId: 'reply-custom',
          replyText: replyOption ? String(replyOption) : '',
          botFollowup: '',
        };

    const unlockedChar = isPlainObject(replyOption)
      ? replyOption.unlockCharacterId
      : null;
    const unlockedEvidence = isPlainObject(replyOption)
      ? (replyOption.unlockEvidenceId ?? replyOption.unlocksEvidenceId)
      : null;

    setPlayerState((prev) => ({
      ...prev,
      repliedMessageIds: {
        ...prev.repliedMessageIds,
        [messageId]: replyRecord,
      },
      unreadMessageIds: prev.unreadMessageIds.filter((id) => id !== messageId),
      metCharacterIds: unlockedChar
        ? appendUnique(prev.metCharacterIds, unlockedChar)
        : prev.metCharacterIds,
      collectedEvidenceIds: unlockedEvidence
        ? appendUnique(prev.collectedEvidenceIds, unlockedEvidence)
        : prev.collectedEvidenceIds,
    }));
  }, []);

  const markMessagesRead = useCallback((messageIds) => {
    setPlayerState((prev) => {
      if (Array.isArray(messageIds)) {
        const removeSet = new Set(messageIds);
        return {
          ...prev,
          unreadMessageIds: prev.unreadMessageIds.filter(
            (id) => !removeSet.has(id)
          ),
        };
      }
      if (typeof messageIds === 'string' && messageIds) {
        return {
          ...prev,
          unreadMessageIds: prev.unreadMessageIds.filter(
            (id) => id !== messageIds
          ),
        };
      }
      return {
        ...prev,
        unreadMessageIds: [],
      };
    });
  }, []);

  const submitFinaleTheory = useCallback((theory) => {
    const currentSnapshot = stateRef.current;
    const currentRun = currentSnapshot.activeRun;
    const stories = questDataRef.current.stories;

    const storyId = currentRun?.storyId || stories[0]?.id || 'military';
    const matchedStory = stories.find((s) => s?.id === storyId);

    const storyPuzzleIds = Array.isArray(matchedStory?.steps)
      ? matchedStory.steps.map((step) => step?.puzzleId).filter(Boolean)
      : [];
    if (matchedStory?.finalePuzzleId) {
      storyPuzzleIds.push(matchedStory.finalePuzzleId);
    }

    const allPuzzles = questDataRef.current.puzzles || [];
    const storyEvidenceIds = Array.isArray(matchedStory?.steps)
      ? matchedStory.steps
          .map(
            (step) =>
              step?.rewardEvidenceId ||
              allPuzzles.find((p) => p?.id === step?.puzzleId)?.rewardEvidenceId
          )
          .filter(Boolean)
      : [];

    const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const completedAt = new Date().toISOString();
    const generatedInviteCode = generateInviteCode(storyId);

    const chosenTheoryId = isPlainObject(theory)
      ? theory.id || 'theory-selected'
      : String(theory || 'theory-selected');
    const chosenTheoryTitle = isPlainObject(theory)
      ? theory.title || theory.label || chosenTheoryId
      : String(theory || '');

    const buildRunRecord = (snap) => {
      const active = snap.activeRun;
      const solvedCount =
        storyPuzzleIds.length > 0
          ? storyPuzzleIds.filter((pid) => snap.solvedPuzzleIds.includes(pid))
              .length
          : snap.solvedPuzzleIds.length;
      const skippedCount =
        storyPuzzleIds.length > 0
          ? storyPuzzleIds.filter((pid) => snap.skippedPuzzleIds.includes(pid))
              .length
          : snap.skippedPuzzleIds.length;
      const hintsUsedCount = Object.values(
        active?.usedHintsByPuzzle || {}
      ).reduce((sum, count) => sum + (Number(count) || 0), 0);
      const evidenceCount =
        storyEvidenceIds.length > 0
          ? storyEvidenceIds.filter((eid) =>
              snap.collectedEvidenceIds.includes(eid)
            ).length
          : snap.collectedEvidenceIds.length;

      return {
        runId,
        storyId,
        storyTitle: matchedStory?.title || storyId,
        difficultyId: sanitizeDifficultyId(
          active?.difficultyId || snap.selectedDifficultyId
        ),
        chosenTheoryId,
        chosenTheoryTitle,
        completedAt,
        solvedCount,
        skippedCount,
        hintsUsedCount,
        evidenceCount,
        generatedInviteCode,
      };
    };

    const previewRecord = buildRunRecord(currentSnapshot);

    setPlayerState((prev) => ({
      ...prev,
      completedRuns: [...prev.completedRuns, buildRunRecord(prev)],
      activeRun: null,
    }));

    return previewRecord;
  }, []);

  const abandonActiveRun = useCallback(() => {
    setPlayerState((prev) => ({
      ...prev,
      activeRun: null,
    }));
  }, []);

  const toggleDemoGpsBypass = useCallback(() => {
    setPlayerState((prev) => ({
      ...prev,
      demoGpsBypass: !prev.demoGpsBypass,
    }));
  }, []);

  const resetAllQuestProgress = useCallback(() => {
    const freshState = createInitialState();
    saveState(freshState);
    setPlayerState(freshState);
  }, []);

  const value = useMemo(
    () => ({
      questData,
      activeRun: playerState.activeRun,
      completedRuns: playerState.completedRuns,
      collectedEvidenceIds: playerState.collectedEvidenceIds,
      seasonalEvidenceIds: playerState.seasonalEvidenceIds,
      completedSeasonalIds: playerState.completedSeasonalIds,
      visitedLocationIds: playerState.visitedLocationIds,
      solvedPuzzleIds: playerState.solvedPuzzleIds,
      skippedPuzzleIds: playerState.skippedPuzzleIds,
      metCharacterIds: playerState.metCharacterIds,
      repliedMessageIds: playerState.repliedMessageIds,
      unreadMessageIds: playerState.unreadMessageIds,
      demoGpsBypass: playerState.demoGpsBypass,
      selectedDifficultyId: playerState.selectedDifficultyId,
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
      refreshQuestData,
      resetAllQuestProgress,
    }),
    [
      questData,
      playerState,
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
      refreshQuestData,
      resetAllQuestProgress,
    ]
  );

  return (
    <QuestContext.Provider value={value}>{children}</QuestContext.Provider>
  );
}

export function useQuest() {
  const context = useContext(QuestContext);
  if (!context) {
    throw new Error('useQuest must be used within a QuestProvider');
  }
  return context;
}
