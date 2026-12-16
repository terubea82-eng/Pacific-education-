# PacEdu evidence-storage source call-site audit — 2026-12-16

## Scope and method

Read-only inspection of the current `main` source files, then confirmation that the same files are present on `repair/pacedu-unified-evidence-storage-20261216`. This is a source audit, not a runtime test. The source SHA values below identify the inspected current-main blobs.

## Confirmed shared response-store call sites

The key `pacificEducationActivityResponses` is accessed directly by multiple independent modules:

| File | Main-branch blob SHA | Observed behavior | Repair implication |
|---|---|---|---|
| `src/js/pacificEducationLearnerActivityRuntime.js` | `1ae5a91d3e3c10296097b8eed3bf23a3d2a3b977` | Reads array, appends learner response, writes last 500; separately appends home audio submissions and caps at 100. | Convert both writes; reject malformed state without replacing it; return verified durable result before success UI. |
| `src/js/pacificEducationTeacherReviewQueue.js` | `9fe17898e6d21a2b4041332978252cb3f1ea424e` | Shared read/write helpers; writes last 500. | Teacher review must update a stable record ID transactionally, not rewrite a stale full array. |
| `src/js/pacificEducationCameraEvidence.js` | `a7531208c0f69e046074b097948c14a0147dbb9a` | Reads and writes photo evidence into the same response array. | Preserve photo payloads and response metadata; use atomic append/update and explicit quota failure. |
| `src/js/pacificEducationRoleActivityPacks.js` | `6a0461d5c041b290729938b42ace9c6c7f3e85c7` | Writes detailed role evidence to a separate object store and appends a reduced review row to the shared response array, capped at 500. | Treat the two writes as a partial-commit risk; introduce stable linkage and recovery/reconciliation. |
| `src/js/pacificEducationEvidenceBasedAbility.js` | `3d70effc2c128fca84b3f9541608e2c229cf3853` | Reads the shared response key and writes separate exam/review stores, each capped at 2,000. | Include ability/exam readers and writers in the evidence repository contract. |
| `js/dashboards.js` | current-main source search | Reads shared response array to render review/progress context. | Convert read path or supply a compatibility projection; do not leave a second source of truth. |

## Other evidence and queue stores

| File | Main-branch blob SHA | Observed behavior | Repair implication |
|---|---|---|---|
| `src/js/pacificEducationOfflineRuntime.js` | `2976826a7b7535a8e9906134dc93f0d2a08037d1` | Reads/writes `pacificEducationOfflineProgressQueue`; malformed or wrong-shape values become an empty queue. | Quarantine malformed raw value; stable event identity; transactional enqueue; never drop pending items before authenticated acknowledgement. |
| `src/js/assessments.js` | `2d5d227cbfcac0d02359e1ac1ff27414bf40583c` | Writes formal audio evidence to `pacificEducationHomeSubmissions`, capped at 100; also reads/writes assessment results. | Include formal audio and assessment stores in migration and reconciliation. |
| `js/pacificEducationCore.js` | `65f3c59cbb39798e02fb01c10e332415fb82e7a2` | Loads/saves the aggregate `pacificEducationCoreState`; load fallback can return default state after parse/read error. | Preserve malformed raw state; do not auto-save defaults over it; split authoritative records carefully without losing compatibility. |
| `src/js/pacificEducationStudentProgressDashboardUI.js` | `cbf143648c35d8f0709aa05d166cea837b52dc55` | Reads approved home assessment and adaptive-learning keys. | Dashboard must query migrated records consistently and enforce learner/class scope. |
| `src/js/pacificEducationDailyProgressRecorder.js` | `389c82395c3c5d1321a235d87f975ee78ce5002a` | Reads context keys; progress persistence requires a separate full-function audit. | Do not assume this module is covered by response-store conversion; map its write path before integration. |

## Startup/load-order constraint

