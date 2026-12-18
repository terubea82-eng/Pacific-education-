# PacEdu offline queue regression coverage audit — 2026-12-16

Status: read-only source/test inspection. No runtime code changed and no tests executed in this audit.

## Files inspected on main

- `src/js/pacificEducationOfflineRuntime.js` — blob SHA `2976826a7b7535a8e9906134dc93f0d2a08037d1`.
- `tests/offline-sync-regression.test.js` — blob SHA `686e1d078f49b11138a97a157dd70f6b9334184b`.
- `.github/workflows/offline-sync-regression.yml` and `package.json` were inspected in the preceding CI wiring audit.

## Existing regression coverage observed

The current offline regression test includes:
- exact duplicate progress suppression;
- conflicting completion states and manual review;
- blocking sync retry while a conflict remains unresolved.

These tests establish narrow prototype queue behavior only.

## Missing tests confirmed by inspection

The current test file does not contain dedicated cases for:
- same lesson/day/completion event from two different learners;
- same learner with different class, subject, term, academic year or calendar version;
- missing or malformed learner/event identity;
- malformed or wrong-shaped raw queue JSON preservation;
- storage read exception and storage quota/write exception;
- read-back verification after a successful-looking write;
- retention of unknown/future event fields during queue conversion;
- migration idempotence or interrupted migration recovery.

## Source-level cause

The runtime duplicate predicate currently compares only `lessonId`, `dayNumber` and `completed`. The queued record contains `type`, `lessonId`, `dayNumber`, `completed` and `queuedAt`; it does not preserve a stable event ID or learner/class/subject/term/year/calendar context. Queue parsing maps malformed or wrong-shaped storage to an empty list. Therefore this implementation cannot prove cross-learner isolation or safe recovery of malformed queue content.

## Required repair acceptance

Use a stable event ID and a documented full identity tuple. Preserve all context needed to distinguish learner, class, subject, term, academic year, calendar version and activity. Reject or quarantine ambiguous records; never silently reinterpret malformed raw data as an empty queue. Use transactional persistence for concurrent writers, explicit storage failure reporting, read-back/reconciliation, and restartable migration. Add the missing synthetic regression tests and register them in `npm test` and workflow path filters.

## Safety boundary

Do not clear, truncate, migrate or rewrite any real learner queue during development. Use isolated synthetic stores. Do not switch production consumers to a new store until the integrated migration, rollback/recovery path and all regression checks have passed. Physical Android WebView force-stop/restart acceptance remains a separate requirement.

## Result

This audit narrows the current test coverage and source defect. It is not a code fix, test run, migration, or production approval.
