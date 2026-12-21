# PacEdu Stage 1153 — storage mutation and recovery caller census

Audit base: `main` at `016ca8ec7f1c329a1e14c11b56562585629702f9`.
Repair branch at start: `99d3e48a9417fd67311014e089164c0c01fcd151`.
Scope: source-level search and targeted file review; no runtime learner data accessed.

## Search inventory (GitHub code search, pinned to audit base)

- Recursive repository tree: 867 entries; 592 JavaScript/TypeScript/HTML-family source files.
- `localStorage.setItem`: 128 matching code-search results (files may contain multiple calls; this is not a call count).
- `localStorage.removeItem`: 42 matching results.
- `sessionStorage.setItem`: 14 matching results.
- `caches.delete`: 3 matching results.
- `indexedDB.open`: 0 exact matches.
- Combined `exportBackup restoreBackup exportData migration` query: 0 matches; this does not exclude differently named APIs or code split across files.

Code search is lexical and may miss aliases, wrapper functions, computed property access, generated/inline code, indirect calls and dynamic key construction. Therefore this is an expanded but still non-exhaustive census.

## Newly inspected owners and safety findings

### Prototype reset
`src/js/pacificEducationPrototypeTestSessionReset.js`:
- Removes explicit progress keys including `pacificEducationSelectedStudentId`, `pacificEducationSelectedClassId` and `pacificEducationPrototypeClassRosters`.
- Removes a separate list of local prototype test-evidence keys.
- Removes `pacificEducationOfflineProgressQueue` and calls `PacificEducationOfflineRuntime.clearQueue()`.
- Deletes matching prototype Cache API entries and unregisters service workers scoped to the PacEdu path.
- Calls `PacificEducationCore.resetPrototypeProgress()` before the key/cache cleanup.
- The UI labels this as a prototype test-session reset, but the explicit deletion of a class roster and offline queue means this must never be treated as a general learner-data recovery operation. Require an independently reviewed preservation/authorization boundary before any production exposure.

### Offline queue
`src/js/pacificEducationOfflineRuntime.js`:
- Stores lesson progress metadata in localStorage under `pacificEducationOfflineProgressQueue`.
- Malformed JSON is converted to an empty array by the read helper.
- Queue writes replace the whole serialized array; no compare-and-swap or durable server acknowledgement is implemented in this module.
- `clearQueue()` writes an empty array.
- Do not use this prototype queue as production evidence storage or as a migration source without a verified preservation/export procedure.

### Owner prototype test sessions
`src/js/pacificEducationOwnerPrototypeTestSession.js`:
- Uses `pacificEducationOwnerPrototypeTestSessions`.
- Save keeps only the last 50 sessions; clear removes the key.
- This is owner test evidence, not learner evidence or a general backup.

### Institution profile
`src/js/pacificEducationInstitutionSetup.js`:
- Stores `pacificEducationInstitutionProfileV1`.
- Parse failure silently retains defaults; save failure is swallowed.
- It also propagates institution configuration into CountryConfig, so reconciliation must include the downstream country/curriculum keys and not just the profile key.

### Payment links
`src/js/pacificEducationPaymentLinks.js`:
- Stores `pacificEducationPaymentLinksV1` in localStorage.
- Invalid/malformed/empty values fall back to default link definitions.
- This is a local link-configuration registry, not authoritative payment transactions, receipts, refunds or settlement records.

### Camera evidence
`src/js/pacificEducationCameraEvidence.js`:
- Uses `pacificEducationActivityResponses` for evidence records.
- Photo payloads are compressed data URLs and written with response metadata.
- Its comments identify device-local storage and the absence of secure cross-device delivery; the response key is shared with other learner/teacher flows.

## Export / restore / migration reconciliation

The search did not identify a general runtime `exportBackup`, `restoreBackup`, or migration entry point in the pinned main source. The previously reviewed curriculum `exportData()` and owner test-page snapshots are narrow, domain-specific paths. The isolated repair-branch IndexedDB adapter is test infrastructure only and is not imported by runtime code.

No single verified whole-PacEdu export/restore caller currently covers identity, school, country, payment, learner responses, photo/audio blobs, teacher/guardian decisions, assessment marks, audit history and all cross-record relationships. Do not describe the current system as having complete backup/restore.

## Recovery tests and remaining gaps

The repair branch's synthetic IndexedDB tests cover transaction abort, rollback after close/reopen, interrupted migration rollback and resumed migration in an isolated synthetic database. These are useful transaction-level safeguards, not proof of recovery for the existing localStorage-based runtime.

Remaining before this gate can pass:
1. AST-aware scan and manual review of all 592 source files, including inline HTML, wrappers, aliases and computed keys.
2. Enumerate every read, write, remove, clear, reset, cache deletion and service-worker unregister caller; classify data vs pointer/session vs cache.
3. Build a key-to-owner-to-consumer matrix for identity, institution, country, payment, school, teacher approval, learner evidence, media, review, assessment, curriculum and release records.
4. Reconcile all domain exports and owner-test snapshots with the complete preservation inventory; identify missing records and media linkage.
5. Specify and test a versioned migration journal, idempotent resume, source checksum, backup-before-write, reopen verification and rollback without destructive reset shortcuts.
6. Only after independent review, design runtime integration behind a guarded feature flag and test on synthetic fixtures.

## Safety boundary

No real learner submissions, photographs, audio, marks, approvals or review history were read or changed. No reset, deletion, expiry, eviction, retention cap, migration or Firebase activation was applied to live data. No APK change, merge or deployment was made. Main remains pinned at `016ca8ec7f1c329a1e14c11b56562585629702f9`; production remains blocked.
