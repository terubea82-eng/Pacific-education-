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
