<!-- devkit-stage evidence result=passed attempt=1 commit=5acde164386d8acd449a24177ec3aa33617b2573 -->
Commit: 5acde164386d8acd449a24177ec3aa33617b2573
# Evidence

Train head: not run yet. The coordinator merges `origin/main` first and then asks for the `trainHead` run; its `train head` row is added to the Gates table after that run (no row exists now).

Note on the gate runs: `proof/gate-1.txt` ran at `1172e11a`, `proof/gate-2.txt` and `proof/gate-2-panel.txt` at `928083df`; the commits after it (`4ffbe949` merge of `origin/main`, `5acde164` merge check) changed no file of this change (conductor, merge-check green). The short parts were re-run at `5acde164` in this verification (`proof/verify-run.txt`).

### Gates

| Gate | Command | Result |
|---|---|---|
| phase 1 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files --direct` | pass: `--concurrency=3`; 32 `selected` lines in `proof/gate-1.txt`; suite: 32 files, 2497 tests, 2497 pass, 0 fail, 504.4s, concurrency 3; exit 0 |
| phase 1 | `python3 scripts/check.py` | pass: exit 0 at `5acde164` (`proof/verify-run.txt`) |
| phase 2 | `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel` | pass: 440 pass, 0 fail, Ran 440 tests across 3 files; `proof/gate-2-panel.txt`; exit 0 |
| phase 2 | `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --own-files` | pass: `--concurrency=3`; 60 `selected` lines in `proof/gate-2.txt`; suite: 60 files, 4117 tests, 4117 pass, 0 fail, 1120.8s, concurrency 3; exit 0 |
| phase 2 | `python3 scripts/check.py` | pass: exit 0 at `5acde164` (`proof/verify-run.txt`) |
| phase 2 | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at `5acde164` (`proof/verify-run.txt`) |
| phase 2 | `claude plugin validate .` | pass: Validation passed, exit 0 at `5acde164`, run with the desktop app's binary (`proof/verify-run.txt`) |

Red runs (expected to fail, no gate): `proof/red-1.txt` (5 files, 661 tests, 633 pass, 28 fail, exit 1) before the `change-loop.mjs` and `flow-check.mjs` edits; `proof/red-2.txt` (panel, 58 fail, exit 1) before the panel edits. Scope: `proof/scope.txt`.

| Criterion | Text | Proof | Result |
|---|---|---|---|
| AC-1 | `state --change <id>` prints `stageResults` with one entry per id of `stages`, in order, with `state`, `result` and `attempt` equal to `flow-check --json`'s | Ran `change-loop.mjs state --change change-state-stage-results --lang en` and `flow-check.mjs ... --json --lang en` at `5acde164`: stages=10, stageResults=10, same ids in the same order, 0 mismatches of state, result, attempt (also reasonCode, file, role, skills) (`proof/verify-run.txt`); the earlier run in `proof/real-run-state.txt` read "10 of 10 equal"; tests `change-state-stages.test.mjs` "AC-1 stageResults" (3 tests) are in `proof/gate-1.txt`'s 2497 passing tests; red before the edit in `proof/red-1.txt` | pass |
| AC-2 | with `--lang pt-BR` and `--lang en` each entry's `title` and `reason` are in that language | Same two commands with `--lang pt-BR`: 10 entries, 0 mismatches against flow-check's `titleText` and `reasonText`; title "Requisitos (grill)" and reason "passou" in pt-BR, "Requirements (grill)" and "passed" in en (`proof/verify-run.txt`); `proof/real-run-capture.txt` holds two back-to-back pt-BR runs with `cmp` no difference; test "AC-2 stageResults" in `change-state-stages.test.mjs` passes in gate 1. Note: `flow-check --json` keeps `title`/`reason` in English and puts the `--lang` text in `titleText`/`reasonText`; the entry's `title`/`reason` equal those | pass |
| AC-3 | an archived change, a change with no flow and a previous-script change print `stageResults: null` | `proof/real-run-state.txt`: `state --change coordination-panels` (archived) prints `"stages": null "stageResults": null`; test "AC-3 stageResults: stageResults is null for an archived change, a start with no folder and a previous-script change" (one test, the three variants) passes in gate 1 (`proof/gate-1.txt`, suite 0 fail) | pass |
| AC-4 | the JSON board's in-progress rows and `next` print no `stageResults`, byte-identical to before | Ran `roadmap-loop.mjs status --board --lang en` at `5acde164`: exit 0, `grep -c stageResults` 0, top-level keys version,roadmaps,invalid; `change-loop.mjs next --change ... --lang en | grep -c stageResults` 0 (`proof/verify-run.txt`); `proof/real-run-board.txt`: base-pack run against branch run back to back, `cmp` no output (identical), grep 0 (a first pair differed at a row of another change, and two base runs differed at the same place, recorded there); tests "AC-4 stageResults: next prints no stageResults key" and B1, B2 pass in gate 1 | pass |
| AC-5 | a refresh of the change panel runs no `flow-check`, and draws the same stage dots, Now box, agents and documents from the state entry | `plugin test plugins/panel`: 440 pass, 0 fail (`proof/gate-2-panel.txt`), including `panel.test.tsx` "AC-5 no flow-check on open, Refresh, a turn's end and the timer, and the change panel draws the stage rows, Now box, agents and documents of its state's results" and "D-4 proposal.md only for the change the change panel shows, and flow-check for none"; `grep flow-check` finds no mention in `reads.ts`, `register.tsx` or `change-panel.ts`; red before the edit in `proof/red-2.txt` (58 fail) | pass |
| AC-6 | a state entry with no `stageResults` draws without error and with no stage results; no `flow-check` is run | `plugin test plugins/panel` (`proof/gate-2-panel.txt`, 0 fail): `panel.test.tsx` "AC-6 an older devkit-openspec's state with no stageResults draws the change panel by position, with no error line and no flow-check" and `screens.test.tsx` "AC-6 a state with no stageResults draws its rows by position, no agent, no document, no error line, in both languages"; `model.test.tsx` "parseState reads stageResults missing, null, a string, a number or an object as null" | pass |
| AC-7 | a real run of `state --change <id>` on a real change and the pane's model drawing that output give the dots of the same change | State and flow-check of this change compared at `5acde164` in both languages, 0 mismatches (`proof/verify-run.txt`); `proof/real-run-capture.txt` (state output captured, fixture `fixtures/real-run.ts`); `screens.test.tsx` "AC-7 the real state of change-state-stage-results draws the dots flow-check gives for it" passes in `plugin test plugins/panel` (`proof/gate-2-panel.txt`). No live look at the pane in a session: the plan makes it the next panel change's dogfood | pass |

### Defects

None found by this run. Observation, not a defect: `flow-check --json` prints `title` and `reason` in English whatever `--lang` says; the localized text is `titleText` and `reasonText`, which is what `stageResults` carries as `title` and `reason`.
