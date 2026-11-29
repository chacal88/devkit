<!-- devkit-stage evidence result=passed attempt=2 commit=0f83919fe1dfce1510fb63c0c7451917b1f91b1e -->
Commit: 0f83919fe1dfce1510fb63c0c7451917b1f91b1e

# Evidence

Change: `fast-suite` · Head verified: `0f83919fe1dfce1510fb63c0c7451917b1f91b1e` · No pull request
exists yet. The proof files below are under `openspec/changes/fast-suite/proof/`.

Head history: the last merge of the base is `aad46a68` (it merges `origin/main` at `4bf1ba8a`;
`git merge-base --is-ancestor origin/main HEAD` holds, and no fetch was made for this verification).
After it, `828a6ce2` changes only `CONTRIBUTING.md` (the observed time `11:44` becomes `11:39` and
the sha `28b29e85` becomes `aad46a68`, the figures of the final whole run) and files under
`openspec/changes/fast-suite/`; `76dbcf38` adds only `proof/gate-phase3.txt` and a tick in
`tasks.md`; `0f83919f` adds only this file and `proof/verify-runs.txt` (the first write of this
verification, at `76dbcf38`). `git diff --name-only aad46a68 HEAD` names no code file. `scripts/test-map.json` and
`scripts/test-suite.mjs` are unchanged since `356d7c1e`, the head of `proof/after-selection.txt`, and
the suite still holds 70 test files.

## Verification

### Gates

The three gates of `tasks.md` (1.8, 2.9 and 3.16) name
`node scripts/test-suite.mjs --own-files && python3 scripts/check.py`. `openspec/config.yaml` on
`origin/main` sets `devkit.delivery.train` to `node scripts/test-suite.mjs && python3 scripts/check.py`,
and this change does not edit that key (its diff of `openspec/config.yaml` touches only the ADR list
and the `Gates:` line), so `python3 scripts/check.py` is a train part; the selective part is not a
train part and has its own `pass` row per gate. The gates were run by the conducting session and
recorded in the proof files named in each row; by the machine rules of this verification no
`--own-files` run and no whole run were repeated here. Each recorded gate ran as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=<n> && python3 scripts/check.py`:
the `TMPDIR` prefix keeps the daemon socket path under the macOS limit, and `--concurrency=<n>` fixes
the pool size without changing the selection; the selection is the whole `--own-files` one, no file
or name subset. The proof files record the `selected` lines and the `suite:` line but no per-file
`pass` lines; each records `exit: 0`, so no file ended `FAIL` or `LEFT`.

| Gate | Command | Result |
|---|---|---|
| 3.16 | `node scripts/test-suite.mjs --own-files` | pass: head `828a6ce2` (the code of this head), `exit: 0`; `selected: 66 test files`, every `selected` line in proof/gate-phase3.txt (among them `selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/change-loop-compozy.test.mjs, ...`, the S8 scanner by an own test file); `suite: 66 files, 4006 tests, 4003 pass, 0 fail, 889.0s, concurrency 6`; the 3 tests neither pass nor fail (0 fail; the whole run counts the same 3, 4063 tests and 4060 pass); load average 2.46 before, 3.04 after. This is the selective run, not a whole-suite pass. |
| 2.9 | `node scripts/test-suite.mjs --own-files` | pass: head `0963a39e`, `exit: 0`; 66 `selected` lines in proof/gate-phase2.txt; `suite: 66 files, 3981 tests, 3978 pass, 0 fail, 1317.7s, concurrency 5`. Selective run, not a whole-suite pass; superseded for the code by gate 3.16. |
| 1.8 | `node scripts/test-suite.mjs --own-files` | pass: head `3a0e10cd`, `exit: 0`; 38 `selected` lines in proof/gate-phase1.txt; `suite: 38 files, 3842 tests, 3839 pass, 0 fail, 2444.3s, concurrency 4`. Selective run, not a whole-suite pass; superseded for the code by gate 3.16. |
| 1.8, 2.9, 3.16 | `python3 scripts/check.py` | train: proven by the train record (each gate run also printed `all checks passed`, proof/gate-phase1.txt, proof/gate-phase2.txt, proof/gate-phase3.txt, and this verification ran it again on this head with this file in place: `all checks passed`, exit 0, proof/verify-runs.txt) |

Runs made by this verification on head `76dbcf38` (not gates), each its own command with
`TMPDIR=/var/tmp/devkit-suite` and `--concurrency=2`, each exit 0, their output in
proof/verify-runs.txt:

- `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs --test-name-pattern="^(fast-suite AC-|suite-speed AC-8|test-map-hub-links)"`:
  `suite: 1 files, 31 tests, 31 pass, 0 fail, 1.8s`; the file `pass`. The 31 names are listed in the
  proof: every `fast-suite AC-1`, `AC-3`, `AC-4` and `AC-8` test, `suite-speed AC-8` and the seven
  `test-map-hub-links` tests.
- `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs plugins/openspec/hooks/flow-check.test.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs --test-name-pattern="^(own-files-by-content |own-files AC-1 rule)"`:
  `suite: 3 files, 11 tests, 11 pass, 0 fail, 21.8s`; the three files `pass`.
- `node scripts/test-suite.mjs plugins/openspec/hooks/conduct-check-rows.test.mjs plugins/openspec/hooks/conduct-check-sessions.test.mjs --test-name-pattern="^conduct: (--watch|--change <id> --watch)"`:
  `suite: 2 files, 3 tests, 3 pass, 0 fail, 7.2s`; both files `pass`.
- `python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0),
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (`21 CompozyOS agents are up to date`),
  `openspec validate fast-suite --strict` (`Change 'fast-suite' is valid`). `claude plugin validate .`
  (task 3.13) was not run again here; it is not among the checks this verification may run.

