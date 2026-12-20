# PacEdu native IndexedDB harness — Stage 1153

**Status: harness added to browser CI; execution pending.** No production adapter or live storage migration is included.

## Findings corrected from Stage 1152

- Repository CI includes a Playwright Chromium browser suite. Its workflow installs `@playwright/test` with `npm install --no-save`, so a browser-native IndexedDB smoke test can run without adding a production dependency or changing the package lock.
- `package-lock.json` contains transitive `idb@7.1.1` under Firebase, but that is an IndexedDB convenience library, not a fake IndexedDB test implementation. It must not be mistaken for a test harness.
- Existing CI uses Node 22 for cross-device browser tests and Node 22/24 in other workflows. The project lock also contains packages declaring Node >=20.
- Repository search found no `fake-indexeddb` implementation. The new smoke test therefore exercises the browser's real IndexedDB implementation in Chromium.

## Changes

1. Added `tests/pacedu-indexeddb-transaction-harness.test.cjs`.
2. Added that test to the existing `pacedu-cross-device-test.yml` Playwright command.
3. The test creates a temporary database with metadata and media stores, writes both records in a readwrite transaction and aborts it, then verifies neither record exists. It then commits a metadata record plus Blob media in one transaction, reopens/reads both, and checks the Blob contents.

## Verification state

- Test source and workflow modification were fetched back from the branch and confirmed present.
- The exact-head workflow lookup for commit `296367ec9db3359ce39c1af505c9e37473c2f78f` returned no workflow runs at lookup time. Therefore the smoke test is **not yet executed** and no pass is claimed.
- This is a harness smoke test only. It does not test concurrent multi-tab appends, idempotency, revision conflicts, quota faults, migration recovery, backup/restore or Android WebView behaviour. Those remain required adapter tests.

## Safety boundary

No IndexedDB production adapter was added or loaded by the application. No live localStorage data was read, migrated, rewritten or deleted. No Firebase, APK, deployment or release-gate changes were made. Protected voice/navigation code remains untouched. PR remains draft and unmerged.
