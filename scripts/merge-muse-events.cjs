// Merges Phoenix/Muse's event exports (muse-staging branch) into the live
// events.json / surrounding_events.json. Run from the repo root, after
// `git fetch origin muse-staging`. Does not commit or push by itself —
// the scheduled task that calls this does that after a build check.
//
//   node scripts/merge-muse-events.cjs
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
function daysBetween(d1, d2) {
  return Math.abs((new Date(d1) - new Date(d2)) / 86400000);
}

// Titles matching these are civic/council notices, not tourist/community
// programs (e.g. public hearings, pensioner club meetings) -- never
// auto-published, always skipped.
const DENYLIST = [/kozmeghallgatas/, /nyugdijas klub/];

// Decodes an event's base64 image from the muse-staging images/ folder (both
// exports share the same folder) into public/images/events/, skipping work
// if that exact file is already on disk from an earlier run.
function decodeImage(ev, imageIssues, label) {
  if (!ev.image) return null;
  const imageFilename = `muse_${ev.image}`;
  const outPath = path.join(imagesOutDir, imageFilename);
  if (fs.existsSync(outPath)) return imageFilename;
  const b64Path = `staging/muse-events/images/${ev.image}.b64`;
  try {
    const b64 = sh(`git show origin/muse-staging:${b64Path}`).trim();
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 500) throw new Error('decoded buffer suspiciously small: ' + buf.length);
    fs.writeFileSync(outPath, buf);
    return imageFilename;
  } catch (err) {
    imageIssues.push(`${ev.id} [${label}]: ${err.message}`);
    return null;
  }
}

// --- load current app data (shared across both muse exports) ---
const eventsPath = path.join(ROOT, 'public/data/events.json');
const surPath = path.join(ROOT, 'public/data/surrounding_events.json');
const events = JSON.parse(fs.readFileSync(eventsPath, 'utf8'));
const sur = JSON.parse(fs.readFileSync(surPath, 'utf8'));
const imagesOutDir = path.join(ROOT, 'public/images/events');

function buildExistingEntry(e) {
  const name = e.name || e.title || '';
  return { id: e.id, name, date: (e.date || e.start || '').slice(0, 10), tokens: tokens(name) };
}

// Rebuilt after every stale-entry removal, so each export's dedup pass sees
// the other export's already-merged results too.
function currentExistingAll() {
  return [...events.map(buildExistingEntry), ...sur.map(buildExistingEntry)];
}

const added = { events: [], surrounding: [] };
const skippedDuplicate = [];
const skippedDenylist = [];
const flaggedForReview = [];
const imageIssues = [];

function processExport(label, stagingPath) {
  let museRaw;
  try {
    museRaw = sh(`git show origin/muse-staging:${stagingPath}`);
  } catch (err) {
    console.log(`\n--- ${label}: ${stagingPath} not found on muse-staging, skipping ---`);
    return;
  }
  const muse = JSON.parse(museRaw);
  console.log(`\n--- ${label} (${stagingPath}): ${muse.count} events, generated ${muse.generated_at} ---`);

  if (muse.run) {
    console.log('Run info:', muse.run.status, '(checked_at', muse.run.checked_at + ')');
    if (muse.run.no_new_events && process.env.MUSE_FULL_SYNC !== '1') {
      console.log('No new/modified/removed events this run for', label + '. Nothing to do.');
      return;
    }
    if (muse.run.removed_event_ids && muse.run.removed_event_ids.length) {
      console.log(`=== ${label}: Phoenix reports these as REMOVED from the source, not auto-deleted here ===`);
      muse.run.removed_event_ids.forEach(id => console.log(' !', id));
    }
  }

  // MUSE_FULL_SYNC=1 bypasses the new/modified filter and re-checks every
  // event in the export (safe -- exact-match dedup just skips anything
  // already correctly present). Useful for a one-time bootstrap/migration
  // or to recover after an id-format change on Phoenix's side.
  const fullSync = process.env.MUSE_FULL_SYNC === '1';
  const idsToProcess = muse.run && !fullSync
    ? new Set([...(muse.run.new_event_ids || []), ...(muse.run.modified_event_ids || [])])
    : null;
  const museEventsToCheck = idsToProcess
    ? muse.events.filter(ev => idsToProcess.has(ev.id))
    : muse.events;

  if (idsToProcess && museEventsToCheck.length < idsToProcess.size) {
    console.log(`Warning: ${label} run block listed ${idsToProcess.size} ids but only found ${museEventsToCheck.length} in events[] -- processing what's findable.`);
  }

  // For modified events, drop any previously-imported muse-<id> entry first
  // so the refreshed version replaces it cleanly instead of sitting next to
  // it (also covers an event that moved between this export and the other
  // one, e.g. a village event Phoenix reclassified out of the city list).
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

  for (const ev of museEventsToCheck) {
    // Phoenix ships the app's own schema directly: name, date, endDate,
    // end_date, time, location, coords, description, tags, createdBy,
    // highlight, highlightLabel, isVarszinhaz, image -- plus extra metadata
    // (url, category, settlement, coords_precision, image_source, all_day,
    // time_known, source) used here for routing/dedup but never published.
    const existingAll = currentExistingAll();
    const normTitle = normalize(ev.name);
    const dateOnlyKey = (ev.date || '').slice(0, 10);
    const museEntryId = `muse-${ev.id}`;
    const exactKey = normTitle + '|' + dateOnlyKey;

    // Any exact name+date match here is either someone else's distinct
    // same-day entry, or our own prior import that is NOT in this run's
    // modified_event_ids (if it were, the stale-removal step above already
    // deleted it, so it wouldn't be found here) -- either way, already
    // present and correct, so skip rather than re-add a duplicate.
    const exactMatch = existingAll.find(e => normalize(e.name) + '|' + e.date === exactKey);
    if (exactMatch) {
      skippedDuplicate.push(`${ev.name} (${ev.date}) [${label}]`);
      continue;
    }
    if (DENYLIST.some(re => re.test(normTitle))) {
      skippedDenylist.push(`${ev.name} (${ev.date}) [${label}]`);
      continue;
    }

    // Fuzzy match against all OTHER existing entries (never against our own
    // prior import of this id): same-day events with meaningfully
    // overlapping title words, or a near-identical title within two weeks
    // (possible date correction), get flagged for a human look instead of
    // being silently duplicated or dropped.
    const evTokens = tokens(ev.name);
    let bestMatch = null;
    for (const ex of existingAll) {
      if (ex.id === museEntryId) continue;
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
        `"${ev.name}" (${dateOnlyKey}) [${label}] ~ possible match with existing "${bestMatch.name}" (${bestMatch.date}) [sim=${bestMatch.sim.toFixed(2)}]`
      );
      continue;
    }

    // decode image (Muse ships base64 text files since its GitHub connector
    // can't push binary; ev.image is already "<id>.<ext>")
    const imageFilename = decodeImage(ev, imageIssues, label);

    const entry = {
      id: museEntryId,
      name: ev.name,
      date: ev.date,
      endDate: ev.endDate || ev.date,
      end_date: ev.end_date || ev.endDate || ev.date,
      time: ev.time || '',
      location: ev.location || ev.settlement || '',
      coords: ev.coords,
      description: ev.description || '',
      tags: Array.isArray(ev.tags) ? ev.tags : [],
      image: imageFilename || 'koszegi_advent_2026.jpg',
      createdBy: ev.createdBy || 'muse',
      highlight: false,
      highlightLabel: '',
      isVarszinhaz: !!ev.isVarszinhaz
    };

    // Kőszegfalva is one of Phoenix's 9 named hegyalja villages, not routed
    // with Kőszeg proper -- only an exact "Kőszeg" settlement stays in
    // events.json.
    const settKey = normalize(ev.settlement);
    if (settKey === 'koszeg') {
      events.push(entry);
      added.events.push(entry.name + ' (' + entry.date + ')');
    } else {
      entry.settlement = ev.settlement;
      sur.push(entry);
      added.surrounding.push(entry.name + ' (' + entry.date + ', ' + ev.settlement + ')');
    }
  }

  return muse.events; // full list, for the cross-export reconciliation pass below
}

