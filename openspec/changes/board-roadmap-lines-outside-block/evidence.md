<!-- devkit-stage evidence result=passed attempt=1 commit=7b67e2800ad6e6d4a8be0e6ec93e983a17c07751 -->
Commit: 7b67e2800ad6e6d4a8be0e6ec93e983a17c07751

# Evidence

## Verification

The gates ran in the conducting session on the merge commit `6945114b` (with `origin/main` at `d628bd47`). `git diff 6945114b HEAD --name-only` lists only `merge-check.json`, three files under `proof/` and `tasks.md`. The pr-verifier ran no test suite and no plugin test; it read the proof files and ran read-only git commands, `openspec validate` and `python3 scripts/check.py`. The rows for 1.11 and `claude plugin validate .` record the results the conducting session reported; they have no proof file.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.4 red half | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` | pass: red on the base as the plan expects, 148 tests, 137 pass, 11 fail, exit 1 (`proof/red-run.md`) |
| 1.6 green run | `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` | pass: 148 tests, 148 pass, 0 fail, exit 0 (`proof/mutations.md`) |
| 1.9 real git | `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` | pass: `suite: 1 files, 148 tests, 148 pass, 0 fail, 264.2s, concurrency 3`, exit 0 (`proof/real-git.md`) |
| 1.10 plan | `openspec validate board-roadmap-lines-outside-block --type change --strict` | pass: the change is valid (run again by the pr-verifier) |
| 1.10 packs | `claude plugin validate .` | pass: validation passed, with the desktop app's bundled binary |
| 1.11 panel | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: 494 pass, 0 fail, exit 0 |
| 1.12 own files | `node scripts/test-suite.mjs --own-files` | pass: `suite: 85 files, 5713 tests, 5713 pass, 0 fail, 1549.4s, concurrency 3`, exit 0; run with `TMPDIR=/var/tmp/d7` and `--concurrency=3`; its `selected` lines are in `proof/own-files.md` |
| 1.13 check | `python3 scripts/check.py` | train: proven by the train record |

### Acceptance criteria

The loop tests named below are in `plugins/openspec/hooks/roadmap-board.test.mjs`. They passed in the green run (1.6), the real-git run (1.9) and the own-files run (1.12). "Real run" is `proof/real-run.md`: a scratch clone of the merge commit with a probe roadmap.

| AC | Criterion | What was done and observed, and where the proof is | Result |
|---|---|---|---|
| AC-1 | A line ticked whose change is not archived is in `outsideLines` with `kind` `ticked` and the words of its text `status` row, in `en` and `pt-BR` | `en`: tests L-1 (en) and L-5 (en); the real run's `status --board --lang en` gives the `ticked` rows with "ticked on the roadmap but not archived". `pt-BR`: L-1 (pt-BR) and L-5 (pt-BR); the real run gives `marcada no roadmap, mas não arquivada`. Named roadmap: L-5 asserts `a2` on `alpha` in both languages; the real run's named boards carry `ticked` rows, each marked `rule ok` against its roadmap file | pass |
| AC-2 | A line archived and not ticked is in `outsideLines` with `kind` `archived-unticked`, and its id is still in `groups.archived` | Tests L-1 (`d2`), L-2 and L-5 (`d1`). Real run, `en` and `pt-BR`: `probe-archived` is an `archived-unticked` row and `probe.groups.archived` is `["probe-archived"]` | pass |
| AC-3 | A line whose open change began under the previous script is in `outsideLines` with `kind` `previous` | Tests L-1 (`p`) and L-5 (`p1`, through `status --board`). Real run, `en` and `pt-BR`: `probe-previous` is a `previous` row | pass |
| AC-4 | A roadmap with none of the three kinds has `outsideLines` `[]`, and `version` is 1 | Tests L-3 (conducted and machines worlds) and L-5 (`beta` is `[]`, `version` 1). The guards: L-4 with mutation M-1 (text-block condition) and L-1 with mutation M-2 (kind condition) fail as `proof/mutations.md` records. Real run: `version 1` | pass |
| AC-5 | The pane draws the same rows for a board with `outsideLines` rows as without the key | `parsed board`: test P-1 (`model.test.tsx`). `drawn rows`, `pt-BR` and `en`: test P-2 (`screens.test.tsx`). Both are part of the panel gate (1.11, 494 pass, 0 fail) | pass |
| AC-6 | No behaviour changes in the text `status` output, in the five `groups` or in the top-level `outside` key | Text `status`, `en` and `pt-BR`: the branch's hooks against the base's, `diff-text-en` and `diff-text-pt-BR` 0 lines. Five groups and top-level `outside`: `status --board` with both, `outsideLines` removed, `diff-board-en` and `diff-board-pt-BR` 0 lines. The existing T-1 to T-25 and O-1 to O-17 tests of the board file passed in the runs above | pass |

### Differences from the plan

- Mutation M-2 fails both L-1 tests, as design.md's table says, and also both L-5 tests, which the table does not name (`proof/mutations.md`).
- The plan's `git diff origin/main` checks were read against `HEAD` during implementation, while `origin/main` was ahead of the branch. At this commit `origin/main` is the merge base (`d628bd47`), and the pr-verifier read again: the fixture's numstat is `35 6`, the panel diff names three files, the `.tsx` tests lose no line, `change-loop.mjs` has no diff, and the two `grep -c` counts are 5 and 1.
- The first English board pair of the real run differed: `merge-unreadable-messages` moved from ready to in progress between the two runs, because another session opened its branch in the shared repository. The pair was run again and its diff was empty.
- The own-files gate ran beside another session's gate, as the coordinator allowed.
- The own-files run printed a `nested run root` notice about the length of its `TMPDIR` (`proof/own-files.md`); no test failed.
