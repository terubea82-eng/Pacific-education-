# PacEdu evidence identity and concurrent-write risk checkpoint — Stage 1162

Baseline main: `016ca8ec7f1c329a1e14c11b56562585629702f9`.
Repair branch: `repair/stage-1157-owner-approved-evidence-retention`.
Prior checkpoint commit: `74087fd668c7a2ca111eaa40550d79f2b0f426c8`.

## CI recheck

At the start of this checkpoint, Stage 1161 checks showed Protect, read-only technician/security, protected-feature verification and validate passed; CodeQL was still in progress. This checkpoint makes no claim about CodeQL until its final status is rechecked.

## Additional source-level risks established

### 1. Learner activity response identity is not unique enough

`src/js/pacificEducationLearnerActivityRuntime.js` creates a response object with `type`, `activityId`, `studentId`, `classId`, `day`, response text/audio, subject, term and review status, but the inspected save path does not assign a unique `responseId`. Its `activityId` is based on type and day, so it identifies an activity slot, not a particular learner attempt. Repeated attempts can therefore be difficult to target safely for review or idempotent retry.

The same function reads malformed JSON as an empty list and writes `items.slice(-500)`; its audio companion reads malformed JSON as empty and writes `home.slice(-100)`. A parse failure can therefore lead to replacement of unreadable raw evidence.

### 2. Teacher review uses an array index as the mutation target

`src/js/pacificEducationTeacherReviewQueue.js`:
- renders the queue and attaches approve/needs-practice buttons using the current array index;
- `review(index,status)` rereads the store, updates `a[index]`, and writes the last 500 rows;
- it does not resolve a stable response ID and verify the row identity/version at mutation time.

If another tab or writer appends/reorders/changes the list between render and click, an index can refer to a different record. This is a stale-index/concurrent mutation hazard. The UI also renders the latest 25 pending items, which is a display limit and must not become a persistence limit.

### 3. Camera and teacher-entered response IDs are timestamp-only

- `pacificEducationCameraEvidence.js` sets `responseId: "photo-evidence-" + Date.now()`.
- `pacificEducationTeacherQuickManualAnswer.js` sets `responseId: "teacher-manual-" + Date.now()`.
- `pacificEducationRoleActivityPacks.js` uses timestamp plus Math.random suffix for its `pe-response-` IDs, but has no demonstrated collision-proof or retry-idempotent contract.

These are not a shared identity scheme. A repair needs immutable globally unique submission IDs, explicit parent/attempt linkage, and idempotency keys generated before persistence; do not generate a new identity on each retry.

### 4. Role activity progress is not learner-scoped

`pacificEducationRoleActivityPacks.js` writes `pacificEducationStudentDailyActivityProgressV1` under key `day:subject`, with no learner ID, class ID, term, school year or calendar version in the key. Two learners/classes using the same browser can collide and overwrite the same progress entry. This state must not be used as authoritative completion evidence until its scope and identity are corrected through an approved compatibility design.

### 5. Multi-key evidence commit can be partial

The role activity save path first persists role activity records, then separately appends a teacher-review row to `pacificEducationActivityResponses`, then separately updates daily progress. Failures are caught or reported at different points. These are not one atomic commit; a saved learner response can exist without a corresponding review row or progress event. Recovery needs an operation journal/outbox and idempotent replay, not an assumption that all three writes succeeded together.

### 6. Formal assessment and daily audio paths remain distinct

- Daily activity audio is written by the learner runtime to `pacificEducationHomeSubmissions`, using a timestamp ID and last-100 slice.
- Formal assessment audio is written by `src/js/assessments.js`, also with a timestamp-derived ID and last-100 slice. Its optional Firebase submission promise is only attempted when the integration exists; errors are logged as deferred sync. This is not a durable server acknowledgement.
- Baseline audio is embedded in term baseline answers. Baseline `save()` replaces the same learner/level/term record and caps at 500. Under the owner's no-expiry decision, that replacement behavior cannot discard the previous audio-bearing baseline record.

These streams need separate evidence types and acknowledgement/review workflows, while sharing a durable evidence envelope and archive/recovery contract.

### 7. Evidence-based ability currently deduplicates by activity slot

`pacificEducationEvidenceBasedAbility.js` groups teacher-marked responses by `activityId` (or day/type fallback) and keeps one record per activity key. This is appropriate only if the product policy is one canonical attempt per activity or if an explicit attempt-selection rule exists. It must not silently erase the underlying attempts or be reused as a persistence deduplication rule. Preserve all submissions; compute derived progress separately.

## Proposed contract — design only, not implementation authorization

Before touching writers, define:
- immutable `submissionId` (UUID/ULID or equivalent collision-resistant ID) created once at attempt creation;
- `attemptId`, `activityId`, `learnerId`, `classId`, `schoolId`, `subjectId`, `termId`, `academicYearId`, `calendarVersion`, and source/evidence type as explicit envelope fields where known;
- teacher review events keyed by `submissionId`, with expected record version/revision and teacher identity, not array index;
- append-only event history for submissions and reviews; derived queue/progress views rebuilt from those events;
- idempotency keys for retry and operation IDs for multi-record commits;
- journaled prepare/commit/recovery so partial writes can be resumed without duplicating or discarding evidence;
- fail-closed parsing and schema validation: malformed, unreadable or wrong-shaped raw values are preserved and mutation is refused;
- quota-aware blob storage/archive with checksummed export, restore verification and explicit custody/acknowledgement; do not simply expand localStorage without limits;
- separate server receipt acknowledgement from local save; only a verified server/archive receipt can release a pending local copy under an owner-approved retention policy.

## Gate status

**Stable identity/concurrency risk map: materially advanced.**
**Storage-owner and indirect caller matrix: NOT COMPLETE.**
**Atomic/archive contract: design required; not yet implemented.**
**Synthetic fixture gate: CLOSED.**
**Runtime changes: NOT AUTHORIZED.**

No code, learner records, local storage, Firebase, APK, protected voice, workflow or deployment changes were made. Preserve every learner submission, photo, audio item, baseline history and teacher decision without automatic expiry. No caps are removed. Main and production gate remain unchanged; production remains blocked.