const cityMuseEvents = processExport('VAROSI (Kőszeg)', 'staging/muse-events/latest.json') || [];
const villageMuseEvents = processExport('HEGYALJA (surrounding)', 'staging/muse-events/surrounding-latest.json') || [];

// Reconciliation pass: Phoenix sometimes reclassifies an event's settlement
// between the two exports (e.g. the Kőszegfalva-routing fix above, or any
// future recategorization). If a muse-<id> entry currently sits in the wrong
// one of our two files relative to where that id now actually lives, move
// it instead of leaving a stale duplicate behind. This only acts on ids
// Phoenix currently reports somewhere -- it never deletes an id that has
// disappeared from both exports entirely (that stays a "removed" log line
// above, for a human to check).
const cityIds = new Set(cityMuseEvents.map(ev => `muse-${ev.id}`));
const villageIds = new Set(villageMuseEvents.map(ev => `muse-${ev.id}`));
const cityById = new Map(cityMuseEvents.map(ev => [`muse-${ev.id}`, ev]));
const villageById = new Map(villageMuseEvents.map(ev => [`muse-${ev.id}`, ev]));

function toEntry(ev, label) {
  return {
    id: `muse-${ev.id}`,
    name: ev.name,
    date: ev.date,
    endDate: ev.endDate || ev.date,
    end_date: ev.end_date || ev.endDate || ev.date,
    time: ev.time || '',
    location: ev.location || ev.settlement || '',
    coords: ev.coords,
    description: ev.description || '',
    tags: Array.isArray(ev.tags) ? ev.tags : [],
    image: decodeImage(ev, imageIssues, label) || 'koszegi_advent_2026.jpg',
    createdBy: ev.createdBy || 'muse',
    highlight: false,
    highlightLabel: '',
    isVarszinhaz: !!ev.isVarszinhaz,
    settlement: ev.settlement
  };
}

const moved = [];
for (let i = events.length - 1; i >= 0; i--) {
  const id = events[i].id;
  if (id.startsWith('muse-') && !cityIds.has(id) && villageIds.has(id)) {
    const ev = villageById.get(id);
    const entry = toEntry(ev, 'HEGYALJA (surrounding)');
    sur.push(entry);
    moved.push(`${entry.name} -> surrounding_events.json (${ev.settlement})`);
    events.splice(i, 1);
  }
}
for (let i = sur.length - 1; i >= 0; i--) {
  const id = sur[i].id;
  if (id.startsWith('muse-') && !villageIds.has(id) && cityIds.has(id)) {
    const ev = cityById.get(id);
    const entry = toEntry(ev, 'VAROSI (Kőszeg)');
    delete entry.settlement;
    events.push(entry);
    moved.push(`${entry.name} -> events.json (Kőszeg)`);
    sur.splice(i, 1);
  }
}

fs.writeFileSync(eventsPath, JSON.stringify(events, null, 2) + '\n', 'utf8');
fs.writeFileSync(surPath, JSON.stringify(sur, null, 2) + '\n', 'utf8');

console.log('\n=== MOVED between events.json / surrounding_events.json (' + moved.length + ') ===');
moved.forEach(x => console.log(' ~', x));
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
