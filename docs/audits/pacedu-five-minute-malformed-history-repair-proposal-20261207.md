# Five-Minute Practice malformed-history repair proposal

**Status:** proposal only; not an implementation approval  
**Date:** 2026-12-07  
**Related probe:** PR #437, `tests/pacedu-five-minute-practice-retention-probes.test.cjs`

## Confirmed defects and misleading reads

The current `getFiveMinutePracticeHistory()` catches JSON parse errors and returns an empty object. `completeFiveMinutePractice()` then adds the requested day and saves that object. This replaces the original malformed localStorage value and dispatches a completion event as though the record had been saved.

The synthetic probes demonstrate that completion returns `true` where the required result is `false`, and that reset-day returns `true` while replacing malformed or wrong-shape history.

The status and progress readers do not write to storage, but the same empty-object fallback makes corrupt or unsupported history look like a valid record with no completed days. The absent-key status currently includes `valid: true`, but the progress result has no corresponding validity field. This is a misleading learner/teacher display, not a valid zero-progress result.

## Latest CI evidence for PR #437

Commit `224652a87d583d86fb0c94c64f267fc1abb8c9c3` is the latest PR #437 head. It includes the invalid status/progress and wrong-shape probes plus two renderer checks: corrupt history must display unavailable and disable completion; a valid absent key must retain the normal not-completed state and enabled completion action. The earlier commit `5841c42a52767466b1988c2bbd5384fa38a64ff4` introduced the first group of probes.

- Passed: completion preserves existing valid days; quota failure is surfaced; status/progress reads do not write; protected voice lock; voice regression; feature preservation; dependency audit; prototype validation.
- Failed as expected against current runtime: malformed completion is accepted; malformed status is not marked invalid; malformed progress is not marked unavailable; malformed/wrong-shape completion and reset-day do not fail closed; the renderer still says “Status: Not completed” and leaves completion enabled for corrupt history.
- The absent-history API test found a contract gap: status identifies valid absence, but progress has no `valid` marker. The new renderer control test for a valid absent key passes; the corrupt-history renderer test fails with “Status: Not completed.”
- Guardian Main Control, Offline Sync Regression and Cross-Device Browser Tests fail because the full regression suite includes these five-minute practice assertions. Browser-specific checks are blocked after the shared regression failure. Final check for PR #437 head `224652a87d583d86fb0c94c64f267fc1abb8c9c3`: CodeQL passed and Prototype Validation passed. Feature Preservation, Protected Voice Lock, Voice Regression and Dependency Audit also passed. Offline Sync Regression and Guardian Main Control failed on the same five-minute practice regression assertions. Cross-Device Browser Tests failed at the shared regression-suite step; desktop/phone viewport checks were skipped. These failures remain unresolved; do not infer browser compatibility from the skipped checks.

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

## Public API and renderer compatibility audit

The current module publishes a frozen-by-convention object at `window.PacificEducationFiveMinutePractice` with these existing method names: `getPractice`, `getStatus`, `getProgress`, `getStage`, `start`, `complete`, `resetDay`, `resetAll`, and `render`. Preserve these names and their established valid-state behaviour. Add invalid/unavailable fields without renaming the API or silently removing existing fields relied on by consumers.

- `getStatus` maps to `getFiveMinutePracticeStatus`; preserve the valid absent-key result and clearly mark corrupt history invalid.
- `getProgress` maps to `getFiveMinutePracticeProgress`; preserve `totalDays` and add explicit validity/error fields. For invalid history, completed/remaining/percentage must be unavailable rather than fabricated zero-progress values.
- `complete` and `resetDay` must fail closed on malformed or wrong-shape history.
- `resetAll` is a distinct destructive whole-history operation, currently implemented with `localStorage.removeItem`. It is not equivalent to resetting one day. This proposal does not authorize changing, invoking, or broadening `resetAll`; retain its existing explicit-call boundary and test it separately only if a separately scoped audit is approved.
- `render` must keep its existing container/day call signature and provide an accessible unavailable message without a completion action when history is invalid. Keep valid absent-key rendering unchanged.
- The module emits `pacificEducationFiveMinutePracticeLoaded` and `pacificEducationFiveMinutePracticeCompleted`. Preserve event names and payload compatibility. A completion event must only be emitted after a successful valid-history write; invalid history and failed writes emit none.

Repository-wide text searches found no additional direct references to these API method names or lifecycle event names outside `js/fiveMinutePractice.js` and the known `dailyLessons.js` renderer invocation. Search results are not a formal proof against dynamic property access or external integrations, so retain backwards-compatible names and verify the full test suite before implementation.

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
