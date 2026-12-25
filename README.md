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
| admin.html | Redirect to the Access-protected private journal |
| legacy-editor.html, admin.js | Recovery-only local drafts and JSON backup/export |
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

The homepage and public field-notes journal are in place. Admin now directs to the separate authenticated Worker. The integrated private field editor has been implemented and tested locally; deployment of that Worker update must be confirmed by the owner. Basic live private saving, retrieval and editing were verified on 25 December 2026. The published dataset is empty until a genuine report is published. Species catalogue, location profiles and statistics remain planned. See [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).

## Journal workflow

1. Click **Admin** in the main site navigation or footer. The gateway sends you to the Access-protected private journal. Sign in if Cloudflare requires it.
2. In the integrated journal, select New watch or open a saved watch, enter or edit the session and sightings directly, and save to the private archive. No routine export/import is required. The integrated Worker update is deployed separately; see private deployment notes.
3. Keep independent JSON backups. The old local editor is retained at `legacy-editor.html` for recovery. Since its origin and storage key remain unchanged, previously saved local drafts can still be opened in the same browser profile. They are not automatically migrated; only deliberately checked records may be imported from Backup and old drafts within the private journal.
4. Private records are **not** published by saving. The public dataset is separate; selective publishing is not enabled. Never put private notes, unapproved media or sensitive locations in this repository.

## Observation data format

The public JSON document is `{"schemaVersion":1,"sessions":[]}`. A session has a stable ID, date, station, start/end (same-day local times; duration calculated), wind direction/strength, sea state, visibility, tide, weather, equipment, scanning sectors, recording scope, field notes and an observations array. Each sighting has optional time, wildlife category, species/group, count (positive integer or null for unknown), count type, direction/behaviour, confidence and notes. Missing conditions are blank, never invented. Repeated resting-bird sightings are distinct from passage counts; do not blindly aggregate. Marine mammals are recorded separately from birds.

Run `npm test` for schema, date and duration validation tests. Serve the folder via HTTP for local UI testing; do not open module files directly from disk.
