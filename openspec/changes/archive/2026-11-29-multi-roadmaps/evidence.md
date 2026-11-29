<!-- devkit-stage evidence result=passed attempt=3 commit=1fcd12d994c13791f54ceaa672d8cb88122fee7b -->
Commit: 1fcd12d994c13791f54ceaa672d8cb88122fee7b

# Evidence

Change: `multi-roadmaps` · Head verified: `1fcd12d994c13791f54ceaa672d8cb88122fee7b` · No pull request
exists yet. The proof files below are under `openspec/changes/multi-roadmaps/proof/`.

Head history: the last merge of the base is `4034cd98` (it merges `origin/main` at `e0081162`;
`git merge-base --is-ancestor origin/main HEAD` holds, and no fetch was made for this verification).
`git diff --name-only 4034cd98 HEAD` names only `approval.md`, `readiness.md`, `tasks.md` and
`proof/live-session.txt` of this change: the code verified is the code of the merge. The recorded
`merge-check` for that merge (`<git-common-dir>/devkit/merge-check/multi-roadmaps.json`) reads merge
`4034cd98`, result `green`, reds 0.

Update at `ebe01049` (attempt 2): `git diff --name-only d2364ccb HEAD` names only this change's
`review.md`, `reviews/code-quality-reviewer.md`, `reviews/test-coverage-reviewer.md` and
`plugins/openspec/hooks/guard.test.mjs`. No product code changed since the last evidence at `d2364ccb`:
every row and criterion proof below stands for the code it was run on, and the one new commit is
test-only (the row `ebe01049` in the gates table). The proof file of the new runs is
`proof/verify-ebe01049.txt`.

Update at `1fcd12d9` (attempt 3): the commit gave the ADR its number (`docs/adr/multi-roadmaps.md` became
`docs/adr/0039-multi-roadmaps.md`) and the ADRs line of `openspec/config.yaml`, `proposal.md`, `design.md`,
`tasks.md`, `decisions.md` and `release.md` follow. `git diff c2373b93 HEAD --stat` names only those files
(7 files, 15 insertions, 15 deletions); no product code changed since the last evidence at `ebe01049` /
`c2373b93`, so every earlier row stands for the code it was run on. The rows `1fcd12d9` in the gates
table are run at this head.

## Verification

### Gates

Every gate task of `tasks.md` (1.9, 2.9, 3.9, 4.9, 5.9, 6.9, 7.9, 8.3) names
`node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`; 7.9 and 8.3 add
`python3 scripts/gen-catalog.py --check`, and 8.3 adds the last three parts. `openspec/config.yaml` on
`origin/main` sets `devkit.delivery.train` to `node scripts/test-suite.mjs && python3 scripts/check.py`,
and this change does not edit that key (its diff of `openspec/config.yaml` touches the `ADRs:` line and
the archive guidance line), so `python3 scripts/check.py` is a train part. The selective part is not a
train part and has its own `pass` row. One row per part, each proven at the code of this head.

