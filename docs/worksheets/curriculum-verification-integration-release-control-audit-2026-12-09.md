# PacEdu curriculum verification and integration dependency audit — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Status:** `READ_ONLY — RELEASE_CONTROL_GAPS_RECORDED — NOT_FOR_RELEASE`

## Files inspected

- `src/js/pacificEducationCurriculumSourceVerification.js`
- `src/js/pacificEducationCurriculumAlignmentRegistry.js`
- `src/js/pacificEducationDailyIntegrationPlanner.js`
- `src/js/pacificEducationCurriculumDependencyValidator.js`
- `tests/pacedu-daily-worksheet-content.test.cjs`
- `tests/pacedu-role-activity-packs.test.cjs`
- `package.json`

## Confirmed findings

1. The source-verification layer correctly distinguishes `unverified`, `source-reviewed`, `curriculum-verified`, `owner-approved` and `production-approved`; only the last state sets its `productionEligible` flag.
2. However, the prototype's public `verify(id, status, reviewer, notes)` method accepts any valid status, including `production-approved`, without checking the caller's authority or a server-side approval record. This is not a secure release approval mechanism.
3. `canUseForPrototype(id)` returns true for any registered source record, regardless of its verification state. The distribution engine uses this prototype gate. Consequently, source-reviewed or unverified records may enter prototype allocation, although the allocation remains explicitly non-production.
4. The curriculum alignment registry stores indicator records and validates required fields, but its own `validate()` method does not verify Ministry provenance, edition currency or release approval.
5. The daily integration planner is explicitly prototype-only and describes the 50/50 split as a PacEdu planning model, not an official Ministry requirement. Cross-subject integration must remain levelled and mapped; this audit did not establish that every candidate mapping is currently approved.
6. Existing tests inspected focus on draft content and role activity packs. They assert pending Ministry validation labels but do not test unauthorized promotion to `production-approved`, effective-version provenance, or secure release approval.
7. The dependency validator reports whether modules are loaded; it explicitly does not certify curriculum content and always reports `productionEligible: false`.

## Required controls before release

- Move approval authority out of client-side JavaScript; production approval must be authenticated and recorded by a trusted server-side control.
- Preserve the distinct verification states and audit reviewer, evidence, date and source edition.
- Require current/effective controlled Ministry source references for every production indicator.
- Require approved school-subject mapping and level-appropriate integration mapping before worksheet assignment.
- Add tests proving that client-side calls cannot grant release approval, and that unverified, suggested, superseded or stale source records cannot become production-eligible.
- Keep every existing prototype assignment and worksheet labelled non-production until the secure review and approval path exists.

## Delivery status

- Newly verified current curriculum indicators: **0**
- New downloadable learner worksheets: **0**
- Subject-box insertions: **0**
- Secure production approvals: **0**

No code was changed. No production deployment, Pages publishing, Firebase writes, learner-data changes, voice/navigation changes or APK replacement was performed.
