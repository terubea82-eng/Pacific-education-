# PacEdu 115-day migration — progress-history compatibility audit

**Status:** design/audit only; no runtime migration is authorized or implemented.  
**Baseline inspected:** `main` at `2a00028d03ec6d6815e8453f18d2f993f480c5b4` on 2026-12-06.  
**Purpose:** define preservation requirements before replacing the prototype's 365-day progression bounds with the 115-instructional-day calendar.

## Verified current implementation

| Area | Current behavior | Migration risk |
|---|---|---|
| Core state | `js/pacificEducationCore.js` stores state in localStorage key `pacificEducationCoreState`; state includes `learningHistory`. | Existing history must remain readable and unchanged. |
| Core completion | `recordLessonCompletion` accepts integer-like day values from 1 through 365 and blocks values outside that range. | Replacing the bound alone could reject valid new calendar positions or reinterpret historical days. |
| Duplicate detection | Core completion duplicate check uses completion status, numeric day, student ID (when supplied), and class ID. It does not include term, academic year, subject, or calendar version. | Same day number in different academic years/terms may collide; subject-specific lesson completions can be conflated. |
| Dashboard | `js/dashboards.js` defines `MAX_DAY = 365`; `toValidDay` clamps values above the maximum to 365. | Silent clamping can turn an invalid or legacy value into a different apparent completion position. |
| Daily flow adapter | `src/js/pacificEducationDailyProgressFlow.js` reads Core day or `currentDayNumber`; writes `currentDayNumber`, `currentDay`, and `dailyLessonDay`; bounds are 1–365. | Compatibility keys have no explicit calendar/year namespace. |
| Offline queue | `src/js/pacificEducationOfflineRuntime.js` stores metadata in `pacificEducationOfflineProgressQueue`; queue items include type, lessonId, dayNumber, completed, queuedAt; day validation is 1–365. | Queued old and new calendar events need deterministic interpretation without destructive clearing. |
| Daily recorder | `src/js/pacificEducationDailyProgressRecorder.js` reads selected subject, term and current day; builds activity IDs from day and subject. Firebase prototype progress ID is `studentId-day-dayNumber`. | The Firebase ID omits class, subject, term, academic year and calendar version. No Firebase writes are authorized by this audit. |

## Non-negotiable preservation rules

1. Do not delete, rewrite, renumber, or bulk-migrate existing `learningHistory`, assessment evidence, coverage records, or offline queue entries.
2. Do not infer that a legacy day 1–115 is the same school-calendar position as a new day 1–115. Historical records remain legacy until an explicitly approved mapping exists.
3. Do not clamp out-of-range values into the new range. Reject new invalid inputs with an explicit error; preserve old records as historical data.
4. Do not identify a completion solely by learner + day. A future stable identity must distinguish at least academic-year/calendar identity, class, learner, subject/activity, and instructional day; term/day-of-term should be retained as explicit metadata.
5. Preserve the existing Core authorization gates and the single protected progression authority. No secondary completion handler or parallel progress counter.
6. Offline queue migration must be additive and backward-compatible. Existing queued items must remain inspectable and retryable; conflicting or ambiguous items require manual review, not automatic deletion or deduplication.
7. No client-side migration may write to Firebase or alter production learner records. Prototype and production persistence must remain clearly separated.

## Proposed future record envelope (design only)

New records should carry explicit, non-derived calendar identity alongside legacy-compatible fields:

- `calendarVersion`: fixed identifier such as `pacedu-115-v1`
- `academicYearId`: approved school-year identifier; never guessed from device date
- `termId`: `T1`, `T2`, or `T3`
- `dayOfTerm`: integer 1–45, 1–45, or 1–25 as appropriate
- `instructionalDayNumber`: global 1–115 position
- `legacyDayNumber`: populated only when faithfully preserving an old record; never silently converted
- `classId`, `studentId`, `subjectId`, `activityId`, and source evidence references

This envelope is a proposal, not a production schema or approval to write data.

## Required tests before any runtime change

### Calendar identity and boundaries
- Verify T1 days 1–45 map to global days 1–45.
- Verify T2 days 1–45 map to global days 46–90.
- Verify T3 days 1–25 map to global days 91–115.
- Reject day 0, negative, fractional, 46th T1/T2 day, 26th T3 day, global day 116, unknown term, missing year identity, and malformed calendar version.
- Ensure the mapping is reversible and does not depend on wall-clock date.

### Historical state preservation
- Load a fixture containing legacy days 1, 115, 116, 365 and an out-of-range historical value; assert every original object and evidence field remains byte-for-byte or deep-equal unchanged.
- Verify old records display as historical/legacy, not as new 115-day records.
- Verify no reset, clamping, renumbering, or duplicate deletion occurs on app startup, resume, or migration retry.

### Duplicate and identity behavior
- Same learner/class/day in two academic years must not collide.
- Same learner/class/day across different subjects/activities must not be silently conflated.
- Same exact new event retried twice must be idempotent.
- Different evidence for the same instructional day must remain separately traceable where the domain permits it.
- Legacy duplicate records must remain intact and be surfaced for review rather than automatically collapsed.

### Offline recovery
- Queue old-format entries and new versioned entries together; read both without data loss.
- Retry must preserve original identifiers and timestamps.
- Conflicts across legacy/new formats must be flagged for manual review.
- Storage unavailable, malformed queue JSON, quota failure, and interrupted writes must not clear the previous queue.
- Confirm no learner names, credentials, secrets, or sensitive evidence payloads are added to the offline metadata queue.

### Protected progression and accessibility
- Only the existing protected Core/dashboard flow may complete and advance a lesson.
- Stop/reload/resume must retain the same learner, class, subject and calendar position.
- Voice, manual Hear This Page, Stop Speech, offline-first, accessibility, and teacher workflows must remain unchanged.
- Verify actual Android device behavior before any production activation; browser viewport tests are not a substitute.

## Release blockers

- A documented, owner-approved academic-year identity and legacy-history policy.
- A complete inventory of all readers/writers of `pacificEducationCoreState`, `learningHistory`, compatibility day keys, coverage/evidence records, and offline queue items.
- A stable event identity design reviewed against existing Core, dashboard, recorder, Firebase adapter, and offline queue contracts.
- Passing regression tests for all scenarios above.
- Separate authorized review for any Firebase/backend persistence change.
- Physical Android verification and owner approval before activation.

**Conclusion:** the 115-day calendar contract must not be wired into runtime by changing numeric limits alone. Preserve existing 365-day prototype history as legacy, introduce explicit calendar identity for new events, and test old/new coexistence before any migration.


## Expanded reader/writer inventory (main at 2a00028d03ec6d6815e8453f18d2f993f480c5b4)

A broader repository search found that the initial list was incomplete. These additional modules participate in the same progress context and must be included in any migration review:

### Learner responses, teacher review and evidence
- `src/js/pacificEducationLearnerActivityRuntime.js`: appends learner activity responses to `pacificEducationActivityResponses`; response/activity IDs incorporate the current day; caps retained response rows at 500.
- `src/js/pacificEducationTeacherReviewQueue.js`: reads and rewrites the same response key, retains the last 500, and can call the daily progress recorder after teacher review.
- `src/js/pacificEducationCameraEvidence.js`: stores photo-evidence response rows in `pacificEducationActivityResponses`; also reads the active learner context from session storage.
- `src/js/paceduTeacherTwoResourceWorkspace.js`: reads response rows and term context to show reviewed work and prepare downloads.
- `src/js/pacificEducationEvidenceBasedAbility.js`: evaluates learner evidence from the shared response key and uses term/subject context; its evidence interpretation must not be recalculated by a calendar-only migration.
- `src/js/pacificEducationRoleActivityPacks.js`: stores role evidence in `pacificEducationRoleActivityEvidenceV1`, links work to teacher review responses, and writes daily progress to `pacificEducationStudentDailyActivityProgressV1`.
- `src/js/pacificEducationPrototypeTestSessionReset.js`: contains explicit reset/clear behavior for prototype test sessions, including the offline queue. This reset utility must never be invoked as part of a normal migration or learner resume.

