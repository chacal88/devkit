<!-- devkit-stage evidence result=passed attempt=1 commit=3f7569dc66939a2caf877a2f85e27e495a4ce154 -->
Commit: 3f7569dc66939a2caf877a2f85e27e495a4ce154

# Evidence: item-sessions-other-machines

## Verification

How this file was made: the verifier ran no test suite, no gate and no train-head step. Each row is read
from the saved output under `proof/`, and the test names from
`plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` (51 tests; the T numbers are those of
`design.md`, "The tests"). The verifier ran `grep` and `git` only to read the change's texts and commits.
The base is `origin/main` `116aa349`, merged into the branch. The evidence gate ran at `625e6107`; the
commits after it change only files under `openspec/changes/item-sessions-other-machines/`.

No live remote run was made: ADR [item-sessions-other-machines-remote-proof] decision 1 replaces it with the fake-host tests, on the owner's choice of the short path, so the five host and system calls H-1 (`start_session` over SSH), H-2 (`SendMessage` to that session), H-3 (`list_sessions` and `get_session` answering for it), H-4 (`set_session_title` on it) and H-5 (the system's `ssh` with `BatchMode=yes` and `node` on the listed machine's `PATH`) ship unproven.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.13 phase-1 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 47 `selected` lines are in proof/gate-1.txt; `suite: 47 files, 3177 tests, 3177 pass, 0 fail, 1030.3s, concurrency 3`; fake git, load 3.02 at start and 2.45 at end (8 cores). The file records no exit line and no commit |
| 2.8 phase-2 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 49 `selected` lines are in proof/gate-2.txt; `suite: 49 files, 3591 tests, 3591 pass, 0 fail, 1007.9s, concurrency 3`; fake git, load 0.15 at start and 1.31 at end (8 cores). The file records no exit line and no commit |
| 3.3 phase-3 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-3.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1109.2s, concurrency 3`; exit 0 at `5d5e231b`, load 1.23 before and 2.69 after |
| 4.5 phase-4 gate | `node scripts/test-suite.mjs --own-files --direct` | pass: the 52 `selected` lines are in proof/gate-4.txt; `suite: 52 files, 3858 tests, 3858 pass, 0 fail, 1098.2s, concurrency 3`; exit 0 at `57a9d683`, load 2.53 before and 2.68 after |
| 5.2 evidence gate | `node scripts/test-suite.mjs --own-files` | pass: the 91 `selected` lines are in proof/gate-evidence.txt; `suite: 91 files, 6121 tests, 6121 pass, 0 fail, 1559.6s, concurrency 3`; exit 0 at `625e6107`, load 1.81 before and 5.29 after |
| 5.3 evidence gate (also 1.14, 2.9, 3.4, 4.6) | `python3 scripts/check.py` | pass: `all checks passed`, exit 0, proof/gate-other.txt. The phase runs of tasks 1.14, 2.9, 3.4 and 4.6 are ticked in tasks.md and saved no output |
| 5.4 evidence gate | `claude plugin validate .` | pass: `Validation passed`, exit 0, proof/gate-other.txt |
| 5.5 evidence gate | `python3 scripts/gen-catalog.py --check` | pass: exit 0, proof/gate-other.txt |
| 5.6 evidence gate | `openspec validate item-sessions-other-machines --type change --strict` | pass: `Change 'item-sessions-other-machines' is valid`, exit 0, proof/gate-other.txt |
| train head | `node scripts/test-suite.mjs --own-files` | pass: proof/train-head.txt, `result: passed`, `exit: 0`, `head: 439815a6ca54d6be927e6659a9699e0e982733cc`, 91 `selected` lines and 91 `pass` file lines (no `FAIL`, no `LEFT`), `suite: 91 files, 6121 tests, 6121 pass, 0 fail`, concurrency 3. It overlapped another change's suite, see the note below (base 116aa349b3109488f47fbdf25c32eecff15c17e2, branch a8211a6370090b2ed3a5913e883940a8bb4a1907) |

Note on the train head row: another change's suite (`panel-readable-roadmap`, `--own-files --direct`) was
running on the machine when the train head started, so the two overlapped. The load was 6.43 before and
5.72 after (1-minute figures). These facts come from the conducting session; proof/train-head.txt records
no load. The duration of this run is not a measure of the suite's time. The file records no numbering
line for the two decision records.

### Acceptance criteria

The tests below are in `roadmap-loop-remote-items.test.mjs` unless another file is named. That file passed
as a whole in the evidence gate and in the train head run, both listed above.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `remote-item-gets-start`: an item placed on a listed host gets a `start-session` action with `target` `ssh` and `host`, and leaves `noSession` | T-6 (`AC-1 run: a listed claim gives a start with target ssh, host and cwd`); the run's record, a placed record and a claim: T-2; the order of the records: T-1, T-45, T-48; one ask per host: T-13; board: T-35 | pass |
| AC-2 | `unlisted-machine-stays-without`: a claim by an unlisted machine, or naming none, stays in `noSession` with the reason | Unlisted machine: T-3, T-8, T-14 (host left the setting), T-44 (typed again). No machine named: T-4, T-8. Messages and run file: T-36, T-34 | pass |
| AC-3 | `order-before-message`: the order and marker are written there before the message; a failed write sends nothing, keeps no order and names item, machine and reason | Written first: T-23, T-20. Failed write: T-24 (ssh fails), T-47 and T-21 (a run typed there). The session's side: T-16, T-17, T-39. Wake: T-28, T-33 | pass |
| AC-4 | `refusal-keeps-run`: a refused start, an unreachable machine and a missing or different pack each get their own reason and never stop the run | Refused start: T-10. Unreachable machine: T-9, T-27 and the non-numeric answer test of D-9. Missing pack: T-9, T-19. Different pack: T-9, T-19, T-40 | pass |
| AC-5 | `remote-prompt-hooks`: the remote prompt names the hooks folder that machine's probe reports | T-11 (this machine's folder absent), T-18, T-23, T-28 (order and wake messages) | pass |
| AC-6 | `remote-title`: the waiting title of a remote item names the remote machine | T-12 (`en` and `pt-BR`, recorded by `started`), T-30 (waiting and done renames), T-35 and T-46 (board rows) | pass |
| AC-7 | `own-places-and-load`: a remote item is held by its own machine's places and load, not by this machine's load | Loaded here and free there, loaded there, no place there, start anyway: T-25. No local place taken: T-26. Rules r1 to r5: T-32 and the r3 test of D-10. Also T-22, T-29 | pass |
| AC-8 | `remote-liveness`: a recorded remote session counts as open by the host's answer, and as kept with `--live-unknown` | `--live`: T-15, T-43. `--live-unknown`: T-15. Neither (new start on its host): T-15, T-38, T-42. Restart and old claim: T-39, T-41 | pass |
| AC-9 | `local-items-unchanged`: an item on this machine is started as before, with no `target` and no `host` | T-7, T-5 and T-31 (no SSH asked), T-1 (folder here); `sessions T-3 run: ...` of `roadmap-loop-sessions.test.mjs`, whole file passed in the evidence gate | pass |
| AC-10 | `docs-and-skill`: the flow doc, the skill's roadmap part and the plugin README say a remote item gets a session on its machine and never one over the run's own SSH command | Checked by `grep -n "own SSH command"` at `3f7569dc`, one variant per file. `docs/openspec-flow.md` line 331 ("Other machines"): the listed machine's item session, and "No session is ever started by the run's own SSH command". `plugins/openspec/skills/devkit/SKILL.md` line 340: "gets the sessions of the items it holds through the app's SSH connection, never one over the run's own SSH command". `plugins/openspec/README.md` line 28: "gets its session there, through the app's SSH connection and never over the run's own SSH command" | pass |

### Named runs (not gates)

| Run | Result |
|---|---|
| Specs strict, task 1.1 | pass: `suite: 1 files, 8 tests, 8 pass, 0 fail, 5.9s, concurrency 3`; proof/specs-strict.txt |
| Phase 1 red, task 1.4 | pass: red as the plan expects, `suite: 1 files, 27 tests, 0 pass, 27 fail, 6.3s, concurrency 3`; proof/red-1.txt |
| Phase 2 red, task 2.2 | pass: red as the plan expects, `suite: 1 files, 41 tests, 28 pass, 13 fail, 54.5s, concurrency 2`; proof/red-2.txt |
| Phase 2 green, task 2.7 | pass: `suite: 2 files, 266 tests, 266 pass, 0 fail, 262.3s, concurrency 2`; load 2.07 after; proof/green-2.txt |
| Phase 3 green, task 3.2 | pass: `suite: 2 files, 276 tests, 276 pass, 0 fail, 259.8s, concurrency 3`, exit 0 at `b599ae84`; load 1.48 after, no load before recorded; proof/green-3.txt |

Task 1.12 names `proof/green-1.txt`; no such file is in the change's `proof/` folder. The tests it covered
are in the later runs above.
