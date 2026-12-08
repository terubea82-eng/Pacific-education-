# PacEdu worksheet subject-box rollout — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Base:** repository commit `12eea338daff0a1d3978ca85f010612719bfded9`  
**Scope:** ECE, Classes 1–8, Forms 3–7; non-language subjects only  
**Release state:** staging only; no production deployment, Firebase writes, APK replacement, or merge.

## Locked worksheet contract

- Build each worksheet from the exact, verified official Fiji curriculum outcome/achievement indicator for its level and subject. Textbooks are supplementary only and never determine objectives or sequence.
- Keep the navigation hierarchy: **Level/Class/Form → Subject box → 115-day sequence → Copper, Bronze, Silver, Gold learner versions**.
- Keep teacher instructions and marking guides in the teacher-authorised area, separate from learner pages.
- Preserve school-calendar control. If a school's approved calendar is unavailable, show `PENDING_SCHOOL_CALENDAR`; do not invent dates.
- If an official indicator or its current authority status cannot be verified, label the record `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`. Do not call it Ministry-approved or count it as curriculum-complete.
- Language worksheet production remains paused.
- No learner release until teacher approval and the applicable source/reuse permissions are resolved.

## Repository audit findings at the base commit

1. `src/js/pacificEducationTeacherDailyOnlyWorkspace.js` already provides subject selection followed by class selection. It lists subject boxes, including language boxes; this rollout must keep language work paused rather than generate new language worksheets.
2. `src/js/paceduDailyWorksheetContent.js` already exposes a daily worksheet generator and an indicator-engine lookup. The lookup attaches a candidate only when class, level, subject and term match, and it labels that candidate `PENDING_TEACHER_REVIEW`.
3. The built-in content bank in that generator is not a complete official Fiji subject catalogue. A missing exact subject returns `NOT_FOUND`; the generator explicitly does not substitute another subject.
4. `docs/curriculum/coverage-inventory.md` states that level/subject official outcome mapping remains pending and that existing practice prototypes do not prove complete curriculum coverage.
5. `docs/education/activities/fiji-year-1-subject-box-daily-sequence.md` specifies that each level has its own workspace and each subject box contains one continuous date-ordered sequence. It also requires the approved school calendar and teacher approval before learner activity is released.

## Rollout work order

| Order | Work item | Completion evidence required |
|---|---|---|
| 1 | Build the authoritative level × offered-subject register | Current approved syllabus/source, exact level and subject names, source version/effective status |
| 2 | Map outcomes and indicators | Exact outcome/indicator wording or permitted concise reference, ID, strand, page/section, source URL, authority status, reviewer and review date |
| 3 | Identify missing or unverified entries | `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` plus `PENDING_TEACHER_REVIEW`; excluded from verified totals |
| 4 | Generate 115 teaching-day records per applicable subject/level | Day 1 baseline/diagnostic kept distinct; remaining day slots trace to verified outcomes and the approved school calendar |
| 5 | Author four independent learner versions | Copper, Bronze, Silver and Gold share the same verified objective but provide appropriately differentiated support/challenge |
| 6 | Author teacher materials | Separate teacher instructions, answer keys, marking guides and evidence/observation guidance |
| 7 | File into the app hierarchy | Correct level → subject box → day; no parallel global worksheet area and no cross-subject substitution |
| 8 | Test and review | Unit tests, regression tests, offline/device checks, teacher review and source/reuse permission record |
| 9 | Release gate | All required coverage and checks complete; explicit approval before merge or deployment |

## Current completion accounting

| Item | Verified at audit |
|---|---:|
| Subject-first/class-second workspace exists | Yes |
| Daily worksheet generator exists | Yes |
| Indicator candidate lookup exists | Yes |
| Complete official level × subject register | No |
| All 115 days complete for every applicable subject/level | Not established |
| Four independently authored versions for every day | Not established |
| Complete current official indicator mapping | No |
| All-level teacher guides and marking guides | Not established |
| Production/release approval | No |

**Do not inflate these counts.** Existing prototype files and generator capability are not evidence that the 115-day, four-version curriculum package is complete.

## Immediate next engineering task

Before changing runtime code, complete a read-only dependency and test audit of the teacher subject/class workspace, worksheet generator, indicator distribution engine, day/progress readers and writers, and current tests. Then implement the smallest staging-only integration that sends the selected class, subject, official indicator assignment and 115-day slot to the generator, while preserving the exact status gates above. Add regression tests proving that missing subjects never receive substituted content, unverified indicators never become official, and language worksheets remain excluded from this rollout.

**Safety boundary:** this branch is an isolated staging record. Do not merge it, deploy it, write to Firebase, alter learner data, or replace the APK as part of this task.