### Additional day-context consumers
- `src/js/pacificEducationTermSelector.js`: reads the legacy global day to resolve the selected term/day.
- `src/js/pacificEducationCurriculumLessonRenderer.js`: reads and writes global day keys and currently clamps navigation to 1–365.
- `js/dailyLessons.js`: reads the global day and clamps generated lesson selection to 1–365.
- `src/js/pacificEducationPilotRuntimeRepair.js`: clamps its fallback day to 1–365.
- `src/js/pacificEducationIndividualUserAlignment.js`: writes a cached learner profile with day context and displays “of 365”.
- `src/js/pacificEducation856BoxActivation.js`: previous/next controls update both `pacificEducationPilotTermDay` and `currentDayNumber`.
- `src/js/pacificEducationInteractionRepair.js`: creates demo activity/evidence records from the global day and selected subject/term.
- `src/js/pacificEducationLinkedTeacherPlans.js`: loads and displays teacher plans using a day clamped to 1–365.
- `src/js/pacificEducationEnglishWorksheetLibrary.js`: exposes a 1–365 teaching-day input and uses the global day as its default.
- `js/assessments.js`: reads and writes legacy day context during assessment workflows.
- `src/js/dashboards.js`: separate dashboard adapter reads Core learning history and exposes progress summaries.

### Backend contract boundary
- `firestore.rules` defines `/progress/{progressId}` create authorization tied to the authenticated UID; update and delete are denied in the inspected rule section.
- Two prototype callers invoke `PacificEducationFirebase.saveProgress`: daily lesson recording and assessment recording. The daily recorder's progress ID is learner + day; assessment IDs are timestamp-derived. This audit does not inspect or authorize Firebase service implementation changes, rules changes, or any backend writes.

## Expanded migration blockers

- A single `currentDayNumber` key is consumed by lesson generation, assessment, teacher plans, worksheet UI, user alignment, and navigation. A 115-day change therefore requires a coordinated reader/writer migration, not a Core-only patch.
- The shared `pacificEducationActivityResponses` key contains learner work and review state. Some writers truncate to the most recent 500 rows. Migration tests must prove the migration itself adds no truncation or loss and must preserve existing application retention behavior unless separately reviewed.
- Camera evidence includes image payloads in learner response storage; do not copy those payloads into a new calendar index or offline queue.
- The role-activity progress stores are separate from Core history and need their own identity/retention tests.
- Prototype test reset utilities are destructive by design. Normal startup, migration and resume paths must never call them.
- Search-based inventory is not a proof that every consumer has been found. Before runtime edits, perform a complete repository-wide search for every legacy day key, progress store, event name, recorder API, and Firebase progress call, then classify each as read, write, display, test-only, or reset-only.



## Second-pass repository-wide search findings

Searches for the exact progress keys and legacy day context found additional consumers not included in the first expanded inventory:

### Additional response readers/writers
- `src/js/pacificEducationTeacherQuickManualAnswer.js`: teacher manual answers append to `pacificEducationActivityResponses`, with a UI and validation range of 1–365.
- `src/js/pacificEducationDashboardRepair.js`: listens for changes to `pacificEducationActivityResponses` and `currentDayNumber`; it is a display refresh consumer.
- `src/js/pacificEducationStudentProgressDashboardUI.js`: reads approved home assessments, adaptive status and current day, then delegates saving to the daily progress recorder APIs.
- `src/js/pacificEducationSequentialRoleWorkspaces.js`: reads/writes `pacificEducationStudentDailyActivityProgressV1`; stores current day in both `pacificEducationCurrentDay` and `currentDayNumber`; its UI and completion cycle are still bounded to 365.
- `src/js/pacificEducationTeacherDailyActivityCoordinator.js`: reads current day/term context and stores teacher activity approval metadata.
- `js/pacificEducationAssessmentIntegration.js`: clamps assessment day values above 365 and writes compatibility day keys.
- `js/pacificEducationLessonAssessmentConnection.js`: consumes current-day context and has explicit 365 bounds in assessment/lesson connection logic.
- `src/js/pacificEducationAdaptiveLearningController.js`: reads day, subject and term context and writes learner/class capability, score, next-activity and last-review metadata. These adaptive records must not be re-derived or reset by a calendar-only migration.
- `src/js/paceduClass1GuidedStudentWorkspace.js`: passes learner/class/term and current-day context to the daily progress recorder.
- `src/js/pacificEducationPilotUserWorkspaces.js`: exposes “Daily Activities Days 1–365” in student/teacher workspace text and separates supplementary weekend/holiday activities from the daily sequence.

### Test and owner-only utilities
- `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` snapshot, clear and restore selected localStorage keys for isolated owner tests. They are test utilities, not migration code. Their snapshot/restore behavior must be verified before using them against any real learner browser profile.
- Existing regression tests cover selected response, role-progress and teacher-review behaviors, but the search does not establish complete 115-day cross-module coverage.

### Updated dependency classification
- **Core event store:** `pacificEducationCoreState.learningHistory`.
- **Shared learner response/evidence store:** `pacificEducationActivityResponses`.
- **Role activity evidence:** `pacificEducationRoleActivityEvidenceV1`.
- **Role daily activity progress:** `pacificEducationStudentDailyActivityProgressV1`.
- **Offline pending events:** `pacificEducationOfflineProgressQueue`.
- **Current-day compatibility context:** `currentDayNumber`, `pacificEducationCurrentDay`, `pacificEducationPilotTermDay`, plus term/subject/level keys.
- **Adaptive/assessment context:** class/student capability, last score, next activity, adaptive review, assessment and approved-home-assessment stores.
- **Display-only consumers:** dashboard repair, progress dashboard, workspace labels and learner profile display.
- **Reset/test-only consumers:** prototype reset utility and owner test pages; must be excluded from ordinary migration/resume paths.

## Remaining limits of this audit

This is a broad key-based search, not a formal proof of every read/write path. Dynamic key construction, aliases, event-driven persistence, embedded HTML, service worker caches, and connector/backend wrappers may evade literal-key searches. A future implementation must use an AST-aware or otherwise reproducible repository-wide scan and manually inspect every writer, including any `PacificEducationFirebase` wrapper implementation. Do not treat this inventory as permission to alter Firebase rules, backend contracts, test reset tools, or learner records.


## Existing regression coverage versus migration requirements

Inspected test sources on main. The current suite protects useful behaviors, but it does not yet prove safe 115-day migration.

### Existing protections found

