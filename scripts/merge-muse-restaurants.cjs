// Applies Phoenix/Muse's restaurant corrections and adds new gastronomy
// listings (Kőszeg + surrounding villages) from
// staging/muse-restaurants/restaurants-export.json on the muse-staging
// branch into public/data/restaurants.json.
//
//   node scripts/merge-muse-restaurants.cjs
//
// `tier`/`priority`/`rainSafe`/`childFriendly`/`duration`/`romantic`/
// `mystery_box` are this app's own curation fields -- Muse never supplies
// them and we never expect it to. `_muse_notes` (internal) is never copied;
// only `description`/`details` are public copy.
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
function sh(cmd) {
  return execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString('utf8');
}

// Corrections Phoenix itself flagged as needing in-person/human verification
// (conflicting sources on business identity) -- held back, not auto-applied.
const PENDING_CORRECTIONS = new Set([
  'gastro-21:name',   // Kurrizi / Vali / Perfekt Pékség -- 3-way identity conflict
  'gastro-24:name',   // Gyöngy Presszó identity unconfirmed by Phoenix's own note
  'gastro-24:type'
]);

const restaurantsPath = path.join(ROOT, 'public/data/restaurants.json');
const restaurants = JSON.parse(fs.readFileSync(restaurantsPath, 'utf8'));
const imagesOutDir = path.join(ROOT, 'public/images/gastro');

const raw = sh('git show origin/muse-staging:staging/muse-restaurants/restaurants-export.json');
const data = JSON.parse(raw);
console.log('Restaurant export:', data.run.new_restaurants_count, 'new (city) +', data.run.new_surrounding_count, 'new (surrounding), ', data.run.corrections_count, 'corrections');

function decodeImage(filename) {
  if (!filename) return null;
  const outPath = path.join(imagesOutDir, filename);
  if (fs.existsSync(outPath)) return filename;
  const b64Path = `staging/muse-restaurants/images/${filename}.b64`;
  try {
    const b64 = sh(`git show origin/muse-staging:${b64Path}`).trim();
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 500) throw new Error('decoded buffer suspiciously small: ' + buf.length);
    fs.writeFileSync(outPath, buf);
    return filename;
  } catch (err) {
    console.log(`  ! image issue for ${filename}: ${err.message}`);
    return null;
  }
}

// --- 1. Apply corrections ---
const applied = [];
const skippedPending = [];
const skippedNotFound = [];
for (const c of data.corrections) {
  const key = `${c.id}:${c.field}`;
  if (PENDING_CORRECTIONS.has(key)) {
    skippedPending.push(`${c.name} [${c.field}]: held for human review (${c.note || c.source})`);
    continue;
  }
  const r = restaurants.find(x => x.id === c.id);
  if (!r) {
    skippedNotFound.push(`${c.name} (id ${c.id}) [${c.field}]`);
    continue;
  }
  let newValue = c.new;
  if (c.field === 'image' && newValue) {
    newValue = decodeImage(newValue) || r.image;
  }
  if (c.field === 'gallery' && Array.isArray(newValue)) {
    newValue = newValue.map(f => decodeImage(f) || f);
  }
  r[c.field] = newValue;
  applied.push(`${c.name} [${c.field}]: ${JSON.stringify(c.old)} -> ${JSON.stringify(newValue)}`);
}

// --- 2. Add new restaurants ---
function buildEntry(r, settlement) {
  const imageFilename = decodeImage(r.image);
  const entry = {
    id: r.id,
    name: r.name,
    type: r.type || '',
    tags: Array.isArray(r.tags) ? r.tags : [],
    address: r.address || '',
    coords: r.coords || null,
    image: imageFilename || '',
    gallery: Array.isArray(r.gallery) ? r.gallery.map(f => decodeImage(f) || f) : [],
    amenities: Array.isArray(r.amenities) ? r.amenities : [],
    rating: r.rating ?? null,
    reviews_count: r.reviews_count ?? null,
    price_from: r.price_from ?? null,
    currency: r.currency ?? null,
    phone: r.phone || '',
    email: r.email || '',
    website: r.website || '',
    facebook: r.facebook || '',
    delivery: r.delivery ?? false,
    open_all_year: r.open_all_year ?? null,
    description: r.description || '',
    details: r.details || '',
    opening_hours: r.opening_hours || null
    // deliberately no `tier`/`priority`/`rainSafe`/`childFriendly`/`duration`/
    // `romantic`/`mystery_box` -- curated manually, not Muse's job
  };
  if (settlement) entry.settlement = settlement;
  return entry;
}

const added = [];
const skippedExisting = [];
for (const r of data.new_restaurants) {
  if (restaurants.find(x => x.id === r.id || x.name === r.name)) {
    skippedExisting.push(`${r.name} (id ${r.id})`);
    continue;
  }
  restaurants.push(buildEntry(r, null));
  added.push(`${r.name} (id ${r.id})`);
}
for (const r of data.new_restaurants_surrounding) {
  if (restaurants.find(x => x.id === r.id || x.name === r.name)) {
    skippedExisting.push(`${r.name} (id ${r.id})`);
    continue;
  }
  restaurants.push(buildEntry(r, r.settlement));
  added.push(`${r.name} (id ${r.id}, ${r.settlement})`);
}

fs.writeFileSync(restaurantsPath, JSON.stringify(restaurants, null, 2) + '\n', 'utf8');

console.log('\n=== CORRECTIONS APPLIED (' + applied.length + ') ===');
applied.forEach(x => console.log(' ~', x));
console.log('\n=== CORRECTIONS SKIPPED - pending human review (' + skippedPending.length + ') ===');
skippedPending.forEach(x => console.log(' ?', x));
console.log('\n=== CORRECTIONS SKIPPED - id not found (' + skippedNotFound.length + ') ===');
skippedNotFound.forEach(x => console.log(' !', x));
console.log('\n=== ADDED (' + added.length + ') ===');
added.forEach(x => console.log(' +', x));
console.log('\n=== SKIPPED already present (' + skippedExisting.length + ') ===');
skippedExisting.forEach(x => console.log(' -', x));
console.log('\nFinal restaurants.json count:', restaurants.length);
