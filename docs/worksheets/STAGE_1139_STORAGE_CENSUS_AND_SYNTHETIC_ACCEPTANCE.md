# Stage 1139 — PacEdu storage census and synthetic acceptance tests

Date: 2026-12-21  
Baseline main commit: `016ca8ec7f1c329a1e14c11b56562585629702f9`  
Working branch: `stage-1138-storage-recovery-fixtures`

## Scope and evidence

A recursive Git tree query returned 826 repository files, including 592 JavaScript/CommonJS/HTML files; the tree response was not truncated. Searches against the baseline main branch returned:
- `localStorage`: 100 code-search results, 94 distinct JavaScript/HTML paths. All 94 returned paths were fetched and inspected for storage calls.
- `sessionStorage`: 26 distinct JavaScript/HTML paths. All 26 returned paths were fetched and inspected.
- `removeItem`: 45 distinct JavaScript/HTML paths. All 45 returned paths were fetched and inspected for deletion/reset call sites.
- `createObjectURL download`: 7 code-search paths, including report and handoff exports.
- Migration-oriented code search returned design/audit documents, not a demonstrated production learner-data migration implementation.

This is a broad, reproducible source census, but it is **not a mathematically complete call graph**. GitHub code search is capped at 100 matches and does not prove that every indirect import, alias, dynamically generated key, IndexedDB/Cache API user, embedded script, or runtime caller has been covered. The stage must remain blocked until a repository-wide static analysis or equivalent exhaustive local scan closes those gaps.

## Confirmed persistence key families

| Family | Confirmed key names / patterns | Main owners and callers |
|---|---|---|
| Learner identity | `pacificEducationIndividualUserContextsV1`, `pacificEducationCurrentPacEduIdV1`, `pacificEducationUserId` | Individual User Context, registration/workspace, identity alignment |
| Session registration and role | `pacificEducationPilotRegistration`, `pacificEducationPilotRole`, `pacificEducationPilotRegistered`, `pacificEducationActiveRole`, `pilotRegistrationName`, `pilotRegistrationRole` | Pilot User Workspaces, Single Pilot Entry, Sequential Role Workspaces, Mandatory Box Sequence |
| Country and curriculum | `pacificEducationPilotCountry`, `pacificEducationPilotCountryName`, `pacificEducationCurriculumCountryCode`, `pacificEducationRegistrationCountryCode`, `pacificEducationLinkedCurriculumCountryCode`, `pacificEducationLinkedCurriculumSpaceVersion` | Registration Context, Country Config, curriculum and workspace modules |
| School and class | `pacificEducationSchoolCountry`, `pacificEducationSchoolName`, `pacificEducationSchoolRegistrationNumber`, `pacificEducationClassId`, `pacificEducationPrototypeClassRosters`, `pacificEducationClassReference` | School Identity, Country/School/Class List, Teacher Class Roster Context |
| Learner responses and media | `pacificEducationActivityResponses`, `pacificEducationHomeSubmissions`, `pacificEducationOfflineProgressQueue` | Learner Activity Runtime, Camera Evidence, Teacher Review Queue, Teacher Quick Manual Answer, Role Activity Packs, Offline Runtime, assessments |
| Progress and assessment | `currentDayNumber`, `currentDay`, `dailyLessonDay`, `pacificEducationStudentDailyActivityProgressV1`, `pacificEducationTermBaselineAssessments`, `pacificEducationAssessments`, `pacificEducationApprovedHomeAssessments` | Core, Daily Progress Flow, Sequential Role Workspaces, dashboards, baseline and assessment modules |
| Teacher review / guardian | `reviewStatus` and review fields within response rows; guardian queue key; approval key in Teacher Daily Activity Coordinator | Teacher Review Queue, Guardian Review Controller, teacher coordinator |
| Institution and payments | `pacificEducationInstitutionFeeRegistryV1`, `pacificEducationUniversityFeeWorkflowV1`, `pacificEducationPaymentLinksV1` | Institution Fee Registry, University Fee Workflow, Payment Links |
| Curriculum / governance evidence | Registry-specific `KEY` / `STORAGE_KEY` values in curriculum evidence, verification, source mapping, coverage, approval, production-release and external-review modules | Curriculum registries, release and approval registries, review evidence registries |
| Adaptive capability | `pacificEducationCapability`, `pacificEducationCapability:student:<encoded-class>:<encoded-student>`, class/student-suffixed adaptive status/next-activity/signature keys | Capability Selector, Adaptive Learning Controller, Student Progress Dashboard |
| Voice / accessibility | `pacificEducationVoiceResume`, persisted speech conversation key, role/session context, accessibility preferences | Speech Voice, Registration Voice Isolation, Single Pilot Entry and navigation modules |

The table is a key-family summary, not a complete literal key catalogue. Registry modules commonly hold their key in a module-level `KEY` or `STORAGE_KEY` constant, and some callers pass a computed key into generic read/write helpers.

## Reset and deletion caller matrix

