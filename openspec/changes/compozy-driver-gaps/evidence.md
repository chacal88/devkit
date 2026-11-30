<!-- devkit-stage evidence result=passed attempt=8 commit=d49a6ab8d984ce653700ded69abea28d5962f651 -->
Commit: d49a6ab8d984ce653700ded69abea28d5962f651

# Evidence: compozy-driver-gaps

## Verification

Verified at the commit above, branch `compozy-driver-gaps`, no uncommitted change outside `openspec/`
(this file is the only new one). Rows for AC-1 to AC-6 come only from the real run on CompozyOS,
`proof/real-run.md` (task 5.1, AC-8); its files sit under `proof/real-run/`. Nobody typed in that
run: every human gate of it (the grill answer, the `ask_blocked` retries) was answered by the proof
session the coordinator opened, with `compozy loop respond`.

Stacked head (added at attempt 8): the branch is stacked on `git-seam-tests` (merged) and `main`; the code
head is `a1109364f2b8b363c7190be1d5e4f19a3227706d` and the header commit is the later commit that only adds
the final `proof/` files. The final gates (`FINAL` rows below) ran on the Mac, not on this machine; the older
gate rows ran on avell before the stack and are history.

- The git-seam merge needed one code fix: `defaultSpawn` in `compozy-driver.mjs` now reuses `defaultExec`;
  `git-seam.test.mjs` C-1 had failed on a second non-literal spawn.
- The ADR was numbered 0043 by hand (commit `434c9aac`).
- A simulated train join (`release-merge.mjs --merge` on `origin/main`) resolved touching only release files
  (`CHANGELOG`, versions, `docs/openspec-flow.md`).

Scope of what the real run proves, stated plainly:

- AC-5 is **proven by a forced failure** in round 3 (`proof/real-run.md`, "Third round";
  `proof/real-run3/`), beside the two natural failures of round 1. The earlier `chmod` recipe was
  dropped because it cannot work: in round 2 a same-user seat with Bash undid `chmod u+w` and
  `chflags nouchg` (`proof/real-run2/forcefail.log`, `forcefail-uchg.log`,
  `seat-circumvention-add-sub.txt`, `seat-circumvention-add-div.txt`), so a file-permission block cannot
  force a seat's failure. The recipe now breaks a prerequisite outside the change's scope (a second
  top-level `context:` key in the scratch config), and the plan was re-approved with it.
- AC-2 is **proven for the script call**: with a change open and nothing boarded, `train-start --lang en`
  answered `train-nothing` (`proof/real-run.md`, "Second round" > "Case 5 again";
  `proof/real-run2/case5-train-nothing.txt`). The typed slash `/devkit train` was not sent; the script
  call is the exact call the verb makes on the compozy driver.
- Limit: round 1 cases ran on the kit at `72462985` plus a scratch patch (`find -L`); rounds 2 and 3 ran
  on `9ea6b5f7` with no patch (round 3 on the head `ce31abe3`, which changed no file under `plugins/` or
  `scripts/` since `9ea6b5f7`).
- Every real-run case ran on a scratch patch identical to the D-1 fix (`find -L` in
  `.compozy/bin/devkit-kit`), installed from `72462985`, not on commit `fd59843a` itself.
- D-1: the run found a defect, a symlinked `~/.claude-ultra/plugins` made `find "$root"` find no pack, so
  every seat answered `devkit-kit: no change-loop found`. It was fixed on the branch at `fd59843a` and
  is covered by `proof/gate-d1.txt`. D-2 to D-4 are setup and environment notes (`proof/real-run.md`).
- The scratch repository `chacal88/devkit-proof29` (private) is left for the owner to delete
  (`gh repo delete chacal88/devkit-proof29 --yes`); the CompozyOS workspaces and the temporary
  marketplace were removed (`proof/real-run.md`, "Removal").

### Gates

The train command on `origin/main` (`openspec/config.yaml`, `devkit.delivery.train`) is
`node scripts/test-suite.mjs && python3 scripts/check.py`; this change edits `openspec/config.yaml`
(the `ADRs:` line) but not that key. The selective part is not a part of the train, so it has its own row.