- `tests/offline-sync-regression.test.js` checks invalid day rejection, exact duplicate suppression, conflicting completion states requiring manual review, preservation of queued items when a review flag is cleared, and retry blocking while offline.
- `tests/pacedu-role-activity-attempts.test.cjs` checks role activity evidence is stored separately from formal assessment submissions and that learner attempts remain in the role evidence/progress stores.
- `tests/pacedu-teacher-review-isolation.test.cjs` checks teacher review does not overwrite shared adaptive state, that ordinary review does not assign a shared ability level, and that manual answers require an exact selected-class roster match.
- `tests/pacedu-evidence-based-ability.test.cjs` checks evidence is filtered by learner, class, term and subject; unmarked work and repeat attempts do not count as separate evidence; teacher adjustment requires a reason.
- `tests/pacedu-role-activity-packs.test.cjs` explicitly tests a 365-day structured cycle and unique day IDs. This is an existing 365-day expectation that must be deliberately replaced only after the approved 115-day migration contract is wired throughout the app.
- `tests/controller-navigation-wiring.test.js` protects navigation/voice wiring, but is not a progress-history migration test.

### Material gaps

No inspected test currently demonstrates all of the following:
1. Existing Core `learningHistory` survives a calendar upgrade byte-for-byte/deep-equal, including old events with missing or legacy fields.
2. A legacy numeric day 1–115 is not silently reinterpreted as a new calendar position without an explicit academic-year/calendar identity.
3. Same student/day across different class, subject, term, or academic year does not collide; repeat attempts for the same complete activity identity are handled intentionally.
4. Queue duplicate identity includes all required context, and old queue entries lacking new fields remain readable/retry-safe without destructive rewriting.
5. Every existing response, camera evidence, teacher review, role evidence, adaptive and assessment record remains intact through upgrade and app resume.
6. Migration is idempotent across refresh, force-stop/reopen, offline startup, and interrupted upgrade.
7. The 115-day boundaries are enforced across every reader/writer, assessment, teacher plan, worksheet UI, dashboard and workspace; no consumer still clamps to 365 or truncates values.
8. Historical 365-day records and the new 115-day instructional calendar can coexist without changing prior reporting.
9. Firebase progress IDs and server-side authorization/validation have a separately reviewed, approved compatibility plan. Existing Firestore rule validation still permits day up to 365; this is not permission to change rules.

### High-priority defect candidate for a future isolated test

The current offline queue duplicate check compares only `lessonId`, `dayNumber`, and `completed`; the queued record stores `type`, `lessonId`, `dayNumber`, `completed`, and `queuedAt`. It does not store student, class, subject, term, academic year, or calendar version. Thus two learners or subjects with the same lesson/day/completion could be treated as duplicates if they share the queue. This is a confirmed limitation of the current queue shape, not a proposed hotfix. Any correction must be additive/backward-compatible and must not clear or rewrite existing queued events.

### Proposed test-only sequence before runtime migration

1. Capture and deep-compare all legacy stores before/after a no-op migration harness.
2. Add pure calendar identity tests for term/day mapping and invalid inputs (the separate calendar-contract draft tests cover this pure mapping, but are not present on main).
3. Add queue identity compatibility tests using two learners, two classes, two subjects and two academic years with otherwise identical lesson/day/completion values.
4. Add reader/writer contract tests for each store and ensure teacher review/adaptive evidence isolation remains intact.
5. Add idempotence and interrupted-upgrade tests using cloned synthetic browser storage only.
6. Run full automated regression and browser viewport suites; then separately require physical Android offline/resume testing before any release decision.

Do not run destructive owner test pages or prototype reset functions against a real learner profile. All future data-preservation tests should use synthetic isolated storage fixtures.


## Third-pass source verification and correction

### Firebase boundary correction

The earlier inventory wording that described prototype Firebase progress IDs as an active Firebase writer needs qualification. The current `src/js/pacificEducationFirebase.js` is a 16-line disabled integration boundary. It explicitly states that the Firebase Web SDK is not loaded and exports only `productionIntegrationEnabled: false`, `prototypeOnly: true`, and status `PRODUCTION_BACKEND_NOT_ACTIVATED`. The inspected Firestore rules contain a `/progress/{progressId}` match, but that rule alone does not prove a live client writer or an active backend. The daily recorder and assessment code may attempt to call `PacificEducationFirebase.saveProgress`, but the current exported boundary does not provide that method. Therefore:
- Treat these as dormant/prototype call sites, not verified live Firebase writes.
- Do not change Firestore rules or attempt backend migrations as part of this client-side audit.
- Before backend activation, separately design and authorize a real server-side schema, identity, validation and security review.

### Exact Core duplicate identity

Inspection of `js/pacificEducationCore.js` confirms `recordLessonCompletion` validates day 1–365 and requires a class ID. Its duplicate predicate compares completed status, numeric day, student ID only when supplied, and class ID. It does not compare lesson ID, subject, term, academic year or calendar version. This confirms the Core collision risk and shows that missing student ID broadens the duplicate match.

### Exact offline queue identity

Inspection of `src/js/pacificEducationOfflineRuntime.js` confirms:
- Stored queue item fields are only `type`, `lessonId`, `dayNumber`, `completed`, and `queuedAt`.
- Duplicate suppression compares only `lessonId`, `dayNumber`, and `completed`.
- Conflict candidates use `type`, `lessonId`, and `dayNumber`, and only flag a conflict when completion state differs.
- `clearQueue()` replaces the queue with an empty array; it is destructive and must never be used during migration.
- Queue status explicitly labels the integration prototype-only and says real-device testing is required.

## Concrete synthetic regression fixture plan

The future test implementation should use an in-memory storage shim or isolated temporary browser profile only. Never point these tests at a real learner's localStorage.

| Fixture | Setup | Required assertion |
|---|---|---|
| Legacy history | Seed Core state with mixed old history rows, including absent optional fields | Upgrade/resume leaves every legacy row deep-equal and in original order |
| Legacy day ambiguity | Seed old day 17 with no calendar/year identity | No automatic conversion to new instructional day 17; row remains legacy/unknown |
| Cross-class Core events | Same learner and day, two class IDs | Distinct completions do not collide after approved identity model |
| Cross-subject events | Same learner/class/day, two subjects | Distinct subject activities are retained |
| Cross-year events | Same learner/class/subject/day, two academic-year IDs | Records remain distinct |
| Missing learner identity | Completion event lacks student ID | Reject or quarantine as ambiguous; do not silently match a different learner |
| Queue learner isolation | Two queue entries identical except learner ID | Both retained by the future full-identity queue |
| Queue backward compatibility | Seed old five-field queue entries | Entries remain readable/retry-safe; no forced destructive rewrite |
| Queue conflicting outcomes | Same full event identity, completed true versus false | Manual review conflict is surfaced; neither entry silently discarded |
| Queue migration idempotence | Run migration twice over mixed legacy/new queue | Second run makes no further changes |
| Interrupted migration | Simulate interruption between staged writes | Restart resumes safely; no source store is deleted or truncated |
| Evidence retention | Seed activity responses, camera evidence, teacher reviews and role evidence | All source payloads and IDs remain unchanged |
| Offline resume | Seed pending queue, reload with network disabled, then reconnect in synthetic harness | Pending items persist and retry only under their approved identity |
| Reset isolation | Spy on reset/clear APIs during startup/migration/resume | No reset utility or clearQueue call occurs |

These are acceptance tests for a future migration design, not tests already implemented or passed. The identity fields must be agreed before code is written; do not invent an academic-year ID or calendar version for production records.


## Fourth-pass test-harness safety review

