# PacEdu curriculum coverage persistence recovery review — 2026-12-16

## Scope and safety

Read-only comparison of current `main` (base commit `1fee2840e56b395a9adb4d799794e65a0459333f`) with draft PR #442 (`a854248eecda1d549b3e46324129f46b328d9ca4`) and its companion test PR #441. This review branch contains documentation only. No runtime code, learner records, Firebase data, APK, Pages deployment, or production configuration is changed.

## Positive changes in PR #442

- Malformed or wrong-shaped active coverage data is reported as a read failure instead of being silently treated as an empty array during writes.
- Storage write exceptions and read-back mismatches are surfaced to the caller.
- Overflow beyond 5,000 active records is copied into a separate archive key before active history is shortened.
- Daily progress reporting now checks returned evidence-write results before dispatching completion events or invoking the Firebase progress sync.
- Tests use synthetic storage and do not require real learner data.

## Blocking correctness findings

### 1. Archived records are not included in normal reads

The proposed engine writes overflow records to `pacificEducationCurriculumCoverageArchive`, but `get()`, `list()`, `summarize()`, `getRemaining()`, and `validate()` continue to read only the active `pacificEducationCurriculumCoverage` key. Once an old record is moved out of the active array, ordinary application APIs cannot retrieve it. Physical retention is not equivalent to usable history. Add a tested archive-aware read contract (or a paginated unified reader) before accepting this design.

### 2. Read errors are hidden by query APIs

The proposed `get()` returns `null` and `list()` returns `[]` when `load()` fails. Those values are indistinguishable from “no record exists” to existing callers. `validate()` exposes an error, but callers are not required to invoke it first. Use explicit result envelopes or a documented error channel for every read API, then update callers and tests so corruption/storage denial cannot be mistaken for empty history.

### 3. Multi-indicator writes are not atomic

The daily recorder writes evidence one item at a time. If a later indicator/stage write fails, earlier writes remain persisted. A fresh comparison of current `main` (`389c82395c3c5d1321a235d87f975ee78ce5002a`) and PR #442 (`56faec4b906cdd8935d939e6827507b0fb88099c`) confirms that neither recorder checks the returned write results before dispatching `pacificEducationDailyProgressRecorded` and `pacificEducationCoverageRefresh`. The earlier wording in this audit that said the revised recorder suppresses completion on failure was incorrect and is superseded by this verification. The coverage engine's single-record `save()` also swallows localStorage write failures, so a returned `success: true` is not proof of persistence. Require a batch/transaction contract, explicit storage-write/readback outcomes, stable idempotency keys and interruption/retry tests; completion events and Firebase sync must occur only after the complete evidence batch has been confirmed.

### 4. Test does not actually prove Firebase is never called

The test harness supplies an empty `PacificEducationFirebase` object and checks an unused `firebaseCalls` array. It does not install a spy for `saveProgress`. The assertion therefore cannot detect an invocation. Add a spy that increments and rejects/records any call, and test both successful and failed evidence paths. The intended scope should be stated precisely: synthetic regression tests may prove no live Firebase access only if every Firebase entry point is instrumented.

### 5. Archive consistency and capacity require more tests

The archive is an unbounded localStorage JSON array, which can itself exceed quota and become expensive to rewrite. The existing overflow tests cover basic retention and one write-failure/retry case, but not repeated overflow, large archive quota, duplicate-but-updated records, interrupted writes, concurrent tabs, or archive-aware reads. A bounded/paginated durable store is needed before claiming long-term evidence retention.

## Required next work

1. Define read API error semantics and archive-aware history access.
2. Design a transaction/batch interface with idempotent event IDs for each indicator/stage write.
3. Instrument Firebase calls in tests; prove test isolation rather than relying on an empty stub.
4. Add repeated-overflow, quota, interrupted-write, concurrent-tab, archive-query and partial-batch recovery tests.
5. Rebase the repair and test work onto current `main` only after the design is corrected; rerun all required workflows on the resulting exact commit.
6. Keep this prototype separate from production authorization and live learner data until independent review and real Android force-stop/restart acceptance.

## Decision

**PR #442 and PR #441 are not ready to merge.** The fail-closed write handling is a useful improvement, but the archive/read mismatch and non-atomic multi-record writes prevent a safe acceptance claim. Keep both drafts open and isolated pending correction.

