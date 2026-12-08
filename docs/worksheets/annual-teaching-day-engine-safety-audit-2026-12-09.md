# PacEdu annual teaching-day engine safety audit — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**File inspected:** `src/js/pacificEducationAchievementDistributionEngine.js`  
**Status:** `READ_ONLY_FINDING — PATCH_BLOCKED_PENDING_DEPENDENCY_TEST_AUDIT`

## Confirmed implementation findings

1. The engine is explicitly marked prototype-only and states that official curriculum scope, weighting, school dates, holidays, revision and examinations must be verified before production.
2. Annual distribution reads `authorizedTeachingDays` from the teacher calendar configuration when available.
3. If the calendar/configuration is absent or invalid, the engine silently falls back to **180** authorized teaching days. This conflicts with PacEdu's locked **115 teaching-day** requirement.
4. The default annual end day is 365. The engine filters weekends, holidays, examinations and revision days only when a calendar provider returns those day types; if no calendar provider exists, every day is treated as a teaching day.
5. Every assignment is explicitly `productionEligible: false` and `prototype: true`; the engine cannot approve its own output.
6. If the indicator registry or source verifier is absent, the engine can accept registry items without an explicit source-verification gate. The source verifier's prototype eligibility method is not itself a release approval.

## Required safe correction (not applied in this increment)

- Remove the silent 180-day fallback. Missing/invalid calendar configuration must block annual allocation with an explicit `PENDING_SCHOOL_CALENDAR` / configuration error.
- Require explicit approved calendar configuration for 115 teaching days and preserve the A/B/C gates (1–50, 51–100, 101–115).
- Do not infer calendar dates from day numbers. Do not treat unclassified dates as teaching days in a production path.
- Require source-verified indicator status for any production candidate; keep suggested/unverified indicators blocked.
- Keep output prototype-only until all dependent calendar, revision/exam, source-verification, integration and worksheet tests pass.

## Why no code patch was made

A one-file edit could change scheduling behavior without updating its consumers or tests. The calendar provider, revision/exam scheduler, integration planner, remaining-indicator redistribution, UI and test suite need a coordinated read-only dependency review before a safe patch. This increment therefore records the defect and does not change runtime code.

## Delivery count

- New verified curriculum indicators: **0**
- New learner worksheets: **0**
- Subject-box insertions: **0**
- Production approvals: **0**

No production deployment, Pages publishing, Firebase writes, learner-data changes, voice/navigation changes, APK build or replacement was performed.