The existing Node regression tests inspected for this audit already use isolated in-memory test doubles:
- `tests/offline-sync-regression.test.js` creates a fresh `Map`-backed fake localStorage and executes the offline runtime in a Node VM context.
- `tests/pacedu-role-activity-attempts.test.cjs` uses a fake DOM and a fresh `Map`-backed storage harness.
- `tests/pacedu-teacher-review-isolation.test.cjs` seeds an in-memory Map with synthetic response and adaptive-state fixtures.
- `tests/pacedu-evidence-based-ability.test.cjs` uses an in-memory Map for localStorage/sessionStorage and a Node VM context.

These are suitable patterns for adding synthetic-only migration contract tests. They do not require opening a learner's browser profile or calling Firebase. The package test script invokes Node's test runner over named test files; although Firebase is listed as a project dependency, the inspected tests do not import or initialize Firebase.

Safety condition for any new tests:
1. Keep storage as a fresh per-test Map; never use browser automation against the signed-in user profile.
2. Stub time/ID generation where deterministic snapshots are needed.
3. Do not import `pacificEducationFirebase.js` as evidence of a backend; it is currently a disabled boundary.
4. Do not invoke `clearQueue`, prototype reset pages, Firebase SDK, network requests or service-worker registration from the test harness.
5. Assert exact preservation of source values and ordering; test only pure transformations over cloned synthetic fixtures.
6. Keep tests out of production startup and do not change learner-facing runtime behavior in this audit PR.

This review establishes that a safe isolated test approach is technically feasible. It does not mean the proposed migration exists, has been implemented, or has passed tests.


## Fifth-pass identity contract proposal (design only; not approved or implemented)

### Current producer identity findings

A fresh source inspection found three more important details:
- `src/js/pacificEducationDailyProgressRecorder.js` requires class and student context for its normal record path, derives a fallback activity ID as `daily-{dayNumber}-{subjectId}`, and dispatches a completion event carrying class, student, day, activity, subject and term.
- Its optional Firebase call uses `progressId = {studentId}-day-{dayNumber}` and a separate generic activity ID `daily-lesson-day-{dayNumber}`. The currently loaded Firebase integration boundary is disabled and has no `saveProgress` method, so this is a dormant call site, not an active write.
- `src/js/pacificEducationOfflineSyncController.js` derives its event hash from type, lesson ID, day number and completion flag; its conflict key uses type, lesson ID and day number. It cannot distinguish learners/classes/subjects/terms/years.
- `src/js/pacificEducationTermSelector.js` dispatches class, level, selected subject and term, but no academic-year ID or calendar version. A selected term string is not proof of a verified school calendar.

### Proposed identity envelope for future new events

This is a proposal for owner and curriculum-administration review. It must not be wired into live records until all required identifiers have an authoritative source.

| Field | Proposed meaning | Rule |
|---|---|---|
| `eventId` | Stable opaque identifier for one learner event | Generated once at event creation; preserved through offline retry; never recomputed from day alone |
| `schemaVersion` | Event envelope version | Required for new events; legacy records remain explicitly legacy |
| `calendarVersion` | Approved instructional calendar definition | Required for new calendar-bound events; no default invented |
| `academicYearId` | Authoritative school year identity | Required; do not infer from device date |
| `termId` | Canonical term identifier | Required; must match approved calendar |
| `dayOfTerm` | Day position within the term | Integer within that term's approved length |
| `instructionalDayNumber` | 1–115 sequence position | Derived and cross-validated against term/day; never used to rewrite historical `day` |
| `classId` | Canonical class reference | Required and roster-verified |
| `studentId` | Canonical learner reference | Required and roster-verified |
| `subjectId` | Canonical approved subject identifier | Required; no display-name-only substitution |
| `activityId` | Stable curriculum activity identity | Required; unique within approved content/version context |
| `legacyDayNumber` | Original legacy day value, if applicable | Read-only provenance; never silently interpreted as new 115-day position |
| `occurredAt` | Original event time | Captured once; not used to infer academic year |

The event identity tuple for uniqueness should be based on `academicYearId + calendarVersion + termId + dayOfTerm + classId + studentId + subjectId + activityId`, with `eventId` as the stable transport/idempotency key. The tuple is a logical uniqueness contract, not a recommendation to expose personal identifiers in a document key. Any backend must use opaque IDs and server-side authorization.

### Compatibility and validation rules

1. Old history rows without the new envelope remain readable and byte/value-equivalent; they are not auto-migrated to the new calendar.
2. Existing 1–365 day values remain legacy day values unless an authorised, documented mapping exists. In particular, legacy day 17 is not automatically new instructional day 17.
3. New events require all authoritative identity fields. Missing learner, class, subject, academic year or calendar version means reject/quarantine for review, not guess.
4. Offline retries reuse the exact original `eventId` and envelope. A retry must not mint a new event or overwrite a different learner's work.
5. Same full identity + same outcome is idempotent. Same full identity + contradictory outcome is retained for explicit review; never silently discard either record.
6. Different learner, class, subject, term, academic year, calendar version or activity must not collide.
7. Legacy queue items remain preserved. A future migration may add a separately stored normalized envelope only after a tested, reversible design; it must not rewrite or clear the original queue in place.
8. No client-supplied identity field grants access. Server-side authorization must independently verify authenticated user, roster membership and permitted class/learner relationship before any future backend activation.
9. Calendar dates remain unset until an approved school calendar is supplied. Device date and the current term selector are not authoritative year/calendar sources.
10. The proposed envelope must not change the existing protected voice, navigation, assessment, teacher-review or accessibility flows.

### Unresolved owner decisions before implementation

- Which authority supplies the canonical academic-year ID and when it becomes available?
- Who approves and versions the calendar definition?
- What canonical subject IDs and class IDs are authoritative across institutions?
- Can a learner legitimately be enrolled in multiple classes for the same subject/term, and how is that represented?
- What is the approved policy for a learner transfer or class change during a term?
- Which source is authoritative for activity identity when lesson content is revised?
- What retention and privacy policy governs opaque event IDs and audit provenance?

Until these are answered, this contract remains a review proposal. No migration code, tests asserting this proposal as final policy, Firebase rules, or live progress writers have been changed.


## Sixth-pass authoritative identity-source audit

### Class identity

`src/js/pacificEducationTeacherClassRosterContext.js` uses:
- `pacificEducationSelectedClassId` as the selected class reference.
- `pacificEducationPrototypeClassRosters` as the locally stored class/roster object.
- Class objects contain `classId`, `level`, `section`, `teacherRef`, and `studentRefs`.
- The module marks its roster data `prototype: true` and `productionEligible: false`.

This is a prototype class reference and roster, not proof of a production-authoritative school/class identity. New progress events may carry it as a prototype reference only; do not treat it as a verified production class ID.

### Learner identity

`src/js/pacificEducationStudentCoverageContext.js` stores the selected learner under `pacificEducationSelectedStudentId`, but validates it against the selected class's `studentRefs`. The class roster context also selects a student only if that reference exists in the selected class roster. This is useful local consistency validation, but it is still prototype/localStorage data. It does not establish a production identity provider or authenticated learner account.

### Subject identity

The current selector and recorder use a selected subject string from `pacificEducationSubject` (and fallback display text such as `English`). The term selector dispatches this as `subjectId`, but the inspected path does not resolve it through a canonical, versioned subject-ID registry. Treat it as a selected subject label/prototype value, not a production canonical subject ID.

### Term and academic year

`src/js/pacificEducationTermSelector.js` defaults to the labels `Term 1`, `Term 2`, `Term 3`, stores the chosen label under `pacificEducationTerm`, and dispatches the label with `prototype: true`. It does not provide an academic-year identifier, calendar version, or approved school dates. No `academicYearId` or `schoolYearId` property was found in the inspected main-branch source searches.