Current `src/index.html` script order loads learner activity runtime and camera evidence before `pacificEducationCore.js`, then voice/accessibility modules, with additional application scripts later. A repository that requires asynchronous IndexedDB open/migration cannot simply be inserted as a helper while synchronous consumers continue immediately.

Required integration pattern:

1. Load a small bootstrap before any evidence consumer.
2. Bootstrap opens IndexedDB and performs a restartable, non-destructive migration.
3. It records explicit readiness or a blocking failure state.
4. Evidence-dependent UI/actions remain disabled until readiness resolves.
5. Convert every writer and reader to the repository API; do not run dual writes without a tested reconciliation protocol.
6. Keep legacy keys unchanged until record counts, stable IDs, payload hashes/metadata, and recovery exports reconcile.
7. Only then mark migration complete; retain rollback and quarantine access.

The script-order observation is from the fetched `src/index.html` in the same current-main tree. The HTML also contains inline scripts and other localStorage consumers, so this is not an exhaustive inventory of every browser-storage key.

## Validation boundary

- No runtime source was changed by this audit.
- No migration was run.
- No learner data was read from a live device or modified.
- No test suite was executed by the GitHub source connector.
- Existing tests use mocked localStorage in several cases; these do not prove IndexedDB transaction behavior, Android WebView force-stop recovery, or real quota handling.
- A full repository checkout and actual `npm test` / browser and Android test execution remain required before claiming the repair passes.

## Release gate

Do not enable progression, assessment, marking, certificates, cloud sync, or production use on the strength of this source audit. Require integrated implementation, passing regression evidence, independent review, and explicit Owner authorization.

## Supplemental exact-key search — 16 December 2026

A repository-wide GitHub code search was run for the four exact legacy keys below. Search results are useful for locating direct references, but GitHub code search is not a complete static-analysis proof: generated content, dynamically constructed keys, indirect accessors and unindexed files may not appear. The following additional call sites were confirmed and must be included in the final integration inventory:

- `pacificEducationActivityResponses`: `src/js/pacificEducationDashboardRepair.js` listens for the key in the browser `storage` event and refreshes dependent dashboard UI. This is a notification consumer, not a record reader, but its refresh behavior must be preserved when the repository becomes IndexedDB-backed (which does not emit a native localStorage storage event).
- `pacificEducationActivityResponses`: `js/dashboards.js` directly reads the response array for teacher review context. This remains a direct reader and must move to the shared async repository or a tested compatibility projection.
- `pacificEducationOfflineProgressQueue`: `src/js/pacificEducationPrototypeTestSessionReset.js` directly removes the queue key in its prototype reset path, in addition to calling the offline runtime clear API. This is a destructive legacy access path; it must be restricted to synthetic test-only data and must never be reused as migration/recovery behavior.
- `pacificEducationCoreState`: `src/js/pacificEducationCurriculumAutoSwitch.js` reads registration/country context from Core state. The Core state migration must preserve this lookup or provide a compatible async readiness-aware accessor.
- `pacificEducationCoreState`: `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` include the key in owner test/reset key lists. These test utilities require review so that their reset behavior cannot clear real learner records.

Exact-key search returned the expected primary response writers/readers, the offline queue runtime, assessment audio submissions, teacher review queue, and Core state module already discussed above. It did not identify further direct references to `pacificEducationHomeSubmissions` beyond the learner activity runtime, formal assessment writer, and teacher review queue in the indexed results. This is not a guarantee that no indirect or dynamically constructed access exists.

### Integration consequence

Before runtime conversion, add explicit repository change notifications for dashboard consumers; remove direct destructive localStorage reset paths from any non-synthetic workflow; and gate curriculum auto-switch and owner test utilities on the repository's readiness state. Keep the full direct-key inventory open until source-level static analysis of all localStorage/sessionStorage access and dynamic key construction is completed.

No runtime source was changed by this supplemental audit. No live browser data, Firebase data, deployment, APK, or learner record was read or modified. This remains documentation-only and does not authorize migration or production use.
