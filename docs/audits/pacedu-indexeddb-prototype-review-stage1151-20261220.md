# PacEdu IndexedDB prototype source review — Stage 1151

**Review type:** source-only review of the existing PR #456 prototype. No tests were executed in this review. No runtime code was changed.

## Repositories and sources reviewed

- Current repair branch: `repair/evidence-transactional-foundation-20261220`, prior head `e22df39fea2081351a0016a0d01b02ad9b49f8d5`.
- Prototype branch: `repair/pacedu-unified-evidence-storage-20261216`.
- Prototype store: `src/js/pacificEducationEvidenceStore.js`, blob `fa55c33e8be0abeb26f95c2c06c21cb75bdbcfb0`.
- Prototype coordinator: `src/js/pacificEducationEvidenceMigrationCoordinator.js`, blob `20473bd731390fa96ab56c34e62d068fe95f641d`.
- Prototype learner adapter: `src/js/pacificEducationLearnerActivityEvidenceAdapter.js`, blob `6dbad28a26006af53c4c6943154e667f5933f28b`.

## Positive source properties

1. Store opens a versioned IndexedDB database and creates separate evidence, metadata and quarantine object stores.
2. Append validates a required event ID and performs duplicate lookup plus insert in one readwrite transaction.
3. Identical event IDs and canonical payloads are treated as idempotent; different payloads return `EVENT_ID_COLLISION`.
4. Legacy migration groups evidence/quarantine and metadata marker writes in one transaction and leaves the original localStorage source untouched.
5. Malformed JSON and non-array legacy values are quarantined rather than copied as empty evidence.
6. Backup/restore validates a checksum and refuses restore into a non-empty target.
7. The coordinator explicitly verifies the source raw value is unchanged after migration and checks migrated count, index sequence and payload equality before setting its own ready state.
8. The adapter requires a caller-supplied event ID and does not itself read or mutate localStorage.

These are useful prototype properties, not proof of live application readiness.

## Blocking gaps before porting or integration

### A. Media transaction is missing

The prototype has no `evidenceMedia` object store and `append()` only accepts one metadata record. Camera evidence and baseline/formal assessment audio can contain large data URLs. The 128 KiB record limit is incompatible with the camera's current data-URL size allowance. A media Blob store and a single transaction covering record plus media must be implemented and fault-tested before any media-bearing producer is moved.

### B. Migration is generic-array only

The primitive accepts a JSON array and wraps each element. It does not map domain schemas, identity scope, review status, consent, provenance, school/country/year/calendar, or teacher authorization. It must not be used for object-shaped core state, rosters, scalar settings, or media-bearing records. Legacy rows lacking reliable identity must remain explicitly unverified.

### C. Source fingerprint is weak

The prototype uses a 32-bit FNV-style hash of the raw source. This is useful as a lightweight change detector, but not a collision-resistant integrity digest or proof of authenticity. A stronger digest and explicit integrity/version metadata are required for migration and recovery claims. Even a strong digest does not authenticate the actor or authorize the data.

### D. Migration is not resumable in bounded batches

The current migration queues all array elements in one transaction and writes one marker. It has no durable per-batch cursor/checkpoint, bounded media handling, or source revalidation protocol across a long-running multi-batch migration. Large stores may fail due to transaction size or quota. A new coordinator must implement deterministic batch identities and only checkpoint after transaction completion.

### E. Quarantine and backup need hardening

Quarantine stores raw values inside IndexedDB without a documented bound or fallback export path if the quarantine transaction itself hits quota. Backup checksum uses the same lightweight hash and is not authentication. Backup/restore does not include media because media storage is absent. Restore and recovery must be tested with non-empty stores, corrupted snapshots, quota failure and interrupted transactions.

### F. Shared adapter is not integrated

The store and coordinator are not loaded by the live application. The learner adapter is only an explicit-call helper. It does not convert the learner runtime, camera, teacher review, manual answer, role pack, ability assessment, baseline, formal assessment, dashboard, or workspace readers/writers. A partial rollout would create split-brain evidence and is prohibited.

### G. Domain and identity semantics remain unresolved

- `pacificEducationTermBaselineAssessments` currently behaves like a latest snapshot per learner/level/term and has a 500-row cap. Do not silently convert it into append-only history or silently retain only latest snapshots in the new system; owner/product retention decision required.
- Teacher marks and teacher reviews require role/actor provenance and authorization review.
- Existing legacy records may lack durable event IDs or complete learner/class/subject/term/year/calendar context. Do not invent identities from names or current session state.
- Pending home submissions/audio must not be silently evicted or cleared. No authenticated server receipt/acknowledgement protocol is supplied by this IndexedDB prototype.

## Required isolated adapter implementation plan

1. Create a new adapter version on the current repair branch; do not cherry-pick or merge the old prototype wholesale.
2. Define stores for bounded metadata, Blob media, quarantine, migration checkpoints and schema metadata, with explicit indexes and schema upgrade handling.
3. Implement `appendEvidence(record, media[])` as one readwrite transaction over metadata and media stores. Resolve success only on transaction completion. Abort all stores on any validation, insert, quota or media failure.
4. Implement stable event/media IDs, canonical payload comparison, idempotent retry, collision rejection, and revision-checked updates.
5. Keep migration as an explicit staging-only API. Add strong source digest, byte/count capture, deterministic bounded batches, checkpoint-after-commit, changed-source block, and exact post-import verification.
6. Add quarantine fallback/export behaviour that never modifies source localStorage if quarantine cannot commit.
7. Add fake-indexeddb tests for metadata+Blob atomicity, abort rollback, quota faults, multi-instance concurrent writes, same/different event-ID retries, stale revision, large Blob, migration interruption/resume, changed source, backup/restore, and malformed source preservation.
8. Run the exact branch test suite and browser IndexedDB suite in CI. Only after these pass should one complete producer/consumer domain be integrated behind an off-by-default feature flag and an explicit asynchronous readiness barrier.

## Decision

**Do not port the old prototype as-is, merge PR #456, enable migration, or switch any live writer.** Its useful transaction primitive should inform a fresh implementation, but the missing Blob transaction, bounded migration, stronger integrity and complete reader/writer conversion are release blockers.

No runtime source, learner data, localStorage, IndexedDB, Firebase configuration, APK, deployment, release gate, or protected voice/navigation code was changed by this review.