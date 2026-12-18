# PacEdu evidence repair CI wiring gap — 2026-12-16

Status: source audit only; no runtime repair or tests executed.

## Verified current-main contracts

- `.github/workflows/offline-sync-regression.yml` runs `npm test` on workflow_dispatch and on push/pull_request only when one of its listed paths changes.
- The listed paths include `src/js/pacificEducationOfflineRuntime.js`, selected offline/PWA/accessibility files and selected tests, but do not include the unified evidence-store modules, the evidence-storage inventory/integration documents, or a future migration test filename.
- `package.json` defines `npm test` as an explicit `node --test` list. It currently includes the offline regression suite and multiple PacEdu suites, but no unified IndexedDB evidence-store or legacy-migration test.
- The current offline runtime stores its queue in localStorage under `pacificEducationOfflineProgressQueue`. Its parser returns an empty array for malformed JSON or a wrong-shaped value. Its duplicate identity compares only lessonId, dayNumber and completed; it omits learner, class, subject, term, academic year, calendar version and stable event ID. The save result reports whether localStorage.setItem succeeded, but there is no read-back verification or malformed-record quarantine in this queue path.
- The offline runtime source itself labels the queue prototype-only and says it must not be used for production authentication, authorization, payment verification or safeguarding storage.

## Required CI changes when implementation is ready

1. Add every new evidence-store module, migration module, queue adapter and affected consumer to the relevant workflow path filters.
2. Add explicit test files to the `npm test` script; do not rely on tests being discovered implicitly.
3. Add dedicated tests for IndexedDB transaction atomicity, two-writer concurrency, stable event identity across learner contexts, malformed legacy JSON preservation/quarantine, restartable migration, interruption/retry, count/hash reconciliation, quota failure, storage read/write/read-back failures, and recovery/export.
4. Run the full `npm test` suite and the targeted browser suite on the repair PR. Capture the exact commit SHA and workflow run IDs.
5. Keep physical Android WebView force-stop/restart acceptance as a separate device gate; Node/browser CI cannot substitute for it.
6. Require the evidence-storage checks on the repair branch/PR before merge. A green unrelated workflow or a documentation-only commit is not evidence that the migration works.

## Safe sequencing

Do not add a new authoritative store or switch consumers until the schema, migration/quarantine contract, transaction boundaries, stable IDs and recovery protocol are reviewed together. Keep existing localStorage values untouched during the implementation and use synthetic fixtures for destructive/failure-path tests. No production data migration, Firebase writes, APK replacement, Pages deployment or merge is authorized by this audit.

## Current result

This document records a verified CI wiring gap and implementation acceptance criteria. It does not claim that code was changed, tests were run, or the defect was repaired.
