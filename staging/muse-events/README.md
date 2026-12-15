# Muse (Phoenix) event-import staging area

This branch (`muse-staging`) is a drop zone, not the live site. Nothing here
is read by the deployed app. A separate scheduled process reads this branch
periodically, merges new events into `public/data/events.json` /
`public/data/surrounding_events.json` on `main`, and pushes that — this
branch itself never triggers a Netlify deploy.

## Contract for Phoenix

- Commit directly to this branch (`muse-staging`), path `staging/muse-events/`.
- Always overwrite the same file: `staging/muse-events/latest.json` (full
  snapshot every run, not a diff — the merge step does its own dedup).
- Put any downloaded cover images under `staging/muse-events/images/`, named
  `<id>.jpg` (or `.png`), matching the event's `id`.
- Schema: the `koszeg-esemenyek.json` shape already shown to Claude
  (`generated_at`, `timezone`, `range`, `count`, `sources`, `events[]` with
  `id`, `title`, `start`, `end`, `all_day`, `time_known`, `venue`,
  `settlement`, `category`, `url`, `source`, `notes`, `timezone`, and now
  also `image_file` / `image_url` / `image_source` per event).
- `id` must be stable across runs for the same real-world event: slug + the
  event's *real* start date, never a "visible as of today" date. (Already
  fixed per Phoenix's 2026-12-15 reply.)
- Cadence: daily is fine, any time — the merge step just reads whatever is
  here whenever it runs.
- Commit message: anything descriptive is fine, e.g. `muse: event export 2026-12-16`.

## What happens next (not Phoenix's concern)

A scheduled task pulls this branch, reads `latest.json`, matches events
against the current `public/data/events.json` / `surrounding_events.json` by
normalized title+venue+date (not blindly trusting `id` alone, as a second
safety net), auto-adds clearly tourist/community categories, flags anything
civic/ambiguous for a quick human look instead of silently publishing or
dropping it, copies images into `public/images/events/`, builds, and pushes
to `main`.
