<!-- devkit-stage readiness result=passed attempt=23 commit=7a8a3785ca6201115bdb33cb339d784b09388681 -->
# Readiness review: helper-conductor (round 23, tasks 7.13 and 7.15, D-34 revised, D-35)

## Decision

- Status: APPROVED

Blockers: 0. `openspec validate helper-conductor --strict` is valid; `python3 scripts/check.py` prints `all checks passed`.

## Scope

correct. The delta adds defect 10 (a merged train releases the boarded holds of the changes it carried) and D-35 (a quoted settings value read to its unescaped closing quote). Proposal, design D-34 and D-35, the new delta `specs/delivery-train/spec.md`, tasks 7.13 and 7.15 (the AC-18 row lists both), `release.md` and the recipe agree. The ADR renumbering to `docs/adr/0041-helper-conductor.md` is consistent in tasks.md's header and in the file list.

## Claims checked against the code at HEAD (7a8a3785)

- D-35 reader: `plainValue` at `guard.mjs:93-101` ends a quoted value at `text.indexOf(quote, 1)` (`:97`); `unclosedQuote` at `:104-108` tests the same `indexOf` (`:107`); both are called at `:137` and `:141-142`. `flow-check.mjs:101-109` holds an identical copy with `indexOf` at `:105`, used at `:140`. Task 7.15's `grep -c "indexOf(quote, 1)"` check will reach 0 after the one-scan rewrite. `flow-check.mjs` already imports from `guard.mjs` (line 10), so the re-export adds no cycle.
- The K rows hold: the tests named exist (`delivery-train config:` 16 in `delivery-train-boarding.test.mjs`, `stage-roles flow settings: plainValue` at `flow-check.test.mjs:2062`, `conductor AC-22 live setting` at `guard.test.mjs:2167`, `change-budget AC-5 a quoted value` at `change-loop-remote-state.test.mjs:568`); their sample values hold no `\"`, `\\` or `''`.
- The delta modifies two requirements that exist on the base (`openspec/specs/delivery-train/spec.md:10` and `:27`) under their exact titles. Every D-35 outcome row has a scenario (escaped quotes whole, escaped quote at the end refused as unclosed, single-quoted `''`).
- D-34 / 7.13: `trainEndCmd` (`roadmap-loop.mjs:1887-1917`) sets `run.train.hold = null` for `merged` (`:1900`) and, per change, deletes a `boarded` hold only for the changes listed with `--change` (`:1911`), which a merged train never lists: the `boarded` holds stay, as design states. The fix (a deletion over every run file of `runFiles(start)`, `run-file.mjs:76`) is specified with its owner function, file and test. `bothOnTrain` and `mergeTrain` are in `delivery-train-after.test.mjs:591` and `:609`; the destination `delivery-train-fixtures.mjs` exists and its `scripts/test-map.json` key (`:720`) lacks the conductor test, which the task adds in the same commit, as CLAUDE.md requires. The three `conductor AC-18 train-end` tests exist at `roadmap-loop-conductor.test.mjs:937`, `:953`, `:969`; the two new tests do not exist yet, as expected.
- `release.md` carries the `devkit-openspec` line for D-35 with no version, CHANGELOG or ADR number set by a task; `decisions.md` is unnumbered.
- The two round-22 low findings are fixed in the revised files.

## Findings

No findings. The whole-way test of 7.13 (boarded, train-end merged, next tick claims the archive and retro) is specified end to end, with the red state at a named commit.

## Mandatory questions

1. Problem defined: yes. 2. Measurable: yes, named tests with red commits and grep counts. 3. Errors: yes (unclosed and escaped-quote refusal, `setting-unknown`). 4. Edges: yes (`''`, other backslashes kept, trailing comment). 5. Dependencies: yes (7.8 after 7.15, 7.9 after 7.15). 6. Contracts: yes (`quotedValue` returns `{ value, closed }`). 7. Divergent reading: not on the delta. 8. Implicit decisions: none found. 9. Tasks deliver the outcome: yes. 10. Discovered late: only what the whole suite in 7.8 shows.
