# PacEdu IndexedDB migration primitive — source review and blocking findings

Date: 16 December 2026
Reviewed branch: `repair/pacedu-unified-evidence-storage-20261216`
Reviewed source:
- `src/js/pacificEducationEvidenceStore.js`
- `src/js/pacificEducationOfflineRuntime.js`
- `docs/worksheets/pacedu-evidence-store-integration-map-2026-12-16.md`

## Scope and safety

Read-only source review. No runtime code, browser storage, Firebase records, Pages deployment, APK or learner data was changed. No test command was executed by this review. Findings below are source observations and proposed acceptance requirements, not test results.

## Confirmed implementation boundary

- The IndexedDB module is an isolated prototype with `evidence`, `metadata` and `quarantine` stores.
- The live offline runtime still reads and writes `pacificEducationOfflineProgressQueue` through localStorage.
- The IndexedDB module is not yet the shared repository for the live learner, teacher, camera, assessment and dashboard flows.
- The offline queue API exposes `clearQueue()`, which writes an empty queue without an authorization/receipt parameter. It must not be used for production operations.
- `queueProgress()` accepts records without an `eventId`; it can fall back to a legacy composite identity. New events need mandatory durable IDs at capture, while legacy events without identity must remain explicitly unverified/review-required.

## IndexedDB primitive review

### Positive properties observed

- `append()` requires a non-empty event ID.
- Append performs lookup and insert in one IndexedDB read-write transaction.
- Existing identical event IDs are treated as duplicates; differing payloads return `EVENT_ID_COLLISION`.
- Legacy migration leaves the original localStorage value untouched.
- Malformed JSON and non-array values are written to quarantine rather than treated as an empty array.
- Evidence, metadata and quarantine changes for one migration call are grouped in one IndexedDB transaction.

### Blocking findings / design requirements

1. **Migration identity is not yet a complete domain identity.** The migration routine creates IDs from legacy key, a 32-bit FNV-style raw-value hash and array index. This is deterministic for an unchanged source, but it is not a cryptographic digest and does not establish learner/class/subject/term identity. Imported rows must retain their exact source payload and be marked legacy/unverified where context is absent.
2. **Migration verification belongs in the coordinator and end-to-end protocol.** The primitive reads the legacy value before opening its transaction. A production migration must compare the source fingerprint again at the defined commit/readiness boundary and verify counts, IDs and payload digests before any consumer is switched. A helper-level success result alone is insufficient.
3. **Quarantine must be recoverable under storage pressure.** The primitive stores raw malformed values in IndexedDB. Large values may exceed quota or transaction limits. The caller must preserve the original localStorage value and report an actionable export/recovery state if quarantine cannot be committed; it must never overwrite the source.
4. **Backup integrity is not authenticity.** The current lightweight hash can detect some accidental changes but cannot authenticate a backup. Production backup requires a documented format, stronger integrity mechanism, access control, export/restore authorization and tested off-device retention.
5. **No acknowledgement protocol exists in this primitive.** Outbox records, authenticated server receipts, per-event acknowledgement verification and selective deletion are not implemented here. Pending evidence must not be cleared merely because a request was sent or a response was received.
6. **The exposed localStorage clear operation is unsafe for release use.** Keep reset/clear paths disabled or restricted to synthetic test fixtures. Production retention/deletion must be governed by a separate authorized, auditable policy.
7. **Live compatibility remains the largest risk.** All writers and readers listed in the integration map must be converted behind one asynchronous repository/startup barrier. A partial migration creates split-brain records and can lose evidence.

## Required tests before integration can be accepted

- Mandatory event ID at every new event producer; legacy no-ID records remain review-required.
- Two-tab and two-instance concurrent append with same ID/same payload and same ID/different payload.
- Transaction abort and quota failure leave all source records unchanged.
- Malformed and wrong-shape values preserved byte-for-byte in source; quarantine failure does not falsely report success.
- Source changed during migration invalidates readiness.
- Interrupted/retried migration reconciles IDs, counts and payloads without duplicates or loss.
- Large evidence and quota pressure exercise bounded batches and recoverable export.
- All legacy writers/readers interoperate through the shared repository; no direct legacy writes after readiness.
- Pending queues remain until a verified durable per-event receipt is persisted.
- Browser multi-tab, force-stop/restart and supported Android WebView tests.

## Next safe implementation order

1. Finish exact call-site inventory for every legacy key, including dynamic aliases and indirect wrappers.
2. Define the shared asynchronous repository API and explicit error states.
3. Add a non-production integration branch that converts one complete storage domain at a time behind a disabled feature flag and startup barrier.
4. Add synthetic fixtures and fault-injection tests before connecting real browser storage.
5. Complete the full reader/writer conversion before any migration is enabled.
6. Obtain Android acceptance and independent review before enabling a pilot migration.

## Decision

**Not release-ready.** This source review confirms that the IndexedDB store is a foundation only. It does not justify merging it as a complete live-storage repair, running migration against real learner data, enabling sync, or approving pilot/production release.

No runtime changes or tests were made in this review.
