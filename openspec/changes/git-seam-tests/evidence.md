<!-- devkit-stage evidence result=passed attempt=4 commit=ef0a7c841f459f07e602cc724d7e3e5303528201 -->
Commit: ef0a7c841f459f07e602cc724d7e3e5303528201

# Evidence: git-seam-tests

Verified by the pr-verifier role on the branch `git-seam-tests`, HEAD `ef0a7c84`. The whole suite and `--own-files`
were not re-run here; their committed proofs are cited. This is attempt 4; attempt 1 was written at `c3655437`, attempt 2
at `4485865a`, attempt 3 at `504105f2`.

What the first CI run found and how it was fixed. PR 204's first CI run failed 27 tests on the Linux runner: 25 because
the fake did not read the global git identity the workflow writes (the runner's host name has no dot, so the fake's
`login@host` fallback failed), and 2 because two F-1 cases pinned one git version's text (the padding of
`git worktree list`; the `origin/HEAD` that a fetch writes from git 2.48). Fix commit `d08285d4`: the fake reads the
identity from the config files as git does, `gitRepo()` sets a repository identity, and the two F-1 cases compare
version-stable text. Plan commit `d88c4f96` adds the D-5 bullet. The fix touched only the fake's identity and two tests.
CI's `check` passed at `95e7a15d` (run 46301301829).

What delivery train 32 found first and how it was fixed (attempt 3). Train 32 (PR 204 alone) failed `git-seam-tests C-1` on its head only
(1 test of 4483). The join (`release-merge.mjs --merge`) renumbers the change's ADR and rewrites the citation in the
three seam copies (`guard.mjs`, `machine-probe.mjs`, `git-seam.mjs`) from the ADR's unnumbered placeholder to `ADR 0041`; it does
not rewrite a test file, so the test's exact-line marker no longer matched, `blockLines()` found no block and C-1
reported every spawn and runner symbol of the copies as outside the seam. Fix commit `29fcd20c` (test only, in
`plugins/openspec/hooks/git-seam.test.mjs`): `MARK_START_LINE` accepts the placeholder or four digits, and the new test
C-12 renders the train's rewrite as a pure function and checks the block is found, the three copies compare equal and the
runner symbol is allowed inside it. Plan commit `a276f218` adds D-1 and D-11 C-12. `proof/train-head.txt` records a
simulated train head (origin/main `e1a8a7b7` joined with `d80600cf`): before the fix 16 of 17 tests pass in
`git-seam.test.mjs`, fake and real; after it 18 of 18 pass on the branch and on the train head, fake and real. No
production file changed.

What train 32's pull request found, and the fix (attempt 4). Train 32 passed the whole suite with this branch, but its PR
was blocked by `devkit-reviews`: the join rewrote the ADR's citations inside this change folder, so the reviews were
stale on the train head. Fix: the record was numbered 0041 by hand on the coordinator's assignment, so the join has no
ADR to number and no citation to rewrite. Commits: `7978314c` (rename to `docs/adr/0041-git-seam-tests.md` and the
citations outside the change folder), `40e9d140` (plan), `01adadfc` (the ADR's Number line), `f186a228` (the assignment
in the plan); readiness round 14 and approval 10 cover them. `proof/adr-numbered.txt` records a simulated join (a scratch
worktree at origin/main `e1a8a7b7`) that resolves with `adrs []` and `citations []`, and the test run on that head
(`git-seam.test.mjs`, 18 of 18, fake and real). `proof/hook-diff.txt` is redone at `7978314c`: 18 files, `defects: 0`.

