// Merges Phoenix/Muse's event export (muse-staging branch) into the live
// events.json / surrounding_events.json. Run from the repo root, after
// `git fetch origin muse-staging`. Does not commit or push by itself —
// the scheduled task that calls this does that after a build check.
//
//   node scripts/merge-muse-events.js
//
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();

function sh(cmd) {
  return execSync(cmd, { maxBuffer: 1024 * 1024 * 50 }).toString('utf8');
}

function normalize(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// --- venue coords lookup (reused from existing app data) ---
const VENUE_COORDS = [
  [/jurisics.?var.*lovagter/i, { lat: 47.389692, lng: 16.538482 }],
  [/jurisics.?var.*koszhaz|koszhaz/i, { lat: 47.389692, lng: 16.538482 }],
  [/jurisics.?var/i, { lat: 47.389692, lng: 16.538482 }],
  [/jurisics ter/i, { lat: 47.389692, lng: 16.538482 }],
  [/fo ter/i, { lat: 47.38797988039796, lng: 16.5419381127829 }],
  [/jezus szive/i, { lat: 47.38845, lng: 16.54155 }],
  [/irottko hotel|hotel irottko/i, { lat: 47.38818699780327, lng: 16.54257481347287 }],
  [/chernel kalman/i, { lat: 47.388831, lng: 16.54079 }],
  [/arpad.?hazi.*diszter|arpad.?hazi.*iskola/i, { lat: 47.39085, lng: 16.542711057201704 }],
  [/arpad.?hazi/i, { lat: 47.390545007358845, lng: 16.542711057201704 }],
  [/dr\.? nagy egymi/i, { lat: 47.3931, lng: 16.5349 }],
  [/balog.*sportcsarnok|balog.*iskola/i, { lat: 47.3924, lng: 16.5465 }],
  [/varosi muzeum|konyvtar es leveltar/i, { lat: 47.388831, lng: 16.54079 }],
  [/bakos viragudvar/i, { lat: 47.38797988039796, lng: 16.5419381127829 }],
  [/irottko naturpark|^a ter$|a ter/i, { lat: 47.38797988039796, lng: 16.5419381127829 }],
  [/toth pinceszet/i, { lat: 47.328, lng: 16.492 }], // approximate, hegyalja wine area
  [/evangelikus templom/i, { lat: 47.38845, lng: 16.5398 }], // approximate, central Koszeg
];

const SETTLEMENT_CENTER = {
  'koszeg': { lat: 47.38797988039796, lng: 16.5419381127829 },
  'koszegfalva': { lat: 47.3780, lng: 16.5450 }, // approximate, southern Koszeg district
  'velem': { lat: 47.3658, lng: 16.4858 }, // approximate village center
  'bozsok': { lat: 47.3245, lng: 16.4892 },
  'cak': { lat: 47.328, lng: 16.492 },
};

function findCoords(venue, settlement) {
  if (venue) {
    for (const [re, coords] of VENUE_COORDS) {
      if (re.test(venue)) return { coords, approx: /toth pinceszet|evangelikus templom/i.test(venue) };
    }
  }
  const settKey = normalize(settlement).replace(/\s+/g, '');
  if (SETTLEMENT_CENTER[settKey]) return { coords: SETTLEMENT_CENTER[settKey], approx: true };
  return { coords: SETTLEMENT_CENTER['koszeg'], approx: true };
}

// --- load muse export from muse-staging branch ---
const museRaw = sh('git show origin/muse-staging:staging/muse-events/latest.json');
const muse = JSON.parse(museRaw);
console.log('Muse export:', muse.count, 'events, generated', muse.generated_at);

if (muse.run) {
  console.log('Run info:', muse.run.status, '(checked_at', muse.run.checked_at + ')');
  if (muse.run.no_new_events) {
    console.log('No new/modified/removed events this run. Nothing to do.');
    process.exit(0);
  }
  if (muse.run.removed_event_ids && muse.run.removed_event_ids.length) {
    console.log('\n=== Phoenix reports these as REMOVED from the source, not auto-deleted here ===');
    muse.run.removed_event_ids.forEach(id => console.log(' !', id));
  }
}

// If Phoenix gave us a run block, only process new/modified events (much
// cheaper, and modified_event_ids tells us which existing muse-* entries to
// refresh). Without a run block (older export format), fall back to
// scanning everything -- dedup below makes that safe either way.
const idsToProcess = muse.run
  ? new Set([...(muse.run.new_event_ids || []), ...(muse.run.modified_event_ids || [])])
  : null;
const museEventsToCheck = idsToProcess
  ? muse.events.filter(ev => idsToProcess.has(ev.id))
  : muse.events;

if (idsToProcess && museEventsToCheck.length < idsToProcess.size) {
  console.log(`Warning: run block listed ${idsToProcess.size} ids but only found ${museEventsToCheck.length} in events[] -- processing what's findable.`);
}

// For modified events, drop any previously-imported muse-<id> entry first so
// the refreshed version replaces it cleanly instead of sitting next to it.
if (muse.run && muse.run.modified_event_ids && muse.run.modified_event_ids.length) {
  const modifiedMuseIds = new Set(muse.run.modified_event_ids.map(id => `muse-${id}`));
  for (const list of [events, sur]) {
    for (let i = list.length - 1; i >= 0; i--) {
      if (modifiedMuseIds.has(list[i].id)) {
        console.log('Removing stale copy of modified event:', list[i].id);
        list.splice(i, 1);
      }
    }
  }
}

// --- load current app data ---
const eventsPath = path.join(ROOT, 'public/data/events.json');
const surPath = path.join(ROOT, 'public/data/surrounding_events.json');
const events = JSON.parse(fs.readFileSync(eventsPath, 'utf8'));
const sur = JSON.parse(fs.readFileSync(surPath, 'utf8'));

const STOPWORDS = new Set(['es', 'a', 'az', 'is', 'de', 'egy']);
function tokens(str) {
  return new Set(normalize(str).split(/\s+/).filter(w => w.length > 1 && !STOPWORDS.has(w)));
}
function jaccard(aSet, bSet) {
  if (aSet.size === 0 || bSet.size === 0) return 0;
  let inter = 0;
  for (const t of aSet) if (bSet.has(t)) inter++;
  const union = aSet.size + bSet.size - inter;
  return inter / union;
}

function buildExistingList(list) {
  return list.map(e => ({
    name: e.name || e.title || '',
    date: (e.date || e.start || '').slice(0, 10),
    tokens: tokens(e.name || e.title || '')
  }));
}
const existingAll = [...buildExistingList(events), ...buildExistingList(sur)];
const existingExactKeys = new Set(existingAll.map(e => normalize(e.name) + '|' + e.date));

function daysBetween(d1, d2) {
  return Math.abs((new Date(d1) - new Date(d2)) / 86400000);
}

// Titles matching these are civic/council notices, not tourist/community
// programs (e.g. public hearings, pensioner club meetings) -- never
// auto-published, always skipped.
const DENYLIST = [/kozmeghallgatas/, /nyugdijas klub/];

const imagesOutDir = path.join(ROOT, 'public/images/events');

const added = { events: [], surrounding: [] };
const skippedDuplicate = [];
const skippedDenylist = [];
const flaggedForReview = [];
const imageIssues = [];

for (const ev of museEventsToCheck) {
  const normTitle = normalize(ev.title);
  const dateOnlyKey = (ev.start || '').slice(0, 10);
  const exactKey = normTitle + '|' + dateOnlyKey;

  if (existingExactKeys.has(exactKey)) {
    skippedDuplicate.push(ev.title + ' (' + ev.start + ')');
    continue;
  }
  if (DENYLIST.some(re => re.test(normTitle))) {
    skippedDenylist.push(ev.title + ' (' + ev.start + ')');
    continue;
  }

  // Fuzzy match against all existing entries: Muse's wording rarely matches
  // ours exactly, so a same-day event with meaningfully overlapping title
  // words, or a near-identical title within two weeks (possible date
  // correction), is flagged for a human look instead of silently
  // duplicated or silently dropped.
  const evTokens = tokens(ev.title);
  let bestMatch = null;
  for (const ex of existingAll) {
    const sim = jaccard(evTokens, ex.tokens);
    const sameDay = dateOnlyKey && ex.date === dateOnlyKey;
    const closeDate = dateOnlyKey && ex.date && daysBetween(dateOnlyKey, ex.date) <= 14;
    let flag = false;
    if (sameDay && sim >= 0.25) flag = true;
    if (closeDate && sim >= 0.55) flag = true;
    if (flag && (!bestMatch || sim > bestMatch.sim)) {
      bestMatch = { sim, name: ex.name, date: ex.date };
    }
  }
  if (bestMatch) {
    flaggedForReview.push(
      `"${ev.title}" (${dateOnlyKey}) ~ possible match with existing "${bestMatch.name}" (${bestMatch.date}) [sim=${bestMatch.sim.toFixed(2)}]`
    );
    continue;
  }

  // decode image (Muse ships base64 text files since its GitHub connector
  // can't push binary)
  let imageFilename = null;
  if (ev.image_file) {
    const ext = path.extname(ev.image_file).slice(1) || 'jpg';
    const b64Path = `staging/muse-events/images/${ev.id}.${ext}.b64`;
    try {
      const b64 = sh(`git show origin/muse-staging:${b64Path}`).trim();
      const buf = Buffer.from(b64, 'base64');
      if (buf.length < 500) throw new Error('decoded buffer suspiciously small: ' + buf.length);
      imageFilename = `muse_${ev.id}.${ext}`;
      fs.writeFileSync(path.join(imagesOutDir, imageFilename), buf);
    } catch (err) {
      imageIssues.push(ev.id + ': ' + err.message);
      imageFilename = null;
    }
  }

  const { coords, approx } = findCoords(ev.venue, ev.settlement);
  const dateOnly = (ev.start || '').slice(0, 10);
  const endOnly = ev.end ? ev.end.slice(0, 10) : dateOnly;
  let time = '';
  if (ev.time_known && ev.start && ev.start.length > 10) {
    const startTime = ev.start.slice(11, 16);
    if (ev.end && ev.end.length > 10 && ev.end.slice(0, 10) === dateOnly) {
      time = `${startTime}-${ev.end.slice(11, 16)}`;
    } else {
      time = startTime;
    }
  }

  let description = '';
  if (ev.notes) description += ev.notes + '\n\n';
  description += `📍 Helyszín: ${ev.venue || ev.settlement}\n`;
  if (ev.url) description += `🌐 Forrás: ${ev.url}\n`;
  description += `\nForrás: Muse/Phoenix esemény-export (${ev.source}).`;
  if (approx) description += '\n\n⚠️ A koordináták becsültek, admin oldalon érdemes pontosítani.';

  const entry = {
    id: `muse-${ev.id}`,
    name: ev.title,
    date: dateOnly,
    endDate: endOnly,
    end_date: endOnly,
    time,
    location: ev.venue || ev.settlement,
    coords,
    description,
    tags: [ev.category].filter(Boolean),
    image: imageFilename || 'koszegi_advent_2026.jpg',
    createdBy: 'muse-import',
    highlight: false,
    highlightLabel: '',
    isVarszinhaz: false
  };

  const settKey = normalize(ev.settlement);
  if (settKey === 'koszeg' || settKey === 'koszegfalva') {
    events.push(entry);
    added.events.push(entry.name + ' (' + entry.date + ')');
  } else {
    entry.settlement = ev.settlement;
    sur.push(entry);
    added.surrounding.push(entry.name + ' (' + entry.date + ', ' + ev.settlement + ')');
  }
}

fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2) + '\n', 'utf8');
fs.writeFileSync(surPath, JSON.stringify(sur, null, 2) + '\n', 'utf8');

console.log('\n=== ADDED to events.json (' + added.events.length + ') ===');
added.events.forEach(x => console.log(' +', x));
console.log('\n=== ADDED to surrounding_events.json (' + added.surrounding.length + ') ===');
added.surrounding.forEach(x => console.log(' +', x));
console.log('\n=== SKIPPED as duplicate (' + skippedDuplicate.length + ') ===');
skippedDuplicate.forEach(x => console.log(' -', x));
console.log('\n=== SKIPPED by denylist (' + skippedDenylist.length + ') ===');
skippedDenylist.forEach(x => console.log(' -', x));
console.log('\n=== FLAGGED FOR REVIEW, not added (' + flaggedForReview.length + ') ===');
flaggedForReview.forEach(x => console.log(' ?', x));
console.log('\n=== IMAGE ISSUES (' + imageIssues.length + ') ===');
imageIssues.forEach(x => console.log(' !', x));
