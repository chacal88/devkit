<!-- devkit-stage evidence result=passed attempt=1 commit=c4920e09737a5e4222c65659342196e8c4657c33 -->
Commit: c4920e09737a5e4222c65659342196e8c4657c33

# Evidence: no-session-lost-names-roadmap

## Verification

No test suite ran while this file was written: every test result below is read from a file under `proof/`.
Base: `origin/main` `b3470f61`, merged (`4f93585c`). The commits after `4f93585c` change only files under
`openspec/` (counted: 0 other paths in `git diff 4f93585c HEAD`), so the gates run at `4f93585c`'s code and
at `3e2e7383`, the static checks at `afff2e52` and the real run at `afff2e52` ran the code of this commit.

### Gates

The phase 1, 2 and 3 gates (tasks 1.7, 2.11, 3.6) ran **before** the merge of the base. The gates after it are
the fourth selective run and the evidence gate. Each selective run is its own row; none is a whole-suite pass.

| Gate | Command | Result |
|---|---|---|
| 1.7, phase 1, before the base merge | `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: exit 0; 47 `selected` lines in `proof/own-files-direct-1.txt`; `suite: 47 files, 3418 tests, 3418 pass, 0 fail, 1091.4s, concurrency 3`; fake git |
| 2.11, phase 2, before the base merge | `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: exit 0; 50 `selected` lines in `proof/own-files-direct-2.txt`; `suite: 50 files, 3766 tests, 3766 pass, 0 fail, 1130.4s, concurrency 3`; fake git |
| 3.6, phase 3, before the base merge | `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: exit 0; 52 `selected` lines in `proof/own-files-direct-3.txt`; `suite: 52 files, 3866 tests, 3866 pass, 0 fail, 1216.2s, concurrency 3`; fake git |
| 4.4, selective gate again after the base merge | `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --own-files --direct --concurrency=3` | pass: exit 0 at the code of `4f93585c`; 54 `selected` lines in `proof/own-files-direct-4.txt`; `suite: 54 files, 3936 tests, 3936 pass, 0 fail, 1313.0s, concurrency 3` |
| 4.7, evidence gate, after the base merge | `env TMPDIR=/var/tmp/ns node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0 at `3e2e7383`, run with `TMPDIR=/var/tmp/d` in place of the `/var/tmp/ns` the task writes (the only difference); 91 `selected` lines in `proof/own-files.txt`; `suite: 91 files, 6058 tests, 6058 pass, 0 fail, 1604.7s, concurrency 3` |
| 4.5 | `openspec validate no-session-lost-names-roadmap --type change --strict` | pass: exit 0 at `afff2e52` (`proof/static-checks.txt`), "is valid", with one INFO line on archive order (see Notes) |
| 1.7, 2.11, 3.6, 4.6 | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names this command as a part and the change does not edit that key); it was also run, exit 0, `all checks passed`, at each phase (`proof/check-phase-1.txt`, `check-phase-2.txt`, `check-phase-3.txt`) and after the base merge at `afff2e52` (`proof/static-checks.txt`) |

### Red runs and mutations

- `proof/red-phase-1.txt` (at the plan base): 14 tests, 4 pass, 10 fail, as task 1.2 expects.
- `proof/red-phase-2.txt` (at the phase 1 commit): 24 tests, 19 pass, 5 fail, as task 2.2 expects.
- `proof/mutations.txt`: N11, N19, N20 and N21 each exit 1 under its scratch edit, and the diff of the edited file was equal again after the edit back.
- `proof/long-name-red.txt` (64-character machine name, before the phase 3 edits): 26 tests, 4 pass, 22 fail. The plan expected the 26 to be red; `session-titles` T23, T35, T37 and T38 already passed at that state.

### Acceptance criteria

