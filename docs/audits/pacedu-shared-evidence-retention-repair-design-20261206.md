# PacEdu shared learner evidence retention — repair design

**Status:** Audit/design only. No runtime changes authorized by this document.  
**Scope:** Synthetic evidence only; controlled pilot; no production, Firebase, APK, Pages, or learner-record operations.

## Confirmed storage paths on `main`

| Component | Store / behavior | Confirmed risk |
|---|---|---|
| `pacificEducationLearnerActivityRuntime.js` | Appends to `pacificEducationActivityResponses`, then rewrites `items.slice(-500)` | Drops oldest learner responses and any photos in the shared array. Its parse catch silently starts with an empty array. |
| Same runtime | Appends audio to `pacificEducationHomeSubmissions`, then rewrites `home.slice(-100)` | Drops older audio/special-education submissions; parse failure can overwrite from an empty list. |
| `pacificEducationRoleActivityPacks.js` | Appends learner submission to `pacificEducationActivityResponses`, then rewrites `reviewRows.slice(-500)` | Drops older shared evidence. Non-array input is replaced with an empty array. The learner activity record is saved separately before this review-queue operation, so the UI must not imply the queue update succeeded when it did not. |
| `pacificEducationTeacherQuickManualAnswer.js` | Appends teacher-entered response, then rewrites `responses.slice(-500)` | Can drop older learner responses/photos; its generic read fallback can hide malformed data. |
| `pacificEducationTeacherReviewQueue.js` | Shared `write(k,v)` rewrites `v.slice(-500)`; read returns empty array for malformed/wrong-shape data | A routine review-status update can delete old evidence; malformed storage can be mistaken for an empty queue. |
| `pacificEducationCameraEvidence.js` | Reads shared array, appends photo record, writes full array | No explicit 500 cap in this writer, but its read helper silently returns an empty array on malformed data. Other writers can later truncate its photo records. |
| Teacher review queue audio view | Reads `pacificEducationHomeSubmissions` | Audio records are independently capped by the learner runtime; they are not covered by the shared text/photo array guard. |

## Safety invariants required before implementation

1. **No silent loss:** no writer may silently discard older response, photo, audio, or review evidence because of a fixed last-N slice.
2. **Fail closed:** distinguish missing key, valid empty collection, valid collection, malformed JSON, wrong top-level shape, read exception, and write/quota exception. For malformed or inaccessible data, do not append, review, clear, replace, or report an empty queue as if it were valid.
3. **Preserve raw source:** malformed stored bytes must remain unchanged until an explicitly designed, access-controlled recovery/export path is approved. Do not copy large payloads to another localStorage key as an improvised backup.
4. **Review is an update, not replacement:** marking a record must update only that record and retain all other records, including photos and audio references.
5. **No hidden retention ceiling:** UI pagination (for example, latest 25 visible rows) must be read-only and must never mutate the stored evidence collection.
6. **Quota/interruption transparency:** if a write fails, preserve the pre-write value, show a clear failure state, and never claim that evidence was saved or submitted.
7. **Separate evidence classes:** text responses, photo evidence, and audio/special-education submissions must each retain identity, class, subject, term, day, review status, and timestamps as applicable. A separate store still needs an explicit retention policy.
8. **No premature archive/delete:** archive, export, purge, expiry, compression, and retention-period rules require owner approval and a recovery plan before implementation.

## Proposed repair sequence

### Phase A — test the real storage boundaries using synthetic data only

- Execute the actual writer/read/review functions in an isolated browser-like harness with an in-memory Storage implementation; do not use a real browser profile or device storage.
- Seed 501+ synthetic records, including an oldest text response, oldest photo marker, pending review item, and audio submission. Exercise each writer and review operation; assert every seeded record remains available and unchanged except the intended record's review fields.
- Inject malformed JSON, non-array JSON, read exceptions, quota exceptions, and simulated interrupted writes. Assert the raw pre-existing value is not replaced and the UI reports an explicit recovery/error state.
- Assert display pagination (latest 25) does not change stored data.
- Include cross-writer sequence tests: photo submit → learner response → manual answer → role pack submission → teacher review update; verify all evidence survives.
- Keep source-level tripwires as supplemental checks, not as the primary proof.

### Phase B — select a storage architecture (owner decision required)

Evaluate a transactional IndexedDB evidence repository with versioned schema and atomic transactions against the current localStorage design. Any migration must:
- preserve the original localStorage value byte-for-byte until a verified copy and integrity check complete;
- be idempotent and interruption-safe;
- detect quota and transaction failures without deleting the source;
- provide a recovery/export path and explicit user/teacher messaging;
- avoid uploading evidence or changing Firebase/backend behavior.

If IndexedDB migration cannot be made demonstrably recoverable, do not migrate. Keep the pilot blocked from claiming durable shared evidence retention.

### Phase C — implementation and gates

Only after the owner chooses and approves the architecture and retention policy:
- implement one shared repository API for all five components and both evidence stores;
- make every caller handle structured read/write outcomes rather than substituting empty arrays;
- remove fixed last-N persistence truncation while retaining UI-only pagination;
- add actual-function synthetic tests and storage-failure tests;
- rerun Offline Sync Regression, Guardian Main Control, Cross-Device Browser Tests, CodeQL, Protected Voice Lock, Feature Preservation, and all required repository gates.

## Explicit non-goals

- No real learner records, local browser storage, device profile, or production data inspection.
- No Firebase writes, schema/security-rule changes, sync service, cloud upload, or cross-device delivery.
- No APK build/replacement, Pages deployment/publication, production release, or changes to learner-facing runtime in this audit branch.
- No archive/delete/expiry behavior and no bypassing failing CI checks.

## Current decision

Keep PR #420 as a draft test-only gate. Its failures correctly expose existing retention hazards. Do not merge it as a passing implementation, and do not modify runtime writers until the owner approves a concrete retention and recovery policy.

## Owner decision — 2026-12-06

**Approved target architecture:** transactional IndexedDB evidence repository.

The approval is limited to the architecture and the safeguards below; it does not authorize an immediate runtime migration, production deployment, or deletion of any existing store.

1. Keep the existing localStorage source values byte-for-byte unchanged until the IndexedDB copy has completed, been read back, and passed record-count plus per-record integrity verification.
2. Migration must be idempotent and interruption-safe. A retry must not duplicate records or overwrite a verified newer copy.
3. Do not remove, clear, compact, archive, expire, or purge the original localStorage values as part of migration. Any later source cleanup requires separate explicit approval.
4. No automatic retention expiry or fixed last-N cap. If IndexedDB quota or transaction errors occur, stop the write, preserve the pre-write state, and show a clear unsaved/error result.
5. Keep all evidence on-device. This approval does not authorize Firebase, cloud sync, uploads, APK replacement, Pages deployment, or production release.
6. Continue with Phase A synthetic tests against the actual writer/read/review boundaries before implementation. Tests must use an isolated in-memory storage/browser harness and synthetic records only.
7. Retention duration, export permissions, and any eventual archive/purge process remain unapproved and must be decided separately. Until then, preserve evidence and do not automate deletion.

**Current gate:** Phase A testing only. Runtime source remains unchanged.
