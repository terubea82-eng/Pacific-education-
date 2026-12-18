# PacEdu offline queue integrity defect report — 16 December 2026

## Finding

The current offline progress queue and sync controller are prototype-only and are not safe to promote to production as a durable learner event pipeline.

Source snapshot: `f05916234d931dec96046e26f4d3f0070a2a2938`.

## Verified source behaviour

### 1. Queue deduplication omits learner and curriculum context

`src/js/pacificEducationOfflineRuntime.js` stores only:
- type
- lessonId
- dayNumber
- completed
- queuedAt

Its duplicate comparison uses lessonId, dayNumber and completed. It does not distinguish learner, class, subject, term, academic year, calendar version or a stable caller-supplied event ID.

### 2. Sync idempotency key repeats the same identity omission

`src/js/pacificEducationOfflineSyncController.js` builds `eventId` from type, lessonId, dayNumber and completed, then hashes those fields. Two distinct learners completing the same lesson/day can therefore produce the same idempotency key. This is a source-level collision condition, not evidence that a real learner record has already been lost.

### 3. Queue has no production server acknowledgement path

The controller's own header states that a real server must authenticate the session, validate ownership, deduplicate events and acknowledge durable persistence. Its inspection result reports `serverSyncConfigured:false` and `SERVER_ENDPOINT_REQUIRED`. The current batch builder constructs a proposed sync batch but does not establish durable server receipt or safe deletion semantics.

### 4. Malformed queue data is silently treated as empty

The offline runtime catches JSON parse errors and returns an empty queue. A subsequent enqueue can overwrite the original malformed value. The queue save catches write exceptions and reports false, but read classification and recovery are absent.

### 5. Existing tests encode only the narrower prototype behaviour

`tests/offline-sync-regression.test.js` uses an in-memory Map-backed localStorage mock and verifies invalid day rejection, exact duplicate suppression and manual conflict review. It does not exercise two different learner contexts sharing a lesson/day, event ID collisions, malformed raw-value preservation, quota errors, browser multi-tab concurrency, durable server receipts or interrupted migration.

## Required correction before release

- Add stable unique event IDs created at event origin, not derived only from lesson metadata.
- Bind every event to verified learner, school, class, subject, term, academic year and curriculum/calendar version where available. Missing legacy context must remain explicitly unknown and be reviewed; never infer it.
- Include event ID and full scope in deduplication and server idempotency.
- Keep local queue entries until authenticated server response confirms durable persistence with a verifiable receipt.
- Fail closed on malformed/wrong-shaped queues and preserve the original raw value for recovery.
- Implement transactional storage and multi-tab tests.
- Add tests with two synthetic learners submitting identical lesson/day/completion events and assert both remain distinct.
- Keep the feature explicitly prototype-only until a real authenticated sync service is configured and verified.

## Test vectors to add

1. Learner A and learner B, same lesson/day/completed state -> two distinct queue records and event IDs.
2. Same learner, same event ID retried -> one logical record (idempotent replay).
3. Same learner, same lesson/day, different activity/event IDs -> both records retained unless an explicit business rule says otherwise.
4. Malformed raw queue -> enqueue rejected; raw string unchanged.
5. Storage write throws quota error -> no success/completion event; existing queue unchanged.
6. Server returns transient error -> item remains pending.
7. Server returns success without durable receipt -> item remains pending.
8. Server returns authenticated durable receipt -> acknowledgement recorded transactionally; only then may it leave the pending outbox.
9. Migration interrupted after any batch -> rerun reconciles without duplicate or missing records.
10. Two tabs append distinct events concurrently -> both survive.

## Execution boundary

- Source reviewed: offline runtime, sync controller, existing offline regression test.
- Tests executed: none in this source audit.
- Live browser/learner data accessed: no.
- Runtime files changed: no.
- Firebase, production deployment, APK and merge: untouched.
