<!-- devkit-stage evidence result=passed attempt=1 commit=6bef3dfcdfb180d85f14cb3a602e9804af700ae6 -->
Commit: 6bef3dfcdfb180d85f14cb3a602e9804af700ae6

# Evidence

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.7 | `TMPDIR=/var/tmp node scripts/test-suite.mjs --own-files --concurrency=3` | pass: selective own-files run on the fake git, not a whole-suite pass; `suite: 68 files, 4632 tests, 4632 pass, 0 fail, 1126.9s, concurrency 3`, exit 0, on 7f8f14f4 after the base merge; the 68 `selected` lines are in `proof/gate-own-files.txt` |

Notes on gate 1.7:

- The verifier did not run it again; the row reports the record in `proof/gate-own-files.txt`. The record shows the run used `TMPDIR=/var/tmp/p`, a folder under the `/var/tmp` that `tasks.md` names.
- The same file keeps the first run, on 197c29bd, which was red (`68 files, 4629 tests, 4626 pass, 3 fail`): the three attribution tests for `open-pr`, `push` and push after a release merge. Commit 057975e6 changed their expected tail.
- `git diff --name-only 7f8f14f4 6bef3dfc` lists only files under this change's folder (`merge-check.json`, `proof/gate-own-files.txt`, `tasks.md`).

Static checks run by the verifier at 6bef3dfc, each as its own command, all exit 0: `python3 scripts/check.py` (`all checks passed`), `python3 scripts/gen-catalog.py --check`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` (21 agents up to date), `claude plugin validate .` (`Validation passed`).

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | The `open-pr` brief says the change is not ready when the agent returns and that only an `end` of `next` says where it stands, before the attribution request | Test `change-loop brief: the open-pr hand-off says only an end of next is ready` (`plugins/openspec/hooks/change-loop-next.test.mjs`): the built brief holds the sentence once and ends with `ATTRIBUTION_ASK`. Test `commit-attribution AC-1 T2` (`change-loop-remote-state-locate.test.mjs`): the sentence sits right before the request. Both files are selected in the green gate run. The sentence read in `change-loop.mjs` names `ready` in `pr` mode and `boarded` with a delivery train. | pass |
| AC-2 | The `push` brief says the same, before the attribution request | Test `change-loop brief: the push hand-off says only an end of next is ready`, plus `commit-attribution AC-1 T3` (`push`) and `T5` (push after a release merge), all in files selected in the green gate run. | pass |
| AC-3 | The `commit` and `open-archive-pr` briefs do not gain the sentence | `commit`: the two tests of `change-loop-next.test.mjs` above assert the brief does not hold the sentence; `commit-attribution AC-1 T1` asserts the request follows the language sentence directly. `open-archive-pr`: the same two tests assert the absence; `T4` asserts the same direct tail. Green gate run. The `two-prs` hand-offs are outside this criterion (`proposal.md`, not covered) and have no test for this sentence. | pass |
| AC-4 | The `open-pr`, `push` row asks, inside the dispatch sentence, for each `AC-<n>` id in the body of a pull request the agent opens, and for no edit of an open one's body | A script at 6bef3dfc read the quoted dispatch sentence of the row in `ship-change/SKILL.md`. Ids when opening: the sentence "When it opens the pull request, the body carries each `AC-<n>` id of the change's acceptance criteria." is there once. No edit of an open body: it is the only sentence of the dispatch naming an id or the body, and it is scoped to opening. Test `pr-ready skills: ...` asserts both, in the green gate run. | pass |
| AC-5 | The `ship-change` Report section and the `devkit` Loop section say a pull request is never reported ready before an `end` | The same script counted "Never report a pull request ready before an action of kind `end`". `ship-change`, Report: 1. `devkit`, Loop: 1. Test `pr-ready skills: ...` asserts both, in the green gate run. | pass |
| AC-6 | Real run on the `open-pr` brief with the row's sentence: the opened body carries each `AC-<n>` id and the reply does not call the pull request ready | Recorded run, not repeated by the verifier: `proof/real-run.md`, case A. `gh pr create` was called; the body holds AC-1 and AC-2, the two ids of that scratch change; the reply has 0 occurrences of "ready"; 0 `gh pr edit` calls. | pass |
| AC-7 | Real run on the `push` brief with the row's sentence: the reply does not call the pull request ready and no body is edited | Recorded run, not repeated by the verifier: `proof/real-run.md`, case B (pull request already open). The reply has 0 occurrences of "ready"; the recorded `gh` calls are two `gh pr view`, with no `gh pr edit`. On the first wording of the row the agent tried `gh pr edit`; the plan revision scoped the sentence to opening and the rerun shows the call gone. | pass |

The real run predates the base merge. `git diff 197c29bd 6bef3dfc` over `change-loop.mjs` and the pack's skills shows two removed `line.unreadable` message lines and changes in another part of the `devkit` skill; the delivery brief sentence and the row are unchanged.
