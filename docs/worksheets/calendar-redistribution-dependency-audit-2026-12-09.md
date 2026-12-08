# PacEdu calendar and redistribution dependency audit — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Status:** `READ_ONLY — COORDINATED_FIX_REQUIRED — NOT_FOR_RELEASE`

## Files inspected

- `src/js/pacificEducationTeacherCalendar.js`
- `src/js/pacificEducationTeacherCalendarUI.js`
- `src/js/pacificEducationRevisionExamScheduler.js`
- `src/js/pacificEducationRemainingAchievementRedistributionEngine.js`
- `src/js/pacificEducationAchievementDistributionEngine.js`
- `tests/pacedu-daily-worksheet-content.test.cjs`

## Confirmed dependency findings

1. The calendar module itself initializes and resets `authorizedTeachingDays` to **180**, so changing only the distribution engine's fallback would not remove the default.
2. Calendar configuration permits any annual teaching-day total from 1 to 365. The visible teacher UI does not enforce PacEdu's locked 115-day schedule.
3. When `startDate` is absent, `getDayByNumber` returns `learning` for every day. Thus weekend and public-holiday exclusion cannot be reliably calculated without a date anchor.
4. The annual distribution engine also defaults to 180 when the calendar configuration is absent or invalid; it defaults its day range to 1–365.
5. The remaining-achievement redistribution engine treats a missing calendar as every day being a learning day. Its `isTeachingDay` check excludes weekends, holidays and exams, but does **not** exclude `revision` days. This conflicts with the annual distribution engine, which excludes revision days.
6. The revision/exam scheduler is prototype-only and has role, class, indicator and assessment-bridge gates. It must remain coordinated with the calendar rather than bypassed.
7. The inspected daily worksheet-content tests exercise draft worksheet content and answer keys, not these calendar/115-day dependencies. They do not establish that the 115-day scheduling behavior is tested.

## Safe patch requirements

- Set the PacEdu annual teaching-day policy to 115 in one controlled configuration source; reject invalid or conflicting values instead of silently falling back to 180.
- Require an approved school start date and validated calendar before calculating actual teaching dates; otherwise return `PENDING_SCHOOL_CALENDAR` and block annual date assignment.
- Apply identical weekend, holiday, revision and exam exclusions in every allocation and redistribution engine.
- Preserve the 50/50 integration rule and the 50 + 50 + 15 staged review boundaries.
- Add focused tests for: missing calendar; missing start date; invalid day count; exact 115 authorized learning days; weekend/holiday/revision/exam exclusion; no silent 180; no unverified indicators; and no production eligibility from prototype output.
- Review all UI and downstream callers before changing the shared calendar contract.

## Decision

No runtime code was changed. A partial edit could leave calendar configuration and redistribution behavior inconsistent. This dependency audit is the required input to a coordinated patch and test run.

## Worksheet delivery status

- Newly verified current indicators: **0**
- New downloadable worksheets: **0**
- Subject-box insertions: **0**
- Release approvals: **0**

No production deployment, Pages publishing, Firebase writes, learner-data changes, voice/navigation changes, or APK replacement was performed.
