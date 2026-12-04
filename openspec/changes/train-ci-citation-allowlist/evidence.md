<!-- devkit-stage evidence result=passed attempt=1 commit=6e1bc22ab7cc950f4c2e280c25d428fa253fd882 -->
Commit: 6e1bc22ab7cc950f4c2e280c25d428fa253fd882

# Evidence

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Branch: `train-ci-citation-allowlist`.

## Verification

The change touches the delivery checker, the release step's import, its tests and one flow page: no
endpoint and no screen. No test file and no whole suite was run in this verification, because
`whole-suite.lock` of the suite's temporary folder existed. The two selective suite parts are the
conducting session's runs (with `TMPDIR` set to a short folder under `/var/tmp`), saved under
[proof/](proof/) and committed in the verified commit; the files of code, tests and docs the change
edits were last modified before those two outputs were written (file times read in the worktree).

`origin/main`, as the local ref holds it (nothing fetched), is ahead of this branch.
`git diff --stat HEAD...origin/main` lists 16 files (`docs/adr/0039-multi-roadmaps.md`, one archived change
folder, `openspec/roadmaps/train.md`, `openspec/trains/37.md`, `openspec/trains/38.md`), none of the
code, test or flow files of this change, and `git merge-tree --write-tree HEAD origin/main` reports no
conflict. It was not merged here.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files --direct` | pass: [proof/gate-1.7.txt](proof/gate-1.7.txt) holds the 22 `selected` lines, `plugins/openspec/hooks/delivery-train-after.test.mjs` among them, and `suite: 22 files, 1834 tests, 1834 pass, 0 fail, 240.8s, concurrency 10` (run by the conducting session, not repeated) |
| 1.7, 2.3 | `python3 scripts/check.py` | train: proven by the train record |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: [proof/gate-2.3.txt](proof/gate-2.3.txt) holds the 60 `selected` lines and `suite: 60 files, 4193 tests, 4193 pass, 0 fail, 630.0s, concurrency 10`, and ends `gate-exit: 0` (run by the conducting session, not repeated) |
| 2.3 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run in this verification |
| 2.3 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, `21 CompozyOS agents are up to date`, run in this verification |
| 2.3 | `claude plugin validate .` | pass: `Validation passed with warnings`, exit 0, run in this verification as `command claude plugin validate .` (the session shell's `claude` function exits 126 before reaching the binary). The one warning is the unknown field `types` of `plugins[5]`; this change edits no manifest |
| 2.3 | `openspec validate train-ci-citation-allowlist --type change --strict` | pass: exit 0, `Change 'train-ci-citation-allowlist' is valid` (openspec 2.0.0), run in this verification |

The red run of task 1.2, before the code, is [proof/red-1.txt](proof/red-1.txt):
`suite: 2 files, 164 tests, 148 pass, 16 fail`.

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | A train commit that numbers a boarded change's unnumbered ADR passes for a file that already held the literal numbered form, when every changed line is the previous line with the citation replaced by the number; a test carries such a rewrite | Run here on scratch repositories with real git, `deliver-check --ci` of this worktree on a hand train built by the test file's own `numberingTrain` helper (copied into a scratch script): a file holding `ADR 0001` before the join, rewritten on another line, exits 0 with `pass`, both in the boarded change's folder and in `docs/` ([proof/verify-train-runs.txt](proof/verify-train-runs.txt); its trailing zero test counts come from the fixtures loading the test runner, no test ran). The two `delivery-train citations AC-1` tests of `plugins/openspec/hooks/delivery-train-after.test.mjs` are in a file the two suite gates selected, with 0 failures | pass |
| AC-2 | The check fails, naming the commit and the path, for a number turned back, a number where no unnumbered citation was, and another change on the line; one test per condition | Same scratch run, one train per condition: each exits 1 and its `fail:` line names the join commit, its subject and `openspec/changes/alpha/notes.md` ([proof/verify-train-runs.txt](proof/verify-train-runs.txt)). One `delivery-train citations AC-2 (guard of today)` test per condition (three) is in the same test file, green at both suite gates | pass |
| AC-3 | The changed check over train 32's real join refuses no file of `openspec/changes/git-seam-tests/`, where the base rule refuses `evidence.md` and `proof/train-head.txt`; the run is recorded under `proof/` | `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` run here from the worktree root: exit 0, join `66dda833` (parents `e1a8a7b7`, `a1bb10e3`), 21 changed paths, `new rule refuses: nothing`, `base rule refuses: openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt`; both files are accepted by `join-citations`. The output is identical (`diff`) to the committed [proof/train-32-replay.txt](proof/train-32-replay.txt). The base rule is the same list without the `join-citations` item | pass |
| AC-4 | The refusal message also says that the citations of an ADR numbered at the join are allowed, and the tests that pin the message follow it | The three refusals of the scratch run read `the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/1.md and the citations of an ADR numbered at the join` ([proof/verify-train-runs.txt](proof/verify-train-runs.txt)). The test `delivery-train citations AC-4: the refusal line reads in full` pins that line and is green at both suite gates. A search of `plugins` and `docs` for `the roadmap files and` finds only the quotation of train 32's old output in `docs/adr/0042-coordination-panels.md`, no test | pass |
| AC-5 | `docs/openspec-flow.md` states what the train's own commits may change, the new shape included; the change folder records that the check already accepted citation rewrites in a boarded change's folder and what train 32 hit; no accepted ADR changes | Read the diff of `docs/openspec-flow.md`: it states the line rule (an unnumbered citation of an ADR the commit numbered turned into its number, even where the file already quoted it, no line added or removed, `- ADR:` lines of a boarded change's folder excepted) and that the refusal names such citations. [proposal.md](proposal.md), "Why", records the earlier acceptance since `b7169356` and the two files of train 32 that quoted the number. `git diff --stat origin/main...HEAD -- docs/adr` and `git diff --stat HEAD -- docs/adr` print nothing. The docs test with the `the line rule` pair is in the same test file, green at both suite gates; `openspec validate` strict passes | pass |

Not a criterion here and not proven: a green pull request on a real train that carries an unnumbered
ADR (the dogfood line of [tasks.md](tasks.md), Workflow follow-up).
