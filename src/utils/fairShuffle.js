// Shared fair per-visit ordering helper: pins only explicitly featured entries,
// and shuffles all other entries randomly without alphabetical or JSON-order bias.

export const FEATURED_BY_CATEGORY = {
  restaurants: ['gastro-10'], // Tóth Pincészet Borház – Borozó
  hotels: [],
  attractions: [],
  leisure: []
};

function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Murmur3 avalanche finalizer so sequential IDs (e.g. 7, 8, 9) scatter evenly
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function createFairSalt() {
  return `${Math.random().toString(36).slice(2)}:${Date.now().toString(36)}`;
}

/**
 * Orders `items` with `featuredIds` pinned at the front in their configured order,
 * followed by all remaining items in a fresh per-mount pseudo-random order.
 */
export function fairOrderItems(items = [], salt = '', featuredIds = []) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const featuredSet = new Set(featuredIds.map(String));

  const featured = [];
  const rest = [];

  for (const item of items) {
    if (!item) continue;
    if (featuredSet.has(String(item.id))) {
      featured.push(item);
    } else {
      rest.push(item);
    }
  }

  if (featured.length > 1) {
    featured.sort(
      (a, b) => featuredIds.indexOf(String(a.id)) - featuredIds.indexOf(String(b.id))
    );
  }

  rest.sort((a, b) => {
    const keyA = String(a.id ?? a.name ?? '');
    const keyB = String(b.id ?? b.name ?? '');
    const h1 = hash32(`${salt}:1:${keyA}`) - hash32(`${salt}:1:${keyB}`);
    if (h1 !== 0) return h1;
    return hash32(`${salt}:2:${keyA}`) - hash32(`${salt}:2:${keyB}`);
  });

  return [...featured, ...rest];
}
