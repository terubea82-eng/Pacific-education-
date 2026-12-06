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