This audit is a technical review artifact, not an approval for pilot or production release.


## Additional test-harness review

The companion test PR #441 was inspected directly. The test file confirms useful synthetic tests for malformed JSON, quota failure, archive write counts, and suppressing the completion event after failed writes. However:

- The archive test checks that records physically exist across two localStorage keys; it does not call the engine's public read APIs to prove archived records can be retrieved.
- `recorderHarness` initializes `firebaseCalls = []` but does not attach a `saveProgress` spy to `PacificEducationFirebase`. The zero-call assertions therefore do not prove that Firebase was not invoked.
- The write-failure tests inject failures at individual localStorage write positions. They do not prove atomicity or rollback when a later indicator/stage record fails after an earlier record succeeded.
- The synthetic test suite does not exercise two browser tabs racing to archive/write the same history, interrupted archive updates, archive quota exhaustion after active-key mutation, or retry idempotency.

## Minimum storage API contract before implementation acceptance

The implementation should not claim evidence-retention safety until all of these are specified and tested:

1. **Explicit read outcomes:** distinguish `ok + records`, `not found`, `corrupt`, and `storage unavailable`. Do not map a failed read to `null` or `[]` where callers can mistake it for valid empty history.
2. **Unified history:** public list/get/summarize/validate APIs must include archived history or return a stable continuation cursor that can reach it. Preserve deterministic ordering and report partial/incomplete reads.
3. **Atomic batch or visible partial status:** a lesson containing multiple indicator/stage writes must either commit as one batch or return a durable partial result with stable event IDs and a supported reconciliation path. Never emit the completed event for a partial batch.
4. **Idempotent retry:** retries after force-stop, quota errors, or uncertain commit outcomes must not duplicate evidence. Event identity must include learner, class, subject, term, academic year, calendar version, activity and stable event ID.
5. **Safe archival:** do not delete/shorten the active source until archive write, read-back, digest/count reconciliation and metadata commit have all succeeded. Archive storage must be bounded/paginated and handle quota errors without losing the original source.
6. **Cross-tab safety:** use a transactional store/locking protocol so concurrent tabs cannot overwrite each other's updates or archive the same records inconsistently.
7. **Test isolation:** install a `saveProgress` spy that fails the test on any invocation; instrument every network/Firebase entry point used by the tested code.
8. **Migration and rollback:** keep legacy keys unchanged until full inventory, migration counts/digests, interruption recovery, rollback and physical-device acceptance pass.

These are acceptance criteria, not claims that the current prototype already meets them.


## Exact-head CI cross-check — 2026-12-16

The two related implementation/test branches have different current automated results and must not be described as one combined green change:

- PR #441 current head `835df6085a54d2063fa2b92b512acd9e90a8cb0f`: Offline Sync Regression failed, Cross-Device Browser Tests failed, and Guardian Main Control failed because the regression suite failed. The logged test run reported 261 passing and 6 failing tests. The failures include the archive-retention assertion and assertions expecting malformed-storage/quota failures to be returned as unsuccessful writes and to suppress completion events. The workflow steps after the failing regression step were skipped. PR #441 is not green.
- PR #442 current head `a854248eecda1d549b3e46324129f46b328d9ca4`: all 10 returned workflows completed successfully, including Offline Sync Regression, Cross-Device Browser Tests, Guardian Main Control, CodeQL, dependency audit, feature preservation, protected voice, traceability and prototype validation.
- PR #460 is this documentation-only review branch; its exact-head workflows were separately checked and completed successfully at the reviewed commit.

The passing PR #442 checks do not erase the six failures on PR #441's separate head, and neither branch is merge-authorized. The source-level blockers and required independent/device acceptance above remain in force.


## Additional retry-idempotency finding — PR #442 source review

The exact PR #442 coverage-engine and daily-recorder patches were inspected. In the proposed coverage engine, every `indicator-stage` call constructs a new stage record with a fresh `firstRecordedAt`/ `updatedAt` timestamp and unconditionally appends it to the records array. There is no stable event ID, uniqueness constraint, or lookup by learner/class/subject/term/day/activity/stage before append. The daily recorder derives a repeatable `activityId` (daily day + subject) but does not pass a stable event ID into the coverage engine or use that activity ID to deduplicate stage records.