### Consequence for the proposed event contract

At present, the repository has no verified production-authoritative source for academic year, calendar version, canonical class ID, canonical learner ID, or canonical subject ID. Existing values are prototype context references and labels. The contract therefore cannot yet be implemented as a production progress identity envelope without an owner-approved identity authority and school-year/calendar governance.

Safe next implementation boundary:
- Unit-test a pure identity validator against synthetic input only.
- Make it require explicitly supplied authoritative identifiers and reject prototype/local-only values unless the test explicitly opts into a prototype fixture.
- Do not add an academic-year default, generate a calendar ID, promote a display subject label to a canonical ID, or infer school year from device date.
- Do not write new fields into learner localStorage or Firebase until the identity authority is agreed.


## Seventh-pass synthetic identity contract harness

Added `tests/pacedu-progress-identity-contract.test.cjs` as a standalone Node test file. It:
- Uses only synthetic IDs and in-memory objects; it imports no PacEdu runtime module and touches no storage, network, Firebase, or learner records.
- Exercises fail-closed checks for required identity fields, prototype/local-only markers, term/day consistency across the 45/45/25 contract, legacy day provenance bounds, and distinct synthetic learner/class/subject contexts.
- Does not generate IDs, infer school year from device time, or define production authentication/authorization.
- Is intentionally not added to the current `npm test` script: it is a proposal/contract harness, not an integration test of production code. Run directly with `node --test tests/pacedu-progress-identity-contract.test.cjs` in a repository checkout if review is desired.
- Must not be treated as proof that current PacEdu runtime emits, validates, or safely persists this envelope. The test duplicates a proposed contract locally and must be reconciled with owner-approved identity governance before any runtime implementation.

No runtime, test runner configuration, package manifest, workflow, Firebase/backend, learner data, APK, or deployment behavior was changed.

## Eighth-pass offline queue compatibility audit

Inspected the current branch's offline runtime, sync controller, and existing isolated regression harness. This is a source audit only; no queue code or learner storage was changed.

### Exact legacy queue contract

`src/js/pacificEducationOfflineRuntime.js` uses localStorage key `pacificEducationOfflineProgressQueue`. Each newly queued item is reduced to five fields: `type`, `lessonId`, `dayNumber`, `completed`, and `queuedAt`.

The current validator accepts day numbers 1–365. The duplicate check compares only `lessonId`, `dayNumber`, and `completed`, omitting `type`, learner, class, subject, term, academic year, calendar version, activity identity, and any stable event ID. Therefore two otherwise identical queue requests from different learner/class/subject contexts can be collapsed into one entry. This is a verified defect candidate in the prototype queue contract, not a production data-loss measurement.

### Sync-controller identity and conflict behavior

`src/js/pacificEducationOfflineSyncController.js` currently:

- Computes `eventId` as a 32-bit FNV-style hash of type, lesson ID, day number and completion state. It is deterministic but does not identify the full learner/calendar event, and opposite completion states produce different hashes.
- Uses only type + lesson ID + day number as the conflict key. Different learners, classes, subjects, terms or years can be grouped into the same conflict.
- Builds outbound batch items by explicitly copying only the legacy five queue fields (plus generated event hash/retry/review flags). If future identity fields are simply added to stored queue items, this mapper will omit them unless separately designed and tested.
- Keeps manual-review flags in a separate localStorage key, keyed by that incomplete conflict key.
- Has no configured server endpoint and labels itself prototype-only; `attemptSync` returns `SERVER_SYNC_NOT_CONFIGURED`. No live server sync is established by this code.

### Preservation and failure-mode observations

- `getQueue()` parses the stored JSON and returns an empty array if parsing fails. A later successful `queueProgress()` call would then save a new array, replacing the malformed raw value. A future migration must not treat parse failure as proof that the queue is empty; preserve the original bytes/value and quarantine for review.
- `clearQueue()` explicitly replaces the queue with an empty array. It must not be called by migration, startup, retry preparation, or compatibility tests.
- A failed `localStorage.setItem` returns `success:false`; callers must not assume the queue was persisted.
- The existing `tests/offline-sync-regression.test.js` uses a fresh Map-backed fake localStorage and Node VM, so queue identity tests can be added safely without using a signed-in browser profile. Existing tests cover invalid days, same-context duplicate suppression, contradictory outcomes, review gating and offline retry blocking; they do not cover cross-learner/class/subject collisions, type collisions, malformed raw queue preservation, or retention of future fields through batch construction.

### Required future compatibility tests (not yet implemented)

1. Seed a legacy five-field queue item and assert exact value/order preservation.
2. Seed two events identical by legacy fields but different synthetic learner/class/subject IDs; ensure a future versioned queue does not collapse them.
3. Verify different event types do not collide.
4. Verify identical full event IDs are idempotent while contradictory outcomes for the same full identity remain visible for manual review.
5. Verify distinct full identities do not share conflict-review state.
6. Verify batch construction preserves every approved identity field and the original stable event ID.
7. Seed malformed queue JSON; assert audit/migration paths preserve the raw value and quarantine it rather than replacing it with an empty queue.
8. Simulate storage quota/write failure; assert source queue remains unchanged and the operation reports failure.
9. Run compatibility checks twice and verify no second-pass changes.
10. Assert migration/startup/resume paths never call `clearQueue()` or prototype reset utilities.

### Conclusion

The existing queue cannot safely distinguish multiple learners or subjects when their legacy lesson/day/completion fields match. The sync controller also drops additional fields during batch construction and uses under-specified conflict keys. Do not hotfix this by simply appending fields to queue records: the deduplication, event ID, conflict key, review-state key, batch serializer, and malformed-storage behavior must be designed together, with old queue entries preserved. No runtime migration is authorized until identity governance is approved and synthetic backward-compatibility tests pass.
## Ninth-pass Core-history and queue preservation audit

Inspected `js/pacificEducationCore.js` alongside the offline queue runtime and sync controller. This remains a read-only source audit.

### Core history writes and duplicate detection

- Core state is stored under `pacificEducationCoreState`; `learningHistory` is an array in the persisted state object.
- `recordLearningHistory()` requires the prototype authorization gate and a class reference, then appends a history row. Its learner ID can fall back to null; it records day, subject, concept, status and evidence.
- `recordLessonCompletion()` accepts days 1–365, resolves learner ID from the request or current Core student, and requires a class reference.
- Completion duplicate detection checks only completed status, numeric day, student condition and class. It does not include subject, lesson/activity ID, term, academic year or calendar version.
- Important edge case: if `studentId` resolves to null, the duplicate predicate treats any completed row with the same day and class as a duplicate, regardless of which learner that row belongs to. This is a verified fail-closed/overblocking behavior in the current prototype, not a measured learner-record loss.
- Because subject and lesson ID are not part of the duplicate predicate, two distinct subjects or activities for the same learner/class/day can also be blocked as duplicates.
- Core generates history/completion IDs using timestamp plus `Math.random`; the completion function creates a new ID only after duplicate checking. These IDs are not a stable offline retry key supplied by the caller.

### Core load/save corruption boundary

`loadState()` catches any storage read/JSON parse/merge exception and returns a fresh clone of `DEFAULT_STATE`. It does not preserve or quarantine the original raw `pacificEducationCoreState` value. A later successful Core action calls `saveState()` and writes that default-derived state back to the same key, which could overwrite malformed/unreadable historical state. This requires a separate, carefully isolated corruption-preservation test before any migration or automatic recovery behavior is changed.

