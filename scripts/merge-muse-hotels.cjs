// Applies Phoenix/Muse's accommodation corrections and adds newly-confirmed
// hotel/apartment listings from the muse-staging branch's
// staging/muse-hotels/hotels-export.json into public/data/hotels.json.
// Run from the repo root, after `git fetch origin muse-staging`.
//
//   node scripts/merge-muse-hotels.cjs
//
// IMPORTANT: Muse's per-record `notes` field is internal scraping
// provenance ("FB-n azonositva...", "Kep potlando", etc.) -- it is NEVER
// copied into the public record. The app's own `notes` field is a public
// "Hasznos tudnivalo" blurb shown on HotelDetail.jsx, a different thing
// entirely; new entries simply omit it rather than inventing marketing copy.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
function sh(cmd) {
  return execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString('utf8');
}

// Per the user's 2026-12-15 approval (staging/muse-hotels/JOVAHAGYAS.md):
// these 6 new listings are held back pending Phoenix's follow-up
// clarification (identity/dedup/geocoding questions) -- remove names from
// this list as each one is confirmed and re-run.
const PENDING_NEW_HOTEL_NAMES = new Set([
  'Hermina Apartman',
  'St. Donát Apartman',
  'Hanna 3 Apartman',
  'Boros Apartman',
  'Sábi Prána Vendégház',
  'Korzó Apartman'
]);

const hotelsPath = path.join(ROOT, 'public/data/hotels.json');
const hotels = JSON.parse(fs.readFileSync(hotelsPath, 'utf8'));
const imagesOutDir = path.join(ROOT, 'public/images/hotels');

const exportRaw = sh('git show origin/muse-staging:staging/muse-hotels/hotels-export.json');
const data = JSON.parse(exportRaw);
console.log('Hotel export generated:', data.generated_at, '| new:', data.new_hotels.length, '| corrections:', data.corrections.length);

// --- 1. Apply corrections ---
const appliedCorrections = [];
const skippedCorrections = [];
for (const c of data.corrections) {
  const hotel = hotels.find(h => h.id === c.id);
  if (!hotel) {
    skippedCorrections.push(`${c.name} (id ${c.id}): hotel not found`);
    continue;
  }
  const before = hotel[c.field];
  hotel[c.field] = c.proposed;
  appliedCorrections.push(`${c.name} [${c.field}]: ${JSON.stringify(before)} -> ${JSON.stringify(c.proposed)} (${c.source_url})`);
}

// --- 2. Add approved new hotels ---
const added = [];
const skippedPending = [];
const skippedExisting = [];
const imageIssues = [];

for (const h of data.new_hotels) {
  if (PENDING_NEW_HOTEL_NAMES.has(h.name)) {
    skippedPending.push(h.name);
    continue;
  }
  if (hotels.find(x => x.id === h.id || x.name === h.name)) {
    skippedExisting.push(h.name + ' (already present)');
    continue;
  }

  let imageFilename = null;
  if (h.image) {
    const b64Path = `staging/muse-hotels/images/${h.image}.b64`;
    try {
      const b64 = sh(`git show origin/muse-staging:${b64Path}`).trim();
      const buf = Buffer.from(b64, 'base64');
      if (buf.length < 500) throw new Error('decoded buffer suspiciously small: ' + buf.length);
      imageFilename = h.image;
      fs.writeFileSync(path.join(imagesOutDir, imageFilename), buf);
    } catch (err) {
      imageIssues.push(`${h.name}: ${err.message}`);
    }
  }

  const entry = {
    id: h.id,
    name: h.name,
    type: h.type || '',
    tags: Array.isArray(h.tags) ? h.tags : [],
    address: h.address || '',
    coords: h.coords || null,
    image: imageFilename || '',
    gallery: Array.isArray(h.gallery) ? h.gallery : [],
    amenities: Array.isArray(h.amenities) ? h.amenities : [],
    rating: h.rating ?? null,
    reviews_count: h.reviews_count ?? null,
    price_from: h.price_from ?? null,
    currency: h.currency ?? null,
    phone: h.phone || '',
    email: h.email || '',
    website: h.website || '',
    open_all_year: h.open_all_year ?? null,
    description: h.description || ''
    // deliberately no `notes` -- see header comment
  };

  hotels.push(entry);
  added.push(`${entry.name} (id ${entry.id})`);
}

fs.writeFileSync(hotelsPath, JSON.stringify(hotels, null, 2) + '\n', 'utf8');

console.log('\n=== CORRECTIONS APPLIED (' + appliedCorrections.length + ') ===');
appliedCorrections.forEach(x => console.log(' ~', x));
console.log('\n=== CORRECTIONS SKIPPED (' + skippedCorrections.length + ') ===');
skippedCorrections.forEach(x => console.log(' !', x));
console.log('\n=== ADDED new hotels (' + added.length + ') ===');
added.forEach(x => console.log(' +', x));
console.log('\n=== SKIPPED (pending clarification, ' + skippedPending.length + ') ===');
skippedPending.forEach(x => console.log(' ?', x));
console.log('\n=== SKIPPED (already present, ' + skippedExisting.length + ') ===');
skippedExisting.forEach(x => console.log(' -', x));
console.log('\n=== IMAGE ISSUES (' + imageIssues.length + ') ===');
imageIssues.forEach(x => console.log(' !', x));
