# PacEdu Synthetic 115-Day Compatibility Test Plan
Date: 2026-12-06
Status: TEST DESIGN ONLY — PENDING OWNER REVIEW

## Purpose and boundary
Define a test-only plan for validating the proposed 115-day calendar identity against legacy progress formats. This document is not executable code and does not authorize runtime integration, production data access, migration, deployment, Firebase changes, or APK replacement.

All fixtures must be fabricated in memory with clearly synthetic IDs. Never load a learner export, browser profile, IndexedDB/localStorage data, Firebase record, production backup, or real school/student identifier.

## Existing contracts to test against
- Proposed calendar contract in draft PR #418: src/js/paceduInstructionalCalendar.js defines exactly 115 instructional days, split 45 + 45 + 25, with strict invalid-value rejection. PR #418 is open and unmerged; its implementation is not present in this PR's current main base branch.
- Proposed calendar boundary tests in draft PR #418: tests/pacedu-instructional-calendar.test.cjs. These tests are likewise not present in this PR's current main base branch.
- Proposed identity-envelope validator in tests/pacedu-progress-identity-contract.test.cjs: explicitly synthetic contract tests, not an application validator.
- Runtime audit in PR #417 identifies legacy 365-day consumers and historic ability IDs. The test plan must not imply those consumers have been migrated.

This plan describes intended test coverage against the proposed PR #418 contract. Any executable test implementation that imports the calendar module must be based on a branch containing PR #418's files (or a later owner-approved integration commit). Do not add a hidden cross-PR dependency or assume the module exists on main before that change is approved and integrated.

## Synthetic fixture design
Use reserved values only, e.g. student-synthetic-A, class-synthetic-A, subject-synthetic-math, activity-synthetic-001, year-synthetic-2027, and evt-synthetic-001.
Fixtures should cover:
1. Valid positions: day 1, 45, 46, 90, 91, 115 and every day 1–115.
2. Invalid positions: 0, -1, 116, 365, fractions, numeric strings, null, NaN and infinity.
3. Term-local boundaries: T1 1–45, T2 1–45, T3 1–25; reject T3 day 26 and all unknown terms.
4. Missing or blank academic year, calendar version, event ID, class, student, subject or activity identity.
5. Legacy records carrying a legacy day number from 1–365, with original identifier and payload preserved byte-for-byte in the fixture.
6. Legacy ability labels foundation, developing, expected, advanced retained unchanged; no automatic Copper/Bronze/Silver/Gold assignment.
7. Duplicate delivery of the same eventId; expected result is one logical event, not two.
8. Retry after a simulated interrupted write; retry reuses the same eventId and must not overwrite an earlier accepted event.
9. Two distinct synthetic events with same learner/day but different subject/activity; they must not collapse into one event.
10. Conflicting identity claims for the same eventId; quarantine for human review rather than last-write-wins.
11. Missing identity or ambiguous legacy mapping; preserve raw fixture and report unresolved status, never guess.
12. Time-zone/device-date changes; academic year must remain explicit and must not be inferred from device time.

## Required assertions
- Calendar conversion is deterministic and round-trips all 115 valid days.
- No clamping, wrapping, fallback to day 1, or conversion of 365-day values to 115-day positions.
- Legacy fixtures remain unchanged after read-only compatibility inspection.
- Retries are idempotent when eventId is unchanged.
- A new eventId is not silently generated on retry.
- Conflicts and incomplete identities fail closed and are reviewable.
- Existing ability identifiers remain readable and unchanged.
- No test writes to persistent storage or calls application save, clear, reset, sync, migration, Firebase or network functions.

## Test layers and acceptance gates
### Layer A — pure contract tests
Exercise the proposed calendar API from PR #418 and the envelope validator using only in-memory objects. This layer can run only on a test branch that includes the PR #418 calendar module (or an owner-approved integrated equivalent). No app runtime imports beyond the pure calendar contract.

### Layer B — synthetic compatibility fixtures
Use hand-authored legacy-shaped objects with fabricated values. Compare serialized before/after values and assert exact equality for read-only paths.

### Layer C — simulated retry and conflict model
Use a small in-memory map in the test itself. It must not import or call production storage code. Assert duplicate-event idempotency, interrupted retry behavior, and conflict quarantine.

### Layer D — regression inventory (planning only)
Before any future runtime PR, list every identified 365-day consumer, every legacy ability-label consumer, and every progress/evidence writer. A future implementation must demonstrate coordinated coverage rather than editing one module in isolation.

Acceptance requires independent review of test coverage, a documented owner-approved identity/legacy policy, and fresh CI on the exact proposed commit. A passing synthetic test suite is not proof of browser persistence, offline sync, Android behavior, curriculum correctness, or production safety.

## Explicitly prohibited
- Reading or modifying real learner records or browser storage.
- Running prototype reset, queue clear, evidence truncation, or migration functions.
- Removing existing retention caps without a separately approved archive/retention design.
- Changing Firebase schema/rules/data, auth, secrets, deployment, Pages, or APK.
- Rewriting historic day numbers or ability labels.
- Enabling a production feature flag.

## Review checklist
- [ ] Owner approves identity and legacy compatibility semantics.
- [ ] Teacher/curriculum reviewer approves instructional calendar usage.
- [ ] Privacy/retention reviewer approves evidence handling and test-data boundaries.
- [ ] Synthetic-only fixtures confirmed; no production IDs or records.
- [ ] Duplicate, retry, conflict, and malformed-input cases covered.
- [ ] Android verification plan remains separate and required before activation.