Real-run requirement (CLAUDE.md): the change alters the text the `unit-tests` stage and the
`test-runner` agent read (D-3). The plan declares no live agent run for it: D-3 is a text change, and
this repository declares no `devkit.tests.unit`, so the stage never applies here and no case of it
can be run on this branch. What proves it is the text itself (read below) and the test
`fast-suite AC-1 the unit-tests stage and the test runner name the declared command, not the whole suite`,
which passed in this verification. A live run of the `test-runner` agent in a scratch project that
declares `devkit.tests.unit` was not made: no `claude -p` run is among what this verification may
run. The real runs the plan does declare (design D-12: T-23 spawns `--own-files` on a scratch
repository; D-14: T-31 spawns `--own-files --direct`) passed in this verification, and their runs on
this branch are gate 3.16's scanner lines and the direct pairs of proof/gate-pair.txt.

### Acceptance criteria

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `unit-tests-stage-selective`: the `unit-tests` stage of both schemas and `test-runner.md` say "the declared command" (`devkit.tests.unit`), none declared here | Read on this head: both `plugins/openspec/schemas/{devkit,devkit-lite}/schema.yaml` have `description: The declared unit command and its coverage, run apart from the implementer` and `Gate: the declared unit command (devkit.tests.unit) is green ...`; `cmp` of each with its `openspec/schemas/` copy exits 0; `plugins/core/agents/test-runner.md` describes "Runs the project's declared unit command and its coverage command" and step 2 reads "Run `devkit.tests.unit` as the project declares it, with nothing added or left out"; `git grep -n "whole suite and its coverage" -- . ":(exclude)openspec/changes"` prints nothing; `openspec/config.yaml` has no `tests:` key; `gen-agents.mjs --check` and `gen-catalog.py --check` exit 0 (the generated copies match). Test `fast-suite AC-1 ...` passed (proof/verify-runs.txt). No live agent run (see the real-run paragraph above). | pass |
| AC-2 | `whole-suite-five-minutes`, restated as measured by coordinator decision 7 | The final whole run (task 3.15, proof/head-whole.txt), head `aad46a68` after the last merge of the base, under the whole-suite lock with no other suite running: exit 0, `suite: 70 files, 4063 tests, 4060 pass, 0 fail, 698.6s, concurrency 10`, 70 `pass` file lines, no `FAIL` or `LEFT`. **The owner's 5 minutes is NOT met: the run took 698.6 s, about 12 minutes.** It is not reachable with this change's levers: the files' summed time is 6124.1 s, so the floor is 6124.1 / 10 = 612.4 s at the cap of 10 and 437.4 s at 14 files at once (634 s and 453 s at task 2.3, proof/levers.txt). Going below it needs a later change with fewer `git` process starts per test (in-process git doubles, or repositories shared across files), not more splits. Same names (proof/same-tests.txt): base `4bf1ba8a` (4030 tests) against head (4063); the one base-only name is the test D-9 replaces, the 34 head-only names are the tests this change adds, and with those set aside both sorted lists are equal (0 and 0 names). `CLAUDE.md` states "about 12 minutes ... as measured", never 5 minutes. | pass (as restated by coordinator decision 7; the owner's 5 minutes is not met) |
| AC-3 | `own-gate-two-minutes`, restated as measured by coordinator decision 10 | proof/gate-pair.txt, final section 3.14 at head `aad46a68` (a merge of the base came in after 3.9): the direct tier `--own-files --direct` beside the other gate took 398.8 s for the `change-loop.mjs` change (17 files, 1263 tests, 0 fail) and 432.0 s for the `deliver-check.mjs` one (14 files, 1026 tests, 0 fail); the full `--own-files` (the evidence gate) took 964.1 s (42 files) and 1148.5 s (53 files); all four exit 0, `hold:` lines recorded. 3.9's figures at `97478afd`: direct 394.9 s and 428.9 s, full 1001.9 s and 1261.4 s. **The owner's 2 minutes (120 s) is NOT met.** The reason: a run cannot end before its largest selected file, and the final direct run for `change-loop.mjs` holds `change-loop-compozy` 380.2 s, `change-loop-declared` 346.7 s, `change-loop-remote-state` 315.9 s and `change-loop-remote` 289.3 s. Follow-up: `- [ ] slow-files-split-2 (after: fast-suite)` is on `openspec/roadmap.md:239`. Where the gates run: `CLAUDE.md:34-35` state about 17 minutes for the full selection (last phase's gate) and about 7 minutes for `--direct` (every other phase gate) with the reason clause, and `CONTRIBUTING.md` and `docs/openspec-flow.md` carry the same minutes (`git grep` of "about 7 minutes for a change on" and "about 17 minutes" finds them); the eight `fast-suite AC-3` tests passed in this verification. This change's own gates kept the full `--own-files`, as approved (D-16). | pass (as restated by coordinator decision 10; the owner's 120 s is not met) |
| AC-4 | `runner-limits-and-waits`: cap below the cores, a hold while the load is high, `--concurrency=<n>` overrides | The five `fast-suite AC-4` tests passed in this verification (the default pool is three quarters of the cores, at least one; `mayStart` holds only for the cap or the load while a file runs; the pool waits for the load and prints one hold line; a loaded machine slows the pool and never stalls it; `--concurrency` fixes the pool and turns the wait off), proof/verify-runs.txt. Real runs show it: the whole run used `concurrency 10` on 14 cores (proof/head-whole.txt), and the pairs print `hold: load 24.6 at or above 14, 9 running` and similar (proof/gate-pair.txt). The fixed waits (task 1.7, proof/fixed-waits.txt, searched at `7cb36cc6` before the splits): the two W1 watch tests now pass `FLIP_CAP` (one minute) and passed in this verification in their split files `conduct-check-rows.test.mjs` and `conduct-check-sessions.test.mjs`; the W2 to W4 hits are listed and kept. The one load-sensitive timer left is `plugins/openspec/hooks/change-loop-remote-state.test.mjs:321` (a 4 s guard under the 10 s `STDIN_WAIT`, kept because a longer guard would let the bug it catches pass), still at that line on this head. | pass |
| AC-5 | `slow-files-split`, restated as measured by coordinator decision 7 | All nine files are split into parts: none of the nine old files exists on this head, and their parts are those of `SPLIT_PARTS` in `plugins/openspec/hooks/test-suite.test.mjs`, made from proof/after-l2.txt. No test renamed and none lost: proof/split-names.txt (per file, the sorted names of the old file equal those of its parts) and proof/same-tests.txt (whole-run names equal once the added and replaced tests are set aside). In the final whole run (proof/head-whole.txt) the largest part is `deliver-check-archive-review-fix` at 192.0 s, the one part still above 180 s, named with its time and not split again (one section above 120 s that cannot be cut, D-6); every other part is below 180 s (the next, `roadmap-loop-upfront-board`, 179.1 s). Files above 180 s that are not of the nine (`roadmap-loop` 291.4 s, `change-loop-compozy` 288.4 s and others already on the base) are named in the proof and stay out of AC-5. | pass (as restated by coordinator decision 7) |
| AC-6 | `leftover-items-closed`: `test-private-tmpdir` and `own-files-by-content` | `tasks.md` 1.3 builds the content rule in `deliver-check.mjs` (`contentTouched`, the `fromBase` predicate), and coordinator decision 3 states `test-private-tmpdir` was already done (it is only ticked). `openspec/roadmap.md:108` (`own-files-by-content`) and `:208` (`test-private-tmpdir`) are ticked. The eleven content-rule tests (nine `own-files-by-content AC-6` and the two `own-files AC-1 rule` tests, the renamed half included) passed in this verification across `deliver-check-own-files.test.mjs`, `flow-check.test.mjs` and `deliver-check-cli.test.mjs`, proof/verify-runs.txt. | pass |
| AC-7 | `docs-state-the-rule`: the three documents state the gate rule and the measured figures, a new ADR amends ADR 0026 and ADR 0036 | `CLAUDE.md:33-35`: the runner's cap and hold, about 12 minutes for the whole suite as measured, about 17 minutes for the evidence gate and about 7 for the direct tier, with the reason. `CONTRIBUTING.md:42` and `:44`, `docs/openspec-flow.md:347` carry the rule and the same figures (`CONTRIBUTING.md` holds the observed `11:39` at `aad46a68`). `docs/adr/fast-suite.md` and `docs/adr/fast-suite-own-files-by-content.md` exist; ADR 0026 and ADR 0036 carry `Amended by ADR [fast-suite]`, ADR 0025 `Amended by ADR [fast-suite-own-files-by-content]`; `docs/adr/fast-suite.md` states that AC-3's 120 s is not met and the 5 minutes not reached. `suite-speed AC-8` and `fast-suite AC-3 the config and the documents ...` passed in this verification; `python3 scripts/check.py` passes. | pass |
| AC-8 | `map-narrowed`, restated as measured by coordinator decision 9, with parts (a) to (d) | proof/before-selection.txt, proof/after-selection.txt and proof/direct-entries.txt (the map is unchanged since the after-selection head `356d7c1e`). **With the classes of D-8 the six hubs keep 40 (`change-loop.mjs`), 53 (`deliver-check.mjs`), 52 (`guard.mjs`), 38 (`flow-check.mjs`), 4 (`train-loop.mjs`) and 29 (`conduct-check.mjs`) of 70 suite files: four of the six still select more than half the suite** (before: 42, 53, 55, 55, 55 and 56 of 70). The direct tier, not the narrowed map, brings the phase gate down: its sections select 14, 14, 2, 1, 4 and 3 of 70. (a) a changed test file selects itself and the three scanners (`guard.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs`; before: the whole suite); (b) `openspec/roadmap.md` selects 4 files, `change-loop-remote-state.test.mjs` among them (before: 1), and the live-roadmap test it is selected for, `jira-entry AC-10 the roadmap has the live-proof follow-up after jira-entry` (line 381 of that file), passed in a real run at `0f83919f`: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state.test.mjs --test-name-pattern="^jira-entry AC-10" --concurrency=1`, exit 0, `suite: 1 files, 1 tests, 1 pass, 0 fail, 0.1s, concurrency 1` (proof/verify-runs.txt, lines 73 to 77; this test name is part of AC-8's proof, not a criterion); and `openspec/config.yaml` 13 (before: 2); (c) the agent probe `plugins/core/agents/architecture-reviewer.md` selects 6 files (before: the whole suite); (d) the `direct` key's entries are derived in proof/direct-entries.txt. The ten `fast-suite AC-8` tests and the seven `test-map-hub-links` tests passed in this verification. The train's whole suite stays the backstop. | pass (as restated by coordinator decision 9; four of six hubs still above half) |

### Workflow follow-up

- The `check` job of the change's own pull request and the train's whole-suite `check`: only CI
  shows them (`tasks.md`, Workflow follow-up).