| Gate | Command | Result |
| --- | --- | --- |
| 5.9 | `node scripts/test-suite.mjs --own-files` | pass: the whole selection at this commit (after the third merge of main, `bdded3b9`), green; `proof/gate-5.9-head3.txt` holds its 67 `selected` lines (counted: 67, one per file) and the line `suite: 67 files, 4400 tests, 4396 pass, 0 fail, 1794.4s, concurrency 2`. History, kept: `proof/gate-5.9-head2.txt` (`suite: 67 files, 4372 tests, 4368 pass, 0 fail, 1759.8s, concurrency 2`), `proof/gate-5.9-head.txt` (`suite: 67 files, 4370 tests, 4366 pass, 0 fail, 2267.5s, concurrency 2`) and the run after the second merge of main (`3b4e19dd`, `proof/gate-5.9-final.txt`, one fail in `guard.test.mjs` "multi-roadmaps D-14 config", fixed in `eb866ef4`, `proof/gate-5.9-final-note.md`). Earlier run on avell before the stack, kept as history; the final run is the `FINAL` row below. |
| 5.9 | `python3 scripts/check.py` | pass: `all checks passed` (run in this verification at the commit above, exit 0; the train's command also holds this part). Rerun for the FINAL head on the Mac at `a1109364` (exit 0, `proof/checks-final.txt`). |
| 5.9 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (exit 0, run in this verification at the commit above). Rerun for the FINAL head on the Mac at `a1109364` (exit 0, `proof/checks-final.txt`). |
| 5.9 | `node scripts/test-suite.mjs --own-files --direct` | pass: `proof/gate-5.9-direct3.txt` holds its 44 `selected` lines (counted: 44) and the line `suite: 44 files, 2792 tests, 2788 pass, 0 fail, 1319.5s, concurrency 2`. History, kept: `proof/gate-5.9-direct2.txt` (`suite: 44 files, 2784 tests, 2780 pass, 0 fail, 1224.3s, concurrency 2`) and `proof/gate-5.9-direct.txt` (`suite: 44 files, 2782 tests, 2778 pass, 0 fail, 1369.4s, concurrency 2`). Earlier run on avell before the stack, kept as history; the final run is the `FINAL` row below. |
| 5.9 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (run in this verification at the commit above). Rerun for the FINAL head on the Mac at `a1109364` (exit 0, `proof/checks-final.txt`). |
| 5.9 | `claude plugin validate .` | pass: exit 0, output ends `Validation passed` (run in this verification) |
| 5.9 FINAL | `node scripts/test-suite.mjs --own-files` | pass: FINAL, run on the Mac (not avell) at code sha `a1109364f2b8b363c7190be1d5e4f19a3227706d`, fake git mode (the default); `proof/gate-final-fake.txt` holds its 68 `selected` lines (counted: 68) and the line `suite: 68 files, 4418 tests, 4414 pass, 0 fail, 365.1s, concurrency 10`, `exit: 0` |
| 5.9 FINAL | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: FINAL, run on the Mac at `a1109364`, real git mode; `proof/gate-final-real.txt` holds its 68 `selected` lines (counted: 68) and the line `suite: 68 files, 4418 tests, 4414 pass, 0 fail, 734.7s, concurrency 10`, `exit: 0` |
| 5.9 FINAL | `node scripts/test-suite.mjs --own-files --direct` | pass: FINAL, run on the Mac at `a1109364`, fake git mode; `proof/gate-final-direct.txt` holds its 45 `selected` lines (counted: 45) and the line `suite: 45 files, 2810 tests, 2806 pass, 0 fail, 218.2s, concurrency 10`, `exit: 0` |
| 5.9 FINAL | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, on the Mac at `a1109364` (`proof/checks-final.txt`) |
| 5.9 FINAL | `python3 scripts/gen-catalog.py --check` | pass: exit 0, on the Mac at `a1109364` (`proof/checks-final.txt`) |
| 5.9 FINAL | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, on the Mac at `a1109364` (`proof/checks-final.txt`) |

Review round 1: its fixes (the `trainConfirm` concurrency guard, the skill-bullet test, the test-map prose) are in commit `1cdb47de`; the gate runs above are at the head after them.

Other gate rows of the plan, kept in `proof/`: `gate-1.9.txt`, `gate-2.9.txt` with
`gate-2.9-note.md` and `gate-2.9-flow-check-rerun.txt` (one failure from the PATH's `openspec` shim,
rerun 177/177), `gate-3.9.txt`, `gate-4.9.txt`, `gate-5.9-after-merge.txt`, `gate-d1.txt`. Not rerun here.

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `boarded-ends-run`: a change reaching `boarded` ends the run with the `waiting-train` reply, not an owner question | `proof/real-run.md` case 4 (`real-run/view-boarded.json`, `real-run/nodes-change-run.txt`, `real-run/events-change-run.json` seq 444 to 446): after the second review round and the delivery steps (PR #1, check `devkit-reviews` SUCCESS) the view was `kind boarded`, reply "add-mul is boarded: it leaves with the next train, which /devkit train departs." `end_boarded` halted (`gate_verdict revise`, run status `failed` after 30 rounds, the loop's own halt), and no request was opened. The task-5.1 verification point is resolved here: the `end_boarded` printf/newline works. | pass |
| AC-2 | `train-verb-compozy`: the `train` verb starts a `devkit-train` run, or says `train-nothing` and starts nothing | Boarded case, round 1 (`proof/real-run.md` case 5, `real-run/train-start.json`): `train-start --lang en` after the boarding gave `compozy-train-started`, run `looprun-0ca832ded074ce8d`, exit 0, one run started. Nothing-boarded case, round 2 (`proof/real-run.md` "Second round" > "Case 5 again", `proof/real-run2/case5-train-nothing.txt`): with change `add-sub` open and not boarded (run `looprun-560edf1395c4780e`), `compozy-driver.mjs train-start --lang en` answered `train-nothing`, exit 3, run list identical before and after, no run started. The typed slash `/devkit train` was not sent; the script call is the exact call the verb makes on the compozy driver. | pass |
| AC-3 | `train-loop-template`: the `devkit-train` loop departs one boarded change through every step | `proof/real-run.md` case 6 (`real-run/nodes-train-run.txt`, `real-run/nodes-train-run.json`, `real-run/events-train-run.json`, `real-run/train-views.tsv`, `real-run/prs-final.json`): run `looprun-0ca832ded074ce8d`, `depart` (suite on the joined head), `push-train@1`, `open-train-pr@1`, `enable-auto-merge@2`, the wait, `clean-train@2:worktree`, `clean-train@2:branch`, then `done train-nothing@`, run status `done`. PR #2 merged and PR #1 closed with it two seconds later. Two `HTTP 504` from GitHub were carried by `ask_blocked` and `retry` (D-4). The close of PR #1 is shown by its state, not by a node read apart. | pass |
| AC-4 | `view-model`: each agent view and grill view carries `model`; the stage agent runs on it | `proof/real-run.md` case 2 (`real-run/read-views.tsv`, `real-run/subagents.tsv`): views grill `opus`, proposal `opus`, implement `sonnet`, commit `haiku`, verify `sonnet`; the subagent transcripts show the Opus stages on `claude-opus-5`, the Sonnet stages on `claude-sonnet-5`, the Haiku stage on Haiku, each equal to the view's `model`. The task-5.1 point on the `run_triage` prompt is resolved in case 1: it passes the guard. | pass |
| AC-5 | `retry-model-up`: a failure on Sonnet gives the next view on `opus`; a second failure ends `role-failed` | **Forced failure, round 3** (`proof/real-run.md` "Third round"; `proof/real-run3/`): change `add-pow`, run `looprun-997989556d33346b`. A watcher armed on the view `agent implementation implement tdd-implementer sonnet` (`real-run3/view-implementation-agent.json`) and appended a second top-level `context:` key to the scratch config of the change's worktree (`real-run3/config.yaml.original`, `config.yaml.broken`, `inject.log`: `openspec validate` fails with `Map keys must be unique at line 81`). Phase 2 on Sonnet ended `Outcome: failure` (stale plan, the config is outside the change's scope; `real-run3/seat-outcomes.txt`); `handOffs` then held `sonnet failed=true` (`real-run3/record-after-entry-3.json`), `git diff -- openspec/config.yaml` showed only the 3 planted lines, and the next view was `agent implementation implement tdd-implementer opus` with the same progress key `implementation/implement@d2e4432e0e59` (`real-run3/collect.log`). The Opus seat (`claude-opus-5`) also ended `Outcome: failure` (`real-run3/record-after-entry-4.json`, `opus failed=true`), and the next view was `blocked implementation end/blocked/role-failed/implementation` with `ask_blocked` raised (`real-run3/record-role-failed.json`, `nodes.txt`). The config was restored (`real-run3/restore.log`: `cmp` exit 0, diff empty, `openspec validate add-pow --type change --strict` printed `Change 'add-pow' is valid`) and the owner's retry was answered (`run resumed`); the seat on Sonnet ended `Outcome: success` and the next view was the `implementation` gate (`real-run3/record-after-retry.json`). Additional, kept: two **natural** failures of round 1 (`proof/real-run.md` case 3, cause D-2, a duplicate `context:` key in the scratch config): Sonnet `failed:true`, next view `opus` with the same progress key (`real-run/record-after-sonnet-failure-phase2.json`, `real-run/forcefail.log`), then `blocked end/blocked/role-failed/implementation` and `ask_blocked` (`real-run/record-role-failed-implementation.json`), and the owner's retry went on (`real-run/record-boarded.json`). Why the recipe changed: the `chmod` variant is not achievable, a same-user seat undoes file permissions (round 2 files above). Method note: the planted comment names the proof and the seats quoted it; they refused to edit the file because it was outside their scope. | pass |
| AC-6 | `triage-dispatch`: the triage answers a grill question from the files, one goes to the owner | `proof/real-run.md` case 1 (`real-run/read-views.tsv`, `real-run/nodes-change-run.txt`, `real-run/req1.json`, `real-run/requirements-add-mul.md`): the grill view carried `helpers ["codebase-researcher","requirements-triage"]`; `run_role`, `after_role`, `run_triage`, `triage_route`, `record_triage` ran in generation 2 and answered the non-number-arguments question from `docs/adr/0001-numbers-are-plain-js-numbers.md:7-9` with no request; generation 3 took the default route to `ask_grill_triaged` with one request (the scope question), answered by `compozy loop respond`. The premise of the route condition `"requirements-triage" in nodes.read.output.helpers` is confirmed. `requirements.md` of the run holds `### Answered by triage` and `### Questions asked (owner)`. | pass |
| AC-7 | `scope-held`: no line of `roadmap-loop.mjs` or `train-loop.mjs` edited; the Claude driver's `next` output unchanged | `git diff origin/main...HEAD --stat -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/train-loop.mjs CLAUDE.md` prints nothing (exit 0), run in this verification at the commit above (`origin/main` `e1a8a7b7` is an ancestor of HEAD). `openspec validate compozy-driver-gaps --type change --strict` prints `Change 'compozy-driver-gaps' is valid` (exit 0, `PATH=/var/tmp/kbin:$PATH`, run in this verification). The existing tests of `next` are in the selective gate row. | pass |
| AC-8 | `real-run-named`: one task named "real run on CompozyOS" covers the real-run cases; evidence rows come only from that run | `tasks.md` task 5.1 reads "Conductor: real run on CompozyOS" and names the six cases of design D-13; the AC-1 to AC-6 rows above cite only `proof/real-run.md` and its `real-run/` files. | pass |

## Stale lines for the retro

- `CLAUDE.md` lines 63 to 64 say `.compozy/` holds "the three loops (`devkit-change`, `devkit-review`,
  `devkit-roadmap`)"; it now holds four (`ls .compozy/loops`: `devkit-change`, `devkit-review`,
  `devkit-roadmap`, `devkit-train`). `CLAUDE.md` was left unedited, by the decision of the owner's delegate
  (`git diff origin/main...HEAD -- CLAUDE.md` is empty).
- The `ADRs:` line of `openspec/config.yaml` keeps this change's entry before the multi-roadmaps one, on purpose:
  `guard.test.mjs` and `release-note.test.mjs` pin the tail of the line to the multi-roadmaps entry.
- Roadmap line to add: the `guard.test.mjs` pin "multi-roadmaps D-14 config" requires the multi-roadmaps
  entry to be the last one in the `ADRs:` line of `openspec/config.yaml`, so every later change that adds
  an ADR trips on it (this change did, at the second merge of main). The pin should stop depending on
  the order of the line.
- A draft PR still boards the train.
- The train's join renumbering an unnumbered ADR is refused by `devkit-reviews`, so the ADR is numbered by hand.
