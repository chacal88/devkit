<!-- devkit-stage evidence result=passed attempt=1 commit=6d858b353d4d37a5bb31659497969287c2914abf -->
Commit: 6d858b353d4d37a5bb31659497969287c2914abf

# Evidence

Verified at `6d858b35`, clean tree. The gate ran on the fake git (no `DEVKIT_SUITE_GIT=real`). The whole suite was not run.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.7 | `node scripts/test-suite.mjs --own-files` | pass: 10 selected files (devkit-kit, review-round, deliver-check-items, deliver-check-merge-mode, deliver-check-records, git-seam, guard, test-suite, test-tmp, unnumbered-adr-citations); `suite: 10 files, 918 tests, 918 pass, 0 fail, 58.3s, concurrency 10`; the `selected` lines are in `proof/evidence-gate-own-files.txt` |
| 1.7 | `python3 scripts/check.py` | pass: `check.py: all checks passed` (`proof/evidence-gate-own-files.txt`) |
| 1.7 | `python3 scripts/gen-catalog.py --check` | pass: `gen-catalog --check: exit 0` (`proof/evidence-gate-own-files.txt`) |
| 1.7 | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `gen-agents --check: 21 CompozyOS agents are up to date` (`proof/evidence-gate-own-files.txt`) |

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | No behaviour changes: `writerPrompt` returns the same prompt, byte for byte, for every outcome, as before the change | `proof/ac1-bytes.txt` holds the sha256 of each of the 6 writer prompts (cases a and b, outcomes approved, rejected, declined) before and after; each before line equals its after line (for example `before a: code-quality-reviewer approved 70ec6db5...` and `after a: code-quality-reviewer approved 70ec6db5...`). The file ends `equal: 6 of 6`. | pass |
| AC-2 | The requirement "The writer prompt names a shell route..." no longer says "written unquoted"; it says the delimiter is quoted and the redirection target is that same path, unquoted; scenarios kept | `proof/ac2-spec.txt`: `grep -c "written unquoted" (delta): 0`, `delimiter is quoted` 1, `redirection target is that` 1, 4 scenarios in the delta and 4 in the canonical lines, `diff of canonical lines 480-495 and delta lines 13-28: empty`. Re-run here: `openspec validate review-round-route-wording --type change --strict` prints `Change 'review-round-route-wording' is valid`. The canonical `openspec/specs/review-round/spec.md` text changes only at archive; its grep is a Workflow follow-up after archive. | pass |
| AC-3 | `review-round.test.mjs` holds no copy of the route sentence (no "refuses that path"); it reads the line from the shared `routeLine`; existing route tests stay green | Re-run here: `grep -c "refuses that path" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `0`. `proof/green.txt`: `review-round.test.mjs` `tests 135`, `pass 135`, including `review-round-route-wording AC-3 the test file holds no copy of the route sentence` and `review-round-route-wording AC-3 routeLine is the line right after the verdict path line of a writer prompt`, and the existing `review-writer-isolated-worktree AC-1 AC-3` and `AC-2` route tests. Also covered by the 918 pass of the own-files gate. | pass |
