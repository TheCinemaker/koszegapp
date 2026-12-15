// Applies Phoenix/Muse's round-2 hotel export: clarified records for the 6
// previously-held-back listings, a new record (Várfal Apartman), and a
// duplicate merge (Blues Ryokan / Blues Ryokan II.).
// Run from the repo root, after `git fetch origin muse-staging`.
//
//   node scripts/merge-muse-hotels-round2.cjs
//
// Same rule as round 1: Muse's `notes` field is NEVER trusted as public
// copy -- two records in this very export (St. Donát, Korzó) still had
// internal clarification text leak into `notes` instead of `_muse_notes`,
// confirming the field can't be trusted even when Muse says it applied the
// rule. Only `description` is copied to the public record.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
function sh(cmd) {
  return execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString('utf8');
}

const hotelsPath = path.join(ROOT, 'public/data/hotels.json');
const hotels = JSON.parse(fs.readFileSync(hotelsPath, 'utf8'));
const imagesOutDir = path.join(ROOT, 'public/images/hotels');

const raw = sh('git show origin/muse-staging:staging/muse-hotels/hotels-export-2.json');
const data = JSON.parse(raw);
console.log('Round 2 export generated:', data.generated_at, '| hotels:', data.hotels.length, '| merges:', (data.merges || []).length);

function decodeImage(filename) {
  if (!filename) return null;
  const b64Path = `staging/muse-hotels/images/${filename}.b64`;
  try {
    const b64 = sh(`git show origin/muse-staging:${b64Path}`).trim();
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 500) throw new Error('decoded buffer suspiciously small: ' + buf.length);
    fs.writeFileSync(path.join(imagesOutDir, filename), buf);
    return filename;
  } catch (err) {
    console.log(`  ! image issue for ${filename}: ${err.message}`);
    return null;
  }
}

const byId = new Map(data.hotels.map(h => [h.id, h]));
const mergeKeepIds = new Set((data.merges || []).map(m => m.keep_id));

// --- 1. Merges: delete the duplicate, update the kept record ---
const mergeLog = [];
for (const m of data.merges || []) {
  const keep = hotels.find(h => h.id === m.keep_id);
  const del = hotels.find(h => h.id === m.delete_id);
  const src = byId.get(m.keep_id);
  if (!keep || !src) {
    mergeLog.push(`SKIP merge ${m.name}: keep_id ${m.keep_id} not found in ${!keep ? 'hotels.json' : 'export'}`);
    continue;
  }
  if (!del) {
    mergeLog.push(`NOTE merge ${m.name}: delete_id ${m.delete_id} already absent from hotels.json (nothing to remove)`);
  } else {
    const idx = hotels.indexOf(del);
    hotels.splice(idx, 1);
    mergeLog.push(`Deleted duplicate: ${del.name} (id ${m.delete_id}) -- ${m.reason}`);
  }
  // Update the kept record's factual fields from the clarified export (never `notes`).
  const fieldsToSync = ['address', 'coords', 'amenities', 'rating', 'reviews_count', 'price_from', 'currency', 'phone', 'email', 'website', 'open_all_year', 'description'];
  for (const f of fieldsToSync) {
    if (src[f] !== undefined && src[f] !== null) {
      keep[f] = src[f];
    }
  }
  mergeLog.push(`Updated kept record: ${keep.name} (id ${m.keep_id}) -- coords/rating/contact synced from clarified export`);
}

// --- 2. Remaining clarified records: add as new if not already present ---
const added = [];
const skippedExisting = [];
for (const h of data.hotels) {
  if (mergeKeepIds.has(h.id)) continue; // handled above
  if (hotels.find(x => x.id === h.id || x.name === h.name)) {
    skippedExisting.push(`${h.name} (id ${h.id}) already present`);
    continue;
  }
  const imageFilename = decodeImage(h.image);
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
  added.push(`${entry.name} (id ${entry.id})${imageFilename ? '' : ' [NO IMAGE YET]'}`);
}

fs.writeFileSync(hotelsPath, JSON.stringify(hotels, null, 2) + '\n', 'utf8');

console.log('\n=== MERGES (' + mergeLog.length + ') ===');
mergeLog.forEach(x => console.log(' ~', x));
console.log('\n=== ADDED (' + added.length + ') ===');
added.forEach(x => console.log(' +', x));
console.log('\n=== SKIPPED already present (' + skippedExisting.length + ') ===');
skippedExisting.forEach(x => console.log(' -', x));
console.log('\nFinal hotels.json count:', hotels.length);