"Gate 4.7" means the named tests are in files that the run of `proof/own-files.txt` selected and passed. "Case n" is in `proof/real-run.txt`.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | When `lost` marks an item of a named roadmap, its line says to type `/devkit roadmap <name>` again, in English and in Brazilian Portuguese; for the default roadmap it says `/devkit roadmap`. | Named roadmap, en and pt-BR: `lost-names AC-1 lost: an item of the named roadmap alpha ...` (gate 4.7); case 2 printed `/devkit roadmap alpha` in both. Default roadmap, en and pt-BR: `lost-names AC-1 lost: an item of the default roadmap ... byte for byte ...` and `sessions T-24 lost: marks the session lost ...` (gate 4.7); case 1 printed `/devkit roadmap` in both. | pass |
| AC-2 | When the typed run was a round run, the same line says `/devkit roadmap[ <name>] round <k>`. | Default and named roadmap, en and pt-BR: `lost-names AC-2 lost: an item kept by a round run names its round ...` (gate 4.7); case 3 printed `/devkit roadmap round 1` and case 4 `/devkit roadmap alpha round 2`, both languages. The record behind it: `lost-names AC-2 run: ...` (started and kept items, and an id held elsewhere) and `lost-names AC-2 readRun: ...` (valid round kept, invalid dropped), gate 4.7. | pass |
| AC-3 | After a round run, the board's row of an item of that run with no session says `/devkit roadmap[ <name>] round <k>`, in both languages. | Default roadmap's row and named roadmap's row on the default board, en and pt-BR: `lost-names AC-3 board: ...` (gate 4.7). Case 3: the rows of `a` and `b` name `/devkit roadmap round 1` in both languages. Case 4: the row of `a2` names `/devkit roadmap alpha round 2`, marked as of roadmap alpha, in both. | pass |
| AC-4 | After a run typed with no round (also one typed after a round run), with a run file that records no round, and for an open change that is no item of the run, both messages name the command without `round`. | Run typed with no round after a round run: `lost-names AC-4 run: ...` (the record is removed, a stop keeps it) and variant (a) of `lost-names AC-4 lost and board: ...`, both messages, en and pt-BR; case 5 printed `/devkit roadmap` on the row and lost line of `b`. Run file with no round: variant (b), both messages, both languages. Open change that is no item: variant (c), the board row; the lost line prints nothing for such a change (`sessions T-24 lost: an unknown id, ...`). All in gate 4.7. A stop keeps the round: case 8 printed `1`. | pass |
| AC-5 | While a run of item sessions is stopping, the board's row of a ready item with a session does not say it goes on in its own session; it says the run is stopping. | `lost-names AC-5 board: ...` in en and pt-BR: the stopping row, and the negatives (not stopping, stopping with no session, a task beside the items, the JSON state `running` with reason `ready`, and `stopping` read from the row's own run file both ways round); `lost-names AC-5 texts: ...` (gate 4.7). Case 6: `b` reads `waits: the run is stopping` and `espera: a rodada está parando`, `c` (no session) reads the no-session row. Case 7: with a `task` record added by hand, `b`'s row is unchanged. | pass |
| AC-6 | A test fails when `releaseTrainClaimOnStop` drops the train claim without rechecking its owner under the run file's lock. | `lost-names AC-6 stop: ...` passes with the recheck (gate 4.7) and fails with the recheck removed (`proof/mutations.txt`, 2.6: `actual: undefined, expected: 'someone-else'`). | pass |
| AC-7 | `sessions T-43` tests hold a repeat with a ready-hold key and with a record dated in the future, and the requirement "A wake-up goes once per state of the item and again after 30 minutes" says which call sends a repeat without claiming one for a `conduct` that returns before its wake-ups. | Ready-hold key: `sessions T-43 wake bound: wakeDue repeats a ready hold's key ...`. Future record, same key and new key: `... wakeDue gives no repeat for the same key recorded in the future ...`. A call that returns early, then one that reaches its wake-ups: `... conduct of a stopping run sends no repeat ...` (all gate 4.7); case 9: `conduct` of the stopping run printed no action and `wakes.b` was unchanged. Text: in `specs/roadmap-conductor/spec.md` the requirement says the repeat is sent by the run session's next call that reaches its wake-ups, and the added requirement "A call that returns before its wake-ups sends none" is there (grep at this commit). | pass |
| AC-8 | A test pins the run-file reads of a call with neither `stages` nor `outside`; a named roadmap's run file that does not exist is not read once per id, with a test; the header comment of `readRoadmap` in `guard.mjs` no longer says it is read for the session report only. | Reads with neither option: `lost-names AC-8 collectRoadmap with neither stages nor outside ...`. Missing named run file, three ids, with and without an index: `lost-names AC-8 stateFactsOf with an index ...` (both gate 4.7; the second was red in `proof/red-phase-2.txt`). Comment: `grep -c "for the session report only" plugins/openspec/hooks/guard.mjs` prints 0 at this commit, 1 on `origin/main`. | pass |
| AC-9 | The typed run drops the `titles` of ids that left the queue; the `/devkit` skill says to set the session title before carrying out the action; the exact-title tests pass on a machine with a long name; both fallbacks of a `reply` title exit 0 with the end line and no title line. | Titles dropped, a stop drops none: `lost-names AC-9 run: ...`. Skill sentence: `lost-names AC-9 skill: ...` and `session-titles T25 AC-6 skill: ...` (gate 4.7; both red in `proof/red-phase-2.txt`). Long name: the 26 tests pass under the 64-character preload, `suite: 5 files, 26 tests, 26 pass` (`proof/long-name-green.txt`), and with the `fitTitle` test and no preload, 27 of 27; `lost-names AC-9 fitTitle: ...` holds the shared clip to the code's cut. No-title fallback, no project and a change the loop cannot read: `lost-names AC-9 reply: with no title to tell ...`. Locked run file: `lost-names AC-9 reply: an item whose run file stays locked ...` (both gate 4.7, each failing under its mutation, 2.7a and 2.7b). | pass |
| AC-10 | A test holds that a session's own stale claim taken again by an item turn carries no mark; `docs/openspec-flow.md` and the change-state spec say that only a place, load or dependency hold taken from a claim's mark keeps its time; the third point (a held record written again with no claim moves `since`) is settled in the plan. | Stale claim: `lost-names AC-10 item-turn: ...` (gate 4.7), failing under mutation 2.8. Claim given back by `helper-release`: `lost-names AC-10 helper-release: ...`. Claim dropped by the sweep: `sessions T-23 conduct: ... a stale claim is deleted ...` and `hold-since D-1 item-turn: ...`. Hold recorded with no claim: `lost-names AC-10 helperEnd: ...` (all gate 4.7). Document: the sentence "keeps the time it began only through the mark of the claim taken from it" is in `docs/openspec-flow.md` once. Spec: `specs/change-state/spec.md` holds "A hold keeps its start time only through its claim's mark". Point 3: `tasks.md`, "AC-10 point (3), settled" (greps at this commit). | pass |

### Other checks

- Tasks 4.1 and 4.2 (`proof/static-checks.txt`, at `afff2e52`): the changed paths outside the change folder are 14, all on the task's list; `scripts/test-map.json` has 7 added or removed lines; `test-slots.mjs` is unchanged; 0 hunks inside `testRunCmd`; 0 changed lines for `emptyRun` and for `OUTLIVES`.
- Task 4.4: `git merge-base --is-ancestor origin/main HEAD` exit 0 (`proof/static-checks.txt`).

### Notes

- `openspec validate` also prints: "Archive would refuse this delta: roadmap-coordination MODIFIED failed for header `### Requirement: The row of a ready change says whether a session goes on with it` - not found". The delta starts from the text of `tick-leftover-code-removal`, and that change is still unarchived here. `proposal.md` states that it is archived before this change.
- The mutation 2.7a output stops at the "no project" variant of N19, so it does not show that the "change the loop cannot read" variant reaches the `catch` of `declaredTitle`. The test itself asserts the behaviour of both variants and passes.
