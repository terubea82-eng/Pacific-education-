# PacEdu runtime audit — 115-day sequence and ability labels

**Audit date:** 6 December 2026  
**Inspected base:** `main` at `2a00028d03ec6d6815e8453f18d2f993f480c5b4`  
**Scope:** read-only source inspection for Issue #346  
**Status:** findings only; no runtime code, learner records, Firebase data, APK, deployment or production settings changed.

## Executive finding

The repository still contains live runtime assumptions for a 365-day learning year and the legacy ability labels Foundation / Developing / Expected-level / Advanced. These conflict with the owner-approved PacEdu planning requirements recorded in Issue #346:

- exactly 115 instructional-day slots: Term 1 = 45, Term 2 = 45, Term 3 = 25;
- four displayed learning groups: Copper, Bronze, Silver and Gold;
- the same verified objective across all four groups, with scaffolding and challenge varied;
- no permanent learner classification from one activity and no fixed percentage bands used as ability labels;
- missing or unverified curriculum outcomes remain blocked / `NOT_YET_MAPPED` / `PENDING_TEACHER_REVIEW`.

This audit does **not** implement those changes. The affected code spans several runtime modules and shared stored values; a single global replacement would risk breaking saved learner settings, teacher evidence, assessment mapping and navigation. A coordinated, tested migration is required.

## Verified source locations on the inspected main commit

| File | Lines | Finding |
|---|---:|---|
| `src/js/pacificEducationIndividualUserAlignment.js` | 31, 53 | Clamps the current day to 365 and displays “Day … of 365”. |
| `src/js/pacificEducationPilotRuntimeRepair.js` | 18 | Clamps the runtime day to 365. |
| `js/assessments.js` | 308, 353, 394 | Assessment day validation and stored-day bounds still use 365. |
| `src/js/pacificEducationCapabilitySelector.js` | 5–8, 21–24, 213 | User-facing ability labels and guidance still use Foundation / Developing / Expected-level / Advanced. |
| `src/js/pacificEducationEvidenceBasedAbility.js` | 14–17, 83–93 | Evidence recommendations still expose the legacy labels and use 40%, 60% and 80% thresholds. |
| `src/js/paceduAssessmentBlueprints.js` | 11–14 | Assessment ability labels still use the legacy group names. |
| `src/js/paceduTermLearningPlan.js` | 17–20 | Term-plan labels still use the legacy group names. |

## Important interpretation

1. **The 365-day references are not all cosmetic.** They include bounds and validation logic. Updating only the visible text would leave the underlying application accepting 365 learning days.
2. **The ability names are not all cosmetic.** Internal IDs such as `foundation`, `developing`, `expected` and `advanced` are referenced by multiple modules. Preserve or deliberately migrate stored IDs; do not rename keys in isolation.
3. **Percentage thresholds are a separate policy conflict.** The current evidence engine uses numerical thresholds to recommend bands. Issue #346 requires evidence-based, teacher-reviewable placement and does not authorize fixed percentage bands as the four group definitions. Any replacement must preserve assessment evidence and teacher review while removing unsupported automatic classification.
4. **Curriculum mapping remains a separate release gate.** Correcting day count and group labels does not prove that the 115 daily activities, subject offerings or achievement indicators are complete or Ministry-approved.

## Safe implementation sequence proposed

1. Define one shared, tested 115-day calendar contract: Term 1 days 1–45, Term 2 days 46–90, Term 3 days 91–115. Keep school-calendar dates unset until an approved calendar is supplied.
2. Inventory every runtime consumer and every stored key that reads or writes a day number. Add regression tests before changing bounds.
3. Define a compatibility mapping from existing internal ability IDs to the approved display labels Copper / Bronze / Silver / Gold. Preserve historical evidence; do not silently relabel old learner records as verified placements.
4. Review the current 40/60/80 recommendation thresholds with the owner and remove automatic band assignment unless explicitly authorized. Keep teacher review, evidence counts, review dates and reasons.
5. Update learner, teacher, assessment, worksheet and reporting views together; verify all visible labels and generated files.
6. Run the full automated suite and then require physical Android verification before any production activation or APK replacement.

## Explicit non-completion statements

- The application is **not yet verified** to enforce exactly 115 instructional days end-to-end.
- The application is **not yet verified** to display Copper / Bronze / Silver / Gold consistently across all learner and teacher workflows.
- This audit does not create, certify or approve any curriculum outcome, worksheet, subject offering or 115-day subject pack.
- No merge, deployment, Firebase write, learner-data change or APK replacement is authorized by this audit.

## Tracking

Parent work item: [Issue #346 — Complete PacEdu daily activities against the approved Fiji curriculum and 115-day plan](https://github.com/terubea82-eng/Pacific-education-/issues/346).