Consequently, retrying a lesson completion after an uncertain outcome can append duplicate stage evidence even when the same logical activity is retried. The current archive retry test checks duplicate prevention for an overflowed old record, not duplicate prevention for a repeated logical stage event. Add a regression that submits the same daily activity twice and proves the same stable evidence IDs are updated/recognized rather than appended; also test retry after a partial multi-indicator write and after a force-stop/reload.

**Disposition:** PR #442 remains a useful fail-closed improvement, but it is not safe to accept as a complete evidence-persistence repair. This finding is documentation-only and does not change runtime code or learner data.


## Main-branch recorder findings — exact source inspection

The current default-branch versions of `src/js/pacificEducationCurriculumCoverageEngine.js` (blob `615e8bf2f571e1f03e3b4d597b0203612173e788`) and `src/js/pacificEducationDailyProgressRecorder.js` (blob `389c82395c3c5d1321a235d87f975ee78ce5002a`) were fetched and reviewed directly.

- The main-branch engine's `load()` maps malformed JSON, storage read exceptions, and wrong-shaped data to an empty array. `save()` catches and ignores write errors. `record()` then returns success without verifying persistence.
- The main-branch recorder emits the daily-completion and coverage-refresh events before it knows whether the evidence writes succeeded. It also attempts the Firebase progress call after those writes without checking their results.
- The recorder writes each indicator and each automatic stage as separate calls. If one later write fails, the preceding writes are not rolled back. The stage writer appends a new record each time; it has no stable event identifier or deduplication contract.
- The remedial-extension stage created after a failed assessment omits some identifying context supplied for the normal stage (including the daily activity ID, level, subject, term and day number), which weakens reliable retrieval and idempotency.

These are confirmed source-level defects on main, not merely test failures. PR #442 adds useful error reporting and event suppression for failed calls, but its stage append remains non-idempotent and its multi-call recording remains non-atomic. Its archive remains invisible to normal read APIs. Therefore PR #442 is not a complete repair.

## Immediate repair sequence

1. Specify a versioned evidence schema with stable event IDs and an idempotency key derived from stable academic/activity context; include the same context on remedial stages.
2. Replace per-record mutation with a batch API that validates every item, persists one transaction, verifies the commit, and returns an explicit committed/failed/partial result. Do not emit completion or invoke Firebase unless the complete batch is committed.
3. Make all read APIs return explicit success/error envelopes and include archive history through a bounded, paginated interface. Do not let corrupt or unavailable storage masquerade as an empty history.
4. Instrument Firebase/network entry points in tests; test duplicate submission, failure after the first item, retry after reload, archive paging, quota exhaustion, and concurrent tabs.
5. Integrate behind a staging-only feature gate; preserve legacy keys until inventory, migration, rollback and Android force-stop/restart acceptance pass.

No runtime files, live learner records, Firebase data, APK or deployment settings were changed by this review update.


## Failure-detail extraction from PR #441 regression logs

The failed test names and assertion values were extracted from the workflow job logs for PR #441 head `835df6085a54d2063fa2b92b512acd9e90a8cb0f` (workflow merge ref `8dc8c40242b475d25eb158cbca4c86ed6df1f6b5`). The regression suite reported 261 passing and 6 failing tests. The six failures were:

1. **Archive retention over 5,000:** expected 5,001 visible/retained records; actual active-history result was 5,000.
2. **Malformed coverage history:** expected recording to fail closed (`false`); actual result was `true`.
3. **Coverage quota failure:** expected unsuccessful record (`false`); actual result was `true`.
4. **Daily progress after evidence write 1 fails:** expected no completion/success (`false`); actual result was `true`.
5. **Daily progress after evidence write 2 fails:** expected no completion/success (`false`); actual result was `true`.
6. **Assessment result when evidence persistence fails:** expected unsuccessful persistence outcome (`false`); actual result was `true`.

The Cross-Device Browser and Guardian Main Control jobs stopped at their prerequisite `npm test` failure, so their browser viewport/security-preflight steps did not run. These failures substantiate the previously documented archive-read, malformed-data, quota-error and false-completion risks. They are not evidence that the PR #442 candidate itself failed; PR #442's separately reported exact-head workflows were green. Keep the branches distinct and rerun the complete suite after any repair on the new exact candidate head.
