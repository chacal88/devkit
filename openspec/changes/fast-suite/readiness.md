<!-- devkit-stage readiness result=failed attempt=5 commit=cabd4029e64a8971386b65639ca284c3f04f01e0 -->
# Readiness review: fast-suite (round 5)

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, not until the one Mandatory finding below is fixed

Round 4 approved the plan at `cd0bdb02`. The working tree now carries the revision for coordinator
decisions 6 and 7 (D-12, D-13, L2 in `gitRepo`, AC-2 and AC-5 restated as measured, phase 3 re-planned),
uncommitted, on top of `cabd4029`. This round reviews that revision and re-checks its claims against the
code. `openspec validate fast-suite --strict` passes and `python3 scripts/check.py` passes. The plan is
mostly coherent and the path is clear; one gap would turn a phase gate red and leave the implementer to
choose which assertion to edit.

## 2. Scope validation
Classification: correct. Decision 6 (scanners, live files) and decision 7 (restated AC-2 and AC-5, agent
files) are in `requirements.md:42-43`, listed in `proposal.md:64-79` and bounded: S8 adds to `picked`
only, the live-file exception names two keys, and the agent keys are the only other map edit. The
"5 minutes not reachable" statement is carried the same way in the proposal, `docs/adr/fast-suite.md`,
D-1, D-7, the risks and task 3.10.

## 3. Proposal review
Clear. Non-goals are tight and now say why 5 minutes is out. Impact lists every surface of D-12 and
D-13. `release.md` reads (packs, `marketplace: minor`, a `##` title, a closed body); no task bumps a
version, edits a CHANGELOG or CI pin line, or numbers an ADR; `decisions.md` lists the two records
unnumbered.

## 4. Design review
Claims re-derived against the code:
- `scripts/test-suite.mjs`: `MAP_KEYS` is `['slow','shared','files']` at `:187`; the unknown-key message at
  `:230`; `selectTests` at `:115` with first-match rules S1 to S7 at `:124-141`, so "S8 after the chain,
  whatever rule it took" fits (S2 deleted-test branch included); the `--own-files` call at `:532` passes
  `{ slow: [], shared: {}, files: {}, ...map }`. `TEST_FILE` (`:33`) and `FIXTURES_FILE` (`:34`) are the
  two predicates `scanned` uses. True.
- The three scanners: `rawTempCalls` at `test-tmp.test.mjs:136-138`, `testImports(REPO_ROOT)` at
  `test-suite.test.mjs:315`, `testFilesUnder` at `guard.test.mjs:1264-1292`. True.
- `gitRepo()` at `test-fixtures.mjs:39-49` runs `git(root, 'init', ...)` once (`:41`); the only other
  `'init'` is the bare origin at `:364`, so task 2.4's `grep -c "git(root, 'init'"` can print 0. Module-level
  `tmpFolder` is allowed (`test-tmp.mjs:22` records it under `NO_TEST`, swept on exit), as CONTRIBUTING
  says. True. 22 files mention `gitRepo(`; 13 test files call `fakeGh()`. True.
- Agent files: 19 on the branch; 11 exact keys on the branch, `plan-readiness-reviewer.md` keyed only on
  `origin/main`; the other 7 have no key. True.
- Live readers of the roadmap and the config: the design's list is incomplete (the grep also hits
  `change-loop-compozy.test.mjs:368,382,1124,1138`, `change-loop.test.mjs:3293` and
  `change-loop-remote-state.test.mjs:1727`), but D-13 and task 3.6 say the re-run grep replaces the list
  and T-22 reads `proof/live-readers.txt`. Not a finding.
- `levers.txt` figures (721.9 s, 6336.6 s, 634 s, 453 s, 17 files above 180 s) match the proof file.

## 5. Specs review
No behaviour of a capability spec changes with this revision (S8, the `scanners` key, the map keys and
the fixtures are repository tooling, as the proposal states). The three deltas are unchanged and still
cover the stage text and the content rule. No finding.

## 6. Tasks review
Ordered, executable, with commands and expected output; tasks 2.4 to 3.11 name files, tests (T-17 to
T-23), proofs and stop points. See finding F-1.

## 7. Omission detection
F-1 is the only gap. The "AC-3 may not be met" risk is stated, has a measuring task (2.7, 3.9) and a stop
that reports to the coordinator, so the implementer does not guess (see F-2).

## 8. Execution risks (top 5 failures)
1. Task 3.4 edits the hub keys and the gate goes red on the two exact-reader tests (F-1).
2. Task 2.6 splits `deliver-check.test.mjs` or `change-loop.test.mjs` and the stem-based assertions of
   `test-suite.test.mjs` throw `names 0 suite test files` (F-1).
3. AC-3 is not met: `change-loop.mjs` keeps 23 direct readers, several of them slow (`change-loop.test.mjs`
   474.7 s alone in `levers.txt`), and S8 adds about 60 s of scanners; the plan reports it to the
   coordinator at 2.7 (F-2).
