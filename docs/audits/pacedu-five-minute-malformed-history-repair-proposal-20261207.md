# Five-Minute Practice malformed-history repair proposal

**Status:** proposal only; not an implementation approval  
**Date:** 2026-12-07  
**Related probe:** PR #437, `tests/pacedu-five-minute-practice-retention-probes.test.cjs`

## Confirmed defect

The current `getFiveMinutePracticeHistory()` catches JSON parse errors and returns an empty object. `completeFiveMinutePractice()` then adds the requested day and saves that object. This replaces the original malformed localStorage value and dispatches a completion event as though the record had been saved.

The synthetic probe now demonstrates the defect: completion returns `true` where the required result is `false`. The existing quota-failure probe passes.

## Proposed narrow repair

Do not change runtime code in this proposal. When separately authorized for implementation:

1. Introduce a storage-read result that distinguishes:
   - key absent: valid empty history;
   - valid JSON object: usable history;
   - malformed JSON, array, null, or non-object: invalid/corrupt history.
2. Preserve the exact original localStorage string on every invalid/corrupt read. Do not replace it with `{}`, normalize it, or write a partial recovery.
3. Make `completeFiveMinutePractice(day)` fail closed on an invalid/corrupt read: return `false`; perform zero writes; dispatch no completion event.
4. Keep existing history intact when adding a new day. A successful write must still return `true` only after `setItem` succeeds.
5. On quota or storage exceptions, return `false`, preserve the pre-write value, and dispatch no completion event.
6. Do not add expiry, last-N caps, automatic cleanup, export, cloud sync, IndexedDB migration, or learner-data changes in this repair.

## Required synthetic tests

Run only against the in-memory localStorage harness with synthetic records:

- Absent key: completing a valid day creates one completion and returns true.
- Valid existing history: completing another day preserves every prior record and adds the new one.
- Malformed JSON: returns false, original bytes unchanged, zero writes, zero completion events.
- Valid JSON with wrong top-level shape (array, null, scalar): same fail-closed result and byte preservation.
- Quota/write exception: returns false, original bytes unchanged, zero completion events.
- Invalid day number: returns false and performs no storage operation.
- Successful completion: exactly one completion event after successful persistence.

## Scope and safety gates

- This document and PR are design-only. No runtime source, package scripts, browser storage, learner records, Firebase, IndexedDB, APK, Pages, or production deployment is changed.
- Keep PR #437 as a separate test-only probe; do not weaken its assertions to make the current implementation pass.
- Any implementation must be a separate, explicitly reviewed change. It must pass the synthetic tests and the existing full regression/security gates.
- Do not merge or deploy based solely on this proposal.
