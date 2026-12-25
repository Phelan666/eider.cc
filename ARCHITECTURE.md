# Eider — technical architecture

**Reviewed:** 19 December 2026 · **Website:** [eider.cc](https://eider.cc/)  
**Public source:** [Phelan666/eider.cc](https://github.com/Phelan666/eider.cc), `main`, inspected at [86848f2](https://github.com/Phelan666/eider.cc/commit/86848f20274ccd8065ac60023989a34e28ac2c8c).

This is the technical reference for the website, private observation archive and Cloudflare integration. Read it with [README.md](README.md), [ROADMAP.md](ROADMAP.md) and [CHANGELOG.md](CHANGELOG.md). It describes architecture, not permission to publish field notes.

## Current status — 25 December 2026

The detailed technical review below is retained as the 19 December historical baseline. Since that review, the owner deployed secure archive persistence and confirmed genuine private create, retrieval and editing; both commits were independently verified. The direct-entry private journal implementation is now prepared, awaiting deployment/live verification. Public `admin.html` forwards to the protected journal, and `legacy-editor.html` retains the old browser draft recovery workflow. Private archives, tokens and publication approval remain separate from the public dataset.

```mermaid
flowchart LR
    Public["eider.cc · Admin"] --> Access["Cloudflare Access"]
    Access --> Editor["Protected single-page journal"]
    Editor --> API["Same-origin Worker API"]
    API --> Archive["Private GitHub JSON archive"]
    Public --> Journal["Public field notes"]
    Archive -. "Future explicit publication review" .-> Journal
```

Photos and videos are core requirements for the next stage. Binary object storage and public publishing remain unconfigured; the private record schema retains media references. Exact deployment and security details are maintained in the private archive documentation.

## Historical baseline — 19 December 2026

## 1. Implementation status

| Component | Status at review |
| --- | --- |
| Public website and journal | **Verified in source:** static HTML, CSS and JavaScript on `main`; GitHub Pages hosting documented; `CNAME` specifies `eider.cc`. |
| Public journal dataset | **Verified:** `data/observations.json` contains schema version 1 and an empty sessions array. |
| Browser editor | **Verified:** `admin.html` and `admin.js` implement local draft autosave, validation, export and restore. No network save, authentication or private archive integration. |
| Separate private GitHub archive | **Verified:** a private repository on `main` exists, with schema, catalogues, offline tools, Worker source and tests; no session JSON files are present. |
| Cloudflare Access and Worker settings | **Owner-reported / recorded in private deployment notes:** Access, runtime variables and restricted GitHub token configured. Live dashboard settings not independently inspected. |
| Cloudflare read-only connection check | **Verified in private source:** diagnostic with authentication and restricted GitHub GET calls. First live attempt reportedly authenticated but failed during outbound fetch; revised runtime-compatible code exists. Successful redeployment and live read are not independently verified. |
| Authenticated session persistence, private retrieval, media storage and selective public publishing | **Proposed**, not implemented by the inspected website or diagnostic. |

No live save, deployment or access-denial test was performed in this documentation review. Private identity, archive address, Worker URL and credential values are deliberately omitted from this public document. Exact operational settings and deployment instructions belong in the private archive.

## 2. System overview — current source

```mermaid
flowchart TD
    V["Public visitor"] --> P["GitHub Pages / eider.cc"]
    O["Owner's browser"] --> P
    P --> H["index.html"]
    P --> J["journal.html + journal.js"]
    J -->|GET and validate| D["data/observations.json"]
    P --> E["admin.html + admin.js"]
    E -->|Autosave| L["Browser localStorage"]
    E -->|Export / restore| B["Local JSON files"]
    R["Public website repository: main"] -->|Pages publication| P
    R --- D
    O -->|Separate diagnostic visit| A["Cloudflare Access"]
    A -->|Authenticated direct invocation| W["Cloudflare Worker: read-only check"]
    W -->|GitHub REST API GET| G["Private archive repository: main"]
    G -->|Metadata and schema/reference files| W
    W -->|Diagnostic status| O
```

The two halves are **not connected for observation entry** yet. The site's Save draft button writes to the browser, not to Cloudflare or GitHub. The separate Worker checks access to the private archive; it does not serve the website, act as a database, receive observations, or publish content. No DNS migration, mail routing change or move from GitHub Pages is required by the current approach.

## 3. Public website — actual file paths

All paths in this table are relative to the public repository root.

| Path | Responsibility |
| --- | --- |
| [index.html](index.html) | Homepage, project description, navigation, future species/data sections. |
| [style.css](style.css) | Shared site styling. |
| [journal.html](journal.html), [journal.js](journal.js) | Journal listing, station filter, published watch count and effort summary, report detail using `journal.html?id=...`. |
| [admin.html](admin.html), [admin.js](admin.js) | Publicly served journal editor; local drafts, backups, checked exports and record validation. |
| [journal-data.js](journal-data.js) | Shared schema version, reference dropdown values, constructors, duration, validation and public dataset loader. |
| [journal.css](journal.css) | Editor and journal layout. |
| [data/observations.json](data/observations.json) | Public versioned JSON dataset. |
| [CNAME](CNAME) | Custom-domain declaration: `eider.cc`. |
| [package.json](package.json), [tests/journal-data.test.mjs](tests/journal-data.test.mjs) | Node's built-in test runner and schema/compatibility regression tests. |
| `outer_heb_image1.JPG`, `Peregrine_image1.jpg` | Existing image assets. |

There is no `worker/` directory, Wrangler configuration or custom `.github/workflows/` directory at the inspected public revision. The website uses JavaScript modules and does not require a bundling step.

### Local drafts and manual publishing

```mermaid
sequenceDiagram
    actor Owner
    participant Editor as admin.html + admin.js
    participant Local as localStorage
    participant File as Downloaded JSON
    participant Repo as Public GitHub main
    participant Site as Public journal
    Owner->>Editor: Enter or change a seawatch
    Editor->>Local: Save draft snapshot
    Local-->>Editor: Local storage result
    Owner->>Editor: Check / export record
    Editor->>Editor: validateSession
    Editor-->>File: Checked single-session export
    Note over File,Repo: Manual review and deliberate merge only
    Owner->>Repo: Merge approved session into public dataset
    Repo-->>Site: Pages deployment
    Site->>Site: Fetch and validate published JSON
```

* `admin.js` uses the origin-scoped localStorage key `eider.journal.drafts.v1`. It upserts by session ID; it allows incomplete drafts, and reports storage failure instead of promising cloud persistence.
* All-draft backup format: `{"schemaVersion":1,"drafts":[...]}`. Restore adds missing IDs and keeps existing copies; it does not resolve divergent edits. Backup files are limited to 10 MiB on restore.
* Checked-record export format: `{"schemaVersion":1,"sessions":[...]}` with one validated session. The export is a download, not an upload. Never replace the complete public dataset with a single session export.
* `journal-data.js` uses `fetch` with `cache: "no-cache"` for the public JSON, and rejects invalid datasets or duplicate session IDs. `journal.js` builds reports from that dataset; no private data is read.

## 4. Private archive — separate from public Pages

The private archive is a file-based database in a different GitHub repository, not a branch or hidden directory in the public site. It is the intended canonical source for checked records once secure persistence is implemented. The following are source paths **in the private archive**, not paths in this repository; they describe project structure only.

| Path | Role |
| --- | --- |
| `sessions/YYYY/MM/YYYY-MM-DD-SESSION_ID.json` | Reserved layout: one checked session per JSON file; archive currently empty of session records. |
| `schemas/session-v1.schema.json` | JSON Schema Draft 2020-12 for canonical session fields. |
| `reference/locations.json`, `reference/species.json`, `reference/equipment.json`, `reference/conditions.json` | Stable reference IDs and labels for sites, taxa, equipment and conditions. |
| `SCHEMA.md` | Data contract, identity and versioning rules, media metadata and migration guidance. |
| `tools/validate.py` | Offline schema, cross-field, reference, uniqueness and path validation. |
| `tools/convert_export.py` | Offline converter for one checked legacy editor export; prints canonical JSON without uploading. |
| `worker/connection-check.mjs`, `worker/README.md` | Read-only diagnostic module and private deployment instructions. |
| `tests/connection-check.test.mjs`, `tests/test_archive.py` | Mocked Worker connectivity/security and archive validation tests. |

Two version-1 formats coexist; do not confuse them:

| Concept | Browser/public legacy format | Canonical private archive |
| --- | --- | --- |
| Envelope/version | `schemaVersion: 1`; arrays of drafts or sessions | Each file has `schema_version: 1` |
| Identity | `id` | `session_id`; stable sighting and media IDs |
| Site | `station` string | `location` object with reference ID or null and supplied label |
| Time | `date`, `start`, `end`; calculated duration | `date`, `start_time`, `end_time`, `timezone`, `duration_minutes` |
| Conditions | Individual strings; semicolon selections | Structured conditions, equipment and scanning-sector arrays |
| Wildlife | `observations` | `sightings`, with stable IDs and distinct behaviour/direction |
| Visibility | Local-only draft or public dataset | Private `draft` or `reviewed`; neither is permission to publish |

Use the offline converter for initial checked exports, review the result and validate before archive import. Changes to dates must retain session identity and atomically move date-based files. Do not infer unknown conditions, coordinates or counts. Quiet watches can have no sightings. Same-day times are supported; midnight and clock-change edge cases need further treatment.

## 5. Cloudflare: why it exists and what it does

GitHub Pages supplies static files to browsers. It cannot run this project's trusted server-side data-validation and credential-handling code. A Worker supplies that missing runtime without requiring a permanently managed server. Access guards direct requests to the Worker. A server-held repository token authorises outbound GitHub operations; neither the public browser code nor the website repository needs that token.

### Authentication and current read-only flow

```mermaid
sequenceDiagram
    actor Owner
    participant Access as Cloudflare Access
    participant Worker as Read-only Worker
    participant GitHub as GitHub REST API
    Owner->>Access: Open protected Worker
    Access->>Access: Verify identity and policy
    alt Not authorised
        Access-->>Owner: Login or denial
    else Authorised direct invocation
        Access->>Worker: Runtime Access context
        Worker->>Worker: Check audience and owner identity
        alt Invalid context or configuration
            Worker-->>Owner: Denial or configuration error
        else Valid identity and configuration
            Worker->>GitHub: GET repository metadata (server token)
            GitHub-->>Worker: Repository attributes
            Worker->>Worker: Verify private repository and branch
            loop Five schema/reference files
                Worker->>GitHub: GET contents at main
                GitHub-->>Worker: Encoded file data
                Worker->>Worker: Decode JSON and inspect structure
            end
            Worker-->>Owner: Sanitised diagnostic status
        end
    end
```

Verified in `worker/connection-check.mjs`:

* Checks the trusted Cloudflare runtime `ctx.access`, the configured application audience (`ACCESS_AUD`), and the authorised owner identity; does not trust arbitrary browser identity headers. Missing/mismatched authentication fails before GitHub calls.
* Accepts authenticated GET requests only, on `/` and `/health`; unsupported methods/paths are rejected. No session list, retrieval, create, update, delete or publication API exists.
* Retrieves `GITHUB_TOKEN` from runtime environment (configured as a Secret, not hard-coded). Outbound calls use a bearer token and the designated GitHub API host.
* Calls `GET /repos/{owner}/{private-repo}` and `GET /repos/{owner}/{private-repo}/contents/{path}?ref=main` for the five schema/reference JSON documents. Verifies repository identity, privacy, default branch and archival state; decodes base64 UTF-8 contents and checks expected schema/reference structure.
* Blocks redirects and uses a receiver-preserving runtime fetch. Returns fixed error/status messages without raw GitHub responses, token or private file contents. Sends private/no-store cache headers and restrictive browser security headers.
* Returns a diagnostic HTML page, not a JSON record API. HTTP 200 indicates successful checks; 503 indicates a check/configuration failure. The diagnostic shows no records and does not test write permissions.

There are two independent trust relationships: **owner to Cloudflare** (Access login, policy and audience/identity checks), and **Worker to GitHub** (server credential). Cloudflare does not store the observation archive. The token's documented intended scope is the private archive only, Contents read/write and Metadata read-only; actual dashboard scope/expiry must be checked by the owner. The diagnostic uses read operations only. Keep the chosen renewal date in a private calendar/operational checklist; rotate before expiry and revoke a compromised token.

Official reference: [Cloudflare Worker Access and invocation context](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [GitHub REST repository contents](https://docs.github.com/en/rest/repos/contents).

**Important:** Cloudflare documents that the runtime Access context is specific to an authenticated direct invocation. Re-evaluate authentication if introducing service bindings, static asset routing or other invocation paths. Never treat CORS, a hidden URL or a robots directive as authentication.

## 6. Proposed persistence and publishing architecture

The following is a design direction, **not an implemented API**. No route names are committed for these future operations.

```mermaid
flowchart TD
    B["Owner: private editor"] --> A["Cloudflare Access"]
    A --> W["Authenticated Worker API"]
    W --> V["Server-side schema and reference validation"]
    V --> C["Revision and duplicate-ID checks"]
    C -->|Read / create / update| G["Private canonical Git archive"]
    G -->|Commit result / revision| W
    W -->|Confirmed save or error| B
    G --> R["Explicit publication review"]
    R --> S["Allowlisted public projection"]
    S --> P["Public data/observations.json"]
    P --> J["GitHub Pages public journal"]
    M["Proposed private media storage"] -.->|Stable object references| G
```

Recommended first implementation:

1. Serve the future private editor behind Access on a protected origin, or design and test explicit credentialed cross-origin integration. Same-origin protected hosting is simpler; the existing public site's browser storage does not transfer automatically to another origin.
2. Authenticate and authorise every read/write; allow only documented methods and payload shapes. Never accept arbitrary repository paths, token values or URLs from the client.
3. Validate canonical JSON server-side, including the cross-record constraints enforced by offline tools. Resolve file paths from validated session dates/IDs.
4. Use the GitHub Contents API for a proposed single-file create/update: obtain the current blob SHA, submit the base64-encoded canonical JSON with a commit message and branch, and include the SHA for updates. Reject stale revisions and duplicate creates rather than silently overwriting. Date corrections spanning two files need a single atomic Git tree/commit strategy, or a separately reviewed migration procedure.
5. Confirm successful GitHub commit before reporting a cloud save. Return a revision to the editor; preserve the user's local draft on error, expiry, conflict or outage. Test subsequent reads and stale-write rejection.
6. Require explicit publication approval. Generate a separately validated public projection matching the legacy public schema; omit unapproved notes, sensitive wildlife locations and private media. Review the diff before committing.
7. Introduce media only if approved. Metadata is already reserved in canonical records; private object storage (such as R2), uploads, object authorisation and media backup are future work, not part of the current journal.

Private content must never be temporarily committed to the public repository, including in its Git history. Do not use the private archive as a public Pages source.

## 7. Deployment and development

```mermaid
flowchart LR
    subgraph Public["Public website"]
        C["Focused commit to main"] --> P["GitHub Pages publication"] --> E["eider.cc"]
    end
    subgraph Private["Private backend"]
        S["Private Worker source"] --> T["Mocked tests"] --> M["Owner: dashboard paste and Deploy"] --> W["Production Worker"]
        A["Access policy + runtime settings"] --> W
        G["Private archive commits"] --> R["GitHub data availability"]
    end
```

### Website

Work directly on `main` as requested; preserve domain settings and existing assets. This repository has no checked-in custom deployment workflow, so do not assume a custom GitHub Actions YAML or build pipeline exists. The documented host is GitHub Pages; verify its configured publishing source in Settings → Pages and the actual deployment run/live pages after changes. A push may initiate Pages deployment depending on configured source. No Pages deployment result was established for the inspected commit.

Local verification:

```sh
npm test
python -m http.server 8000
```

Open the local HTTP site and test navigation, field entry, dates, draft/export/restore, empty journal and individual reports with non-production test data.

### Worker and archive

The private Worker module is manually deployed. There is no automated Worker deployment in the inspected source. Follow its private `worker/README.md`: keep Access applied to all traffic, confirm production secret and audience text variable, copy the reviewed module into the Cloudflare editor and deploy. Do not put secret values into code, Git history or screenshots. Verify production and preview access restrictions separately.

From a local checkout of the private archive:

```sh
node --test tests/connection-check.test.mjs
python -m pip install -r requirements-dev.txt
python tools/validate.py
python -m unittest discover -s tests -v
```

These are existing test commands, not results from this documentation review. Mocked tests cannot prove a live Access policy, deployed source version, token scope or GitHub connectivity.

## 8. Security and operational limitations

| Risk | Recommended control |
| --- | --- |
| Public editor mistaken for private admin | `admin.html` is a public static page with no login; a noindex directive is not protection. Keep private data out of public files and avoid sensitive notes on shared devices. |
| Browser autosave lost or exposed | Local storage is unencrypted, origin/profile-specific and may be cleared or blocked. Download independent backups; avoid simultaneous edits in different tabs or profiles. |
| Public repository/history disclosure | Only approved public projections belong here. Never commit credentials or raw private sessions, even temporarily. |
| Token or Access misconfiguration | Least privilege; verify private repo scope, all production/preview URLs and owner-only identity. Rotate credentials, enable account MFA and keep recovery codes secure. |
| Future cross-origin writes | Prefer same-origin protected UI; otherwise use an exact origin allowlist and appropriate credentials/CSRF controls. Authenticate irrespective of CORS. |
| Invalid data / lost update | Server-side validation, stable IDs, revision checks and clear conflict/error handling; avoid trusting browser validation alone. |
| GitHub or Cloudflare unavailable | Existing archive should remain intact during temporary service failures; retain local export/draft and retry safely. Do not treat failed saves as committed. |
| Archive growth or media | Small text records suit Git; monitor API/file limits and repository size. Keep large binary objects separate, and back up separately. |

## 9. Backup and recovery

Git history gives valuable recovery from ordinary mistaken edits but is not protection against account loss, repository deletion, history rewriting or compromised credentials.

* **Now:** after every seawatch, Download all drafts from the editor. Keep a dated JSON file outside the browser and verify it is readable. Keep checked exports separate from complete draft backups; retain original field notes.
* **Private archive:** periodically make an authenticated clone or mirror of the entire private repository, including Git history; fetch updates regularly. Keep an encrypted independent copy on a second storage location (ideally also an off-site copy). Do not publish it or sync it into a publicly accessible folder.
* **Public site:** maintain a separate local Git clone, including the public dataset, documentation and history.
* **Configuration:** retain private deployment instructions, Worker source and a secure record of Access settings and credential renewal. Store secrets/recovery codes separately in a password manager, not alongside Git backups.
* **Restore drill:** periodically open a downloaded backup using a separate browser profile (restore keeps existing IDs), inspect a restored record, validate a private archive copy offline and compare session IDs/counts against the expected archive. Future media backups should include objects, stable IDs and checksums; recovery must verify both files and references.
* **Incident response:** stop writes when integrity is uncertain, preserve local exports, inspect the last known good revision, restore without rewriting shared history where practical, rotate exposed secrets, and verify private/public boundaries before restarting.

## 10. Next development gate

- [ ] Confirm the revised Worker module is deployed; check successful authenticated read and ensure unauthenticated/incorrect identity requests are denied on every relevant endpoint and preview.
- [ ] Confirm repository remains private, token least-privileged and expiry recorded; verify no credentials or actual private session data enter the public repo.
- [ ] Run public and private regression tests; verify the online Pages deployment and current local editor behaviour.
- [ ] Design protected editor origin and private API; migrate or import checked local exports deliberately.
- [ ] Test genuine-record create, read-after-reload, update, revision conflict, invalid payload and failure recovery before treating GitHub as the primary archive.
- [ ] Introduce explicit, sanitised publication only after private storage and backups are reliable.

This document is descriptive. It makes no application, routing, permissions, credentials, archive data or deployment configuration changes.
