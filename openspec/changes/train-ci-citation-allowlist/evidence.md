<!-- devkit-stage evidence result=passed attempt=3 commit=efe6803de97e697d63feb52ccc1117e6e9f46361 -->
Commit: efe6803de97e697d63feb52ccc1117e6e9f46361

# Evidence

Change: `train-ci-citation-allowlist` · Date: 2026-12-04 · Branch: `train-ci-citation-allowlist`.

## Verification

The change touches the delivery checker, the release step's import, its tests and one flow page: no
endpoint and no screen. No suite, selective gate or single test file was run in this verification:
the suite runs below are the conducting session's, saved under [proof/](proof/). Since the base merge
`d07d7fc4`, `git diff --stat d07d7fc4 HEAD -- plugins docs scripts` lists one file,
`plugins/openspec/hooks/delivery-train-after.test.mjs` (11 lines added: one test, from commit
`efe6803d`), so no product code or flow page changed. The conducting session ran the evidence gate
(4.4) again at `efe6803d`: [proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt),
not yet committed when this was written. [declared.json](declared.json) records the owner's extra
review round. `origin/main` as the local ref holds it (`51b66da9`, nothing fetched) is an ancestor of
the verified commit.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files --direct` | pass: [proof/gate-1.7.txt](proof/gate-1.7.txt) holds the 22 `selected` lines and `suite: 22 files, 1834 tests, 1834 pass, 0 fail, 240.8s, concurrency 10` (phase 1; run by the conducting session) |
| 2.3 | `node scripts/test-suite.mjs --own-files` | pass: [proof/gate-2.3.txt](proof/gate-2.3.txt) holds the 60 `selected` lines and `suite: 60 files, 4193 tests, 4193 pass, 0 fail, 630.0s, concurrency 10`, and ends `gate-exit: 0` (phase 2; run by the conducting session) |
| 3.7 | `node scripts/test-suite.mjs --own-files --direct` | pass: [proof/gate-3.7.txt](proof/gate-3.7.txt) (before the base merge) and [proof/gate-4.1.txt](proof/gate-4.1.txt) (the same gate again after it) each hold the same 22 `selected` lines, `plugins/openspec/hooks/delivery-train-after.test.mjs` among them; before: `suite: 22 files, 1855 tests, 1855 pass, 0 fail, 246.2s, concurrency 10`; after: `suite: 22 files, 1855 tests, 1855 pass, 0 fail, 254.9s, concurrency 10` (run by the conducting session) |
| 4.4 | `node scripts/test-suite.mjs --own-files` | pass: [proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt) holds the 60 `selected` lines, `plugins/openspec/hooks/delivery-train-after.test.mjs` among them, and `suite: 60 files, 4217 tests, 4217 pass, 0 fail, 355.1s, concurrency 10`, and ends `gate-exit: 0` (run at `efe6803d` by the conducting session). The earlier run before the added test is [proof/gate-4.4.txt](proof/gate-4.4.txt): `suite: 60 files, 4216 tests, 4216 pass, 0 fail, 454.1s, concurrency 10` |
| 1.7, 2.3, 3.7, 4.4 | `python3 scripts/check.py` | train: proven by the train record |
| 2.3, 4.4 | `python3 scripts/gen-catalog.py --check` | pass: part of the conducting session's gate at `efe6803d`, which ends `gate-exit: 0` and reports it passed ([proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt); the command prints nothing of its own there); not run again here |
| 2.3, 4.4 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` in [proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt) (conducting session, at `efe6803d`) |
| 2.3, 4.4 | `claude plugin validate .` | pass: `Validation passed` in [proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt) (conducting session, at `efe6803d`) |
| 2.3, 4.4 | `openspec validate train-ci-citation-allowlist --type change --strict` | pass: `Change 'train-ci-citation-allowlist' is valid` in [proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt) (conducting session, at `efe6803d`) |

The conducting session's gate files [proof/gate-2.3.txt](proof/gate-2.3.txt),
[proof/gate-3.7.txt](proof/gate-3.7.txt), [proof/gate-4.1.txt](proof/gate-4.1.txt),
[proof/gate-4.4.txt](proof/gate-4.4.txt) and
[proof/gate-4.4-after-review-fix.txt](proof/gate-4.4-after-review-fix.txt) also print `all checks passed`.
The 3.7 runs predate the test added in `efe6803d`; the 4.4 run at that commit selects its file.

Red runs before the code: [proof/red-1.txt](proof/red-1.txt)
(`suite: 2 files, 164 tests, 148 pass, 16 fail, 185.4s, concurrency 10`),
[proof/red-3.txt](proof/red-3.txt) (`suite: 2 files, 184 tests, 175 pass, 9 fail, 215.3s, concurrency 10`)
and [proof/red-3b.txt](proof/red-3b.txt) (`suite: 1 files, 81 tests, 80 pass, 1 fail, 232.8s, concurrency 10`).

Mutation run for the test added after review round 2: [proof/red-4.txt](proof/red-4.txt) states that
`joinCitationEdit` was set to `records = [renamed]` for that run only, then restored; the new test
`delivery-train citations D-10 renamed record: its citation of a second record numbered by the same
commit is rewritten too` is the one failure (`suite: 1 files, 82 tests, 81 pass, 1 fail, 191.3s,
concurrency 10`).

### Acceptance criteria

