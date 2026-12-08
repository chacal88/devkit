<!-- devkit-stage evidence result=passed attempt=2 commit=e50801166cb9bfd296c5bbfd9db6ccfc79691d42 -->
Commit: e50801166cb9bfd296c5bbfd9db6ccfc79691d42

# Evidence

Change: `panel-fence-reader` · Date: 2026-12-08 · Head verified: `e5080116` (review round 2 fix: tasks 1.10 to 1.12 on top of round 1).

The gate runs were made by the conducting session under its suite slot; the verifier ran no suite and no test file and read the lines below from the files under `proof/`. The verifier itself ran `python3 scripts/check.py`, the AC-1 node command of `design.md` D-4 (output saved over `proof/ac1-checker-equal.txt`), `openspec validate` and the `grep` checks.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: 483 pass 0 fail, `Ran 483 tests across 4 files.`; read from `proof/plugin-test.txt` |
| 1.9 | `node scripts/test-suite.mjs --own-files` | pass: 15 `selected` lines (the change-loop-compozy-record, change-loop-compozy-triage, change-loop-compozy, change-state-stages, deliver-check-archive-summary, deliver-check-cli, flow-check, roadmap-board, test-suite tests selected by the panel files; git-seam, guard, test-tmp, unnumbered-adr-citations by `panel-fence-parity.test.mjs`; `panel-fence-parity.test.mjs` itself; test-map-skills by `scripts/test-map.json`); `suite: 15 files, 1310 tests, 1310 pass, 0 fail, 145.1s, concurrency 10`; read from `proof/own-files-selected.txt`. Note: a first run of this gate had 2 failures in `test-suite.test.mjs` because the new test was mapped under the `deliver-check.mjs` hub key; fixed by mapping it under `plugins/panel/` only, then green. A selective run, not a whole-suite pass |
| 1.9 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier) |
| 1.12 | `node --test plugins/openspec/hooks/panel-fence-parity.test.mjs` | pass: red 1 of 22 on a scratch copy with the `done` of row F1-0 raised by one (`panel-fence-parity F1-0 an opening of 0 spaces opens` fails, 21 pass), green 22 of 22 on the branch, 0 fail; read from `proof/parity-test.txt` |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `phases.ts` reads fences by the rule, and `readPhases` counts equal those of `parseTasks` of `deliver-check.mjs` on an unclosed fence, an indented fence (0 to 3 spaces), a closing line with text after it, and a backtick opening whose info string holds a backtick | `proof/ac1-checker-equal.txt` (re-run by the verifier at this head) has 22 lines, one per row of `FENCE_CASES`, and 22 read `equal` (F1-0 to F1-3, F6, F11, F14 and the new F17 among them; 0 `DIFFERS`). The standing test `plugins/openspec/hooks/panel-fence-parity.test.mjs` holds the 22 rows to the checker on every suite run: red 1 of 22 on an altered scratch row, green 22 of 22 on the branch (`proof/parity-test.txt`). `grep -c FENCE_RE plugins/panel/hooks/phases.ts` prints 0. The import probe (`proof/import-probe.txt`) reads `result: does not import`, so the panel's own delivery is the case table, with the Delivered line in `design.md` set to that (`grep -c 'phases parity' plugins/panel/hooks/phases.test.tsx` prints 0, `grep -c 'Delivered: pending' design.md` prints 0) | pass |
| AC-2 | `phases.test.tsx` holds one case per rule, each going red on the old reading | `grep -c "name: 'F" plugins/panel/hooks/fixtures/fences.ts` prints 22. `proof/red-on-base.txt` is unchanged from round 1: on the base `phases.ts` with a stub `fenceBlocks`, 21 `(fail) F...` rows plus the inverted `readPhases reads no line after a fence that never closes` case fail (`460 pass`, `22 fail`, `Ran 482 tests across 4 files.`). The F17 row was added after that run and is not in it | pass: red on the base as the plan expects for the 21 rows it had (21 F rows + 1 inverted case = 22 fail, 460 pass); F17 not run against the base |
| AC-3 | The `devkit-panel` spec states the new reading in the modified scenario, with no clause about the roadmap line | the scenario "Tasks inside a fenced block" in `specs/devkit-panel/spec.md` states the open rule, the close rule and that an unclosed fence runs to the end of the file; `grep -c 'until the roadmap line'` prints 0; `openspec validate panel-fence-reader --type change --strict` prints `Change 'panel-fence-reader' is valid` (run by the verifier at this head) | pass |
| AC-4 | `claude plugin test plugins/panel` passes | `proof/plugin-test.txt`: 483 pass, 0 fail, `Ran 483 tests across 4 files.` | pass |

No defect found. Outcome: verified.
