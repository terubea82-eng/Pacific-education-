# PacEdu recovery and storage-owner census — Stage 1144

**Scope:** read-only source inspection at repair branch parent `17bb8e37aefb3ec11a15b620092918dfc7576ab4`.
**Purpose:** record verified findings for the remaining caller/recovery gate.
**Status:** PARTIAL CENSUS — NOT A COMPLETE STORAGE MATRIX.
**Data safety:** no learner browser profile, localStorage, sessionStorage, media payload, live database, or production account was accessed or changed.

## 1. Verified reset, export, backup, restore and migration findings

| Path / component | Verified behavior | Boundary / unresolved issue |
|---|---|---|
| `src/js/pacificEducationPrototypeTestSessionReset.js` | Prototype reset invokes Core reset; removes listed progress and test-evidence keys; removes `pacificEducationOfflineProgressQueue`; clears selected prototype caches and unregisters matching service workers. | Destructive test-session utility. Must not be used for learner recovery, migration, normal resume, or preservation testing. |
| `js/pacificEducationCore.js` / `resetPrototypeProgress()` | Resets prototype progress and assessment history in core state. | Not a production data-management or restore function. |
| `src/js/pacificEducationEmergencyRecoveryController.js` | Loads only explicitly approved fallback JavaScript components, verifies component APIs and security dependencies, records in-memory attempts, and can enter safe mode. | Despite its name, this is not a learner-data backup, restore, export, migration, or database recovery implementation. It declares prototype-only and production backend required. |
| `STAGE_20_5_BACKUP_RECOVERY_MIGRATION_IMPLEMENTATION_SPEC.md` | Defines required production backup, isolated restore, integrity, migration, rollback, access, monitoring and independent verification controls. | Its own status says specification prepared and practical implementation required; production approval not granted. |
| `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` | Earlier audit documentation identifies snapshot/clear/restore behavior for selected localStorage keys. | Owner test utilities only; not a verified general learner backup or restore path. Their implementation and safety boundaries still need a separate exact review. |

**Finding:** no complete, independently verified production backup/export/restore/migration path was established by this pass. A documented specification and a JavaScript component recovery loader are not evidence of working learner-data recovery.

## 2. Additional storage owners and hazards confirmed

| Storage key | Confirmed owner(s) | Confirmed behavior / risk |
|---|---|---|
| `pacificEducationAccountIdentity` | `src/js/pacificEducationIdentityRegistry.js` | JSON parse failure returns an empty object; subsequent create/write can replace unreadable raw content. Browser-local prototype identity, not server authority. |
| `pacificEducationPaymentLinksV1` | `src/js/pacificEducationPaymentLinks.js` | Parse failure or invalid/empty value falls back to default links; authorized configure operation writes the resulting array. Provider links default to NOT_CONFIGURED; browser state does not confirm payment. |
| `pacificEducationInstitutionInformationRegistryV1` | `src/js/pacificEducationInstitutionInformationRegistry.js` | Stores institution entries and decisions together. Load catches parse errors; save catches storage errors without surfacing failure to the caller. |
| `pacificEducationTeacherDailyActivityRequestsV1` | `src/js/pacificEducationTeacherDailyActivityCoordinator.js` | Request list is truncated to last 200 records. |
| `pacificEducationSchoolConceptCoordinationV2` | `src/js/pacificEducationTeacherDailyActivityCoordinator.js` | Coordination groups are read, updated and rewritten as one JSON value; no cross-tab compare-and-swap or transactional protection was verified. |
| `pacificEducationTeacherDailyApprovalsV1` | `src/js/pacificEducationTeacherDailyActivityCoordinator.js` | Approval map is browser-local; malformed JSON falls back to an empty object. Approval is explicitly described in code as pilot-only, not a production authorization boundary. |

The teacher coordinator also reads country, curriculum, school, class, subject, term and day context from multiple localStorage/sessionStorage values and school/roster globals. Those dependencies must be included in the eventual exact key-to-caller matrix.

## 3. Existing learner-evidence paths still requiring full caller enumeration

Previously identified shared stores remain critical:

- `pacificEducationActivityResponses`: learner activity, camera evidence, role activity, teacher manual-answer and teacher-review paths. Some writers serialize only the last 500 rows.
- `pacificEducationHomeSubmissions`: audio/formal assessment evidence; paths include a last-100 retention limit.
- `pacificEducationOfflineProgressQueue`: prototype progress queue; malformed reads can appear empty and a subsequent write can replace unreadable data; explicit clear API is destructive.

These are not safe to repair by simply removing limits. Browser quota behavior, media payload sizes, archival, retry and recovery must be measured and tested first.

## 4. Required next census work

1. Enumerate every direct and wrapped read/write/remove/clear call for each key, including dynamic key builders and session keys.
2. Trace all caller chains for identity, institution, country, payment, school, teacher approval, learner evidence and review records.
3. Inspect the owner test utilities and every export/download/import/restore candidate in full.
4. Distinguish application/source rollback from data migration rollback; define non-destructive recovery for each.
5. Add synthetic tests for malformed raw-value preservation, multi-tab/concurrent writes, interrupted writes, quota failure, restore merge, migration rollback, and real media-blob hash/link integrity.
6. Do not connect any adapter to live learner stores until the complete matrix and independent review are complete.

## 5. Release decision

- No live learner records, photos, audio, assessments or teacher approvals were accessed or altered.
- No automatic expiry, eviction, truncation change, reset, or deletion was introduced by this audit.
- No Firebase/backend activation, APK change, merge to main, or production deployment was performed.
- The production authorization gate remains separate and blocked until its required evidence is independently supplied and approved.

**Conclusion:** Stage 1144 adds verified recovery-path and owner findings, but the complete census and production recovery gate remain OPEN.
