// Applies Phoenix/Muse's leisure corrections and adds new leisure providers
// (Kőszeg + surrounding villages) from
// staging/muse-leisure/leisure-export.json on the muse-staging branch into
// public/data/leisure.json. Hiking trails themselves were intentionally
// left alone by Phoenix (static geography); this only touches new
// recurring-service providers (rental, activity park, guided tours, etc.)
// and link/data fixes on existing entries.
//
//   node scripts/merge-muse-leisure.cjs
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();
function sh(cmd) {
  return execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString('utf8');
}

const leisurePath = path.join(ROOT, 'public/data/leisure.json');
const leisure = JSON.parse(fs.readFileSync(leisurePath, 'utf8'));
const imagesOutDir = path.join(ROOT, 'public/images/leisure');

const raw = sh('git show origin/muse-staging:staging/muse-leisure/leisure-export.json');
const data = JSON.parse(raw);
console.log('Leisure export:', data.new_leisure.length, 'new,', data.corrections.length, 'corrections');

function decodeImage(filename) {
  if (!filename) return null;
  const outPath = path.join(imagesOutDir, filename);
  if (fs.existsSync(outPath)) return filename;
  const b64Path = `staging/muse-leisure/images/${filename}.b64`;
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

// --- 1. Apply corrections (field/old_value/new_value shape) ---
const applied = [];
const skippedNotFound = [];
for (const c of data.corrections) {
  const item = leisure.find(x => x.id === c.id);
  if (!item) {
    skippedNotFound.push(`id ${c.id} [${c.field}]`);
    continue;
  }
  let newValue = c.new_value;
  if (c.field === 'image' && newValue) {
    newValue = decodeImage(newValue);
  }
  item[c.field] = newValue;
  applied.push(`${item.name} [${c.field}]: ${JSON.stringify(c.old_value)} -> ${JSON.stringify(newValue)} (${c.source})`);
}

// --- 2. Add new leisure providers ---
const added = [];
const skippedExisting = [];
for (const item of data.new_leisure) {
  if (leisure.find(x => x.id === item.id || x.name === item.name)) {
    skippedExisting.push(`${item.name} (id ${item.id})`);
    continue;
  }
  const imageFilename = decodeImage(item.image);
  const entry = {
    id: item.id,
    name: item.name,
    shortDescription: item.shortDescription || '',
    description: item.description || '',
    image: imageFilename || '',
    coords: item.coords || null,
    lengthKm: item.lengthKm ?? 0,
    type: item.type || 'activity',
    mapUrl: item.mapUrl || null,
    moreInfoUrl: item.moreInfoUrl || null,
    gpxUrl: item.gpxUrl || null,
    category: item.category || '',
    address: item.address || '',
    phone: item.phone || '',
    email: item.email || '',
    website: item.website || '',
    facebook: item.facebook || ''
    // deliberately no `_muse_notes`
  };
  if (item.settlement) entry.settlement = item.settlement;
  leisure.push(entry);
  added.push(`${item.name} (id ${item.id}${item.settlement ? ', ' + item.settlement : ''})`);
}

fs.writeFileSync(leisurePath, JSON.stringify(leisure, null, 2) + '\n', 'utf8');

console.log('\n=== CORRECTIONS APPLIED (' + applied.length + ') ===');
applied.forEach(x => console.log(' ~', x));
console.log('\n=== CORRECTIONS SKIPPED - id not found (' + skippedNotFound.length + ') ===');
skippedNotFound.forEach(x => console.log(' !', x));
console.log('\n=== ADDED (' + added.length + ') ===');
added.forEach(x => console.log(' +', x));
console.log('\n=== SKIPPED already present (' + skippedExisting.length + ') ===');
skippedExisting.forEach(x => console.log(' -', x));
console.log('\nFinal leisure.json count:', leisure.length);