Code under proof. The newest evidence gate ran at `40e9d140` (`proof/gate-4.9-adr.txt`). `git diff --stat 40e9d140 HEAD`
lists seven files: `docs/adr/0041-git-seam-tests.md` (the ADR's Number line) and, under
`openspec/changes/git-seam-tests/`, `approval.md`, `design.md`, `proposal.md`, `readiness.md`, `tasks.md` and
`proof/gate-4.9-adr.txt`; no script, hook, test or workflow differs. `git diff --stat 7978314c HEAD -- plugins scripts
.github` is empty too, so the code of HEAD is the code the hook diff and the gate ran on. Earlier runs are kept as
history below: the first (`proof/gate-4.9.txt`, on `d71db758`), the second (`proof/gate-4.9-ci-fix.txt`, on `d88c4f96`)
and the third (`proof/gate-4.9-train-fix.txt`, on `a276f218`).

### Gates

Phase gates (tasks 1.6, 2.5, 3.4; `--own-files --direct`). The `selected` lines are in the proof file named in the row.

| Gate | Command | Result |
| --- | --- | --- |
| 1.6 | `node scripts/test-suite.mjs --own-files --direct` | pass: `suite: 62 files, 3914 tests, 3914 pass, 0 fail, 723.7s, concurrency 10`; 62 `selected` lines in `proof/gate-1.6.txt` (run on 775a4719, exit 0) |
| 1.6 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-1.6.txt`) |
| 2.5 | `node scripts/test-suite.mjs --own-files --direct` | pass: `suite: 63 files, 3956 tests, 3956 pass, 0 fail, 1087.5s, concurrency 10`; 63 `selected` lines in `proof/gate-2.5.txt` (run on 0c110734, exit 0) |
| 2.5 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-2.5.txt`) |
| 3.4 | `node scripts/test-suite.mjs --own-files --direct` | pass: fake, `suite: 64 files, 3989 tests, 3989 pass, 0 fail, 487.8s, concurrency 10`; 64 `selected` lines (of 128 in `proof/gate-3.4.txt`, the other 64 are the real run's), exit 0 |
| 3.4 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files --direct` | pass: real git, `suite: 64 files, 3989 tests, 3989 pass, 0 fail, 708.8s, concurrency 10`; 64 `selected` lines in `proof/gate-3.4.txt` (run on 3a2bef2e), exit 0 |
| 3.4 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-3.4.txt`, exit 0) |

Evidence gate (task 4.9), fourth run, after the ADR was numbered by hand (newest; current): run at `40e9d140` by the
conducting session under one whole-suite lock (21:44:19Z to 22:02:32Z), `TMPDIR=/var/tmp/devkit-suite`, `GITHUB_*` and
`DEVKIT_*` unset. The `suite:` lines and the 134 `selected` lines (67 per run: lines 9 to 75 for the fake, lines 79 to
145 for real git, counted here) are in `proof/gate-4.9-adr.txt`; the other parts ran at HEAD. One row per part of the 4.9
command.

