# PacEdu evidence-storage safety repair — Stage 1138

Status: implementation in progress; not a production or data-loss-prevention certification.

## Scope

This repair introduces `src/js/paceduEvidenceStorage.js` as a shared local-device storage boundary for legacy PacEdu JSON stores. It preserves the existing JSON array/object shapes so current pilot records remain readable. It does not convert learner data into a new envelope or delete legacy keys.

Migrated callers:
- learner activity responses and optional audio evidence;
- camera/photo evidence;
- teacher review queue updates;
- teacher-entered manual responses;
- role activity evidence, linked review rows and daily progress;
- formal assessment audio submissions;
- offline progress queue and its sync/retry controller;
- sequential learner daily progress.

The script is loaded before the affected application modules and is included in the root service worker's core precache list. Cache versions for the changed runtime modules were refreshed.

## Storage behaviour

- A missing key reads as the caller-provided empty fallback.
- Valid legacy JSON is returned without changing its shape.
- Malformed JSON, including an empty stored string, is reported as corrupt. Normal writes refuse to replace it.
- `write(key, value, expectedRaw)` checks that the current raw value still matches the caller's original snapshot before writing, verifies the stored result, and reports conflicts or quota failures.
- `exportRaw(key)` returns the exact stored bytes and whether they parse, without changing the source or logging its contents.
- `restore(key, raw, expectedCurrentRaw)` accepts valid JSON only. It writes to an empty target by default; replacing an occupied target requires the exact current snapshot, followed by write verification.
- `quarantine(key, fallback)` copies the exact raw bytes to a separate quarantine key, verifies that copy, rechecks the original, and only then replaces the active key with the fallback. It is not called automatically by startup or normal writes.
- No arbitrary 500/100 record truncation is performed by the migrated evidence writers.

## Explicit limitations — still BLOCKED

1. Browser localStorage has no atomic compare-and-swap or multi-key transaction. Snapshot comparison catches many stale writes, but it cannot prove that two separate browser processes/tabs cannot race between the final read and write. A transactional IndexedDB or authenticated server-side transaction layer is still required for a strong concurrent-write guarantee.
2. Quarantine needs enough remaining storage to preserve the original bytes. If quota prevents the copy, the active corrupt value is left untouched and the operation fails closed. Large photo/audio records may require a separate durable archive.
3. Role activity evidence and its teacher-review queue row are still separate keys. A stable response ID and retryable reconciliation now recover a pending link on the next module startup, but the two writes are not one atomic transaction and must still be verified under interrupted-write and cross-tab tests.
4. New daily progress writes now use a separate V2 key scoped by verified learner ID, learner reference, class, term, academic year, day and subject. Legacy V1 day+subject history is left untouched and is not used to unlock an individually attributed learner step. Migration/display compatibility for old V1 history still needs teacher-reviewed tests.
5. Local device storage is not a secure server backup, cross-device sync, trusted audit log, or production source of truth. Firebase production integration remains a separate release blocker.
6. Physical Android WebView force-stop/reboot, storage quota, offline recovery and two-device tests have not been performed by this source-only repair.

## Verification

Synthetic regression tests cover malformed JSON preservation, empty-string corruption, quarantine, quota failure, stale-snapshot conflict, legacy formats and 1,200-record retention. Offline queue tests additionally cover malformed queue preservation, quota failure and 501 distinct synthetic queue items. CI results must be checked on the current draft pull request before this stage can pass.

No real learner records were read, migrated, quarantined, deleted or modified. No APK was rebuilt, no Firebase data was written, and no deployment or merge was performed.
