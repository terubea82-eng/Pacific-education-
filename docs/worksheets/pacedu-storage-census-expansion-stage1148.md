# PacEdu persistence verification and storage census expansion — Stage 1148

Pinned audit base: `016ca8ec7f1c329a1e14c11b56562585629702f9` (main).
Repair branch tip at report time: `621391a2206f0eed37023e312c403cfddc13305e`.

## Verification completed

GitHub Actions run 7, `50719500456`, completed successfully on the repair branch:
- Synthetic persistence safeguards: passed.
- Real Chromium IndexedDB + synthetic photo/audio Blob test: passed.
- Full PacEdu Node regression suite: 320/320 passed, 0 failed.
- This is test evidence for the isolated adapter and existing repository tests, not proof that the production learner runtime uses IndexedDB or that a live data migration is safe.

The browser test correction uses a localhost origin so Web Crypto SHA-256 is available. The first run failed on an opaque/insecure about:blank context; the corrected run passed.

## Additional storage/caller census findings

These files were fetched at the pinned main SHA above. This is an expansion of the census, not a claim that every indirect caller or dynamic key has been enumerated.

| File / module | Storage owner and behavior | Recovery implication |
|---|---|---|
| `src/js/pacificEducationCountryConfig.js` | Reads/writes curriculum-space object plus linked curriculum country code, country label and space version. JSON parse and storage failures are swallowed. | Country/curriculum mapping and version must be included in any future export/migration; unreadable values must not silently become empty data. |
| `src/js/pacificEducationSchoolIdentity.js` | Writes school country, school name and registration number as separate localStorage values; emits school-changed event. | These fields are related identity data but are not an atomic record today. |
| `src/js/pacificEducationConnectivity.js` | Reads JSON connectivity state; malformed data returns empty object; writes are swallowed on failure. | State is operational metadata, distinct from learner evidence; malformed-state behavior still needs explicit repair policy. |
| `src/js/pacificEducationRegistrationContext.js` | Writes curriculum country, registration country/name, registration language and voice locale; reads these as setup context. | Registration/country/language context has several separate keys and must be included in owner matrix. |
| `src/js/pacificEducationIndividualUserContext.js` | Reads/writes `pacificEducationIndividualUserContextsV1`, current ID pointer and user ID; clears current/user pointers; also reads pilot role and registration flags from session/local storage. | Clearing a selected-user pointer is not the same as deleting the user context map. Current implementation needs safe distinction between session pointers and identity records. |
| `src/js/pacificEducationAdaptiveLearningController.js` | Writes class/student-specific capability, last score, learning status, next activity and last-signature keys; reads assessment history and current subject/term/day. | Dynamic class/student keys need key-pattern census and relationship preservation; do not apply arbitrary cleanup by prefix. |
| `src/js/pacificEducationDailyProgressFlow.js` | Writes current day number, current day label and daily lesson day compatibility keys. | Multiple compatibility pointers must be migrated together and tested against existing consumers. |
| `src/js/pacificEducationTeacherClassRosterContext.js` | Reads/writes prototype roster and selected class; removes selected student pointer in a class-change path. | Roster data and selected-student pointer must be separated; pointer removal must not erase learner evidence. |
| `src/js/pacificEducationPrototypeTestSessionReset.js` | Removes configured prototype keys, offline queue and matching Cache API caches. | Destructive test reset must remain isolated from recovery and production learner evidence. |
| `src/service-worker.js` | On activation deletes old caches matching `pacific-education-prototype-src-` except current cache; caches fetched responses. | Cache deletion is version-prefix based; review cache ownership and ensure no user evidence is stored in these caches. |
| `service-worker.js` | On activation deletes old caches matching `pacific-education-shell-` except current cache; maintains navigation/cache entries. | Cache namespace is separate from src worker; inventory both and verify no evidence blobs are stored there. |

## Storage API census search

Searches at pinned main SHA found:
- Many `localStorage.setItem` call sites across identity, school, country, registration, curriculum, adaptive progress, assessment, teacher roster, connectivity and owner-review modules.
- Session storage call sites for rules acceptance, pilot registration, pilot role, student session context, navigation role and one-time refresh locks.
- `indexedDB.open` search returned no matches in the pinned source tree; IndexedDB adapter added on repair branch remains synthetic-only and is not runtime-wired.
- Cache API deletion appears in both service-worker implementations and prototype reset.
- Automated search snippets are not a complete AST-level census; indirect wrappers, dynamic property access, minified/inline HTML scripts, storage abstractions and all delete/clear variants still require systematic enumeration.

## Remaining required work

1. Complete full repository-wide storage call census including get/set/remove/clear, dynamic keys, wrapper APIs, inline HTML, Cache API and service-worker lifecycle.
2. Trace all callers of identity, institution, country, payment, school, teacher approval, learner response, photo/audio and review stores; identify every read/write/reset/transfer owner.
3. Build real IndexedDB synthetic acceptance coverage for transaction abort atomicity, backup export/restore of state and media bytes, migration staging/rollback and response-to-photo/audio-to-review graph integrity.
4. Independently reconcile backup, export, restore and migration entry points and prove count/checksum/relationship parity on synthetic fixtures.
5. Keep all work on the isolated repair branch until the complete census, tests and release evidence are reviewed.

## Safety boundary

No real learner records, submissions, photos, audio, marks, teacher approvals or review history were read or changed. No expiry, eviction, retention cap, reset, deletion, Firebase activation, APK change, merge or deployment was performed. Main remains unchanged at the pinned SHA. Production remains blocked; this report does not assert unlimited capacity or 100% health.
