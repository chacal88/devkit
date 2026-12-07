<!-- devkit-stage evidence result=passed attempt=1 commit=6068c74c4282cee439995414ea5ad8d216e42872 -->
Commit: 6068c74c4282cee439995414ea5ad8d216e42872
# Evidence

Verified at `6068c74c`, clean tree (only the two `proof/evidence-gate-*.txt` files are new). No lock at
`/var/tmp/devkit-suite/whole-suite.lock`; load 1.06 before gate 1, 2.67 before gate 2. Runs used
`TMPDIR=/var/tmp/ds` and `--concurrency=3`.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.5 | `node scripts/test-suite.mjs --own-files` | pass: exit 0, 7 selected files (review-round.test.mjs, deliver-check-items.test.mjs, deliver-check-merge-mode.test.mjs, git-seam.test.mjs, guard.test.mjs, test-suite.test.mjs, test-tmp.test.mjs), all `pass`; `suite: 7 files, 804 tests, 804 pass, 0 fail, 82.1s, concurrency 3`; `selected` lines in `proof/evidence-gate-own-files.txt` |
| 1.5 (real git) | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files` | pass: exit 0, the same 7 selected files, all `pass`; `suite: 7 files, 804 tests, 804 pass, 0 fail, 89.0s, concurrency 3`; `selected` lines in `proof/evidence-gate-own-files-real.txt` |
| 1.5 | `python3 scripts/check.py` | pass: exit 0, `all checks passed` |
| 1.5 | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output, no diff |
| 1.5 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: exit 0, `21 CompozyOS agents are up to date`; `.compozy/: 28 files match kit-manifest.json and 21 agents match their templates` |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `writerPrompt` says, after the target path, that when Write refuses the path the writer uses a Bash quoted heredoc to the same path, never another folder | `proof/red.txt`: without the line, the new AC-1/AC-3 test fails (actual `Do not change, add or drop a finding...`, expected the `If the Write tool refuses that path, write the same file ... DEVKIT_VERDICT_EOF ...` line). `proof/green.txt`: with it, 133 tests, 133 pass. Re-run in both own-files gates (804 pass on fake and real git) | pass |
| AC-2 | Same sentence on the `workflow` and `agents` paths, with and without `args.preamble` | The new AC-2 test (`review-round.test.mjs`) compares write calls through the harness and `outcomes` jobs, reviewer by reviewer, with `preamble: ''` and `'PRE'`; red in `proof/red.txt` (2 fail), green in `proof/green.txt` and in both own-files gates. `proof/real-run.md`: the `agents` path ran for two reviewers, cases A (scratch worktree, no preamble) and B (own worktree, preamble); `check-file` exit 0 on all four files. Honest limit stated there: the host did not refuse the Write tool, so the heredoc fallback itself was not exercised by a refusal | pass |
| AC-3 | The other prompt lines (verdict, `Commit:`, findings, `### Summary` last) are unchanged; `check-file` passes either way | AC-1/AC-3 test pins the prompt minus the new line to a pre-change literal and runs `check-file` (exit 0) on a file written from it; the existing tests `writerPrompt holds every line verbatim`, `names the verdict on line 1`, `delivery-models P15`, `review-writer-text AC-4` pass in `proof/green.txt` and the own-files gates; `check-file` ok in `proof/real-run.md` | pass |
| AC-4 | A test in `review-round.test.mjs` is red without the sentence and green with it, for both paths | `proof/red.txt`: `suite: 1 files, 133 tests, 131 pass, 2 fail` without the line; `proof/green.txt`: `suite: 1 files, 133 tests, 133 pass, 0 fail` with it; the two failing tests are the AC-1/AC-3 and AC-2 tests (both paths) | pass |
| AC-5 | The catalog, the generated CompozyOS agents and `python3 scripts/check.py` stay green | Gates above: `check.py` `all checks passed`, `gen-catalog.py --check` exit 0 with no output, `gen-agents.mjs --check` `21 CompozyOS agents are up to date` | pass |
