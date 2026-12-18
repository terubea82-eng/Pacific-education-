# PacEdu evidence-storage regression gap assessment — 16 December 2026

## Scope

Read-only review of the current-main package test manifest and five relevant test files. This is a source-level assessment only; no test command was executed and no live learner/browser storage was accessed.

## Existing coverage confirmed by source inspection

- `tests/offline-sync-regression.test.js` exercises invalid queue items, duplicate progress events, conflicting completion states, manual conflict review and retry gating using a Map-backed localStorage mock.
- `tests/pacedu-camera-evidence-review.test.cjs` checks roster context, pending teacher review, no automatic marking, local-only disclosure, learner/subject/term context, safe text rendering and script load order.
- `tests/pacedu-teacher-review-isolation.test.cjs` checks that teacher review updates a response and does not mutate shared adaptive state.
- `tests/pacedu-evidence-based-ability.test.cjs` checks evidence thresholds, learner/class/term/subject isolation and teacher adjustment rules.
- `tests/pacedu-learner-activity-assessment-policy.test.cjs` checks auto-scoring boundaries and that voice/free-response evidence remains pending teacher review.
- The `package.json` test script includes these tests, alongside broader offline, accessibility, assessment and curriculum checks.

## Critical gaps before a unified storage repair can pass

1. No observed test verifies malformed raw JSON is preserved byte-for-byte and writes fail closed.
2. No observed test verifies valid-but-wrong-shape data is quarantined without replacement.
3. No observed test covers localStorage read exceptions or quota/write exceptions across every evidence writer.
4. No observed test proves the shared activity response key cannot lose records when two independent writers update it concurrently.
5. No observed test proves records beyond the existing 100/200/500/2,000/5,000 caps are archived or retained without loss.
6. No observed test exercises IndexedDB transaction abort, rollback, cross-tab contention or recovery after process interruption.
7. No observed test verifies restartable migration idempotency, stable IDs, duplicate handling, unknown-field preservation, record counts and integrity reconciliation.
8. No observed test proves pending offline, guardian and external-reviewer queue entries remain until a durable acknowledgement receipt is stored.
9. No observed test covers quarantine export/restore and recovery when the new store is full or unavailable.
10. No observed integration test covers all writers and readers against one shared storage contract; isolated source-string tests cannot prove end-to-end interoperability.

## Required test structure for the implementation PR

- Unit tests for storage state classification, validation, serialization, IDs, idempotency and transaction boundaries.
- Fault-injection tests for read/write errors, quota exhaustion, aborts and interrupted migration.
- Multi-writer concurrency tests that assert no lost updates.
- Migration fixtures for every legacy key and data shape, using synthetic records only.
- Reconciliation tests for counts, IDs and integrity digests before legacy retirement.
- Queue acknowledgement tests for offline, guardian and external reviewer flows.
- Browser integration tests for IndexedDB and multi-tab behavior; Node mocks alone are insufficient.
- Full existing `npm test` run plus relevant browser/device acceptance evidence.

## Safety and sequencing

- Do not implement a standalone helper and declare the repair complete while existing writers continue writing legacy localStorage keys.
- Do not remove legacy keys, invoke reset APIs, clear queues, or migrate live learner data as part of tests.
- Do not make IndexedDB the sole authority until every relevant reader/writer is integrated and rollback/recovery is demonstrated.
- Keep dependent progression, examination, marking, certificate and production features gated until all storage checks pass.

## Execution record

- Inspected package manifest and five relevant test files on `main`.
- Tests executed: none.
- Test outcomes: not established.
- Runtime changes: none.
- Learner data / Firebase / production / APK changes: none.
