# Changelog

Record meaningful website and project changes in reverse chronological order. Use ISO dates and distinguish added, changed, fixed and removed items. Git commit history provides the detailed technical record.

## 2026-12-25 — Private admin gateway

- Added Admin navigation to the homepage and public journal; the former local editor URL now forwards to the authenticated Worker.
- Retained the legacy local draft editor at a recovery-only path on the same origin (identical storage key and script). No automatic draft migration.
- Direct-entry private Worker editor implemented in the separate private repository, pending owner deployment and live verification. Public dataset and publication settings unchanged.

## 2026-12-16

### Added
- Standard tide and weather dropdowns plus multi-select equipment and scanning-sector checklists, with an Other option and custom details. Existing schema-version 1 drafts and reports retain compatibility.
- Journal editor location dropdown: Llangelynin, Tonfanau, a provisional Outer Hebrides location and an Other location option. Existing custom locations remain editable; new watches retain the local-date default and native calendar picker.
- Public field-notes journal with station filtering, effort summary and individual watch reports.
- Local observation editor: session and conditions fields, repeatable sightings, species suggestions, identification confidence, individual record validation, draft autosave, delete, backup and restore.
- Versioned JSON dataset and shared validation; no fabricated observations.
- Homepage links to journal and editor, consistent responsive styling and automated schema tests.

### Known limitations
- Editor uses local browser storage only; authentication and direct GitHub publishing are intentionally deferred. Back up drafts regularly. The public journal is empty until genuine records are published.
- Same-day watch times supported; overnight watches would require a schema extension.

## 2026-12-15

### Added
- Responsive seawatching homepage, with project introduction, field notes, species catalogue, data and watching-location sections.
- Shared stylesheet and keyboard navigation support.
- Project README, development roadmap and changelog.

### Changed
- Replaced the original landing page with the new Eider homepage.
- Promoted the development branch changes to main; main is now the agreed working branch.

### Preserved
- Existing custom domain configuration and original photographs.
- GitHub Pages hosting and repository history.

### Known limitations
- Field notes, species catalogue and statistics are introductory placeholders; no observation records have been published as part of this update.
- Contact email address has not been verified.
- Homepage was positively reviewed by the project owner; formal browser, accessibility and performance testing remains outstanding.

Homepage promotion commit: [32f9104](https://github.com/Phelan666/eider.cc/commit/32f910464c9b17af6732459ffd96d01878f9252f).