### Combined preservation implications

1. Core history and offline queue are separate stores with different record shapes and duplicate rules; do not merge them into one store or assume one is a complete backup of the other.
2. A migration must snapshot and compare the exact raw source values for both stores before and after any proposed transformation. Include malformed raw values as preservation fixtures.
3. No test should call `recordLessonCompletion`, `recordLearningHistory`, reset functions, `clearQueue`, or any browser-profile storage. Test pure cloned fixtures and source readers in fresh Map-backed storage only.
4. Before implementation, resolve the null-learner duplicate semantics and subject/activity duplicate identity. Do not loosen authorization or protected progression to work around these conditions.
5. Keep legacy 1–365 history rows and legacy queue entries unchanged. Any new calendar identity must be additive and separately reviewable; no implicit remapping.

### Additional required synthetic tests (not yet implemented)

- Core malformed JSON: preserve the original raw string; verify audit/recovery inspection does not replace it with `DEFAULT_STATE`.
- Core deep preservation: compare full nested `learningHistory` entries including evidence, unknown fields, order and duplicate rows.
- Null learner: seed a completed history row for learner A and attempt a synthetic learner-less duplicate check; explicitly assert the agreed policy rather than inheriting current accidental behavior.
- Subject/activity separation: same learner/class/day with different synthetic subject/activity values must not be silently conflated under the approved policy.
- Core/queue independence: prove that reading or validating one store does not rewrite, truncate or clear the other.
- Retry preservation: repeated inspection must not mint IDs, update timestamps, or change source values.

### Conclusion

The Core history audit adds two high-priority compatibility hazards: duplicate detection can overblock when learner identity is missing and across subjects/activities, and malformed Core JSON can be replaced by default state on a later save. These are audit findings only. Do not make a quick duplicate-key patch or auto-repair corrupted storage until owner-approved identity semantics and a raw-value preservation design exist.
## Tenth-pass progress consumer and secondary-store inventory

Read-only inspection of the daily progress flow, student dashboard, individual alignment profile, role activity pack writer, and prototype reset utility.

### Progress day aliases and readers

- `src/js/pacificEducationDailyProgressFlow.js` reads Core day first and falls back to `currentDayNumber`; it accepts the legacy range 1–365. Its `setDay()` clamps inputs into that range, calls Core `setLesson()`, then writes three compatibility aliases: `currentDayNumber`, `currentDay`, and `dailyLessonDay`.
- `src/js/pacificEducationStudentProgressDashboardUI.js` reads a different key, `pacificEducationCurrentDay`, defaulting to 1. It reads selected subject and term from localStorage, obtains learner/class from the selected prototype roster context, and passes day, subject, term, learner, and activity ID `daily-{day}-{subject}` to the daily recorder.
- The student dashboard's current-day key is not one of the three aliases written by `DailyProgressFlow`. This is a potential split-brain day display unless another writer synchronizes `pacificEducationCurrentDay`; that must be traced before any migration.
- `src/js/pacificEducationIndividualUserAlignment.js` clamps `currentDayNumber` to 1–365, then persists a derived profile containing PacEdu user ID, role, class, level, subject, term, capability and day. It labels the display `Day n of 365`. Its profile write includes `updatedAt`, so calling it during a preservation test would mutate data.
- `src/js/pacificEducationTeacherDailyActivityCoordinator.js` reads `currentDayNumber`, subject and term and stores approval/review data. Its storage writes are swallowed on failure, so callers cannot assume persistence merely because the UI continued.

### Role activity progress and evidence stores

- `src/js/pacificEducationRoleActivityPacks.js` writes learner attempts to `pacificEducationActivityResponses` and teacher review rows to a separate review queue. The review queue retains only the last 500 rows.
- It also writes `pacificEducationStudentDailyActivityProgressV1` as an object keyed only by `day + ':' + subject`. The value contains completed, day, subject, activityId and reviewStatus, but no learner ID, class ID, term, academic year or calendar version. Different learners/classes sharing this local store can overwrite the same key.
- The activity response/review and daily progress writes are separate operations. A response can be saved even if linking the teacher review queue fails; the UI explicitly warns that the teacher review may not have been updated. These stores must not be treated as transactionally consistent.

### Prototype reset boundary

`src/js/pacificEducationPrototypeTestSessionReset.js` is explicitly labelled prototype-only. After Core's `resetPrototypeProgress()` succeeds, it removes compatibility day/learner/class keys, test evidence keys, and `pacificEducationOfflineProgressQueue`, and calls `offline.clearQueue()` when available. It also clears prototype caches/service worker state. This is intentionally destructive for prototype test-session data; it must never be invoked by a migration, normal resume/startup, or preservation test. The reset utility is a documented hazard, not a production reset recommendation.

### Tenth-pass preservation conclusions

1. Progress day is duplicated across Core state and several localStorage aliases; at least one dashboard reads a separate key. Inventory every writer of `pacificEducationCurrentDay` and every consumer of the three compatibility aliases before choosing a single authority.
2. `pacificEducationStudentDailyActivityProgressV1` is under-keyed by day and subject and can collide across learner/class contexts.
3. Role activity response, review queue, and daily progress are not an atomic transaction; tests must preserve each independently and represent partial-write states.
4. The review queue's 500-row cap is a retention policy and must not be confused with full evidence preservation. Check whether camera/scanner payloads or references are held in the response store before any truncation or cleanup.
5. Any future preservation harness must use fresh synthetic Map-backed storage, snapshot raw strings for every store, avoid profile-generating functions that write timestamps, and never invoke the prototype reset utility.

### Remaining inventory gaps

- Search all producers/consumers of `pacificEducationCurrentDay`, `currentDayNumber`, `currentDay`, `dailyLessonDay`, and `pacificEducationStudentDailyActivityProgressV1` (including inline HTML and dynamic key builders).
- Trace all writes to `pacificEducationActivityResponses`, teacher review queue keys, role evidence, and camera evidence to establish whether records cross-reference one another.
- Inspect the student dashboard recorder and class-roster providers together to document the exact identity validation boundary; current UI itself labels roster references as prototype-only.
- No implementation or automated tests were added in this pass.
## Eleventh-pass repository-wide key and evidence cross-reference

GitHub code search on the default branch was used to locate exact-key references. Search results are discovery evidence, not proof that every dynamically constructed key has been found.

### Day-key writer/reader map

- `pacificEducationCurrentDay` is read by `pacificEducationStudentProgressDashboardUI.js`, `pacificEducationDailyProgressRecorder.js`, `pacificEducationRemainingAchievementSchedulerUI.js`, `pacificEducationRevisionExamRedistributionUI.js`, and `pacificEducationSequentialRoleWorkspaces.js`. The sequential workspace also writes it alongside `currentDayNumber` during its navigation flow.
- `currentDayNumber` is read/written by `pacificEducationDailyProgressFlow.js`, `pacificEducationTeacherDailyActivityCoordinator.js`, `pacificEducationSequentialRoleWorkspaces.js`, `pacificEducationCurriculumLessonRenderer.js`, `pacificEducationInteractionRepair.js`, `js/dailyLessons.js`, and the individual alignment profile. These readers/writers do not all share one adapter.
- `currentDay`, `dailyLessonDay`, and `pacificEducationPilotTermDay` are additional compatibility/display keys written or read by the daily flow, curriculum renderer and lesson UI.
- The device browser regression test explicitly expects `pacificEducationCurrentDay` to advance and the UI to display `Day 2 of 365`. This test expectation will need a coordinated update with the 115-day migration; do not change it in isolation.
- `pacificEducationRemainingAchievementSchedulerUI.js` and `pacificEducationRevisionExamRedistributionUI.js` read `pacificEducationCurrentDay`; the latter returns a range ending at 365. These are additional migration consumers beyond the previously inspected dashboard.

