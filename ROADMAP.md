# Eider development roadmap

Last updated: 2026-12-25

This is a living plan, not a fixed delivery schedule. Priorities may change as field experience grows.

## Phase 1 — Foundation

- [x] Establish GitHub Pages and custom domain.
- [x] Create responsive seawatching homepage.
- [x] Adopt main as the working branch.
- [x] Establish project documentation.
- [ ] Verify contact email address and test accessibility, performance and browser compatibility.

## Phase 2 — Field notes (next priority)

- [x] Implement a consistent observation record: date, location, start/end time, duration, weather, visibility, sea state, wind, species, counts, direction and identification confidence.
- [x] Build journal index and individual report layout.
- [x] Use versioned JSON and one structured record per watch.
- [x] Build browser-based draft editor, validation, JSON export and backup/restore.
- [ ] Enable authenticated publishing and editing of published records; preserve Git history and prevent conflicting updates.
- [ ] Publish first genuine observation report when available.

The public Admin link now directs to the protected Worker. Private archive create/read/update was verified live on 25 December. The integrated direct-entry editor has been implemented locally, with deployment and live end-to-end checks pending. The local drafts page is retained for recovery. Public publishing remains disabled, and photo/video storage is a separate upcoming stage.

## Phase 3 — Species catalogue

- [ ] Develop species index and profile template.
- [ ] Add identification features, flight behaviour, seasonal context and reliable references.
- [ ] Link actual sightings to species profiles; distinguish reference information from personal records.

## Phase 4 — Watching locations

- [ ] Develop Llangelynin and Tonfanau profiles with verified access information, photographs and viewing limitations.
- [ ] Add further locations as visited.
- [ ] Prepare for future Scottish Hebrides coverage without presenting planned visits as completed.

## Phase 5 — Data and statistics

- [ ] Calculate observation effort, species totals and passage rates from genuine records.
- [ ] Account for variable watch durations, missing data and uncertain identifications.
- [ ] Add accessible tables and visualisations when sufficient data exists.

## Phase 6 — About and ongoing maintenance

- [ ] Document project aims, observation methodology and limitations.
- [ ] Review navigation, accessibility, image optimisation and mobile usability regularly.
- [ ] Maintain historical records as the project evolves.

## Constraints

Keep hosting costs unchanged, avoid unnecessary dependencies, preserve existing assets and domain settings, and do not fabricate observations. Review this roadmap after meaningful development sessions.
