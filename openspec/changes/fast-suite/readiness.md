<!-- devkit-stage readiness result=passed attempt=7 commit=d319e9ade4d97db83ead671e65251dbc6fd2b005 -->
# Readiness review: fast-suite (round 7)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 6 approved the plan at `a9b9415d`. Since then the plan changed for coordinator decision 8 (the direct
tier, phase 3 only: D-14, D-15, D-16, tasks 3.7 to 3.10, ADR decision 5). This round reviews that delta.
`openspec validate fast-suite --strict` passes and `python3 scripts/check.py` passes. The tree is clean. No
test file was run.

## 2. Scope validation
Classification: correct. Decision 8 sits inside AC-3 and AC-8 as the coordinator wrote it. The tier is a
modifier of the one command, it narrows only where a hand-written `direct` entry exists, and every other
path keeps the full selection (D-R4). This change's own gates (1.8, 2.9, 3.15) keep the full `--own-files`.

## 3. Proposal review
Clear. The "Why" now carries the probe (41 of 68 files, 1047.2 s; 53 files, 1314.5 s), and AC-3 and AC-8 are
restated on the direct tier with a 300 s stop rule. `release.md` still reads and now names the direct tier. No
task bumps a version, edits a CHANGELOG or CI pin, or numbers an ADR. `decisions.md` lists both records
unnumbered, and `docs/adr/fast-suite.md` decision 5 records the tier.

## 4. Design review
Re-derived against the code and files at `d319e9ad`:
- `scripts/test-suite.mjs`: `selectTests({ own, map, suite, exists, uses })` at `:115` with S1 to S4 as D-14
  describes; `MAP_KEYS` is `['slow','shared','files']` at `:187`; `mapProblems` at `:226`; `parseArgs` at
  `:295`; `selectOwn` at `:521` and `selectionLines` at `:536`; `USAGE` at `:37`. Each is a place task 3.7 edits.
  `test-map.json` has no `direct` key yet, as 3.7 says.
- D-15 table: I checked every stem it names. All 52 files exist under `plugins/openspec/hooks/`, each is in its
  script's current `files` list (so M8 holds today), and all 14 hook scripts with tests have a row. The two
  unplaced test files are `test-suite.test.mjs` and `test-tmp.test.mjs`, which D-15 declares as scanners.
  `run-file.mjs` and `test-tmp.mjs` have no direct key, as written.
- Only `scripts/test-suite.mjs` and its test read `test-map.json`, so a fifth key breaks no other reader.
- D-16 anchors check out: `CLAUDE.md:52`, `CONTRIBUTING.md:44`, `ci.yml:28`, the `Gates:` and `Test command:`
  lines of `openspec/config.yaml`, `ship-change/SKILL.md:56`, `devkit/SKILL.md:115`, the template's
  `Test command:` line, the schemas' `N.9 Gate` text and `pr-verifier.md:57` (one row per `&&` part).
- The existing `T-24` name belongs to `selective-tests-by-map-2 AC-1`. The new T-24 to T-31 carry the
  `fast-suite AC-3` or `AC-8` prefix, so the names do not collide.

## 5. Specs review
No finding. The three deltas cover the stage text and the content rule. The direct tier is repository tooling,
as the runner's pace and the map already were in earlier rounds, and it carries its own tests (T-24 to T-33).

## 6. Tasks review
Ordered by dependency: 3.7 (code and tests), 3.8 (entries and their proof), 3.9 (probe and stop rule), 3.10
(texts, with D and E from 3.9), 3.11 (selections), 3.12, 3.13, 3.14, 3.15. Each task names its check and its
stop point. Every AC id appears in a task. The 300 s stop is the same in AC-3, D-10, 3.9 and 3.13. The tasks
renumbering note at the top matches the list.

## 7. Omission detection
No open gap. A direct entry missing from the table, a hub narrowing that drops a direct test, and a test that
pins a changed text each have a stop in a task (3.4, 3.7, 3.8, 3.10).

## 8. Execution risks (top 5 failures)
1. The direct tier for `change-loop.mjs` (13 tests plus the three scanners) may still exceed 120 s. 3.9 writes
   it as measured and stops above 300 s.
2. A hand-written entry narrows a gate and misses a reader. The evidence gate and the train keep the full
   selection (D-R5, ADR consequences).
3. Task 3.4's hub narrowing drops a test a direct entry names. 3.8 stops and reports the pair.
4. A test pins a text that 3.10 edits. The grep in 3.10 and in 3.7 adds a D-9 row before an edit.
5. Whole-suite floor stays above 300 s, accepted and recorded as measured (decision 7).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)

**F-1. Low, Nice to have.** Cited line numbers in `tasks.md` and `design.md` (`docs/openspec-flow.md:347`, test
line numbers) drift as earlier tasks edit those files. Tasks name the tests and sentences as well, so no one is
misled. The round 6 finding F-1 (AC-3 with no path above 120 s) is closed by decision 8.

## 11. Explicitly out of scope
The CI runner's speed, declaring `devkit.tests.unit` here, running the gate parts (the caller's), and moving
this change's own gates to the direct tier.

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes: the direct and evidence-gate seconds, the 120 s and 300 s bounds, the floor.
3. Error behaviours defined? Yes (`--direct` refusals, M7 and M8 faults, whole-suite fallbacks, stop rules).
4. Edge cases covered? Yes (folder keys, shared helpers, no entry, train branch, unreadable git).
5. Dependencies clear? Yes, as in round 6.
6. Contracts defined? Yes (flag, map key, rules D-R1 to D-R5).
7. Can two developers interpret this differently? Not on a material point.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes, as measured.
10. Discovered too late? Whether the direct tier reaches 120 s, found at 3.9 with a stop.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? The direct figure above 120 s, reported as measured or sent to the coordinator.