The "scratch run" below was made in the previous verification attempt at `6e5c465f`, on real git, with
the same product code as the verified commit (it was not run again): a script
outside the repository, built from the helpers of
`plugins/openspec/hooks/delivery-train-after.test.mjs` with its tests switched off, drove
`deliver-check --ci` of this worktree on hand trains in scratch repositories, and the
`join-citations` item of `trainOwnAccepts` over two scratch commits. Its output is
[proof/verify-train-runs.txt](proof/verify-train-runs.txt); the trailing zero test counts there come
from the fixtures loading the test runner. The named tests are in that test file, which the 4.4 run at
`efe6803d` selected, with 0 failures.

| AC | Criterion | What was done and observed | Result |
|---|---|---|---|
| AC-1 | A train commit that numbers a boarded change's unnumbered ADR passes for a file that already held the literal numbered form, when every changed line is the previous line with the citation replaced by the number; a test on a train commit carries such a rewrite | Scratch run: a file holding `ADR 0001` before the join, rewritten on another line, exits 0 with `pass`, both in the boarded change's folder (`openspec/changes/alpha/notes.md`) and outside the change folders (`docs/alpha.md`). The 2 tests `delivery-train citations AC-1` carry such a rewrite on a train commit | pass |
| AC-2 | The check fails, naming the commit and the path, for a number turned back, a number where the line held no unnumbered citation, and another change on the line; one test per condition | Scratch run, one train per condition: number turned back, number where no citation was, changed word beside the citation. Each exits 1 and its `fail:` line names the join commit, its subject and `openspec/changes/alpha/notes.md`. 3 tests `delivery-train citations AC-2 (guard of today)`, one per condition | pass |
| AC-3 | The changed check over train 32's real join (`a1bb10e3` to `66dda833`, boarded `git-seam-tests`) refuses no file of `openspec/changes/git-seam-tests/`, where the base rule refuses `evidence.md` and `proof/train-head.txt`; the run is recorded under `proof/` | `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` run in this verification, at the verified commit, from the worktree root: exit 0, join `66dda833` (parents `e1a8a7b7`, `a1bb10e3`), 21 changed paths, `new rule refuses: nothing`, `base rule refuses: openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt`; both files are accepted by `join-citations`. The output is identical (`diff`) to [proof/train-32-replay.txt](proof/train-32-replay.txt). The base rule there is the same list without the `join-citations` item | pass |
| AC-4 | The refusal message also says that the citations of an ADR numbered at the join are allowed, and the tests that pin the message follow it | The refusals of the scratch run read `the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/1.md and the citations of an ADR numbered at the join`. The test `delivery-train citations AC-4: the refusal line reads in full` pins the whole line. A search of `plugins` and `docs` for `the roadmap files and` finds only the quotation of train 32's old output in `docs/adr/0042-coordination-panels.md` | pass |
| AC-5 | `docs/openspec-flow.md` states what the train's own commits may change, the new shape included; the change folder records that the check already accepted citation rewrites in a boarded change's folder and what train 32 hit; no accepted ADR changes | Read the diff of `docs/openspec-flow.md`: the CI section states the line rule (not a test file, fixture or a boarded change's `release.md`; no line added or removed; an unnumbered citation of an ADR the commit numbered turned into its number even where the file already quoted it; an earlier-numbered ADR outside the change folders only, when the commit numbered one; the renamed record judged the same way; no changed `- ADR:` line of a boarded folder passes this way) and that the refusal names such citations; the delivery-train subsection points to it. [proposal.md](proposal.md), "Why", records the earlier acceptance since `b7169356` and the two files of train 32 that quoted the number. `git diff --stat origin/main...HEAD -- docs/adr` and `git diff --stat HEAD -- docs/adr` print nothing. The test `delivery-train docs: the documents follow` is in the test file above; `openspec validate` strict passes | pass |
| AC-6 | A file outside `openspec/changes/` that already held the new record's number passes when the same join also turned the citation of a record numbered earlier into its number on another line; that rewrite is not accepted by the line rule in a commit that numbered no record, nor in a boarded change's folder; one test per condition | Scratch run: `docs/x.md` with both rewrites exits 0 with `pass`; the same lines in `openspec/changes/alpha/notes.md` exit 1, naming the join commit and that path; over two commits that number no record, `join-citations accepts=false`. Tests: `delivery-train citations AC-6` (2: the passing train and the boarded-folder refusal) and `delivery-train citations D-10 landed` (8, among them the commit that numbers no record) | pass |
| AC-7 | The renamed record passes when it already quoted that number and every changed line is the join's rewrite; a renamed record with any other changed line fails, naming the commit and its numbered path; one test per condition | Scratch run: the renamed record that quoted its number exits 0 with `pass`; with another word changed it exits 1, naming the join commit and `docs/adr/0001-alpha.md`; over two commits the rename is accepted (`join-citations accepts=true`) and a numbered copy beside the kept unnumbered record is not (`accepts=false`). Tests: `delivery-train citations AC-7` (2) and `delivery-train citations D-10 renamed record` (9, the added one among them: the renamed record that also cites a second record numbered by the same commit) | pass |

Not a criterion here and not proven: a green pull request on a real train that carries an unnumbered
ADR ([requirements.md](requirements.md), question 2; the dogfood line of [tasks.md](tasks.md),
Workflow follow-up).
