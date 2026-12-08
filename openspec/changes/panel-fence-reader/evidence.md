<!-- devkit-stage evidence result=passed attempt=1 commit=bd967438ea6cd209da8aae33ac0546fcfd31c23b -->
Commit: bd967438ea6cd209da8aae33ac0546fcfd31c23b

# Evidence

Change: `panel-fence-reader` · Date: 2026-12-08 · Gate base: `origin/main` merged at `ae7a7fb2`; HEAD at gate time was `1b55aad5` plus proof commits (verified here at `bd967438`).

The gate runs were made by the conducting session under its suite slot; the verifier ran no suite and no test file and read the lines below from the files under `proof/`. The verifier itself ran `python3 scripts/check.py`, `openspec validate` and the `grep` checks.

## Verification

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.9 | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: 482 pass 0 fail, `Ran 482 tests across 4 files.`; read from `proof/plugin-test.txt` |
| 1.9 | `node scripts/test-suite.mjs --own-files` | pass: 9 `selected` lines (change-loop-compozy-record, change-loop-compozy-triage, change-loop-compozy, change-state-stages, deliver-check-archive-summary, deliver-check-cli, flow-check, roadmap-board, test-suite, each `.test.mjs` under `plugins/openspec/hooks/`, each by `plugins/panel/hooks/fixtures/fences.ts`, `model.test.tsx`, `phases.test.tsx`, `phases.ts`); `suite: 9 files, 982 tests, 982 pass, 0 fail, 142.6s, concurrency 10`; read from `proof/own-files-selected.txt`. A selective run, not a whole-suite pass |
| 1.9 | `python3 scripts/check.py` | pass: `all checks passed` (run by the verifier) |

### Acceptance criteria

| Id | Criterion | What was observed | Result |
|---|---|---|---|
| AC-1 | `phases.ts` reads fences by the rule, and `readPhases` counts equal those of `parseTasks` of `deliver-check.mjs` on an unclosed fence, an indented fence (0 to 3 spaces), a closing line with text after it, and a backtick opening whose info string holds a backtick | `proof/ac1-checker-equal.txt` has 21 lines, one per row of `FENCE_CASES`, and 21 read `equal` (F1-0 to F1-3, F6, F11, F14 among them; 0 lines otherwise). `grep -c FENCE_RE plugins/panel/hooks/phases.ts` prints 0. The import probe (`proof/import-probe.txt`) reads `result: does not import: the import is outside the plugin's folder`, so the delivery is the case table alone, with the Delivered line in `design.md` set to that (`grep -c 'phases parity' plugins/panel/hooks/phases.test.tsx` prints 0) | pass |
| AC-2 | `phases.test.tsx` holds one case per rule, each going red on the old reading | `grep -c "name: 'F" plugins/panel/hooks/fixtures/fences.ts` prints 21. `proof/red-on-base.txt`: on the base `phases.ts` with a stub `fenceBlocks`, 21 `(fail) F...` rows plus the inverted `readPhases reads no line after a fence that never closes` case fail, `460 pass`, `22 fail`, `Ran 482 tests across 4 files.` | pass: red on the base as the plan expects (21 F rows + 1 inverted case = 22 fail, 460 pass) |
| AC-3 | The `devkit-panel` spec states the new reading in the modified scenario, with no clause about the roadmap line | the scenario "Tasks inside a fenced block" in `specs/devkit-panel/spec.md` states the open rule (0 to 3 spaces, 3 or more backticks or tildes, backtick info string with a backtick opens nothing), the close rule (run at least as long, only spaces or tabs after), and that an unclosed fence runs to the end of the file; `grep -c 'until the roadmap line'` prints 0; `openspec validate panel-fence-reader --type change --strict` prints `Change 'panel-fence-reader' is valid` (run by the verifier) | pass |
| AC-4 | `claude plugin test plugins/panel` passes | `proof/plugin-test.txt`: 482 pass, 0 fail, `Ran 482 tests across 4 files.` | pass |

No defect found. Outcome: verified.
