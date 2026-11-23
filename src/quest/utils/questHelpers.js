/**
 * Kőszeg Quest utility helpers:
 * geospatial distance, Hungarian walking formatting, forgiving answer normalization,
 * seasonal classification, and complementary branch invite codes.
 */

export const SEASON_LABELS = {
  spring: 'Tavasz',
  summer: 'Nyár',
  autumn: 'Ősz',
  winter: 'Tél',
};

const EARTH_RADIUS_METERS = 6371000;
const WALKING_SPEED_METERS_PER_MIN = 80;

const STORY_TAG_MAPPINGS = [
  { tag: 'MIL', storyId: 'military', complementaryTag: 'MER' },
  { tag: 'MER', storyId: 'merchant', complementaryTag: 'CON' },
  { tag: 'CON', storyId: 'confession', complementaryTag: 'MIL' },
  { tag: 'ORA', storyId: 'confession', complementaryTag: 'MIL' },
  { tag: 'OST', storyId: 'military', complementaryTag: 'MER' },
  { tag: 'LEV', storyId: 'confession', complementaryTag: 'MER' },
];

const TAG_TO_ENTRY = Object.fromEntries(
  STORY_TAG_MAPPINGS.map((entry) => [entry.tag, entry])
);

/**
 * Parse a finite coordinate value, rejecting booleans, empty strings, null, and NaN.
 */
function toFiniteNumber(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : NaN;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  return NaN;
}

/**
 * Compute Haversine distance in meters between two WGS84 coordinates.
 * Returns Infinity if any coordinate is invalid or out of geographic bounds.
 */
export function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const la1 = toFiniteNumber(lat1);
  const lo1 = toFiniteNumber(lng1);
  const la2 = toFiniteNumber(lat2);
  const lo2 = toFiniteNumber(lng2);

  if (
    !Number.isFinite(la1) ||
    !Number.isFinite(lo1) ||
    !Number.isFinite(la2) ||
    !Number.isFinite(lo2)
  ) {
    return Infinity;
  }

  if (
    Math.abs(la1) > 90 ||
    Math.abs(la2) > 90 ||
    Math.abs(lo1) > 180 ||
    Math.abs(lo2) > 180
  ) {
    return Infinity;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(la2 - la1);
  const dLng = toRad(lo2 - lo1);
  const rLat1 = toRad(la1);
  const rLat2 = toRad(la2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Format a walking distance in meters into a crisp Hungarian label.
 * Example: 180 -> "180 m · ~2 perc séta"
 */
export function formatWalkTime(meters) {
  const numericMeters = toFiniteNumber(meters);
  if (!Number.isFinite(numericMeters) || numericMeters < 0) {
    return 'Ismeretlen távolság';
  }

  const rounded = Math.round(numericMeters);
  const minutes = Math.max(1, Math.round(rounded / WALKING_SPEED_METERS_PER_MIN));

  if (rounded >= 1000) {
    const kmLabel = (rounded / 1000).toFixed(1).replace('.', ',');
    return `${kmLabel} km · ~${minutes} perc séta`;
  }

  return `${rounded} m · ~${minutes} perc séta`;
}

/**
 * Normalize user input for forgiving Hungarian puzzle answer validation:
 * trims, lowercases, strips accents via NFD, and removes punctuation/hyphens/extra spaces.
 */
export function normalizeAnswer(val) {
  if (val === null || val === undefined) {
    return '';
  }

  return String(val)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[-–—_.,!?;:'"()[\]{}/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Return the current meteorological season key: 'spring' | 'summer' | 'autumn' | 'winter'.
 */
export function getCurrentSeason(date = new Date()) {
  const validDate =
    date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const month = validDate.getMonth();

  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

/**
 * Resolve a storyId string to a compact 3-character uppercase branch tag.
 */
function resolveStoryTag(storyId) {
  const raw = normalizeAnswer(storyId);
  if (!raw) return 'MIL';

  if (/(mil|katona|military|ost|siege|jurisics|var|castle|story 1|branch 1)/.test(raw)) return 'MIL';
  if (/(mer|keresked|merchant|trade|story 2|branch 2)/.test(raw)) return 'MER';
  if (/(con|vallomas|confession|ora|clock|watch|torony|lev|arch|monk|story 3|branch 3)/.test(raw)) return 'CON';

  const cleaned = raw
    .replace(/^(story|quest|branch)\s*/i, '')
    .replace(/[^a-z0-9]/g, '')
    .toUpperCase();

  return (cleaned || 'KQS').slice(0, 3).padEnd(3, 'X');
}

/**
 * Deterministic 2-hex-char fingerprint for invite codes.
 */
function computeFingerprintHex(seed) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

/**
 * Generate a short deterministic+randomized invite code (e.g. KQ-MER-8F4A)
 * encoding the completed story branch so a friend gets a complementary thread.
 */
export function generateInviteCode(storyId, playerName = 'NYOMOZO') {
  const tag = resolveStoryTag(storyId);
  const normalizedPlayer = normalizeAnswer(playerName) || 'nyomozo';
  const deterministicPart = computeFingerprintHex(`${storyId || tag}|${normalizedPlayer}`);
  const randomPart = Math.floor(Math.random() * 256)
    .toString(16)
    .toUpperCase()
    .padStart(2, '0');

  return `KQ-${tag}-${deterministicPart}${randomPart}`;
}

/**
 * Parse a Kőszeg Quest invite code (e.g. KQ-MER-8F4A) and recommend
 * an alternative complementary story branch.
 */
export function parseInviteCode(code, availableStories = null) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : '';
  const match = normalized.match(/^KQ-([A-Z0-9]{3})-([A-Z0-9]{4,6})$/);

  if (!match) {
    return {
      valid: false,
      senderStoryId: null,
      recommendedStoryId: null,
      bonusNote: '',
    };
  }

  const [, tag] = match;
  const knownEntry = TAG_TO_ENTRY[tag];

  let senderStoryId = knownEntry ? knownEntry.storyId : `story-${tag.toLowerCase()}`;
  let recommendedStoryId = knownEntry
    ? TAG_TO_ENTRY[knownEntry.complementaryTag]?.storyId || 'story-clockmaker'
    : 'story-clockmaker';

  if (Array.isArray(availableStories) && availableStories.length > 0) {
    const matchedStory = availableStories.find(
      (story) => resolveStoryTag(story?.id) === tag || story?.id === senderStoryId
    );
    if (matchedStory?.id) {
      senderStoryId = matchedStory.id;
    }

    const alternative = availableStories.find((story) => story?.id && story.id !== senderStoryId);
    if (alternative?.id) {
      recommendedStoryId = alternative.id;
    }
  } else if (recommendedStoryId === senderStoryId) {
    recommendedStoryId = 'story-merchant';
  }

  return {
    valid: true,
    senderStoryId,
    recommendedStoryId,
    bonusNote:
      'Meghívókód érvényesítve: a társadtól eltérő, kiegészítő nyomozói szálat ajánljuk, hogy együtt rakjátok össze a teljes kőszegi aktát.',
  };
}
