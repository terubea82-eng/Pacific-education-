# PacEdu PR #456 offline queue candidate review — 16 December 2026

## Review scope

Reviewed the PR #456 candidate at commit `632117a37632d4ad71e21047479761187d8d941e`, including:
- `src/js/pacificEducationOfflineRuntime.js`
- `src/js/pacificEducationOfflineSyncController.js`
- `tests/offline-sync-regression.test.js`
- PR documentation describing the isolated IndexedDB store and adapter.

This is a source review, not a device acceptance test or production approval.

## Corrections relative to the earlier baseline defect report

The PR candidate has made meaningful partial corrections that were absent from the main-branch baseline snapshot:
1. Queue records can carry learner, class, subject, term, academic-year, calendar-version, activity and caller-supplied event context.
2. Queue identity includes those scope fields and includes a supplied event ID when present.
3. Queue reads distinguish storage-read, malformed-JSON and wrong-top-level-shape failures.
4. Queue writes verify localStorage read-back and return failure rather than claiming success.
5. The controller blocks conflict review, batch creation and retry when the queue cannot be read.
6. The regression suite now includes distinct synthetic learners, malformed JSON preservation, write failure and unreadable-queue gates.
7. PR documentation states that the IndexedDB store/adapter are not loaded by `src/index.html`, no live producers/consumers have been switched, and no automatic migration runs.

The older defect report describes the main-branch baseline and should not be read as a complete description of these PR candidate changes.

## Remaining candidate defects and release blockers

### 1. Caller-supplied event identity is optional

`queueProgress` accepts records without `eventId` and without learner/school scope. Its fallback identity is based on metadata and completion state, not a unique event occurrence. Two legitimate events in the same scope with the same lesson/day/status can therefore be collapsed as duplicates. The adapter must not invent missing identity; the production contract needs a stable event ID created at the event origin, plus explicit handling for legacy records with unknown scope.

### 2. Sync idempotency identifier is a short non-cryptographic hash

The controller derives an `eventId` when the queue item does not provide one using a 32-bit FNV-style hash. This is not a globally unique event identifier and is not suitable as a durable server idempotency key. Require a collision-resistant, origin-generated unique identifier and server-side uniqueness enforcement. Do not treat a hash as authentication or proof of event origin.

### 3. Queue element schema is not fully validated

`readQueue` verifies that the stored top-level JSON value is an array, but does not validate every array element against a record schema. A valid JSON array containing `null`, primitives or malformed objects can pass the read stage and later cause consumers such as conflict-candidate generation or sync-batch construction to fail. Add explicit per-record validation and quarantine/recovery that preserves the exact original raw value; test null, primitive, missing-field and wrong-type entries.

### 4. A boolean acknowledgement can clear the whole queue

`clearAfterServerAcknowledgement(true)` accepts a bare boolean and calls `clearQueue()` for the entire local queue. There is no receipt binding the acknowledgement to specific event IDs, a server identity, durable transaction, or acknowledged batch. Before production, require a verifiable authenticated durable receipt, acknowledge only the exact accepted event IDs transactionally, and retain all unacknowledged or uncertain entries.

### 5. IndexedDB foundation is not live integration

The IndexedDB store and learner-activity adapter remain isolated and are not loaded by the application entry point. No producer/consumer conversion or startup barrier has been completed. The existing localStorage queue remains the live prototype path. Helper tests do not establish complete evidence migration or learner progress durability.

### 6. Device and operational acceptance remain outstanding

Node/fake-IndexedDB tests do not prove Android WebView persistence, force-stop/restart recovery, multi-tab transaction behavior on supported browsers, low-storage/quota recovery, offline-to-online delivery, server receipt verification, backup export, or restore operations on a real device.

## Required next work

1. Require origin-generated stable event IDs and explicitly classify missing legacy identity as unknown/manual review.
2. Validate each queue element; quarantine malformed records without rewriting the source raw value.
3. Replace boolean queue clearing with receipt-bound per-event acknowledgement.
4. Complete the producer/consumer inventory, startup barrier, transactional IndexedDB migration and failure-safe recovery before switching runtime consumers.
5. Expand tests for same-scope distinct events, event-ID collision, null/primitive/wrong-shape array entries, selective acknowledgements, concurrent tabs and interrupted writes/migrations.
6. Complete real Android WebView and independent security/privacy review.
7. Keep the feature prototype-only and PR draft until exact-head CI, independent review, device evidence and Owner approval are complete.

## Verification boundary

