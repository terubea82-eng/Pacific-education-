# PacEdu evidence-storage key inventory — 16 December 2026

Status: staging audit only. This is a source-code inventory, not approval to migrate or change storage. No key in this document is automatically migrated by the live app.

## Why this inventory exists

The migration coordinator accepts an explicit list of keys. It does not enumerate localStorage. The current migration primitive expects a JSON array and wraps each array element as a legacy payload. Object-shaped, scalar, identity, selection and configuration records must not be passed to that generic array migrator.

## Observed array-shaped candidate evidence stores

| Key | Observed producer / consumer | Observed shape and constraints | Migration decision |
|---|---|---|---|
| `pacificEducationOfflineProgressQueue` | `src/js/pacificEducationOfflineRuntime.js` | JSON array; queue reader validates records; eventId is not guaranteed on all legacy entries. Queue writes are currently localStorage read/modify/write. | Candidate only. Require stable event identity, producer mapping, queue reconciliation and cross-tab transaction tests before runtime switch. |
| `pacificEducationCurriculumCoverage` | `src/js/pacificEducationCurriculumCoverageEngine.js`, daily progress recorder, teacher/student dashboards | JSON array of indicator coverage and stage evidence. The mainline engine currently has separate retention/error-handling issues being repaired in PR #465. | Candidate only. Coordinate PR #465 and archive-aware APIs before migration. |
| `pacificEducationActivityResponses` | `src/js/pacificEducationCameraEvidence.js`, `src/js/pacificEducationEvidenceBasedAbility.js` | JSON array; may include learner responses and camera/photo data URLs. Camera path allows large images; evidence-store append limit is 128 KiB. | Do not migrate through the generic record path until media storage, size limits, consent, access control and retention are designed. |
| `pacificEducationTermBaselineAssessments` | `src/js/pacificEducationTermBaselineAssessment.js` | JSON array; baseline answers may include audio data; writer retains only the latest 500 entries. | Candidate only. Confirm retention/archiving and media-size behaviour; preserve original source. |
| `pacificEducationTermExaminationMarksV1` | `src/js/pacificEducationEvidenceBasedAbility.js` | JSON array of teacher-entered term examination marks. | Candidate only. Require role/teacher authorization and audit review. |
| `pacificEducationAbilityReviewRecordsV1` | `src/js/pacificEducationEvidenceBasedAbility.js` | JSON array of teacher ability-review records. | Candidate only. Require role/teacher authorization and review-status preservation. |
| `pacificEducationHomeSubmissions` | `js/assessments.js` | JSON array; writer keeps last 100; may include learner names, audio and image data. | Do not migrate until privacy, consent, media-size and retention rules are approved. |
| `pacificEducationAssessments` | `js/assessments.js` | JSON array of assessment summary records. | Candidate only. Map assessment identifiers and retry semantics before migration. |
| `pacificEducationApprovedHomeAssessments` | Student/teacher dashboard consumers | JSON array of approved home-assessment records. | Candidate only. Verify approval provenance and role-based access before migration. |

## Observed object-shaped stores — incompatible with the generic array migrator

- `pacificEducationCoreState` — core learner/application state object.
- `pacificEducationStudentSkills` — student skills state object.
- `pacificEducationPrototypeClassRosters` — object keyed by class reference.
- `pacificEducationTerm1Prerequisites` — object with an `indicators` array.

These require separate schema-specific adapters and validation. Passing them to the generic array migrator would quarantine the entire raw value as wrong shape; they must not be included in the coordinator's array-key list.

## Identity, configuration and scalar context — not learner-evidence migration inputs

Examples include selected class/student references, subject, term, level, current day, language, role, country and school settings. These are configuration or identity context, not generic evidence events. They require their own privacy and authorization decisions and must not be bulk-copied into the learner evidence store.

## Required gates before any live migration

1. Complete the exhaustive source-to-consumer map for all evidence producers and readers; this inventory is deliberately a verified initial set, not a claim of completeness.
2. Classify every key by exact JSON schema, maximum record size, sensitivity, retention policy, authority/provenance and owning module.
3. Give each event a stable ID at capture and preserve it across retries, reloads, export, migration and server receipt.
4. Use schema-specific adapters for object-shaped state and media-bearing records; do not use the array wrapper for them.
5. Back up source values, migrate in a controlled staging copy, verify payload equality and counts, and keep original localStorage untouched until independent acceptance.
6. Integrate an asynchronous startup barrier only after all consumers can handle explicit unreadable/loading/error states. A synchronous localStorage API cannot safely be swapped for IndexedDB by a drop-in wrapper.
7. Test two-tab writes, reload/force-stop, interrupted migration, quota failures, database upgrades and Android WebView recovery.
8. Keep remote sync disabled until authenticated server receipts, exact-event acknowledgement and selective retry are implemented.

## Current release boundary

The IndexedDB store and migration coordinator remain explicit-call test foundations and are not loaded by `src/index.html`. No automatic migration, learner-data rewrite, Firebase write, production deployment or APK replacement is authorized.