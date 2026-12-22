# PacEdu evidence producer and consumer integration map — 16 December 2026

## Scope and safety
Read-only source inspection of PR #456 branch `repair/pacedu-unified-evidence-storage-20261216` at commit `4aae31db56aabf22276debfeb12a0030128e1039`. This is a source-level inventory, not proof of runtime acceptance. No live browser profile, learner record, Firebase data, deployed site, APK or production configuration was accessed or changed.

## Entry-point and loader boundary
- `src/index.html` includes the learner activity runtime and camera evidence scripts, the daily progress recorder, curriculum coverage engine, teacher review queue, student progress dashboard and teacher quick-answer modules.
- Its inspected script tags do not directly include the IndexedDB evidence store, migration coordinator, learner-activity evidence adapter, offline queue runtime or offline sync controller.
- `src/js/pacificEducationMasterControl.js` declares a `SCRIPT_LOAD_ORDER` containing the offline runtime, but its own comments explicitly say the registry does not load files; actual application loading is controlled by the approved application script configuration. The inspected `src/index.html` does not load Master Control as a script. Do not treat registry presence as runtime activation.
- `service-worker.js` precache entries are cache configuration, not proof that a page has executed a script.

## Producer and consumer map

| Module | Storage / action | Other modules / consumer | Integration risk |
|---|---|---|---|
| `src/js/pacificEducationLearnerActivityRuntime.js` | Writes learner response rows to `pacificEducationActivityResponses`; also writes home-submission rows to `pacificEducationHomeSubmissions`. | Teacher review queue; dashboards; progress recorder. | Direct localStorage writes and 500/100-row caps; malformed source handling and truncation must be preserved/reviewed. |
| `src/js/pacificEducationCameraEvidence.js` | Appends photo-evidence rows to `pacificEducationActivityResponses`; photos may remain as device-local data URLs. | Teacher review queue reads the shared response key. | Same key has text/audio/photo records. Media size, consent, privacy, retention, offline transfer and backup need distinct policy; do not generically migrate large media payloads. |
| `src/js/pacificEducationTeacherReviewQueue.js` | Reads and rewrites `pacificEducationActivityResponses` and `pacificEducationHomeSubmissions`. | Learner activity runtime and camera evidence; approved review can call daily progress recorder. | It is both a consumer and writer. Changing only the producer or only the review queue can orphan pending evidence or alter review state. |
| `src/js/pacificEducationCurriculumCoverageEngine.js` | Reads/writes `pacificEducationCurriculumCoverage`; keeps up to 5,000 records. | Daily progress recorder; student progress dashboard; ability/review workflows. | Its localStorage persistence is a separate primary evidence path. Save currently does not return a persistence result to caller; callers must not infer durable storage from a successful record-shaped return. |
| `src/js/pacificEducationDailyProgressRecorder.js` | Calls coverage engine for indicator and stage records; dispatches progress events; contains an optional Firebase `saveProgress` call. | Assessments, teacher review, lesson stage UI, activity runtime. | Firebase ID is currently derived from learner + day only; it omits class, subject, term and academic-year/calendar scope. The optional call is not evidence of a configured server sync endpoint. |
| `src/js/assessments.js` and adaptive assessment controller | Formal assessment results route through the daily progress recorder. | Coverage engine and learner progress views. | Must preserve assessment identity, score, pass/review state and source context; do not merge with ordinary practice responses. |
| `js/dashboards.js` | On authorized lesson completion, generates a UUID (crypto.randomUUID or getRandomValues) and calls offline runtime queue API. | Offline runtime; Core completion/advancement logic. | The queue handoff passes only `type`, `lessonId`, `dayNumber`, `completed`, and `eventId`; no learner/class/subject/term/year/calendar/activity scope is passed. The inspected live page does not directly load the offline runtime, so this handoff may be absent unless another verified loader executes it. |
| `src/js/pacificEducationOfflineRuntime.js` | Stores `pacificEducationOfflineProgressQueue`; validates raw queue and writes with read-back verification. | Dashboard handoff; offline sync controller. | `eventId` is an optional accepted context field; capture does not require it. Existing queue items without event IDs can be captured but cannot form a sync batch. |
| `src/js/pacificEducationOfflineSyncController.js` | Reads queue, detects conflicts, creates sync batch; refuses batch when any event lacks persisted `eventId`. | Offline runtime; manual conflict review UI. | It creates a short hash for conflict grouping, not a durable event identity. No authenticated server endpoint or selective signed receipt exists; queue clear after server acknowledgement remains deliberately blocked. |
| `src/js/pacificEducationEvidenceStore.js` | IndexedDB `PacEduEvidenceStore` v1 with `evidence`, `metadata`, `quarantine`. | Explicit-call adapter and migration coordinator. | Foundation is not wired to live producers/consumers; schema lacks the full proposed outbox/migration/audit model and scope indexes. |
| `src/js/pacificEducationLearnerActivityEvidenceAdapter.js` and `src/js/pacificEducationEvidenceMigrationCoordinator.js` | Explicit-call adapter/migration helpers. | Evidence store. | No automatic startup barrier, complete legacy conversion, or production sync integration. |

## Verified identity and durability gaps
1. The dashboard lesson-completion UUID is generated at capture time, which is preferable to inventing a retry ID, but the queue call omits the scope fields required to distinguish learner/class/subject/term/year/calendar/activity records.
2. Other evidence paths (activity responses, photo evidence, teacher review, coverage, assessments) do not all emit a common durable event envelope or write through one shared repository.
3. The offline queue API now rejects new captures without a persisted event ID with `DURABLE_EVENT_ID_REQUIRED`, matching the sync controller's requirement. Previously stored legacy queue rows without event IDs remain readable but cannot be batched for sync; they need an explicit, reviewed recovery path rather than an invented retry ID.
4. Coverage-engine persistence swallows localStorage write errors; a successful return from the recorder is not sufficient proof that every coverage record was durably saved.
5. Learner response, camera/photo, home-submission, coverage, assessment, and role-activity records are distinct domains. They require typed adapters and preservation of review/media semantics, not a generic array copy.
6. The offline sync controller has no authenticated server endpoint, server-side ownership validation, durable receipt, or selective acknowledgement protocol. Queue deletion must remain disabled.
7. Legacy malformed-data behavior, record caps, cross-tab writes, quota failures, partial writes, and media payloads need explicit preservation/recovery tests before any migration.

## Safe next implementation sequence
1. Freeze a typed event envelope and identity/scope rules with privacy review; use opaque learner references and avoid names or sensitive content in sync metadata.
2. Inventory every key and every read/write callsite, including role activity, assessments, home submissions, teacher review, camera and dashboard paths; classify data/media and retention separately.
3. Define per-domain adapters and a single async repository contract. Require origin-generated stable IDs and make persistence failures visible to callers.
4. Build tests against synthetic data for exact payload preservation, retry idempotency, collisions, multi-tab races, malformed source, quota, interrupted transactions, migration restart and rollback.
5. Add a tested startup barrier and convert each producer/consumer group together behind a disabled feature flag. Never run a partial migration.
6. Validate Android WebView force-stop/restart, offline capture, reconnect, export/restore and accessibility on a real device.
7. Only after independent review, exact-head CI, teacher/curriculum verification and Owner approval consider enabling the new path.

## Result
This document is an integration inventory and blocker record only. It does not implement a live storage switch or authorize migration, merge, Firebase writes, deployment, APK replacement, pilot release or production release.
