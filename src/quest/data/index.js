import { INITIAL_LOCATIONS } from './locations.js';
import { INITIAL_CHARACTERS, INITIAL_MESSAGES } from './characters.js';
import { INITIAL_EVIDENCE } from './evidence.js';
import { INITIAL_PUZZLES } from './puzzles.js';
import {
  INITIAL_STORIES,
  DIFFICULTY_LEVELS,
  SEASONAL_CHALLENGES,
  BUSINESS_STATIONS
} from './stories.js';

export const STORAGE_CMS_KEY = 'koszeg_quest_cms_overrides_v1';

const ARRAY_KEYS = [
  'locations',
  'characters',
  'messages',
  'evidence',
  'puzzles',
  'stories',
  'seasonalChallenges',
  'businessStations'
];

const ALL_QUEST_KEYS = [...ARRAY_KEYS, 'difficultyLevels'];

function getDefaultQuestData() {
  return {
    locations: INITIAL_LOCATIONS,
    characters: INITIAL_CHARACTERS,
    messages: INITIAL_MESSAGES,
    evidence: INITIAL_EVIDENCE,
    puzzles: INITIAL_PUZZLES,
    stories: INITIAL_STORIES,
    difficultyLevels: DIFFICULTY_LEVELS,
    seasonalChallenges: SEASONAL_CHALLENGES,
    businessStations: BUSINESS_STATIONS
  };
}

function readOverrides() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_CMS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function getQuestData() {
  const defaults = getDefaultQuestData();
  const overrides = readOverrides();
  const merged = { ...defaults };

  for (const key of ARRAY_KEYS) {
    if (Array.isArray(overrides[key])) {
      merged[key] = overrides[key];
    }
  }

  if (
    overrides.difficultyLevels &&
    typeof overrides.difficultyLevels === 'object' &&
    !Array.isArray(overrides.difficultyLevels)
  ) {
    merged.difficultyLevels = {
      ...defaults.difficultyLevels,
      ...overrides.difficultyLevels
    };
  }

  return merged;
}

export function saveQuestOverrides(partialOrFull) {
  if (!partialOrFull || typeof partialOrFull !== 'object' || Array.isArray(partialOrFull)) {
    throw new Error('A mentendő tartalomnak érvényes objektumnak kell lennie.');
  }

  const current = readOverrides();
  const next = { ...current };

  for (const key of ARRAY_KEYS) {
    if (key in partialOrFull && Array.isArray(partialOrFull[key])) {
      next[key] = partialOrFull[key];
    }
  }

  if (
    'difficultyLevels' in partialOrFull &&
    partialOrFull.difficultyLevels &&
    typeof partialOrFull.difficultyLevels === 'object' &&
    !Array.isArray(partialOrFull.difficultyLevels)
  ) {
    next.difficultyLevels = partialOrFull.difficultyLevels;
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(STORAGE_CMS_KEY, JSON.stringify(next));
  }

  return getQuestData();
}

export function resetQuestOverrides() {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(STORAGE_CMS_KEY);
  }
  return getQuestData();
}

export function exportQuestJson() {
  return JSON.stringify(getQuestData(), null, 2);
}

export function importQuestJson(jsonString) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    throw new Error('Üres JSON szöveg nem importálható.');
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error('Érvénytelen JSON formátum.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('A JSON gyökérelemének objektumnak kell lennie.');
  }

  const hasKnownKey = ALL_QUEST_KEYS.some((key) => key in parsed);
  if (!hasKnownKey) {
    throw new Error('A JSON nem tartalmaz ismert Kőszeg Quest adatmezőt.');
  }

  const sanitized = {};
  for (const key of ARRAY_KEYS) {
    if (key in parsed) {
      if (!Array.isArray(parsed[key])) {
        throw new Error(`A(z) "${key}" mezőnek tömbnek kell lennie.`);
      }
      sanitized[key] = parsed[key];
    }
  }

  if ('difficultyLevels' in parsed) {
    if (
      !parsed.difficultyLevels ||
      typeof parsed.difficultyLevels !== 'object' ||
      Array.isArray(parsed.difficultyLevels)
    ) {
      throw new Error('A "difficultyLevels" mezőnek objektumnak kell lennie.');
    }
    sanitized.difficultyLevels = parsed.difficultyLevels;
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(STORAGE_CMS_KEY, JSON.stringify(sanitized));
  }

  return getQuestData();
}

export {
  INITIAL_LOCATIONS,
  INITIAL_CHARACTERS,
  INITIAL_MESSAGES,
  INITIAL_EVIDENCE,
  INITIAL_PUZZLES,
  INITIAL_STORIES,
  DIFFICULTY_LEVELS,
  SEASONAL_CHALLENGES,
  BUSINESS_STATIONS
};
