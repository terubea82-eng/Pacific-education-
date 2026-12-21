# PacEdu Stage 1170 — cross-file lifecycle and boundary graph implementation

**Status: IMPLEMENTED STATIC GRAPH + REGRESSION FIXTURES; EXECUTION AND SEMANTIC REVIEW PENDING. No sign-off.**

## Baseline and scope

- Repository: `terubea82-eng/Pacific-education-`
- Repair branch: `pacedu-calendar-storage-repair-1162`
- Approved repair baseline: `73eb6ca93f742e6782016c3a2bbcd677893454ee`
- Branch comparison: 118 commits ahead of the approved baseline at the time of this report; no commits behind it.
- Main production authorization was re-read: `productionApproved=false`, `productionEligible=false`, `release_status=BLOCKED`, and all 13 required evidence flags remain false.
- Work is static-source-only. No browser storage, IndexedDB, Firebase, live learner evidence, production database, deployment or APK was accessed or changed.

## Implemented

1. **Lifecycle recognizer expansion** in `tools/pacedu-storage-source-parser.cjs`:
   - detects broad reset/clear/export/backup/restore/import/migrate/recover/reconcile/rollback/archive/snapshot/hydrate/load/save/remove/delete/initialize naming families;
   - includes `resetPrototypeProgress` and `resetPrototypeState`-style names;
   - records source file, line, name and candidate kind.
2. **Global boundary recognizer expansion**:
   - records property assignments and references for `window`, `globalThis` and `self`;
   - handles dot-property and literal bracket-property forms;
   - excludes storage handles `localStorage` and `sessionStorage`.
3. **Cross-file graph generator** `tools/pacedu-cross-file-lifecycle-graph.cjs`:
   - groups storage operations by resolved key, parameterized key pattern, unresolved expression, or keyless clear operation;
   - links read/write/remove/clear sites to source files and line numbers;
   - records lifecycle-function candidates when the function source directly mentions a key;
   - emits JSON key, global-owner and event-boundary graphs plus a CSV key lifecycle index.
4. **Independent source-reference checker** `tools/pacedu-boundary-graph-independent-check.cjs`:
   - reopens source files;
   - validates storage operation source locations;
   - validates lifecycle function spans and key references;
   - validates global property source references and event source locations.
5. **Regression fixtures** added for `resetPrototypeProgress`, `resetPrototypeState`, export lifecycle naming, and `window` / `globalThis` / `self` / bracket-property global ownership.
6. **CI integration** added to `.github/workflows/calendar-synthetic-tests.yml` to run the new graph generator and independent source-reference checker and upload the generated graph files.

## Evidence and limits

The Stage 1168 inventory still establishes the starting review scope: 530 lifecycle matrix rows, 449 distinct global property names, and 89 one-sided application event relationships.

The new graph is a review aid, not semantic proof:
- Lifecycle evidence currently relies on function declarations and direct key mentions; dynamic key factories, arrays passed through helper functions, object methods, aliasing and transitive wrapper calls still need human reconciliation.
- Parameterized key patterns and unresolved key expressions are retained as separate graph buckets, not silently counted as concrete resolved keys.
- Global references are candidate references; assignment counts do not prove canonical ownership, runtime load order, dynamic import behavior or complete consumers.
- Event pairs are classified structurally as paired, dispatch-only, listener-only or browser-native. Dispatch-only and listener-only boundaries remain unresolved until their contracts or external producers/consumers are evidenced.
- The independent checker validates source locations and internal evidence consistency. It does not independently establish intended behavior or approve deletion/reset/export/restore semantics.

## Verification status

- Parser regression tests: **added; new workflow result not yet observed**.
- Cross-file graph generator: **added; generated counts/artifacts not yet observed**.
- Independent source-reference checker: **added; execution result not yet observed**.
- 530-row semantic lifecycle reconciliation: **NOT COMPLETE**.
- Global ownership and consumer reconciliation: **NOT COMPLETE**.
- 89 one-sided event classifications: **NOT COMPLETE**.
- Matrix semantic sign-off: **NOT GRANTED**.
- Transactional adapter: **PAUSED**.
- Live learner data touched: **NO**.
- Production release: **BLOCKED**.

## Next gate

Wait for the repair-branch CI workflow to execute the parser tests, regenerate all matrices/graphs and run both independent source-reference checks. Then review every unresolved key pattern, unresolved lifecycle row, global owner and one-sided event against actual source and indirect callers. Do not start the transactional adapter until that review is independently complete and explicitly signed off.
