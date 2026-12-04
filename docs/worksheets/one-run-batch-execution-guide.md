# PacEdu one-run batch execution — staging guide

**Status:** STAGING TOOLING — NOT A COMPLETE WORKSHEET GENERATOR

## Workflow

GitHub Actions workflow: `.github/workflows/pacedu-one-run-worksheet-production.yml`

Workflow URL (after the workflow is available in the repository's default branch):
https://github.com/terubea82-eng/Pacific-education-/actions/workflows/pacedu-one-run-worksheet-production.yml

The workflow supports one invocation for one batch:
- Batch A = Days 1–50 (Term 1 Weeks 1–9, then Term 2 Week 1)
- Batch B = Days 51–100 (Term 2 Weeks 2–9, then Term 3 Weeks 1–2)
- Batch C = Days 101–115 (Term 3 Weeks 3–5)

A single workflow invocation does not stay alive indefinitely and does not run in the background. It completes one bounded batch-scaffolding attempt and uploads its report/output as an Actions artifact.

## Current implementation boundary

The workflow wraps the existing `automation/curriculum_pack_generator.py`. That generator creates five-day lesson-plan scaffolds from official outcome inputs. It does not author complete learner worksheets or teacher-only answer keys. It does not implement ECE's play-based observation model. It does not insert subject-box content or approve release.

The new runner therefore fails closed when inputs are missing or incomplete. It must not be described as having completed a 50-day worksheet batch merely because it produced lesson-plan scaffolds.

## Required input format

Place one JSON file per confirmed level-subject mapping in `automation/curriculum-outcomes/`. Each file must:
- use `countryCode: FJ`, `releaseStatus: draft` or `review-required`, and an HTTPS official source URL;
- include `officialSourceTitle`, `officialSourceEdition`, and `issuingAuthority`;
- include a level-subject mapping with `applicabilityStatus: verified` and `schoolOfferingStatus: confirmed`;
- include one exact, source-page-referenced outcome for every target week in the selected batch;
- set each outcome's `verificationStatus` to `verified` only after a human has checked the exact official source wording and reference.

Do not copy the example input's placeholder IDs, wording or page references. The runner currently excludes language subjects under the active language hold and blocks ECE because a dedicated play-based ECE generator has not yet been implemented.

## Run procedure

1. Open Actions and select **PacEdu One-Run Worksheet Batch (Fail-Closed)**.
2. Select **Run workflow**, choose the staging branch, and choose Batch A first.
3. Open the run summary and download the artifact named `pacedu-one-run-batch-...`.
4. Inspect the JSON/Markdown report. Resolve every blocked mapping and missing level before relying on any output.
5. Treat all generated JSON as lesson-plan scaffolding only. Complete separate learner worksheets, teacher guides, indicator registers, accessibility/safety checks and subject-box routing before any day can be counted complete.

## Safety

The workflow has read-only repository permissions. It does not commit, merge, deploy, change Firebase learner records, replace an APK, or modify protected voice/navigation behaviour. It does not mark any worksheet, day or batch complete. PR #406 remains a draft and must not be merged on the basis of this tooling alone.