| Caller / module | Observed operation | Classification and risk |
|---|---|---|
| `pacificEducationPrototypeTestSessionReset.js` | Removes explicit progress/test evidence key lists, removes offline queue, clears matching prototype caches and unregisters matching service workers | Broad prototype test-session reset; must never be invoked automatically during startup, migration or recovery |
| `pacificEducationCore.js` | `resetPrototypeState()`, `resetPrototypeProgress()` | Resets in-memory prototype state and persists it; progress reset preserves selected identity/workspace/student/curriculum fields |
| `pacificEducationIndividualUserContext.js` | Clears current PacEdu ID and user ID | Session/current-user pointer cleanup, not a full identity-store deletion |
| `pacificEducationPilotUserWorkspaces.js` | Removes pilot registration, role, active-role and registration-name/session keys | Sign-out/session cleanup |
| `pacificEducationSequentialRoleWorkspaces.js` | Clears role/session registration keys; may remove selected level key for learner roles | Role-sequence reset; scope needs authorization and evidence-retention review |
| `pacificEducationInstitutionSetup.js` | Removes institution setup key and restores defaults | Institution configuration reset |
| `pacificEducationTeacherClassRosterContext.js` | Removes selected class and student selection keys | Context selection cleanup; not necessarily roster deletion |
| `pacificEducationStudentCoverageContext.js` | Clears learner/class coverage pointer | Context cleanup |
| `pacificEducationOfflineRuntime.js` | `clearQueue()` saves an empty queue | Destructive queue clear; must not be used as automatic recovery |
| Curriculum registries | Reset/clear in Evidence Registry, Verification Audit Trail, Source Mapping Workspace, Document Reference Registry, Coverage Engine and Alignment Import Workspace | Deletes governance/curriculum records; requires explicit owner authorization and backup |
| Production/release registries | Reset in Production Gate Audit, Requirement Registry, Issue Register, Release Evidence Registry, Review Decision, External Approval and Independent Review Request modules | Deletes release/governance evidence; must be excluded from learner resets |
| External specialist registries | Reset in specialist completion/evidence registries | Deletes external review evidence |
| Owner test utilities | Owner Prototype Test Session, Owner Prototype Test Checklist, lesson-progress and assessment-gate pages snapshot/clear/restore selected keys | Test-only; snapshot/restore itself needs isolation and failure-safe handling |
| Other prototype utilities | Five Minute Practice, national term calendar, secure link authorization, central bridge, verified education relationship and secure communication expose reset/clear functions | Must be separately classified; not all are learner-data resets |
| Emergency Recovery Controller | Manual `resetSafeMode()` | Safe-mode flag reset only; not learner-data restore |

Additional non-reset deletions include speech resume cleanup, user-setting reset, business-advertising draft clear, class/student selection changes and voice conversation cleanup. These must not be conflated with a full learner-data reset.

## Export, backup, restore and migration callers

### Confirmed export/download paths
- Curriculum Evidence Registry: `exportEvidence()`.
- Curriculum Source Mapping Workspace: `exportMappings()`.
- Curriculum Document Reference Registry: `exportReferences()`.
- Curriculum Alignment Import Workspace: `exportData()`.
- Curriculum Quality Register: `exportText()` and text-file download.
- Production Release Handoff Packet: `exportJSON()` and JSON download UI.
- Additional download-producing workspaces were found by `createObjectURL` search, including teacher resources, linked teacher plans and worldwide jobs. These are not verified complete learner-evidence backups.

### Confirmed restore-like paths
- Registration Context restores selected registration preferences.
- Business Advertising restores an unsent local draft.
- Daily Lessons restores lesson structure in memory.
- Owner lesson-progress and assessment-gate utilities restore selected test snapshots.
- None of these demonstrates a complete, verified learner response/photo/audio/review restore service.

### Backup and migration status
- A complete learner evidence backup with independent storage, encryption/access control, verified restore, record counts, checksums and media-link reconciliation was not demonstrated.
- A production learner-data migration implementation, durable transaction journal, restart recovery, verified rollback and idempotent retry were not demonstrated.
- The 115-day compatibility and backup/recovery/migration documents are specifications/audits, not proof of production runtime behavior.

## Synthetic acceptance tests added

Files on this branch:
- `tests/fixtures/pacedu-storage-recovery-synthetic-fixtures.cjs`
- `tests/pacedu-storage-recovery-synthetic.test.cjs`

The tests cover:
1. Synthetic-only fixture guard and forbidden real-data targets.
2. Byte-preserving read-only inspection and response-to-photo/audio/review relationship assertions.
3. Quarantine of malformed JSON, wrong-shaped JSON and invalid records without overwriting original raw values.
4. Version-conflict handling and retry for two concurrent synthetic writers.
5. Interrupted transaction rollback and idempotent repeated recovery.

The new test file was added to the `npm test` script in `package.json`.

A local isolated Node test run of the five synthetic scenarios passed (5/5). This validates the fixture contract and in-memory model only; it does **not** validate the PacEdu production/localStorage adapters, and it does not replace the repository's full regression suite.

## Safety boundary and remaining gate

- No learner data, local browser profile, Android WebView data, Firebase/Firestore record, backup, or media blob was accessed or changed.
- No production runtime module was modified.
- No automatic expiry or eviction was introduced.
- No Firebase write, deployment, merge, APK build/replacement, or release action occurred.
- The fixture and test changes are isolated on `stage-1138-storage-recovery-fixtures`; main remains unchanged.

**Stage 1139 status: BLOCKED — implementation gate not passed.** The 94 localStorage search hits, 26 sessionStorage paths and 45 removeItem paths were inspected, and the synthetic test contract is connected to `npm test`. However, an exhaustive alias/import/call graph across all 592 code files and every non-Web-Storage persistence mechanism has not been proven. Runtime repair must wait until that final census is closed.