| Gate | Command | Result |
|---|---|---|
| 1.9, 2.9, 3.9, 4.9, 5.9, 6.9, 7.9, 8.3 | `node scripts/test-suite.mjs --own-files` | pass: gate 8.3, run after the merge `4034cd98` as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=5`, exit 0 (as the conducting session reported); its one `selected` line is `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/skills/devkit/templates/config.yaml`; `suite: 71 files, 4355 tests, 4352 pass, 0 fail, 1158.0s, concurrency 5`; all 71 per-file lines `pass`, none `FAIL` or `LEFT`; the 3 tests neither pass nor fail are the 3 skipped `compozy-loops ... (skipped without a reachable daemon)` tests (`ℹ skipped 3`). Copied in proof/gate-own-files.txt. This is the selective run (it selected the whole suite by the map's fallback), not the train's whole-suite run. |
| 1.9, 2.9, 3.9, 4.9, 5.9, 6.9, 7.9, 8.3 | `python3 scripts/check.py` | train: proven by the train record (the phase gate outputs 2.9 to 6.9 print `all checks passed`; this verification ran it again at this head with this file and the two new proof files in place: `all checks passed`, exit 0) |
| 7.9, 8.3 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output, run by this verification at this head (proof/verify-runs.txt, section 3) |
| 8.3 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run by this verification at this head |
| 8.3 | `claude plugin validate .` | pass: `Validation passed with warnings`, exit 0, run by this verification at this head; the one warning (`plugins[5] plugin.json → types: Unknown field 'types'`) is `plugins/panel/.claude-plugin/plugin.json` of devkit-panel, whose field came with `c8bac970` on `origin/main`; the change's diff touches no `plugin.json` and no `marketplace.json` |
| 8.3 | `openspec validate multi-roadmaps --strict` | pass: `Change 'multi-roadmaps' is valid`, exit 0, run by this verification at this head |
| ebe01049 | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/guard.test.mjs` | pass: `ebe01049` changes one file, `plugins/openspec/hooks/guard.test.mjs` (2 insertions, 1 deletion): the pin `multi-roadmaps D-14 config: the ADRs line ends with the multi-roadmaps entry` accepts the ADR entry as `[multi-roadmaps]` or as a four-digit number, because the train renumbers the ADR at the join. At HEAD the file alone: exit 0, `tests 176`, `pass 176`, `fail 0`. On the train head `bd91ae1e` (throwaway worktree; its `openspec/config.yaml` ADRs line ends `; ADR 0039 several ...`): the file as it was without the fix exits 1, `tests 176`, `pass 175`, `fail 1`, the failure being that very test; the same train head with only that file replaced by the one of `ebe01049` (scratch commit `ec478d82`, worktree removed) exits 0, `tests 176`, `pass 176`, `fail 0`. Output in proof/verify-ebe01049.txt. |
| ebe01049 | `node scripts/test-suite.mjs --own-files` | pass: `selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/skills/devkit/templates/config.yaml`; `suite: 71 files, 4355 tests, 4352 pass, 0 fail, 1312.6s, concurrency 5`; output in `proof/gate-own-files-ebe01049.txt`. |
| ebe01049 | `python3 scripts/check.py` | train: proven by the train record (this verification ran it again at `ebe01049`: `all checks passed`, exit 0) |
| ebe01049 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output, run at `ebe01049` |
| ebe01049 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run at `ebe01049` |
| ebe01049 | `claude plugin validate .` | no proof: exit 126, `claude:5: permission denied`; the `claude` binary does not run from this session. The row of gate 8.3 above holds for the code it was run on, and `ebe01049` touches no manifest. |
| 1fcd12d9 | `python3 scripts/check.py` | train: proven by the train record (this verification ran it again at `1fcd12d9` on the final files: see the last line of this section's run, exit 0) |
| 1fcd12d9 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output, run at `1fcd12d9` |
| 1fcd12d9 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run at `1fcd12d9` |
| 1fcd12d9 | link proof: `grep -rnE 'docs/adr/multi-roadmaps\.md\|ADR \[multi-roadmaps\]' . --exclude-dir=.git --exclude-dir=node_modules --exclude-dir=proof --exclude-dir=reviews --exclude=evidence.md --exclude=review.md` | pass: the grep prints nothing (exit 1, no match) outside proof/, evidence.md, review.md and reviews/; `docs/adr/0039-multi-roadmaps.md` exists (10194 bytes) |
| 1fcd12d9 | `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/guard.test.mjs` | pass: exit 0, `tests 176`, `pass 176`, `fail 0`, run at `1fcd12d9` |
| 1fcd12d9 | `node scripts/test-suite.mjs --own-files` | pass: selected the whole suite: no entry of scripts/test-map.json covers plugins/openspec/skills/devkit/templates/config.yaml ; suite: 71 files, 4355 tests, 4352 pass, 0 fail, 1085.6s, concurrency 5 (run by the conducting session at this head, not by this verification; output in `proof/gate-own-files-adr0039.txt`) |
| 1fcd12d9 | `claude plugin validate .` | no proof: the `claude` binary is not runnable from this session, as for `ebe01049`; `1fcd12d9` touches no manifest and no `plugin.json` |

History of the earlier phase gates (their outputs are kept outside the repository; none of them is the
proof of a row above, the row's 8.3 run is): 2.9 `suite: 33 files, 3674 tests, 3674 pass, 0 fail`;
3.9 `35 files, 3756 tests, 3756 pass, 0 fail`; 4.9 `35 files, 3889 tests, 3889 pass, 0 fail`; 5.9
`35 files, 3907 tests, 3907 pass, 0 fail`; 6.9 `45 files, 4190 tests, 4187 pass, 0 fail` (whole suite by
the same map fallback). **7.9 ran red**: `FAIL plugins/openspec/hooks/delivery-train-after.test.mjs`,
`suite: 45 files, 4194 tests, 4190 pass, 1 fail`, the failing test `delivery-train docs: the documents
follow` (the third pin of the skill's `argument-hint`, which the change had not followed). Commit
`3ff9aacf` (`test(openspec): follow the new roadmap hint in the train docs pin`, one line of that file)
fixed it; the conducting session reports a green re-run of that file alone (41 of 41), whose output this
verification did not find; that file and that test pass in gate 8.3 (`pass 206.6s
plugins/openspec/hooks/delivery-train-after.test.mjs`, `✔ delivery-train docs: the documents follow`).
The output of gate 1.9 (on the base, before any code) was not found either. In the 8.3 output file the
commands chained after the suite (`check.py` and the others) did not run (the shell printed `no such
file or directory` for each); the conducting session ran them separately afterwards, and this
verification ran each again, as the rows say.

Runs made by this verification (not gates), each its own command, exit 0, recorded in
proof/verify-runs.txt: the real-run proof of task 8.1 repeated at this head against the refreshed base
`e0081162`; `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs` (`suite: 1
files, 284 tests, 284 pass, 0 fail, 166.1s, concurrency 1`; the file `pass`); and
`node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="AC-13"`
(`suite: 1 files, 1 tests, 1 pass, 0 fail, 1.9s`; the file `pass`).

Changed existing tests (design.md's test table), each passing in gate 8.3:

- `KEPT_HUB_READERS` in `plugins/openspec/hooks/test-suite.test.mjs`: invariant "the map links each hub to
  exactly its kept readers"; layer the test map (`scripts/test-map.json`); suite `test-suite.test.mjs`.
  `roadmap-named` added under `change-loop.mjs` and `deliver-check.mjs`, as the map now links it.
- `SAMPLE` in `plugins/openspec/hooks/change-loop-next.test.mjs` gains `done: 12`: invariant "every
  message key renders whole in both languages"; layer the message table; suite `change-loop-next`.
- The three `argument-hint` pins (`guard.test.mjs`, `roadmap-loop-followups.test.mjs`,
  `delivery-train-after.test.mjs`): invariant "the skill's hint lists each verb's arguments"; layer the
  skill text; suites guard, roadmap-loop-followups and delivery-train-after.
- The AC-13 test in `plugins/openspec/hooks/project-loop-rounds.test.mjs`: invariant "a slice's rounds
  go to the default roadmap only"; layer `project-loop.mjs` rounds; suite project-loop-rounds (a new
  test, passing on the base as a guard).
- `delivery-train-after.test.mjs`: the helpers `reviewsCli` and `ciIn` moved to
  `delivery-train-fixtures.mjs` and imported back, with no assertion change.

Real-run requirement (CLAUDE.md): the change alters what the roadmap loop prints and writes. Every case
task 8.1 declares is in proof/real-run.txt (made at `ff9e3a6c`, before the merge) and was run again by
this verification at this head with the same scripts (proof/verify-runs.txt, section 1): no reply, run
line, JSON body, file list or exit code differs; only timestamps, hashes and times do. The live host run
of task 8.2 (proof/live-session.txt) ran on another machine at `ff9e3a6c`, before the merge, because this
machine's `claude -p` login had expired; it was not repeated at this head.

### Acceptance criteria

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `named-roadmap-runs-alone`: `/devkit roadmap alpha` starts only alpha's item; no name starts only the default's | Real run at this head (proof/verify-runs.txt, section 1; proof/real-run.txt, AC-1): `alpha` gives the run line `devkit-roadmap: alpha 1` and one start, `a1`; the empty word gives `devkit-roadmap: 1` and one start, `d1`; `default` behaves as the empty word; `Beta` gets the invalid-word reply and writes nothing. The 3 `AC-1` tests of roadmap-named.test.mjs passed in this verification. | pass |
| AC-2 | `round-run`: `alpha round 2` starts only round 2's items; a dependency outside the round waits until archived; works on the default roadmap | Real run at this head: `alpha round 2` gives `devkit-roadmap: alpha round 2 1` and starts `a3` (round 2), none of round 1; `round 1` on the default roadmap gives `devkit-roadmap: round 1 1` and starts `d1`. The dependency outside the round is proven by tests only: `D-7 a line with a dependency outside the round waits, the dependency is not started, and the line starts once it is archived` and the 6 other D-7 tests passed in this verification. | pass |
| AC-3 | `round-and-places`: `alpha round 2 3` runs up to 3 of that round; `alpha 2` up to 2 of the whole roadmap | Real run at this head: `alpha round 2 3` starts `a3`, `a4`, `a5` of the four ready lines of round 2; `alpha 2` starts `a1`, `a2`. The 2 `AC-3` tests passed in this verification. | pass |
| AC-4 | `stop-one-roadmap`: `alpha stop` stops alpha's run and leaves the default run's file unchanged | Real run at this head: with a default run and an alpha run in one project, `shasum` of `roadmap-run.json` is `65dd40ba...` before and after `alpha stop`; `roadmap-run-alpha.json` changes; the reply is `devkit-roadmap: alpha stop`, `"stopping": true`, end `stopped`. The `AC-4` test passed in this verification. | pass |
| AC-5 | `run-file-per-roadmap`: alpha writes `roadmap-run-alpha.json` under `roadmap-run-alpha.lock`; the default keeps `roadmap-run.json`/`.lock`; neither is committed | Real run at this head: an alpha-only project's `.git/devkit` holds only `roadmap-run-alpha.json`; with both runs it holds both files; `git status --short` is empty and `git log --all --stat` names no run file. The lock is proven by tests (the `.lock` is gone when a command ends): `D-3 updateRun on the alpha file takes roadmap-run-alpha.lock and creates no default file or lock`, `D-3 updateRun on the alpha file is not blocked by a held default lock` and `D-3 runLockPath ...` passed in this verification. Live host run (proof/live-session.txt, at `ff9e3a6c`): after `/devkit roadmap alpha` the run folder holds only `roadmap-run-alpha.json`. | pass |
| AC-6 | `shared-pool`: a load above `load_limit` holds both runs; a machine of 2 places holds at most 2 changes of the two runs together | Proven by tests only (no scratch run gives two machines or a held load here). The 11 `AC-6` tests of roadmap-named.test.mjs passed in this verification, among them `AC-6 a load above the limit holds both runs` (both runs at load 95 answer `hold` only), `AC-6 two places on a listed machine filled by one change of each roadmap leave none for the third` (`change-loop.mjs place` exits 2, `taken: false`), `AC-6 one change of one roadmap on a listed machine of two places leaves one free`, `AC-6 the number of one run caps only its own changes` and the `otherOpen` tests of the fewest-open choice. Checked against the file (`roadmap-named.test.mjs:1031-1118`). | pass |
| AC-7 | `status-lists-every-roadmap`: one line per roadmap, `default` first then by name, with done and total; an invalid file listed as invalid | Real run at this head: `status` prints `Roadmaps in this project`, `default   0 of 2 done`, `alpha     0 of 6 done`, `Beta.md   invalid: the file name is not allowed or the file cannot be read`, then the board; with no `openspec/roadmaps/` the output is byte-identical to the base's. Live host run (at `ff9e3a6c`): `/devkit status` lists `default` 0 of 2 and `alpha` 0 of 3. The 5 `AC-7` tests passed in this verification. | pass |
| AC-8 | `cross-roadmap-after`: `after: default/x` waits until `x` is archived, then may start; `beta/x` with no `beta`, or `x` not in `beta`, is blocked with the reason and never started | Proven by tests only. The 10 `AC-8` tests passed in this verification, among them `AC-8 a line after default/x waits while x is not archived and starts once it is`, `AC-8 a line after beta/x with no beta is blocked saying so and never started`, `AC-8 a line after beta/x with beta not listing x is blocked saying so and never started`, and the `dependencyStep` tests of `conduct-check` on `default/x`. Checked against the file (`roadmap-named.test.mjs:974-998`, `:1370-1398`). | pass |
| AC-9 | `duplicate-id-blocked`: an id on two roadmaps is blocked on both, each naming the other, and no run starts it | Proven by tests only. The 4 `AC-9` tests passed in this verification: `AC-9 an id on two roadmaps is blocked on both runs, naming the other, and neither starts it`, the event said once, an already open change of that id kept open, and the board's blocked block. Checked against the file (`roadmap-named.test.mjs:999-1030`). | pass |
| AC-10 | `unknown-name-or-round`: `nosuch` writes no run file and lists the roadmaps; `alpha round 9` lists alpha's round labels | Real run at this head: `nosuch` replies `There is no roadmap named "nosuch". The roadmaps here are: default, alpha. Nothing was started.`, no `.git/devkit` folder, empty `git status`; `alpha round 9` replies `The roadmap alpha has no round "9". Its rounds are: 1, 2. Nothing was started.`, no folder; `alpha round 2/3` gets the invalid-word reply, no folder. The 8 `D-4 run of ...` tests passed in this verification. | pass |
| AC-11 | `hooks-follow-the-roadmap`: the stop hook of an alpha session holds it on alpha's open changes only; a default session is not held by alpha's run | Real run at this head: `guard.mjs stop` with an alpha session's transcript exits 2, the reason names `a1` and `--roadmap alpha`; with a default session's transcript (default roadmap all ticked, alpha's `a1` ready) it exits 0; a default session with `d1` ready exits 2 with no `--roadmap` in the reason. Times: alpha refusal 2.14-2.31 s, default pass 0.45-0.79 s against 0.46-0.61 s for the base. The 12 `AC-11` tests passed in this verification. | pass |
| AC-12 | `tick-in-named-roadmap`: after the archive of a change listed in `openspec/roadmaps/alpha.md`, `tick-roadmap` ticks its line there and the archive pull request's allowlist accepts the edit | Proven by tests only. The 11 `AC-12` tests passed in this verification, among them `AC-12 tick-roadmap names openspec/roadmaps/alpha.md and the line when alpha lists the change unticked`, `AC-12 tick-roadmap names openspec/roadmap.md for a line of the default roadmap`, `AC-12 unnamedFiles lets openspec/roadmaps/alpha.md pass` (the archive record's allowlist), `AC-12 unnamedFiles names openspec/roadmaps/Beta.md` and `AC-12 the train check passes a join resolution in openspec/roadmaps/alpha.md`. Checked against the file (`roadmap-named.test.mjs:1308-1366`). The skill rows and guidance lines are pinned in `guard.test.mjs`, which passed in gate 8.3. | pass |
| AC-13 | `project-slice-default`: a `/devkit project` slice appends its rounds to `openspec/roadmap.md` only | Proven by a test: `project-loop rounds: --write with openspec/roadmaps/alpha.md present appends to openspec/roadmap.md and leaves alpha.md byte for byte (AC-13)` passed in this verification, run by name in `project-loop-rounds.test.mjs` (a guard that passes on the base too). | pass |
| AC-14 | `default-unchanged`: with only `openspec/roadmap.md`, same run file and same replies to `/devkit roadmap`, `<n>` and `stop`; the existing roadmap tests pass | Real run at this head against the base `e0081162`: for the words `2`, the empty word and `stop` in a project with no `openspec/roadmaps/`, stdout (run line and JSON) and stderr are byte-identical and the run file is identical but for `updatedAt`; the reply to `beta` and the `status` output are byte-identical. The existing roadmap test files (`roadmap-loop.test.mjs`, `roadmap-loop-followups.test.mjs`, `roadmap-loop-upfront-board.test.mjs`, `roadmap-loop-upfront-check.test.mjs`, `guard.test.mjs`) pass in gate 8.3; the 2 `AC-14` tests passed in this verification. | pass |

### Workflow follow-up

- The `check` job of the change's own pull request and the train's whole-suite run: only CI shows them.
- The follow-up items `tasks.md` lists (the train's tick resolution of named roadmap files, the board
  naming the roadmap of an open change, the `direct` tier of `roadmap-named.test.mjs`).
