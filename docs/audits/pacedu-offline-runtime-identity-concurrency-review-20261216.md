# PacEdu offline runtime identity and concurrency review — 2026-12-16

## Scope
Read-only source review of the PR #456 staging branch. This is an audit note, not a production approval or a claim of device acceptance.

## Exact source snapshot reviewed
- `src/js/pacificEducationOfflineRuntime.js` — blob `daebdc8a215fb914059f7f37944d55dbb465d45a`
- `src/js/pacificEducationOfflineSyncController.js` — latest reviewed implementation includes the fail-closed acknowledgement change.
- `src/js/pacificEducationEvidenceStore.js` — blob `fa55c33e8be0abeb26f95c2c06c21cb75bdbcfb0`
- `tests/offline-sync-regression.test.js` — includes a regression asserting a bare Boolean acknowledgement cannot clear the queue.

## Findings

### 1. Live queue remains localStorage read-modify-write
`queueProgress` reads the complete localStorage array, checks for a duplicate, appends, then writes the full array. The read and write are not one atomic operation. Two tabs can both read the same old array and each write a different appended array; the later write can overwrite the earlier event. Read-back verification only checks the value immediately after that tab's write and does not prevent this lost-update race.

### 2. Event IDs are optional at queue ingress
The runtime accepts a progress item without `eventId`. Its duplicate identity then falls back to a serialized context tuple. This may suppress exact repeats locally, but it does not provide a durable, globally unique event identity suitable for server idempotency or cross-device reconciliation.

### 3. Sync controller still derives a short hash for missing IDs
The sync controller's `eventId(item)` fallback is a 32-bit FNV-style hash of item metadata. Hash collisions are possible; this must not be used as a durable idempotency key. Batch output must not claim verified idempotency for events without an authoritative event ID.

### 4. IndexedDB evidence store is not yet the live queue
The IndexedDB foundation is a separate primitive. The reviewed runtime continues to read and write localStorage. There is no demonstrated startup migration barrier or proof that all live producers and readers use a single transactional repository.

### 5. Existing write/read-back checks are not concurrency control
The localStorage save path checks that the serialized value can be read back, but cannot provide an atomic compare-and-swap or multi-record transaction. A concurrent tab can still replace the queue after another tab's check.

## Required repair sequence
1. Define a versioned evidence event contract with an authoritative unique event ID created once at event creation and retained through retries, reloads, export and server acknowledgement. Never substitute a short hash.
2. Move all queue writes to a single IndexedDB transaction boundary. Use an object-store key on event ID and transactional duplicate/collision handling. Coordinate tabs through the shared database; do not use a localStorage array as the authoritative queue.
3. Make the application startup barrier await schema readiness and a verified, resumable legacy migration before enabling any evidence writer or reader. Preserve the legacy source until migration counts and content are reconciled and backup/recovery is tested.
4. Return explicit read/write/commit results. No completion event, Firebase attempt, UI success state or queue deletion may follow a failed or partial local commit.
5. Implement authenticated server receipts bound to exact event IDs and payload digests. Acknowledge/delete only those exact committed events in one transaction. Until this exists, server sync remains disabled and the queue remains preserved.
6. Add tests with two independent runtime instances/tabs concurrently appending different events, duplicate IDs with equal and unequal payloads, reload/retry, interrupted migration, quota/open/transaction failure, and receipt acknowledgement of a subset only.
7. Verify on actual Android WebView devices, including offline force-stop/restart, storage pressure, app upgrade, and recovery. Automated Node/browser tests alone are insufficient.

## Release disposition
- Staging audit only.
- PR #456 remains a prototype candidate until integration, regression tests, device acceptance and independent review are complete.
- Do not merge or deploy based solely on green CI.
- Pilot remains uncleared; production remains blocked.