- Source inspected: PR #456 candidate files listed above.
- Exact-head CI: the five core workflows and additional PR workflows were reported successful for this candidate head at review time; this does not replace the remaining tests listed above.
- Real learner data accessed: no.
- Firebase, production deployment, Pages publication, APK replacement or merge performed: no.


## Exact current-head recheck — 16 December 2026

The PR was rechecked at its current head `d049bb47a50771aeff2c2bd311f950782e0e96a1` (not the earlier reviewed snapshot SHA above). The current head has 11/11 returned GitHub Actions workflows completed successfully: Cross-Device Browser Tests, Prototype Validation, CodeQL, Voice Regression, Dependency Audit, 115-day Compatibility, Guardian Traceability, Protected Voice Lock, Guardian Main Control, Offline Sync Regression and Feature Preservation. PR #456 remains draft, open, unmerged and mergeable. These CI results are evidence for this exact candidate head only; they are not a merge or release approval.

The current-head source still confirms the blocking integration boundary: `pacificEducationEvidenceStore.js` is an isolated IndexedDB helper and `pacificEducationLearnerActivityEvidenceAdapter.js` is explicit-call only; neither automatically switches the live localStorage producers/readers. The offline sync controller still accepts a bare boolean acknowledgement in `clearAfterServerAcknowledgement(true)` and clears the entire queue. It also derives missing event IDs from a 32-bit FNV-style hash. The IndexedDB migration's legacy event IDs are deterministic hashes of key/raw content/index, and the helper's checksum is likewise a non-cryptographic integrity check, not authenticity. These must not be described as secure identities or authenticated server receipts.

### Updated disposition

PR #456 is a useful, green-CI prototype foundation, but not a completed evidence-storage repair. Keep it draft until the full producer/consumer startup barrier and migration are implemented, event IDs are issued at trusted event origins, per-record queue validation/quarantine is complete, acknowledgement is bound to authenticated server receipts and exact event IDs, and Android force-stop/restart plus recovery tests pass. Do not merge or release based on CI alone.


## Additional queue identity and concurrency findings — current source inspection

The current candidate runtime `src/js/pacificEducationOfflineRuntime.js` was inspected at blob `daebdc8a215fb914059f7f37944d55dbb465d45a`, alongside controller blob `12910ec00e1f60dfbb923d5e2457ddc4a54ad31c`.

### 8. Queue accepts events without an origin event ID or full scope

`queueProgress` validates the event type, lesson ID and day, but does not require `eventId`, learner ID, class ID, subject, term, academic year, calendar version or activity ID. When `eventId` is absent, `eventIdentity` falls back to the scope fields plus only the Boolean completion state. Therefore two distinct real attempts with the same supplied/omitted scope, lesson, day and completion state can be treated as one duplicate and the second event is not stored. This is data-loss-by-deduplication, not merely a collision-risk statement. Legacy records with incomplete scope must be explicitly marked unknown and retained for review; new events must carry an origin-issued stable unique ID and validated scope.

### 9. localStorage read-modify-write is not multi-tab atomic

`queueProgress` reads the entire localStorage queue, appends in memory and writes the replacement array. Two tabs can both read the same old array and then each write its own appended version; the later write can overwrite the earlier tab's new item. Read-back verifies only the value written by that tab and does not detect a concurrent lost update reliably. The current prototype therefore needs a single transactional IndexedDB write path or another cross-tab serialization mechanism before multi-tab use. Add a deterministic two-writer race test and prove both distinct event IDs survive.

### 10. Acknowledgement clearing reports cleared even on failure

The controller's `clearAfterServerAcknowledgement(true)` returns an object containing `cleared: true` regardless of whether `r.clearQueue().success` is false. Thus callers can be told the queue was cleared even when the underlying storage operation failed. This is separate from the already documented unsafe bare-Boolean acknowledgement and whole-queue clearing. The replacement must return the actual transaction result, delete only receipt-acknowledged event IDs, and never report cleared/committed on a failed transaction.

### Required regression additions

- Same learner/scope/lesson/day/completion but different origin event IDs: preserve both events.
- Missing event ID or missing learner/scope on a new event: reject or quarantine explicitly; never silently deduplicate.
- Two concurrent tabs enqueue distinct events: both survive.
- Queue-clear storage failure: response must say failure and must not report `cleared: true`.
- Receipt acknowledges only a subset: only those exact IDs are removed; unacknowledged and uncertain events remain.

These are source-level findings on the candidate branch. No runtime code, learner data, Firebase records or deployment settings were changed by this audit addition.
