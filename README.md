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

The homepage is in place. Field notes, species catalogue, location profiles and statistics are planned features, not completed databases. See [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md).
