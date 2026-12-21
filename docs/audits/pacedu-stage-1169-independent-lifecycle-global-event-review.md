# PacEdu Stage 1169 — independent lifecycle, global-owner and event review

**Status: PARTIAL REVIEW — NOT SIGNED OFF. Transactional adapter remains PAUSED.**

## Scope and evidence

- Repository: `terubea82-eng/Pacific-education-`
- Repair branch: `pacedu-calendar-storage-repair-1162`
- Main baseline rechecked: `73eb6ca93f742e6782016c3a2bbcd677893454ee`
- Stage 1168 workflow run: [50858988797](https://github.com/terubea82-eng/Pacific-education-/actions/runs/50858988797)
- Workflow head commit: `be55f5f34e14478d9d4e56a57f09400d77cc1059`
- Stage 1168 matrix artifact: [17461863986](https://github.com/terubea82-eng/Pacific-education-/actions/runs/50858988797/artifacts/17461863986)
- Review used the generated JSON/CSV and inspected source for reset, offline queue, Core state, camera evidence, home submissions, identity, Guardian and national calendar examples.
- This is static source review only. No browser storage, IndexedDB, Firebase, live learner evidence, production database or APK was accessed or changed.

## Independent review totals

| Item | Result |
|---|---:|
| Lifecycle matrix rows | 530 |
| Distinct key labels | 223 |
| Files represented | 175 |
| Rows with same-file lifecycle candidate | 97 |
| Rows without same-file lifecycle candidate | 433 |
| Global-owner candidate rows | 583 |
| Distinct global property names | 449 |
| Global rows in tests | 46 |
| Global rows in application source | 537 |
| Lifecycle candidate records | 82 |
| One-sided application event relationships | 89 |
| Dispatch-only application events | 81 |
| Listener-only application events | 8 |

The 97/433 split is only a same-file measure. It is not a cross-file lifecycle determination. The generated matrix attaches file-local lifecycle names; it does not yet link every storage key to reset, export, backup, restore and migration implementations in other files. The 433 rows must not be interpreted as proven missing lifecycle functions.

## Lifecycle scanner gap

The current lifecycle candidate recognizer detects a limited name set (including `reset`, `restore`, `clearAll`, `clearQueue`, `clearCalendar` and selected export names). It does not recognize important names such as `resetPrototypeProgress` and `resetPrototypeState` in `js/pacificEducationCore.js`. Those functions were independently inspected and are real state-reset operations. This proves that the 82-candidate list is not a complete lifecycle inventory.

The test-session reset in `src/js/pacificEducationPrototypeTestSessionReset.js`:
- calls Core's `resetPrototypeProgress()`;
- removes its explicit progress and test-evidence key arrays;
- clears `pacificEducationOfflineProgressQueue`;
- clears matching prototype caches/service-worker registrations;
- deliberately preserves curriculum and production-gate records.

The reset does not directly clear the learner evidence stores `pacificEducationActivityResponses` or `pacificEducationHomeSubmissions`. Given the preservation requirement, these must be classified as protected evidence unless an explicitly approved retention/reset policy says otherwise; they must not be silently added to a destructive reset list.

## Representative key-by-key findings

| Key / store | Source evidence | Lifecycle classification at this checkpoint |
|---|---|---|
| `pacificEducationActivityResponses` | Read/write consumers include camera evidence, learner activity runtime, role activity packs and teacher review; teacher workspace and dashboard also read it. | **PRESERVE / unresolved full lifecycle.** No direct reset/export/backup/restore path verified. Do not clear as prototype progress. |
| `pacificEducationHomeSubmissions` | Read/write in home submission, assessments, learner runtime and teacher review queue. | **PRESERVE / unresolved full lifecycle.** The home submission writer retains only the last 100 entries; this is a potential evidence-loss cap requiring separate repair review. |
| `pacificEducationOfflineProgressQueue` | Offline runtime reads/writes; `clearQueue()` exists; test-session reset removes and clears it. | **RESET PATH FOUND; recovery unresolved.** Malformed JSON is read as an empty queue, so a later write can replace unreadable queued content. |
| `pacificEducationCoreState` | Core reads/writes a single state document. `resetPrototypeProgress()` preserves identity/workspace/student/curriculum and resets progress; `resetPrototypeState()` resets to defaults. | **RESET PATH FOUND; corruption recovery unresolved.** A malformed state read falls back to defaults in memory. Neither reset name is captured by the present lifecycle candidate recognizer. |
| `pacificEducationNationalCalendarV2` and `pacificEducationNationalCalendarVersionV2` | Canonical calendar engine reads/writes and `clearCalendar()` removes both. | **CLEAR PATH FOUND; backup/restore/migration not verified.** Writes are separate localStorage operations, not one atomic commit. |
| `pacificEducationNationalCalendarAuditV2` and `pacificEducationNationalCalendarSourcesV2` | Calendar engine reads/writes audit/source records. `clearCalendar()` retains them. | **PRESERVE ON CLEAR; export/backup/restore/migration not verified.** |
| `pacificEducationTermBaselineAssessments` | Read/write in baseline assessment module; writer retains last 500. | **PRESERVE / unresolved full lifecycle.** The 500-record cap needs explicit evidence-retention review. |
| `pacificEducationTermExaminationMarksV1`, `pacificEducationAbilityReviewRecordsV1`, `pacificEducationBlindAttemptAuditV1` | Read/write evidence stores identified in their source modules. | **PRESERVE / unresolved full lifecycle.** No complete backup/restore/migration path verified in this review. |
| `pacificEducationAccountIdentity`, `pacificEducationIdentityIntegrityV1`, `pacificEducationPaymentLinksV1`, Guardian review stores | Read/write owner modules identified; no complete lifecycle mapping established here. | **PRESERVE / unresolved full lifecycle.** Identity, payment and Guardian records must not be treated as resettable progress. |

These are representative reviewed stores, not a claim that all 223 distinct key labels have been semantically classified.

## Global-owner review

The 583 rows collapse to 449 distinct property names. The scanner currently records assignments matching `window.property = ...`; it does not establish a complete read/reference graph or prove ownership for aliases, bracket notation, `globalThis`, `self`, indirect assignment, or dynamic loaders. Forty-six rows originate in test files. The remaining 537 rows are application-source assignments, but that count alone does not distinguish canonical API owners, compatibility aliases, mutable globals, repeated assignment, or consumers.

**Classification: global owner census incomplete; no ownership sign-off.**

## One-sided application events

The event matrix contains 89 one-sided application custom-event relationships:
- 81 have in-repository dispatch evidence but no in-repository listener found.
- 8 have in-repository listener evidence but no in-repository dispatcher found.

Source inspection confirms several generic dispatch wrappers:
- Core emits `pacificEducation:<name>` events from its `emit(name, payload)` API; the parser resolves call sites, but the one-sided events still need explicit consumer/contract review.
- Emergency recovery uses a generic `dispatchEvent(eventName, detail)` wrapper.
- Secure-link authorization uses a generic named-event dispatcher.
- The eight listener-only names include `pacedu:country-selected`, several dashboard refresh/completion names, a curriculum readiness name, a pilot-role name and the native `unhandledrejection` event.

A dispatch-only event is not automatically a defect: it may be a public notification consumed outside the repository. A listener-only event is not automatically dead: it may be produced by an external script or a dynamic mechanism. However, none of the 89 application-event boundaries is accepted as intentional without a source contract or an explicit external integration reference.

**Classification: all 89 relationships remain unresolved at the producer/consumer boundary.**

## Required completion before sign-off

1. Expand lifecycle recognition to include `resetPrototype*`, all reset/clear/export/backup/restore/import/migration naming variants, event-driven reset calls and indirect wrappers.
2. Build a true cross-file key graph: every storage key → every reader/writer → every reset/clear path → export/backup → restore/import → migration path, with explicit PRESERVE/NOT-APPLICABLE/NOT-FOUND classifications and source-line evidence.
3. Reconcile all 449 global property names against assignments, declarations, aliases, dynamic loaders and all direct/indirect consumers; separate canonical owners from compatibility aliases and test fixtures.
4. Classify each of the 89 one-sided application events as documented external contract, intentional producer-only notification, missing in-repository producer/consumer, or unresolved; retain source references for both sides.
5. Run a second independent review against source, not merely JSON/CSV self-consistency. Publish unresolved rows and exceptions explicitly.
6. Only after independent semantic sign-off may the transactional adapter be reconsidered. No live-data adapter or migration is authorized by this report.

## Gate

- Parser-backed scanner and 27 regression tests: **PASS** (Stage 1168 workflow).
- Artifact structural/source-reference checker: **PASS** (Stage 1168 workflow).
- Complete 530-row semantic lifecycle review: **NOT COMPLETE**.
- Global-owner reconciliation: **NOT COMPLETE**.
- 89 one-sided event boundary review: **NOT COMPLETE**.
- Matrix semantic sign-off: **NOT GRANTED**.
- Transactional adapter: **PAUSED**.
- Live learner data touched: **NO**.
- Production release: **BLOCKED**.
