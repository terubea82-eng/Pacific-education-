# PacEdu Day 1 Subject-Specific Baseline Production Audit

**Updated:** 2 December 2026  
**Status:** BLOCKING — existing generic baseline is not a completed subject assessment  
**Applies to:** ECE, Classes 1–8 and Forms 3–7; every subject confirmed applicable for the learner's school and level.

## Controlling production requirement

Day 1 must provide a distinct baseline/skill assessment for each applicable subject. It must sample the prerequisite skills needed to begin that subject's planned learning. A generic literacy/numeracy/problem-solving questionnaire stored under whichever subject happens to be selected is not a subject-specific assessment and must not be counted as one.

The existing Day 1 prior-knowledge design note describes a five-minute integrated multi-subject screening paper. That was an earlier design concept. The current production requirement is subject-specific Day 1 assessment for every applicable subject. Update the product design and learner flow accordingly; do not silently treat the integrated paper as satisfying the newer requirement.

## Code audit finding

The current `src/js/pacificEducationTermBaselineAssessment.js` has a single fixed five-question array:

- Reading / language
- Communication
- Numeracy
- Problem solving
- Learning independence

The assessment context records one selected `subjectId`, but the question set is not selected by subject. It therefore risks recording a generic mixed-skills response as evidence for English, Mathematics, Science or another subject.

A second issue: completion percentage is calculated from the number of non-empty answers. The implementation assigns this value to both `percentage` and `scorePercentage`. This is a completion rate, not an achievement score, and must never be used to assign Copper/Bronze/Silver/Gold pathways or claim mastery.

The existing flow stores a term baseline and replaces the previous record for the same learner/level/term regardless of subject. That also conflicts with separate subject-level profiles and preserving the original Day 1 evidence. A corrected record key must include subject and assessment version; later evidence should append rather than overwrite the original baseline.

## Required subject-specific Day 1 assessment record

Each assessment must carry:

- learner's internal ID, school/class context and level;
- exact subject ID and confirmed school subject applicability;
- term, Day 1 date, assessment version and language of assessment;
- prerequisite skill/outcome identifiers and source status;
- short subject-specific tasks, questions and complete marking guide;
- four ability-neutral response/access pathways (oral, practical, picture/object, written/digital as suitable);
- expected evidence, objective answer keys where valid, and rubric for open responses;
- separate result for each skill/outcome, confidence and "Not enough evidence yet" state;
- accommodations and administration notes;
- teacher review/approval status and audit history.

Do not force a learner into a pathway when evidence is insufficient. A learner may have a different provisional pathway in every subject. Copper/Bronze/Silver/Gold remain flexible instructional supports, not fixed learner labels.

## Production sequence

1. Confirm the subject is actually offered/applicable for that learner's level and school.
2. Verify prerequisite learning against the current official Fiji syllabus or other authorised curriculum source. Record exact edition, strand, outcome/indicator, page/section and wording where available.
3. Author a distinct Day 1 assessment for that subject and level. Do not copy a generic set across subjects or levels.
4. Create four access/scaffolding presentations where needed, while measuring the same prerequisite skill fairly. Do not make four ability versions that assess unrelated outcomes.
5. Supply a complete answer key and marking rubric. Only objectively keyed items may be auto-marked; oral, practical and open responses require teacher review unless validated scoring rules exist.
6. Store the subject result separately and preserve the original baseline.
7. Teacher reviews and approves the provisional subject pathway before it controls differentiated learner release.
8. Add regression tests for correct subject, level, language, skill tags, answer/rubric, record separation and preservation.

## Subject-language safeguards

- English-medium subjects use English unless an approved curriculum or learner accommodation requires otherwise.
- Vosa Vakaviti assessment instructions and content must be authored and reviewed in Vosa Vakaviti.
- Fiji Hindi must use Fiji Hindi in Devanagari/Indian script and be reviewed by a competent speaker.
- Urdu and Rotuman must not receive English substitutes; they remain unavailable until their own language content and review exist.
- Do not use machine-generated translations as verified language content.

## Completion rule

A Day 1 assessment is counted complete only when it is subject-specific, level-appropriate, has complete learner directions and teacher marking guidance, is source-mapped or honestly labelled PacEdu-suggested/pending verification, passes quality checks and has the required review status recorded.

The current generic baseline is **NOT COMPLETE** for every subject until this work is done. The all-level Day 1 assessment programme remains incomplete. This audit does not authorise merge, deployment, learner release or changes to protected voice/navigation behaviour.

## Implemented fail-closed safeguard (PR #406)

The current staged code now requires a subject-specific assessment provider for the exact selected level and subject. The provider must supply non-empty questions, a marking guide and `productionEligible: true`; otherwise the assessment refuses to start and displays that no generic substitute is available. The old generic five-question set is no longer used as a fallback.

Baseline records are now keyed by learner, level, subject and term when queried. New attempts append rather than replacing the prior record. Completion percentage is stored as `completionPercentage`; it is not called an achievement score, `scorePercentage` remains null, and the record stays `pending-teacher-review`.

Regression coverage was added in `tests/pacedu-subject-day-one-baseline-gate.test.cjs` and included in the package test command. The new test has not yet been confirmed by a fresh CI run. This guard prevents false assessment claims; it does not create missing subject banks or complete the Day 1 programme.