### Daily progress record and evidence links

- `pacificEducationStudentDailyActivityProgressV1` is written by `pacificEducationRoleActivityPacks.js` under key `day:subject`; `pacificEducationSequentialRoleWorkspaces.js` reads the same key to render daily status. This confirms the under-keyed write/read contract is shared across those modules.
- `pacificEducationActivityResponses` is referenced by `pacificEducationRoleActivityPacks.js`, `pacificEducationTeacherReviewQueue.js`, and `pacificEducationCameraEvidence.js`. The camera module says photos remain on the device and are not sent to the teacher/another device; its source-size limit is 8 MiB. Do not assume these photos are cloud-backed or recoverable elsewhere.
- `pacificEducationRoleActivityEvidenceV1` is asserted by the role-attempt regression test as a separate store from formal assessment submissions and shared activity responses. Preserve role evidence independently.
- `pacificEducationActivityResponses` and camera evidence share a key, so a preservation audit must inspect row-level payload shape and references before considering any truncation or cleanup. The 500-row review queue cap must not be interpreted as a safe cap for photo-bearing evidence.

### Required next verification

1. Inspect the exact `pacificEducationCurrentDay` setter in `pacificEducationSequentialRoleWorkspaces.js` and confirm whether every day change synchronizes all legacy aliases or only two of them.
2. Inspect `pacificEducationCameraEvidence.js` and `pacificEducationTeacherReviewQueue.js` read/write behavior and payload retention, including how camera payloads are attached to response rows.
3. Inspect `pacificEducationRemainingAchievementSchedulerUI.js` and `pacificEducationRevisionExamRedistributionUI.js` for all day-range assumptions and saved state.
4. Keep the 365-day browser test as an explicit migration blocker until the complete 115-day user journey and legacy-history coexistence tests replace its expectations.
5. Do not alter keys, reset stores, or change the browser regression expectation in this audit PR.
## Twelfth-pass camera evidence, teacher review retention, and scheduler boundaries

Exact source ranges were inspected in the camera evidence module, teacher review queue, sequential student workspace, and the two scheduler UIs.

### Critical shared-store retention finding

- `pacificEducationCameraEvidence.js` appends photo-bearing response objects to `pacificEducationActivityResponses`. Each includes a `photoDataUrl`, student/class identifiers, subject, term, day, activity ID, review status, and timestamp. Source file limit is 8 MiB; compressed data URL limit is 850,000 characters; at most five pending photos per learner/class are allowed on the device.
- `pacificEducationTeacherReviewQueue.js` reads the same `pacificEducationActivityResponses` array. Its shared `write()` helper persists `v.slice(-500)` for every write, including teacher review status/guidance updates. Therefore, when this array exceeds 500 rows, reviewing one item can silently discard all earlier rows outside the last 500, including older photo evidence. This is a confirmed data-retention hazard, not merely a queue display limit.
- The review UI displays only the last 25 pending rows, but that display limit is separate from the 500-row persistence truncation. Neither limit establishes an approved retention policy for learner evidence.
- Malformed JSON in the shared response key is read as an empty array by both camera/review readers. A subsequent append or review write could replace the unreadable original value. Preservation tests must snapshot and retain malformed raw values rather than invoke these writers.

### Day progression and scheduler findings

- The sequential workspace reads `pacificEducationCurrentDay` first and falls back to `currentDayNumber`, accepting only 1–365. Its `persistDailyDay()` writes those two keys only; it does not synchronize `currentDay`, `dailyLessonDay`, or `pacificEducationPilotTermDay`.
- Completing the student daily cycle increments the day while `dailyDay < 365`. The same workspace renders `Day n of 365`. This is an active 365-day progression path and must be migrated together with its storage aliases and browser tests.
- `pacificEducationRemainingAchievementSchedulerUI.js` supplies `startDay` from `pacificEducationCurrentDay` and hardcodes `endDay: 365`.
- `pacificEducationRevisionExamRedistributionUI.js` iterates from the selected current day through 365, and its revision/exam inputs allow values up to 365. Any migration must define how approved revision/exam scheduling interacts with the 115 instructional-day calendar; do not simply replace the numeric maximum.

### Preservation and owner-review consequences

1. The shared activity-response array is both evidence storage and teacher-review state. A review update must not truncate historical learner responses or camera payloads. Do not repair this in the audit PR; first define the owner-approved retention and archival policy.
2. Before any migration, synthetic tests must include more than 500 response rows with a photo-bearing row at the beginning, a review update to a later row, and byte/value-equivalence checks for every preserved record.
3. Add malformed-response-store preservation tests and verify camera photo references/payloads survive review updates and offline resume.
4. Separate display pagination from storage retention. A 25-row UI window is acceptable only if it does not mutate the underlying record array.
5. Day progression, remaining-achievement scheduling, revision and exam scheduling must share the approved 115-day contract while preserving legacy 365-day evidence as historical data.
6. No production learner data should be opened, copied, rewritten or used in test harnesses. Use synthetic localStorage only.

### Remaining open questions

- Owner-approved retention/archival duration and export/recovery path for photo-bearing learner evidence.
- Whether review records should remain embedded in the response store or be stored separately with stable response IDs.
- How teacher review should behave when raw storage is malformed or quota is exceeded; it must not report success or overwrite the original evidence.
- Approved calendar policy for revision/exam days, and whether those are inside or outside the 115 instructional-day total.
## Thirteenth-pass learner evidence identity and consolidated migration-readiness checklist

### Role activity evidence and response linkage

- `pacificEducationRoleActivityPacks.js` stores the learner's detailed response in `pacificEducationRoleActivityEvidenceV1` as an object keyed by role plus activity/country/class-reference/level/subject/term. It stores day in the record, but the composite key does not explicitly include day, learner ID, academic year or calendar version. Whether the activity ID embeds a day is activity-generator-dependent and must not be assumed to provide stable identity.
- The same save operation separately appends a reduced copy to `pacificEducationActivityResponses`, using a generated response ID. It slices this review array to the last 500 rows on every append. If the first write succeeds and the review append fails, the detailed local role evidence exists without a linked review row; the UI correctly warns that the teacher queue may not have been updated.
- The role evidence store and response queue therefore need independent snapshots and explicit cross-reference checks. They are not a single transaction, and the two records do not share a demonstrated stable event ID.
- `pacificEducationStudentDailyActivityProgressV1` is updated separately under `day:subject` and contains no learner/class identity. The sequential workspace uses this shared key to unlock Next. It is a navigation-completion signal, not sufficient evidence that the selected learner completed the task.

### Dashboard, recorder, and teacher approval identity boundaries

- The student dashboard checks that a selected student belongs to the selected prototype class roster before showing learner progress. This is a local prototype context, not a production identity/authorization service.
- The daily recorder requires both class ID and student ID and records indicator evidence with class, student, subject, term and day. It creates a fallback activity ID from day and subject when none is supplied. Academic year, calendar version and stable retry/event identity are absent from the inspected record envelope.
- The teacher daily activity approval key is class + subject + term + day. It does not include academic year or calendar version, so the same key can be reused across different school years/calendars unless another layer scopes it.
- The teacher daily activity request and approval data are separate local stores. Their write helpers swallow storage exceptions; UI continuity does not prove persistence.