4. The `scanned` predicate misreads a path (guarded by T-17 to T-20).
5. The repository template changes what a test sees (the caller whole run of 2.5 shows it).

## 9. Mandatory fixes before implementation

**F-1. High, Mandatory before implementation.** `design.md:463-492` (D-9, "Pinned rules"), `tasks.md`
tasks 2.6 and 3.4. The table of tests that pin what the plan changes lacks the tests that pin the hub
keys by name:
- `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs to exactly its kept
  readers` and `... AC-4 ... deliver-check.mjs ...` (`test-suite.test.mjs:1172-1176`, the loop over
  `KEPT_HUB_READERS` at `:1125-1141` and `hubLinkProblems` at `:1149`). They compare each of those two
  hub lists to an exact set, reporting `extra` and `missing`. D-8 and task 3.4 narrow both keys, so these
  two tests go red at the 3.4 check (`--test-name-pattern="^(fast-suite AC-8|test-map-hub-links)"`), and
  nothing says whether `KEPT_HUB_READERS` is edited to the new lists or the tests are dropped. That is the
  replaced rule of `test-map-hub-links` D-4, named in `proposal.md:171-173`, but the plan edits only
  `:1083` for it.
- The same file's `dropped` and `readers` tables in `:1083` (`:1095-1121`) and `KEPT_HUB_READERS` resolve
  tests by file stem through `stem()` and `suiteStem()`, which fail with `names 0 suite test files` when
  the stem names a file that task 2.6 split (`deliver-check`, `change-loop`, `conduct-check` and
  `flow-check` stems are used). D-6 edits the map for a split but not these stems.

Why it matters: the phase 2 gate (2.9) and the phase 3 check (3.4) go red on an unplanned edit of an
assertion, and two developers would fix it differently (loosen the check, or rewrite the lists), which
the project rule on existing tests and `openspec/config.yaml` ("every test that asserts it is a row of the
plan's test table") forbids leaving implicit. Smallest correction: add to D-9's table one row for each of
the two exact-reader tests (invariant, layer, suite, "`KEPT_HUB_READERS` becomes the lists of
`proof/hub-classes.txt` for the two hubs; name kept") and one row for the stem-resolved assertions of
`:1083` and `:1172` under a split (the stems become the part names the proof lists, or the helper
resolves a stem to its parts); name them in tasks 2.6 and 3.4 and add the same two names to the 2.6
check, and grep `*.test.mjs` for other `suiteStem` and `stem(` users before the split.

## 10. Optional improvements (within scope)

**F-2. Medium, Fix during implementation.** `proposal.md:105` (AC-3) and `design.md:747-751`. AC-3
keeps its 120 s bound while AC-2 and AC-5 were restated as measured. The plan itself rates "AC-3 not met"
HIGH x HIGH and gives the stop in 2.7, but 3.9 and 3.11 assert at or under 120.0 s without a path when
the probe is above it. The coordinator can restate AC-3 the way decision 7 restated AC-2; the stop
already sends it there. No edit needed before implementation.

**F-3. Low, Nice to have.** Several cited line numbers have drifted from the working tree after tasks
1.4 and 1.6 (`change-loop-compozy.test.mjs:702` is now the edited text; `suite-speed AC-8` is at
`test-suite.test.mjs:532`, not `:531`). Tasks name tests by name as well, so no implementer is misled.

## 11. Explicitly out of scope
- The CI runner's speed, the `docs/openspec-flow.md` sentence on the merged ref, declaring
  `devkit.tests.unit` here, and editing W2 to W4 waits.
- Running the gate parts: the plan marks the whole runs as the caller's; this review ran no test file.

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes: measured seconds with the floor, 180 s and 120 s per file or part, same sorted
   names, a proof row per search hit and per selection probe.
3. Error behaviours defined? Yes (fail-safe content rule, stop points, map faults M1/M2/M6/M7).
4. Edge cases covered? Yes for S8 (T-17 to T-21) and the agent keys; not for the stem-based tests (F-1).
5. Dependencies clear? Yes: `test-map-hub-links` archived before phase 3, checked by 3.1.
6. Contracts defined? Yes.
7. Can two developers interpret this differently? Only on F-1.
8. Implicit decisions? One: how the two exact-reader tests follow the narrowed keys and the splits (F-1).
9. Do the tasks deliver the outcome? Yes, as measured; AC-3 may need a restatement (F-2).
10. Discovered too late? The red hub-reader tests at task 3.4 (F-1) and whether `change-loop.mjs` can reach
    120 s (task 2.7).

## 13. Final conclusion
- Can we start? Not yet.
- What must be fixed? F-1: add the exact-reader and stem-resolved tests to D-9 and tasks 2.6 and 3.4.
- Main risk if ignored? A red phase gate and a silently edited assertion in `test-suite.test.mjs`.
