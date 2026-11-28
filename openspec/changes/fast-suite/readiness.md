<!-- devkit-stage readiness result=passed attempt=6 commit=a9b9415d14d9a00416b8e016d1a54ed3f2de2989 -->
# Readiness review: fast-suite (round 6)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 5 found one Mandatory gap (F-1). The revision at `a9b9415d` closes it. `openspec validate
fast-suite --strict` passes and `python3 scripts/check.py` passes. The tree is clean. No test file was run.

## 2. Scope validation
Classification: correct. Decisions 6 and 7 are bounded as before: S8 adds to `picked` only, two live-file
keys, the agent keys, and AC-2 and AC-5 restated as measured.

## 3. Proposal review
Clear. `release.md` reads (packs, `marketplace: minor`, a `##` title, a closed body). No task bumps a version,
edits a CHANGELOG or CI pin line, or numbers an ADR.

## 4. Design review
Re-derived against the code at `a9b9415d`:
- `test-suite.test.mjs`: `suite-speed AC-1 ... old command ran` at `:157` with `ran` of 29 names and
  `ran.length` checked at 29 (true). The `:1083` test with its local `stem()` (exactly-one check), the `readers`
  table, the `dropped` table (`:1109-1114`) and the two "keeps its own test" assertions at `:1118-1119` (true).
  `KEPT_HUB_READERS` at `:1125-1139`, `suiteStem` at `:1142`, `hubLinkProblems` at `:1149`, the AC-3 and AC-4
  loop at `:1171-1177` (true).
- The stem grep of D-9 ("Stem-resolved pins") returns only `test-suite.test.mjs` hits. D-9 now has a row for
  each: `:1083`, `:1171-1177` with `KEPT_HUB_READERS`, and `:157`. Each gives the edit for task 2.6 (a literal
  part list, or `SPLIT_PARTS`) and for task 3.4 (the kept rows of `proof/hub-classes.txt`). Names are kept and
  no test is dropped.
- The D-12 and D-13 claims checked in round 5 are unchanged and still true.

## 5. Specs review
No capability behaviour changes in this revision. The three deltas still cover the stage text and the content
rule. No finding.

## 6. Tasks review
Ordered and executable. Task 2.6 names `SPLIT_PARTS`, the `:157` and `:1083` edits and `KEPT_HUB_READERS`, and
reruns the stem grep. Its check carries the name pattern for `suite-speed AC-1` and `test-map-hub-links`. Task
3.4 edits both `KEPT_HUB_READERS` lists and checks `^(fast-suite AC-8|test-map-hub-links)`. A split part that
does not reach a hub stops the task before an assertion is loosened. Every AC id appears in a task.

## 7. Omission detection
No open gap. A phase 2 or 3 gate no longer goes red on an unplanned assertion edit.

## 8. Execution risks (top 5 failures)
1. AC-3 not met: `change-loop.mjs` has many direct readers and S8 adds scanner time. Task 2.7 reports to the
   coordinator (F-1 below).
2. The whole-suite floor stays above 300 s. This is accepted and recorded as measured (decision 7).
3. The `scanned` predicate misreads a path. T-17 to T-20 guard it.
4. The repository template in `gitRepo` changes what a test sees. The whole run of 2.5 shows it.
5. A split part reaches a hub the map does not link. Task 2.6 stops and reports.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)

**F-1. Medium, Fix during implementation.** `proposal.md:105` (AC-3) and `tasks.md` 3.9 and 3.11. AC-3 keeps
its 120 s bound and 3.9 asserts at or under 120.0 s, with no path for a probe above it. Task 2.7 already
sends that case to the coordinator, who can restate AC-3 as decision 7 did for AC-2. No edit is needed before
implementation.

**F-2. Low, Nice to have.** Some cited line numbers drifted after tasks 1.4 and 1.6 (for example
`suite-speed AC-8` is at `test-suite.test.mjs:532`). Tasks name the tests as well, so no one is misled.

## 11. Explicitly out of scope
The CI runner's speed, declaring `devkit.tests.unit` here, and running the gate parts (the caller's).

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes: measured seconds, the floor, 180 s and 120 s bounds, same sorted test names.
3. Error behaviours defined? Yes (stop points, map faults, fail-safe content rule).
4. Edge cases covered? Yes, the stem-resolved tests included.
5. Dependencies clear? Yes: `test-map-hub-links` archived before phase 3, checked by 3.1.
6. Contracts defined? Yes.
7. Can two developers interpret this differently? Not on a material point.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes, as measured; AC-3 may need a restatement (F-1).
10. Discovered too late? Whether `change-loop.mjs` reaches 120 s, found at task 2.7 with a stop.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? AC-3 may need the coordinator's restatement at 2.7.