## Consolidated migration-readiness checklist — no implementation authorized by this audit

### A. Evidence preservation gates

- [ ] Inventory all persistent stores and dynamic aliases, including Core history, coverage/indicator evidence, role activity evidence, shared response/photo evidence, teacher review, home/audio evidence, daily progress, offline queue, adaptive/ability state, teacher approvals/requests and registration context.
- [ ] Capture raw before/after values in isolated synthetic storage; preserve malformed raw strings, unknown fields, array order, duplicate rows, timestamps, payloads and cross-references.
- [ ] Prove teacher review and new submissions cannot silently truncate learner evidence. Include more than 500 rows and photo/audio payloads; separate UI pagination from retention.
- [ ] Prove localStorage quota/write failures do not report success, replace unreadable stores with empty data, or leave unlinked evidence without a visible recovery state.
- [ ] Test partial writes independently across role evidence, shared response queue, daily progress and review state. Use stable shared event/response IDs in any future design.
- [ ] Never run prototype reset utilities, queue-clearing functions, migration code or write-enabled tests against a real browser profile or production learner data.

### B. Identity and calendar gates

- [ ] Owner approves authoritative academic-year ID source, calendar version, term IDs, class IDs, learner IDs, subject IDs and activity/revision identity.
- [ ] Define the canonical 115-day mapping: Term 1 days 1–45, Term 2 days 46–90, Term 3 days 91–115. Actual school dates remain pending until supported by an approved school calendar.
- [ ] Define revision/exam day policy and whether those days are inside or outside the 115 instructional days.
- [ ] Preserve legacy 1–365 values as historical provenance; never infer a new 115-day position or overwrite old day fields automatically.
- [ ] Replace under-keyed day/subject progress and approval keys with owner-approved learner/class/year/calendar-scoped identity, while retaining backward-compatible read-only access to old records.
- [ ] Define retry/idempotency identity so offline replay cannot duplicate, merge or overwrite another learner's evidence.

### C. Coordinated application and regression gates

- [ ] Migrate every day reader/writer, alias, dashboard, worksheet/lesson generator, role workspace, teacher plan, assessment, remaining-achievement scheduler, revision/exam scheduler, reporting view and browser test together.
- [ ] Keep the 115-day calendar contract strict: invalid values reject; no clamping, wrapping or silently defaulting to a different day.
- [ ] Preserve registration, protected voice navigation, manual Hear This Page, Stop Speech, accessibility, offline queue behavior, class/learner selection and teacher review boundaries.
- [ ] Add synthetic tests for deep preservation, malformed storage, 500+ evidence rows, camera payload retention, audio payload retention, cross-learner collisions, cross-subject separation, partial writes, retry replay, interrupted migration and legacy-history coexistence.
- [ ] Run all automated gates on a new isolated branch; then require physical Android offline/force-stop/resume/accessibility verification before any release decision.

### D. Curriculum and release gates

- [ ] Verify each released subject/level/day against current authoritative Fiji curriculum source and exact achievement indicator; otherwise keep it `NOT_YET_MAPPED` / `PENDING_TEACHER_REVIEW`.
- [ ] Verify 115 complete daily slots, five distinct lessons per subject/week, and four independently authored Copper/Bronze/Silver/Gold worksheets per day with aligned objective and assessment evidence.
- [ ] Keep Firebase/backend inactive and unchanged until separately authorized identity, security, retention, migration and recovery design is approved.
- [ ] No merge, production deployment, Pages publication, learner-data migration, Firebase write, or APK replacement without explicit owner approval and physical Android verification.

### E. Owner decisions still required before implementation

1. Authoritative school-year and approved calendar-version source.
2. Canonical identity registries and handling of learner transfers/multiple class enrolments.
3. Evidence retention, archive/export, backup and recovery policy, including photos/audio.
4. Whether review state remains embedded in response rows or becomes a separate linked store.
5. Revision/exam scheduling relationship to the 115 instructional-day count.
6. Approved policy for missing learner identity, legacy duplicates, conflicting completion records and malformed storage.

**Audit disposition:** migration is not ready for runtime changes. This checklist records prerequisites only; it does not approve a migration, authorize data mutation, or certify curriculum/worksheet completion.
## Fourteenth-pass repository-wide retention-cap inventory

A default-branch code search for `slice(-500)` found additional bounded stores beyond the shared learner response/photo queue. These are separate stores and must not be conflated; each requires an owner-approved retention classification and its own preservation test:

- `src/js/pacificEducationTeacherReviewQueue.js`: shared learner response/photo evidence is rewritten through a 500-row slice during teacher review. This is the previously confirmed critical learner-evidence risk.
- `src/js/pacificEducationRoleActivityPacks.js`: the learner role-activity save path also truncates the shared response/photo review queue to 500 rows.
- `src/js/pacificEducationLearnerActivityRuntime.js`: appends learner activity responses and stores only `items.slice(-500)` in the same shared response/photo queue.
- `src/js/pacificEducationTeacherQuickManualAnswer.js`: writes `responses.slice(-500)` to the same shared response key; teacher answer entry can therefore also discard older learner evidence.
- `src/js/pacificEducationTermBaselineAssessment.js`: keeps only the last 500 baseline assessment records. This is a distinct assessment store, not the shared response queue.
- `src/js/pacificEducationBlindAttemptProtocol.js`: keeps only the last 500 audit records. This is a distinct audit store; its retention purpose and evidentiary requirements need review.
- `src/js/pacificEducationProductionReleaseReviewDecision.js` and `src/js/pacificEducationProductionIndependentReviewRequest.js`: each bounds its own governance/release review history to 500.
- `src/js/pacificEducationExternalSpecialistReviewCompletionRecord.js`: bounds its own specialist-review completion history to 500.
- `src/js/pacificEducationFinalReleaseControlIntegrityAudit.js` and `src/js/pacificEducationExternalAuthorizationCheckRequest.js`: use separate bounded stores (maximum 200 in the inspected search excerpts).
- `js/pacificEducationSecureCommunication.js`: bounds its own secure-communication audit log to 500.

**Required classification before changing any cap:** distinguish disposable UI cache, operational audit log, learner evidence, formal assessment, governance decision and external specialist review. A generic last-N policy is not acceptable for records whose retention or audit value has not been approved. Do not simply remove every cap: unbounded browser storage can exhaust device quota, and any archive/export/retention design needs explicit owner policy.

### Test inventory expansion

- [ ] Shared response/photo queue: exercise every writer independently (camera, learner activity runtime, role activity packs, teacher quick-answer entry, teacher review) with more than 500 rows and verify the oldest evidence survives a one-record update.
- [ ] Baseline assessment store: test its 500-row cap and confirm whether records are historical assessment evidence or replaceable snapshots.
- [ ] Blind-attempt, secure-communication, production-release and external-review logs: classify each store before testing retention semantics; test bounded retention only against its approved policy.
- [ ] Distinguish the 500-row response display limit from storage retention and verify no renderer silently changes the underlying record set.

**Test authorization boundary:** synthetic tests may use isolated in-memory storage and VM/browser mocks only. No real browser profile, Firebase, learner account, device storage or existing learner record may be used. Because the shared response store has several independent writers and no approved archival policy, this pass records the additional writer inventory and does not alter runtime caps or introduce a migration.