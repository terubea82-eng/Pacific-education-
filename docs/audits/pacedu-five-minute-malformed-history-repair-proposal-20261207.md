# Five-Minute Practice malformed-history repair proposal

**Status:** proposal only; not an implementation approval  
**Date:** 2026-12-07  
**Related probe:** PR #437, `tests/pacedu-five-minute-practice-retention-probes.test.cjs`

## Confirmed defects and misleading reads

The current `getFiveMinutePracticeHistory()` catches JSON parse errors and returns an empty object. `completeFiveMinutePractice()` then adds the requested day and saves that object. This replaces the original malformed localStorage value and dispatches a completion event as though the record had been saved.

The synthetic probes demonstrate that completion returns `true` where the required result is `false`, and that reset-day returns `true` while replacing malformed or wrong-shape history.

The status and progress readers do not write to storage, but the same empty-object fallback makes corrupt or unsupported history look like a valid record with no completed days. The absent-key status currently includes `valid: true`, but the progress result has no corresponding validity field. This is a misleading learner/teacher display, not a valid zero-progress result.

## Latest CI evidence for PR #437

Commit `5841c42a52767466b1988c2bbd5384fa38a64ff4` added synthetic assertions for invalid status/progress, wrong-shape values, completion-event suppression, and valid absent history.

- Passed: completion preserves existing valid days; quota failure is surfaced; status/progress reads do not write; protected voice lock; voice regression; feature preservation; dependency audit; prototype validation.
- Failed as expected against current runtime: malformed completion is accepted; malformed status is not marked invalid; malformed progress is not marked unavailable; malformed/wrong-shape completion and reset-day do not fail closed.
- The absent-history test found a contract gap: status identifies valid absence, but progress has no `valid` marker. The test currently treats this as a failure because the proposal requires both APIs to distinguish valid empty state from unavailable/corrupt state.
- Guardian Main Control, Offline Sync Regression and Cross-Device Browser Tests fail because the full regression suite includes these five-minute practice assertions. Browser-specific checks are blocked after the shared regression failure. CodeQL was still running at the last status check; do not infer its result.

These are defect-finding test failures, not permission to weaken assertions or bypass gates. The PR remains draft and unmerged.

## Proposed narrow repair

Do not change runtime code in this proposal. When separately authorized for implementation:

1. Introduce a storage-read result that distinguishes:
   - key absent: valid empty history;
   - valid JSON object: usable history;
   - malformed JSON, array, null, or non-object: invalid/corrupt history.
2. Preserve the exact original localStorage string on every invalid/corrupt read. Do not replace it with `{}`, normalize it, or write a partial recovery.
3. Make `completeFiveMinutePractice(day)` fail closed on an invalid/corrupt read: return `false`; perform zero writes; dispatch no completion event.
4. Make `resetFiveMinutePracticeDay(day)` fail closed on an invalid/corrupt read: return `false`; perform zero writes; preserve the original bytes. Do not interpret corruption as an empty history to reset.
5. Keep valid existing history intact when adding or removing one day. A successful write must return `true` only after `setItem` succeeds.
6. On quota or storage exceptions, return `false`, preserve the pre-write value, and dispatch no completion event.
7. Make `getFiveMinutePracticeStatus(day)` explicitly distinguish valid absence from invalid history. For an invalid history read, return an invalid/unavailable status (for example, `valid: false` and a stable `historyError: "invalid-history"` marker); do not present the day as an ordinary `completed: false` result.
8. Make `getFiveMinutePracticeProgress()` explicitly report that progress is unavailable when history is invalid. Do not return `completedDays: 0`, `remainingDays: 365`, or `percentage: 0` as though those values were verified. Use a stable validity/error marker and null unavailable counters, while retaining `totalDays: 365` if useful. Also return an explicit valid marker for an absent key so valid zero progress is distinguishable from unavailable progress.
9. Update the renderer to show a clear, accessible “Practice history unavailable — saved progress has not been changed” message for invalid history. Do not enable the completion action or imply that the learner has lost or completed work. Keep valid absent-key behaviour unchanged.
10. Do not add expiry, last-N caps, automatic cleanup, export, cloud sync, IndexedDB migration, or learner-data changes in this repair.

The exact field names for the new invalid/unavailable API result must be checked against all consumers before implementation. Preserve backwards compatibility where it does not conceal corruption; update dependent UI/tests together rather than silently changing a public return shape.

## Required synthetic tests

Run only against the in-memory localStorage harness with synthetic records:

- Absent key: status and progress explicitly report valid state; status is not completed; progress is valid with zero completed days; completing a valid day creates one completion and returns true.
- Valid existing history: completing another day preserves every prior record and adds the new one.
- Malformed JSON: completion and reset-day return false, original bytes unchanged, zero writes, zero completion events.
- Valid JSON with wrong top-level shape (array, null, scalar): completion and reset-day return false, original bytes unchanged, zero writes, zero completion events.
- Malformed/wrong-shape history: status reports invalid/unavailable, not ordinary not-completed.
- Malformed/wrong-shape history: progress reports unavailable, not zero completed days or 0 percent.
- Status/progress reads: no writes and exact source-byte preservation.
- Renderer: accessible unavailable message; completion control disabled/absent; no false completed/not-completed statement.
- Quota/write exception: return false, original bytes unchanged, zero completion events.
- Invalid day number: return false and perform no storage operation.
- Successful completion: exactly one completion event after successful persistence.

## Scope and safety gates

- This document and PR are design-only. No runtime source, package scripts, browser storage, learner records, Firebase, IndexedDB, APK, Pages, or production deployment is changed.
- Keep PR #437 as a separate test-only probe; do not weaken its assertions to make the current implementation pass.
- Any implementation must be a separate, explicitly reviewed change. It must pass the synthetic tests and the existing full regression/security gates.
- Do not merge or deploy based solely on this proposal.
