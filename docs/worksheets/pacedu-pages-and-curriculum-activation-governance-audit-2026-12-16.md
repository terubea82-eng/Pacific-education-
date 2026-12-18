# PacEdu Pages and curriculum auto-activation governance audit — 2026-12-16

## Scope and method
Read-only inspection of the two workflow files on `main` at commit `f05916234d931dec96046e26f4d3f0070a2a2938`. No workflow, Pages setting, release record, active-framework manifest, or production data was changed.

## Finding 1 — pilot Pages deploys on every main push
File: `.github/workflows/deploy-pilot-pages.yml`

The workflow trigger is `push: branches: [main]` plus manual `workflow_dispatch`. It has Pages write and OIDC permissions, configures Pages, uploads the repository root, and deploys it. There is no path filter and no explicit production-versus-pilot environment separation in the workflow itself. Therefore any commit pushed to `main`, including an unrelated documentation or repair commit, can initiate a Pages deployment.

The observed successful run 49477282621 (run number 1898) on the inspected main commit confirms that this workflow has deployed. A successful job proves deployment execution, not production approval or readiness.

## Finding 2 — curriculum activation workflow has scheduled and write-capable behavior
File: `.github/workflows/pacedu-curriculum-framework-auto-activation.yml`

Triggers include a daily schedule, manual dispatch, and selected curriculum-path pushes to `main`. It has `contents: write`, `pages: write`, and `id-token: write`. It checks release records and runs a check-only validation, then runs the activation script; if the active-framework manifest changes, it commits and pushes to `main`, then publishes Pages.

This is an automated release/activation pathway. Its checks are useful safeguards but do not substitute for the user's requested source-by-source Fiji syllabus verification, teacher review, or owner production authorization. The workflow's schedule means it can act without a new human push when an effective release date arrives, if the script's release conditions are satisfied.

## Required governance controls before further automatic publishing
1. Owner must explicitly approve whether pilot Pages publishing may continue automatically from every `main` push.
2. Owner must explicitly approve whether scheduled curriculum activation and its bot push-to-main behavior may remain enabled during the curriculum audit.
3. Separate pilot preview from production publishing with distinct environments, explicit approvals, and clearly scoped artifacts/branches.
4. Require curriculum release records to carry verifiable official source edition, indicator references, source-verification status, teacher-review status, effective date, and release authorization; do not infer approval from a successful workflow.
5. Add a release freeze/hold mechanism that blocks deployment and activation while evidence-storage repair, curriculum audit, and operational gates remain incomplete.
6. Test workflow trigger behavior and release-hold behavior before changing either workflow.

## Current decision/status
- No workflow was disabled, edited, or unpublished.
- No Pages deployment was initiated by this audit.
- No curriculum activation or bot commit was initiated by this audit.
- Given the prior instruction not to publish or deploy to production without authorization, treat further automatic publishing as requiring Owner review. This document records the risk; it does not itself change repository settings or workflow behavior.
- Production remains blocked pending evidence integrity, official curriculum verification, teacher review, identity/security, Android acceptance, recovery, and explicit release authorization.


## Repository-wide deployment-action cross-check
A repository-scoped GitHub code search for `actions/deploy-pages` returned exactly the two workflow files named above: `.github/workflows/deploy-pilot-pages.yml` and `.github/workflows/pacedu-curriculum-framework-auto-activation.yml`. This confirms the two deployment-action call sites visible to that search. It does not establish that no other publishing mechanism exists (for example, external hosting integrations or repository settings), which require separate settings/owner review.
