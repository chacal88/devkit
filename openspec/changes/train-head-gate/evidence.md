<!-- devkit-stage evidence result=passed attempt=1 commit=82204b3bdbf9df0fc2f601a1a5b5b181eb5f1eff -->
Commit: 82204b3bdbf9df0fc2f601a1a5b5b181eb5f1eff

# Evidence: train-head-gate

## Verification

Run on 2026-12-04 and 2026-12-05 on branch `train-head-gate` at the commit above, `origin/main` at `ed2bbf2a` merged. The
uncommitted files during the runs were under `openspec/changes/train-head-gate/` only (`approval.md`, `readiness.md`, left
as they were, and the new files under `proof/`). The whole suite was not run. Both own-files runs and the simulated-head run
held the suite lock and ran one after the other, with `TMPDIR=/var/tmp/devkit-suite`.

### Gates

| Gate | Command | Result |
|------|---------|--------|
| 1.6 and 2.4 phase gate, own tests (direct) | `node scripts/test-suite.mjs --own-files --direct` | pass: exit 0; the 61 `selected` lines and the 61 per-file `pass` lines are in `proof/gate-direct.txt`; `suite: 61 files, 4089 tests, 4085 pass, 0 fail, 319.2s, concurrency 10` (4 tests skipped) |
| 3.6 evidence gate, own files | `node scripts/test-suite.mjs --own-files` | pass: exit 0, at the change's own head; the 70 `selected` lines and the 70 per-file `pass` lines are in `proof/gate-own-files.txt`; `suite: 70 files, 4708 tests, 4704 pass, 0 fail, 383.9s, concurrency 10` (4 tests skipped) |
| 1.6, 2.4 and 3.6 repository check | `python3 scripts/check.py` | train: proven by the train record |
| 3.6 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output |
| 3.6 CompozyOS agents | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, `21 CompozyOS agents are up to date` |
| 3.6 marketplace | `claude plugin validate .` | pass: exit 0, `Validation passed with warnings`, one warning: `plugins[5] plugin.json → types: Unknown field 'types'` |
| train head | `node scripts/test-suite.mjs --own-files` | pass: `result: passed`, exit 0; `head` `b2593b0db886f400b0acf3a670462deb72358c1f`; `numbered` `docs/adr/train-head-gate.md` to `docs/adr/0045-train-head-gate.md`; the 70 `selected` lines and the per-file lines are in `proof/train-head.txt` (the step's JSON in `proof/train-head-run.txt`); `suite: 70 files, 4708 tests, 4704 pass, 0 fail, 396.9s, concurrency 10` (4 tests skipped) (base ed2bbf2abb3f9bedb2d113ea62525e87407c854b, branch 82204b3bdbf9df0fc2f601a1a5b5b181eb5f1eff) |

Notes on the gate runs:

- `scripts/check.py` is a part of the train's command on `origin/main`, so its row is the train's. The caller also asked for
  it here: it ran once at this commit, exit 0, `all checks passed`.
- The first call of `claude plugin validate .` answered exit 126, `claude:5: permission denied`, from the session shell's
  `claude` function; the command ran again as `command claude plugin validate .` (the binary on `PATH`) and that run is the row.
- The 4 skipped tests of the own-files runs are the `compozy-loops ... compozy loop validate accepts the raw template (skipped
  without a reachable daemon)` tests of the four loops (`devkit-change`, `devkit-review`, `devkit-roadmap`, `devkit-train`),
  as named in the evidence gate's output; the CompozyOS daemon was not reachable.
- `proof/train-head.txt` was trimmed after the run to its `selected`, per-file and `suite:` lines (its first line says so).
- `openspec validate train-head-gate --type change --strict` (an exit criterion, not a gate part): exit 0, `Change
  'train-head-gate' is valid`.
- `cmp` of `.compozy/agents/pr-verifier/AGENT.md` and the kit template: exit 0. `git diff origin/main --stat` over
  `plugins/openspec/hooks/delivery-train-*.test.mjs`: empty.
- With this file written, the worktree's `deliver-check.mjs train-head-gate --json` reads item 1 `met` (`all tasks ticked;
  5 gate commands green in evidence.md; 1 proven by the train`, `trainHead.row: pass`) and `next` `commit` of the change
  folder before the review round (`proof/deliver-check-after-evidence.txt`).
- After the simulated-head run, `git worktree list` held no `devkit-train-head-` entry and `/var/tmp/devkit-suite/` held no
  `devkit-train-head-*` folder; the JSON has `removed: true`, `swept: []`.

### Acceptance criteria

The tests named T1 to T15 are in `plugins/openspec/hooks/train-head-gate.test.mjs` and H1 to H13 in
`plugins/openspec/hooks/train-head.test.mjs`; both files read `pass` in the two own-files runs and in the simulated-head run
of this commit. The real runs cited are listed under "Real runs" below, with the code each ran on.

| AC | Criterion | What was done and observed | Result |
|----|-----------|----------------------------|--------|
| AC-1 | In a project with `devkit.delivery.train` and `devkit.delivery.train_head`, a change whose branch adds an ADR reaches no pull request until the `## Gates` table of its `evidence.md` holds a current `pass` row for the declared command run on the simulated train head. | T4 to T10 and T14 green at this commit; T9 states that with everything else met a missing or set-aside row is `verify` carrying the step, never `open-pr` or `boarded`. On this change at this commit, before this file existed, the worktree's `deliver-check.mjs train-head-gate --json` left item 1 open with `trainHead.row: missing`, ADR `docs/adr/train-head-gate.md`, and `next` `verify` carrying `trainHead` (`proof/deliver-check-before-evidence.txt`). Real runs of the worktree's verifier and loop: `proof/verifier-{red,conflict,fetch}/next-1.json` are `verify` with `trainHead`; no case without a passing row went to `review` or `open-pr`. | pass |
| AC-2 | The step runs the declared command in a worktree at `origin/<base>` with the branch joined as the train joins it, through one helper shared with the train's build; a test that fails only on the joined head (it pins the ADR placeholder the join rewrites) fails the step. | H1 to H6 green at this commit: H3 (the train's build and removal call the shared join and drop), H5 (a test pinning the unnumbered record is green at the branch head and fails the step). The five `delivery-train-*.test.mjs` files are unchanged from `origin/main`; those the own-files run selected read `pass`. This commit's simulated-head run joined onto `ed2bbf2a` and numbered the record 0045. Real runs: `proof/real-host-red.txt` (exit 1, `failed`, `docs/adr/foo.md` numbered `docs/adr/0001-foo.md`) and `proof/verifier-red/`. | pass |
| AC-3 | After the step passes, fails or is interrupted, `git worktree list` shows no worktree the step created, and its folder is gone. | Passed: this commit's simulated-head run, no entry in `git worktree list` and no folder after. Failed, conflict, error and interrupted: H1, H2, H6, H8, H9, H10, H12 and H13 green at this commit (H9 signals a running command: exit 128 plus the signal, nothing left). Real runs: `proof/real-host-{red,conflict,fetch,signal}.txt`, no `devkit-train-head-` worktree in any "after" list; `signal` exit 143, `interrupted`, `removed: true`, no `sleep 600` process left. | pass |
| AC-4 | A red command on the simulated head, or a join that conflicts, opens no pull request: the red run is handled as a defect of the change, the conflict by merging the base into the branch, and each is named with the failing command or the conflicting paths. | T9, T12, T15 and H6 green at this commit. Real runs: `proof/verifier-red/` wrote a `fail:` row, then `next` `fix-train-head`, `why: red`, `command` `node pin.test.mjs`, to `devkit-core:tdd-implementer`; `proof/verifier-conflict/` wrote a `conflict:` row naming `shared.txt`, then `fix-train-head`, `why: conflict`, `paths: ["shared.txt"]`, with a brief asking for the merge of `origin/main`; after the conducting session's merge (`merge.txt`) `next` was `merge-check`, `merge-check.json` `result: green`, then `verify` carrying `trainHead`. Error case, `proof/verifier-fetch/`: no `train head` row, `result=failed` naming the fetch error, second `next` `verify` carrying `trainHead`. | pass |
| AC-5 | No behaviour changes for a project with a train and no `devkit.delivery.train_head` (proven by a test of its own), for a project without a train, or for a change that adds no ADR. | T10 green at this commit, with its labelled cases `no key` (train, no `train_head`), `no added record` and `no train`: item 1 carries no `trainHead` in any; T1, T3, T5, T6, T8 and T9 cover the readers and the unchanged details and steps. The existing tests of the selected files pass, the train's own test files unchanged. Real run `proof/verifier-no-adr/`: `verify` with no `trainHead`, no `train head` row, second `next` `commit`. | pass |
| AC-6 | The row goes stale and the step is asked again exactly when the change's evidence goes stale by today's rules; the base moving alone does not ask it. | T11 green at this commit: the passing row stays current and the step stays `open-pr` while the base moves alone, and a product commit, or a base merge changing the change's own lines, makes the evidence stale and `next` `verify` carrying the step. T8 and T9 green for the failing row set aside once the branch merged its base. Real run: `proof/verifier-conflict/next-after-merge-check.json` is `verify` carrying `trainHead` after the merge changed `shared.txt`. The base moving alone is proven by the test only. | pass |
| AC-7 | This repository declares the setting, the flow's documentation describes it, and this change's own `evidence.md` carries the row from a real run on its own simulated head, its ADR numbered there by the join. | `openspec/config.yaml` line 36 declares `train_head: "node scripts/test-suite.mjs --own-files"` (T13a green); `docs/openspec-flow.md` holds the key in its yaml sample, rows TH1 and TH2 and the paragraph "The simulated train head."; `plugins/openspec/README.md` has the `hooks/train-head.mjs` row (T13b and T14 green). The `train head` row above is the real run at this commit: `docs/adr/train-head-gate.md` numbered `docs/adr/0045-train-head-gate.md` by the join, exit 0 (`proof/train-head-run.txt`, `proof/train-head.txt`). | pass |

