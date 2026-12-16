# Eider — Watching the Atlantic

[Live website](https://eider.cc/)

Eider is an independent, long-term seawatching and seabird observation project, beginning in Cardigan Bay, Wales, with a future focus on the Scottish Hebrides. Its purpose is to develop identification skills and build a reliable historical record through regular observation.

## Technical environment

- Repository: Phelan666/eider.cc
- Working branch: `main`
- Hosting: GitHub Pages; custom domain: eider.cc
- Plain HTML and CSS; JavaScript only where needed.
- No additional paid hosting or dependencies required.

## Repository structure

| File | Purpose |
| --- | --- |
| index.html | Homepage |
| style.css | Responsive site styling |
| journal.html, journal.js | Public journal and individual watch reports |
| admin.html, admin.js | Local draft editor and JSON backup/export |
| journal-data.js | Shared record schema and validation |
| journal.css | Journal and editor layout |
| data/observations.json | Published observation dataset (schema version 1) |
| tests/journal-data.test.mjs | Schema and duration regression tests |
| CNAME | Existing custom domain configuration |
| outer_heb_image1.JPG | Existing Hebridean photograph |
| Peregrine_image1.jpg | Existing bird photograph |
| README.md | Project overview and workflow |
| ROADMAP.md | Development priorities |
| CHANGELOG.md | Record of changes |

## Development workflow

1. Read this README, the roadmap, changelog and relevant source files at the start of each session.
2. Make focused changes directly on main; preserve photographs, existing functionality and domain settings.
3. Use descriptive commits. Check navigation, accessibility, responsive layout and asset paths.
4. Check GitHub Pages deployment and the live website; report any unverified checks or failures.
5. Update CHANGELOG.md for meaningful changes, ROADMAP.md when priorities or status change, and README.md when architecture or workflow changes.

GitHub is the source of truth. The existing development branch is historical; no separate preview site is required. For local preview, serve the repository with a static HTTP server (for example, `python -m http.server 8000`).

## Observation integrity

Never invent sightings, counts, dates or conditions. Distinguish confirmed observations from uncertain identifications and planned visits. Keep original observations separate from derived statistics. Avoid publishing sensitive wildlife locations.

## Current status

The homepage, public field-notes journal and local draft editor are in place. The published dataset is empty until a genuine report is published. Species catalogue, location profiles and statistics remain planned. See [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).

## Journal workflow

1. Open [the journal editor](https://eider.cc/admin.html), choose New watch, and transcribe the original field log. New watches default to today's local date, which can be changed using the browser's date picker. Choose Llangelynin, Tonfanau, the provisional Outer Hebrides location, or Other location to enter a different site. Enter watch times in local GMT/BST and distinguish passing birds from resting or feeding groups. Count may be exact, estimated or unknown. A blank sightings list is allowed for a quiet watch; describe the recording scope and limitations in the notes.
   Choose the tide and weather from their dropdowns, or Other for additional details. Tick every optical device used and every scanning sector actually covered (leave nearshore unticked if it was not visible). Equipment and sector choices are saved in the existing string fields, separated by semicolons; Other allows custom details. Older free-text values remain editable.
2. Drafts autosave in the current browser, and may be reopened, edited or deleted. Incomplete drafts are allowed; use Check record before exporting. The editor is a public static page, **not** an authenticated admin area. It cannot publish or write to GitHub; drafts are private to that browser profile, not encrypted. Avoid sensitive information on shared devices.
3. Download all drafts as a JSON backup regularly. Restore adds missing IDs and keeps existing IDs unchanged. Browser storage is not a permanent backup; clearing site data, private browsing, changing browsers or devices can lose drafts. Back up before switching devices.
4. Export checked record creates a versioned JSON dataset containing one validated session. Do not overwrite the public dataset with an individual export. Future authenticated publishing will merge by session ID, preserve existing records and use Git history. Until then, genuine exports can be reviewed and deliberately merged into the published dataset by the project owner.
5. A public report is generated automatically from `data/observations.json` after GitHub Pages deploys the updated file. Never place unpublished drafts or sensitive wildlife locations in the public repository.

## Observation data format

The public JSON document is `{"schemaVersion":1,"sessions":[]}`. A session has a stable ID, date, station, start/end (same-day local times; duration calculated), wind direction/strength, sea state, visibility, tide, weather, equipment, scanning sectors, recording scope, field notes and an observations array. Each sighting has optional time, wildlife category, species/group, count (positive integer or null for unknown), count type, direction/behaviour, confidence and notes. Missing conditions are blank, never invented. Repeated resting-bird sightings are distinct from passage counts; do not blindly aggregate. Marine mammals are recorded separately from birds.

Run `node --test tests/journal-data.test.mjs` for schema, date and duration validation tests. Serve the folder via HTTP for local UI testing; do not open module files directly from disk.
