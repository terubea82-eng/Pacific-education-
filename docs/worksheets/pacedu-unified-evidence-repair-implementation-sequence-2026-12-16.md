# PacEdu unified evidence repair — implementation sequencing and test gate

Date: 16 December 2026
Base snapshot: `f05916234d931dec96046e26f4d3f0070a2a2938`
Branch: `repair/pacedu-unified-evidence-storage-20261216`

## Newly verified integration constraints

### Browser startup order

The current `src/index.html` loads the learner activity runtime and camera evidence before the root core script, then later loads teacher review, ability evaluation and manual answer entry. These are separate classic script tags, not an awaited module dependency graph.

An asynchronous IndexedDB repository cannot safely be inserted as a drop-in replacement while existing synchronous localStorage consumers continue to run. The implementation must either:
1. introduce an explicit startup barrier and convert every dependent reader/writer to await repository readiness; or
2. provide a deliberately staged compatibility facade with a proven no-write-before-migration barrier.

A helper library alone is not a repair. Do not permit legacy writers to keep appending to localStorage after migration has begun.

### Test execution capability

The repository defines an explicit `npm test` script in `package.json`, including `tests/offline-sync-regression.test.js` and broad application regressions. The existing offline test uses a VM with a Map-backed localStorage mock. This is useful for deterministic unit tests but does not prove real browser IndexedDB transaction, multi-tab, quota, device restart, or server acknowledgement behaviour.

No test runner was executed during this source review. GitHub workflow lookup returned no push-event run for the documentation commit. A green old-main workflow cannot certify new branch code.

## Required implementation order

1. **Freeze and inventory legacy writes:** enumerate all direct reads/writes of the evidence keys, including aliases and indirect wrappers. Classify authoritative records, pending outboxes, derived views and bounded telemetry separately.
2. **Repository contract:** implement a versioned IndexedDB repository with transaction-scoped read/modify/write, stable event IDs, scoped indexes, explicit result/error types and no silent fallback to empty arrays.
3. **Legacy safety adapter:** preserve exact raw localStorage values. Malformed or wrong-shaped values are quarantined without overwriting the original. Migration is restartable, idempotent, count-reconciled and never calls reset APIs.
4. **Startup barrier:** migration and repository readiness complete before any evidence consumer can read or write. A failed migration blocks evidence mutations and clearly reports recovery status.
5. **Consumer conversion:** convert every writer and reader together. Eliminate localStorage slice-based caps for authoritative records and pending queues. Display pagination must not delete stored records.
6. **Offline outbox:** append stable-ID events transactionally; distinguish learner/school/class/subject/term/year/calendar scope; retain pending entries until authenticated server durable receipt is verified. Do not invent missing legacy identity context.
7. **Recovery and capacity:** provide explicit authorized export/recovery, storage quota failure handling, integrity counts and audit events. Do not store huge backups inside the same localStorage quota domain.
8. **Automated tests:** add synthetic tests for learner collision, duplicate replay, malformed value preservation, write/quota failure, interrupted migration at every batch boundary, transaction concurrency, wrong-shape records, oversized evidence, queue acknowledgement, learner isolation and recovery.
9. **Browser/device tests:** run IndexedDB browser tests, multi-tab concurrent writes, force-stop/restart persistence and low-storage Android tests on supported devices.
10. **Release gate:** verify all consumers use the new repository, all tests pass on the exact candidate commit, migration/recovery evidence is reviewed, and independent owner approval is recorded. Keep production features disabled until then.

## Explicit non-goals during this repair

- Do not change curriculum, worksheet generation, progression, marking, certificates or identity/payment features as part of this storage repair.
- Do not modify Firebase or real learner records.
- Do not merge, deploy Pages, publish production, or replace the APK.
- Do not run localStorage reset/clear functions as a migration shortcut.

## Current state

This is a source-backed implementation plan only. Runtime code has not been changed, migration has not run, and no new regression tests have passed. The branch remains documentation-only until a coherent end-to-end implementation and test environment are available.