### Real runs

Made before this verification and before the merge of train 41 (`fc9c66c7`), not rerun here. That merge changed
`deliver-check.mjs` and `release-merge.mjs`, which the loop and the join of these runs read; at this commit those paths are
proven by the tests and by the simulated-head run above. The commit and time of each come from the saved files, the file
times and the log.

- `proof/real-host-red.txt` and `real-host-signal.txt` (each with its `-project.txt`, projects built by
  `proof/scratch-project.sh`, local folders only): the step on committed head `fbec9403`, 2026-12-04 21:46. `train-head.mjs`
  was edited after them (21:55; the edit, committed in `32fce816`, writes the JSON to `--output` when the command never
  started).
- `proof/real-host-conflict.txt` and `real-host-fetch.txt`: 22:13, after that edit, on `fbec9403` plus the then uncommitted
  phase 3 work. `conflict`: exit 2, `conflicts: ["shared.txt"]`. `fetch`: exit 3, `error` naming `git fetch origin main`.
- `proof/real-host-own.txt` and `real-host-own-run.txt`: the step on this change itself at `fbec9403` (base `51b66da9`):
  `passed`, the record numbered `docs/adr/0045-train-head-gate.md`, `suite: 66 files, 4512 tests, 4512 pass, 0 fail,
  374.0s, concurrency 10`. Superseded by the `train head` row above.
- `proof/verifier-{red,conflict,fetch,no-adr}/`: this worktree's `pr-verifier` through `claude -p` with this worktree's
  `plugins/core` and `plugins/openspec`, and this worktree's loop, 22:20 to 22:22, on `fbec9403` plus the then uncommitted
  phase 3 work; `pr-verifier.md` was last written at 22:16 and has no later change up to this commit. Each folder holds the
  brief, the command, the run, the agent's `evidence.md`, each `next` output and, where a step ran, `train-head.txt`
  (`verifier-red/train-head.txt` is empty: its command prints nothing). `conflict` also holds the conducting session's
  merge and `merge-check`.
- `run.txt` of `red`, `conflict` and `fetch` each lists one permission denial of a first, compound shell call; the agent
  then ran the step as its own command.
- In `verifier-red/evidence.md` the defect text says "the base brings" `docs/adr/foo.md`; the scratch project's design has
  the branch add it. The row, the result and the loop's answer are not affected.
- `proof/verifier-fetch-before-fix-evidence.md`: the earlier `fetch` run, which wrote a `train head` row saying "no row";
  it led to the tighter bullet, and `verifier-fetch/evidence.md` (after it) has no such row.

No defect was found at this commit. No pull request exists and no comment was posted.
