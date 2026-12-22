# PacEdu evidence adapter implementation gate — Stage 1152

**Status: BLOCKED BEFORE RUNTIME IMPLEMENTATION.** This checkpoint records a test-infrastructure gap. It does not claim that an IndexedDB adapter has been implemented or tested.

## Rechecked repository state

- Repair branch: `repair/evidence-transactional-foundation-20261220`.
- Base/main SHA at the previous checkpoint: `c0b38059842ba65dda40fefe96116abd55a8d1b9`.
- Project test command in `package.json`: Node built-in `node --test` over the listed CJS/JS tests.
- Declared runtime dependency in `package.json`: Firebase only.
- Searches of the repository for `fake-indexeddb`, IndexedDB transaction tests, and an IndexedDB database test harness returned no matches.
- No local/remote command execution capability was used to run Node tests in this checkpoint.

## Why implementation is held

A new IndexedDB adapter must prove real transaction behaviour, not merely pass static source assertions. Specifically, metadata plus media must commit or roll back together; concurrent appends must not lose events; duplicate event IDs must be idempotent only for identical payloads; stale revisions must be rejected; and quota/abort failures must not report success. The current repository does not show a maintained IndexedDB test harness or dependency.

Writing a complex adapter without the ability to execute its tests would create an unverified persistence layer for learner evidence. That is not an acceptable repair step.

## Safe next actions

1. Confirm the supported Node version and CI runtime.
2. Select a pinned, maintained IndexedDB implementation for tests (for example, a compatible `fake-indexeddb` version) and add it only as a development dependency, with lockfile integrity reviewed. Do not alter production runtime dependencies.
3. Add a dedicated test script and first prove the harness can open a database, run a readwrite transaction, abort it, and reopen to verify rollback.
4. Only then implement the isolated adapter with metadata, Blob media, quarantine, migration checkpoints and schema metadata stores.
5. Execute adapter-specific tests and the full project suite on the exact final commit; require exact-head CI evidence before considering any live integration.

## Safety boundary

No adapter implementation was added in this checkpoint. No live application script was added to `src/index.html`; no localStorage or learner evidence was migrated, rewritten or deleted; no Firebase configuration, APK, deployment or release authorization was changed; and protected voice/navigation code remains untouched. PR stays draft and unmerged.