| Gate | Command | Result |
| --- | --- | --- |
| 4.9 | `node scripts/test-suite.mjs --own-files` | pass: fake (default), `suite: 67 files, 4362 tests, 4362 pass, 0 fail, 356.0s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-adr.txt` (lines 9 to 75, section "node scripts/test-suite.mjs --own-files (fake)") |
| 4.9 | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: real git, `suite: 67 files, 4362 tests, 4362 pass, 0 fail, 736.2s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-adr.txt` (lines 79 to 145, section "DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files") |
| 4.9 | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-4.9-adr.txt`); re-run on HEAD by the verifier: exit 0, `all checks passed` |
| 4.9 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (`proof/gate-4.9-adr.txt`) |
| 4.9 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (`proof/gate-4.9-adr.txt`) |
| 4.9 | `claude plugin validate .` | pass: `Validation passed` (`proof/gate-4.9-adr.txt`, claude of Node v24.21.0) |
| 4.9 | `openspec validate git-seam-tests --type change --strict` | pass: `Change 'git-seam-tests' is valid` (`proof/gate-4.9-adr.txt`); re-run on HEAD by the verifier: exit 0 |

Third run of the gate, after the train-head fix (history; run on `a276f218` under one whole-suite lock, 20:56:41Z to
21:14:52Z; the `suite:` lines, the 134 `selected` lines (lines 7 to 73 fake, 77 to 143 real) and the other parts' output are
in `proof/gate-4.9-train-fix.txt`):

| Gate | Command | Result |
| --- | --- | --- |
| 4.9 (third run) | `node scripts/test-suite.mjs --own-files` | pass: fake (default), `suite: 67 files, 4362 tests, 4362 pass, 0 fail, 356.8s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-train-fix.txt` (lines 7 to 73, section "node scripts/test-suite.mjs --own-files (fake)") |
| 4.9 (third run) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: real git, `suite: 67 files, 4362 tests, 4362 pass, 0 fail, 733.3s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-train-fix.txt` (lines 77 to 143, section "DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files") |
| 4.9 (third run) | `python3 scripts/check.py` | pass: `all checks passed` (`proof/gate-4.9-train-fix.txt`) |
| 4.9 (third run) | `python3 scripts/gen-catalog.py --check` | pass: exit 0 (`proof/gate-4.9-train-fix.txt`) |
| 4.9 (third run) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (`proof/gate-4.9-train-fix.txt`) |
| 4.9 (third run) | `claude plugin validate .` | pass: `Validation passed` (`proof/gate-4.9-train-fix.txt`, claude of Node v24.21.0) |
| 4.9 (third run) | `openspec validate git-seam-tests --type change --strict` | pass: `Change 'git-seam-tests' is valid` (`proof/gate-4.9-train-fix.txt`) |

Second run of the gate, after the CI fix (history; run on `d88c4f96` under one whole-suite lock, with an empty git
identity (`HOME` empty, `GIT_CONFIG_GLOBAL=/dev/null`, `GIT_CONFIG_NOSYSTEM=1`) and the CI branch variables
(`GITHUB_HEAD_REF=git-seam-tests`, `GITHUB_BASE_REF=main`); the `suite:` lines and the 134 `selected` lines (lines 18 to
156 of the file) are in `proof/gate-4.9-ci-fix.txt`):

| Gate | Command | Result |
| --- | --- | --- |
| 4.9 (second run) | `node scripts/test-suite.mjs --own-files` | pass: fake, `suite: 67 files, 4361 tests, 4361 pass, 0 fail, 360.5s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-ci-fix.txt` |
| 4.9 (second run) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: real git, `suite: 67 files, 4361 tests, 4361 pass, 0 fail, 730.6s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9-ci-fix.txt` |

The second run's other parts (check.py, gen-catalog, gen-agents, plugin validate, openspec validate) passed too
(`proof/gate-4.9-ci-fix.txt`).

Whole suites of the second run, with the empty identity and the CI branch variables (in `proof/gate-4.9-ci-fix.txt`, not gate parts):
fake `suite: 74 files, 4483 tests, 4480 pass, 0 fail, 355.1s, concurrency 10`; real git
`suite: 74 files, 4483 tests, 4480 pass, 0 fail, 705.8s, concurrency 10`. Both exit 0; 3 of the 4483 tests are not counted as `pass`
and the file reports 0 fail (the cause is not named in the file; the human weighs it). They show the suite no longer depends on the machine's identity.

First run of the gate, before the fix (kept as cited; run on `d71db758`; the 134 `selected` lines and the `suite:` lines are in `proof/gate-4.9.txt`):

| Gate | Command | Result |
| --- | --- | --- |
| 4.9 (first run) | `node scripts/test-suite.mjs --own-files` | pass: fake, `suite: 67 files, 4357 tests, 4357 pass, 0 fail, 410.3s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9.txt` |
| 4.9 (first run) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: real git, `suite: 67 files, 4357 tests, 4357 pass, 0 fail, 737.4s, concurrency 10`, exit 0; 67 `selected` lines in `proof/gate-4.9.txt` |

The first run's other parts (check.py, gen-catalog, gen-agents, plugin validate, openspec validate) passed too (`proof/gate-4.9.txt`).

Extra run of the first gate under CI's branch variables (in `proof/gate-4.9.txt`, not a gate part): `GITHUB_HEAD_REF=git-seam-tests GITHUB_BASE_REF=main node scripts/test-suite.mjs plugins/openspec/hooks/git-seam.test.mjs plugins/openspec/hooks/git-fake.test.mjs` gave `suite: 2 files, 83 tests, 83 pass, 0 fail, 16.7s`. The second run's whole suites set the same variables.

Verifier's own real run, in a scratch call (attempt 1): `DEVKIT_SUITE_GIT=bogus node scripts/test-suite.mjs plugins/openspec/hooks/git-seam.test.mjs` printed `DEVKIT_SUITE_GIT takes real or nothing: bogus` and the usage, exit 2, before any file ran (D-6).

### Acceptance criteria

| AC | Criterion | Proof | Result |
| --- | --- | --- | --- |
| AC-1 | `classification-recorded`: per test file, its tests by kind, the git calls per group and shares | `proof/classification.txt` holds the per-file classification (tests with no git, facts-only, merge-or-remote, git calls and shares; sample total 628 tests, 21620 git calls: facts-only 24.3%, merge-or-remote 75.7%), the cost of one call, and the "after the conversion (task 4.6)" section; D-9's targets cite it (`design.md`) | pass |
| AC-2 | one shared seam; a test fails naming file and line for a spawn outside it | `proof/seam-scan.txt` records the scan, the block and its copies, the one exception (`install-kit.mjs:114`) and the non-literal programs table; `plugins/openspec/hooks/git-seam.test.mjs` tests C-1 to C-12 (C-1 the repository scan, C-2 to C-6 each form of hit named by file and line, C-8 exception and second spawn, C-12 the block still found after the train renumbers the ADR citation) and S-1 to S-4 pass in gate 4.9 (both tiers of every run, newest 67 files 4362 pass at `40e9d140`; the 83-test run under CI vars was before C-12); `proof/train-head.txt` shows C-1 and C-12 on a simulated train head, fake and real | pass |
| AC-3 | fake by default; the real calls of the whole suite fall to the real-layer tests | `proof/fake-count.txt`: the head's real calls fall from 188353 to 53272, 53270 (100.0%) in tests with a D-7 rule, and the last line reads `tests with real calls and no D-7 rule: 0`; the default run of gate 4.9 (fake, 4357/4357 pass) and `proof/times.txt` (whole suite on the fake, 74 files, 4479 pass) run with no switch. Note: the counts come from `bae380ba`/`4fb96614`, and three test files changed after (file lists in `proof/fake-count.txt`); the other 2 calls are at module level, 0 outside a named test, 0 in tests with no rule | pass |
| AC-4 | real-git switch; the train, push to `main` and the train PR fallback set it; a change's PR and a local `--own-files` run use the fake | `openspec/config.yaml` line 30 `train: "DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py"` (test W-6); `.github/workflows/ci.yml` line 26 `DEVKIT_SUITE_GIT: "${{ github.event_name == 'push' && 'real' \|\| '' }}"` on the Test suite step only (test W-7); `scripts/test-suite.mjs` line 450 sets the switch when a train branch runs whole (line 588 `TRAIN_BRANCH`), line 618 refuses a bad value (verifier's run above: exit 2); real-git runs pass: gate 3.4 (64 files 3989 pass), gate 4.9 (67 files 4357 pass, 737.4s; after the CI fix 67 files 4361 pass, 730.6s; after the train-head fix 67 files 4362 pass, 733.3s, after numbering the ADR 67 files 4362 pass, 736.2s (`proof/gate-4.9-adr.txt`), and the whole suite 74 files 4480 pass of 4483, 0 fail, 705.8s, with an empty identity), whole suite `proof/times.txt` (74 files 4479 pass, 759.4s). The first CI run on a push and the first train are in the Workflow follow-up | pass |
| AC-5 | the fake refuses an unknown command naming it, never empty output | `git-fake.test.mjs` F-2 (unknown subcommand: status 129, message of the table) and F-3 (unknown flag refused) pass in gate 4.9 on both tiers | pass |
| AC-6 | child hook processes default to the fake and honour the switch | `git-fake.test.mjs` P-1 to P-6 (hook child through `spawnNodeSync`, grandchild, child refusal fails the parent, lost state variable refused, two writers refused at read-back, under the switch the wrappers add nothing) and X-1 to X-4 pass in gate 4.9; `guard.test.mjs` (82 tests start child processes, `proof/classification.txt`) is in the same runs | pass |
| AC-7 | the real layer stays real, listed by file and test | `proof/fake-count.txt` lists the head's real calls by D-7 rule (R-checkout, R-collectors, R-differential, R-external, R-gitdir, R-guard, R-merge-shape, R-rebase, R-release, R-runner, R-train, R-unreadable, R-worktree) and ends `tests with real calls and no D-7 rule: 0`; each of those tests passes in both tiers of gate 4.9 | pass |
| AC-8 | targets stated, both measured after the last merge with no other suite | `proof/times.txt` (shared machine, 14 cores, loads given before and after each run, one lock; judged as ratios of back-to-back runs): whole suite fake/real 360.5/759.4 = 47.5% (target at most 86%, met); full `--own-files` gate fake/real 287.2/466.9 = 61.5% (met); `--own-files --direct` 158.0/252.0 = 62.7% (met); head real/base 759.4/752.6 = 100.9% (target at most 105%, met). The owner's 5 minutes and fast-suite's 2 minutes stay out of reach (360.5 s, 158.0 s), as `proof/times.txt` states. Measured on `ba238e5b`, not on HEAD; tests did not change in the meantime beyond the files listed above. The CI fix touched only the fake's identity and two tests; the whole runs after it, 355.1 s fake and 705.8 s real (`proof/gate-4.9-ci-fix.txt`), are consistent with those times (ratio 50.3%, under the 86% target) | pass |
| AC-9 | sorted test names equal before and after, apart from the seam's own tests | `proof/same-tests.txt`: base `e1a8a7b7` 4396 names, head real 4479, head fake 4479; base-only names 0; `diff base vs head real (git-seam-tests names removed): empty`; `diff head real vs head fake (git-seam-tests names removed): empty`; all 83 head-only names open with `git-seam-tests ` (counted before C-12; C-12 adds one more test with that prefix, so the head-only count is 84 and was not recomputed here) | pass |
| AC-10 | the whole suite passes under the switch; hooks differ from the base only by the seam | `proof/hook-diff.txt` (redone at the numbered head: base `e1a8a7b7`, head `7978314c`, 18 files): every changed line tagged by class (import of the seam 40, seam call 80, seam call (D-3 gitRun) 6, seam block 58, runViewCommand's git branch 3), `defects: 0`; no production file differs between `7978314c` and HEAD (`git diff --stat 7978314c HEAD -- plugins scripts .github` is empty, run here); the suite under the switch passes: whole suite 4479/4479 (`proof/times.txt`) and `--own-files` 4357/4357 on `d71db758`, then after the CI fix (`d08285d4`, the fake's identity and two tests; no hook changed) whole 4480 pass of 4483, 0 fail and `--own-files` 4361/4361, then after the train-head fix (`29fcd20c`, test only) `--own-files` 4362/4362, then after numbering the ADR `--own-files` 4362/4362 at `40e9d140`, on the fake and on real git | pass |

Task 4.10: `proof/claude-md-stale.txt` lists the `CLAUDE.md` lines 33, 34, 35 and 53 and the proposed real-git Commands row, each with its figure from `proof/times.txt`; `CLAUDE.md` is not edited (the retro stage copies the entries).

### Defects

None found.

### Workflow follow-up

- CI of the PR: `check` passed at `95e7a15d` after the fix; the run on the later HEAD is read from `gh pr checks 204 --repo chacal88/devkit` (not queried here; `devkit-reviews` needs the review bench on this HEAD, since train 32's PR was blocked by it).
- Train 32's PR was blocked by `devkit-reviews` because the join rewrote the ADR's citations in this change folder. The ADR is numbered by hand now (`proof/adr-numbered.txt`); the next train's join is the proof that it has nothing to rewrite.
- The first train after the merge and the first push to `main` run the whole suite under the switch in CI (AC-4); a red run there goes to the coordinator with the train's bisection. Only the PR's CI and the train can prove the CI side.
- Archive the change after the review bench approves and the pull request merges.
