<!-- devkit-stage readiness result=passed attempt=4 commit=cd0bdb02b0a481586672a52e087638e41b228f21 -->
# Readiness review: fast-suite (round 4)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 3 approved the plan at `224471fc`. The working tree now adds coordinator decision 5 (D-11, task 1.7,
the old gate renumbered 1.8) on top of `cd0bdb02`. This round reviews that addition and re-checks it
against the code. No blocker.

## 2. Scope validation
Classification: correct. The addition is justified by `requirements.md:41` (decision 5), listed in
`proposal.md:45-50` and the impact list, and bounded: only the waits of two tests change, no test is
added, renamed or removed, and W2 to W4 hits are listed and kept (`design.md` D-11, "Alternatives
rejected").

## 3. Proposal review
`openspec validate fast-suite --strict` passes; `python3 scripts/check.py` passes. `release.md` still reads
and no task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR. AC-4's statement
(`proposal.md:71`) names the runner only; `proposal.md:77-78` and `tasks.md:38` attach the fixed-waits
search to AC-4 and name the evidence row, so the criterion is covered by a stated proof.

## 4. Design review
D-11's claims re-derived against the code:
- `conduct-check.test.mjs:1049` is the named `--watch` test; its flip half passes `watch: 0.05` (`:1051`)
  and asserts `res.watch.minutes === 0.05` (`:1053`); the timeout half uses `watch: 0.01` (`:1057`) and the
  `Date.now() - started < 20000` bound (`:1059`). True.
- `:1320` is the single-change test; `:1322` passes `watch: 0.05`, `:1328` the `0.01` half. True. A grep of
  the file finds no other `watch: 0.05`, so the two W1 rows match the file.
- `waitingOnChecks(flipAt)` is at `:1036`, `watchEnv` at `:1047` with `DEVKIT_POLL_SECONDS: '0'`. True.
- `conduct-check.mjs:792` is `const deadline = Date.now() + watch * 60000` (wall clock), the loop at `:794`.
  True; so a signalling fixture could not stop the deadline passing first, and the rejection of that
  alternative holds.
- `--watch=1` is used by `deliver-check-cli.test.mjs` and `deliver-check-archive.test.mjs` as D-11 says.
- `grep -c "^test(" conduct-check.test.mjs` prints 124, the count task 1.7 pins.
No unverified claim.

## 5. Specs review
No behaviour of a shipped capability changes (test-only edit), so no delta is needed and none is missing.
Earlier D-4 scenarios are unchanged. No finding.

## 6. Tasks review
Task 1.7 is executable: it says which constant, which two tests, which lines stay, how a new W1 hit is
handled, the proof file, and four checks (a named-pattern run of the file, a diff with no `test(` line
changed, the count 124, the proof row count) plus `check.py`. Numbering is consistent: the gate is 1.8, and
the AC table (`tasks.md:35-40`), `design.md:431,436,466,479,530,538,569,585,622` and `proposal.md:46,78`
use the new ids; no stale "1.7 gate" reference remains. The task adds no file, so `test-map.json` needs no
edit, as D-11 states. The named-pattern run is long-running test work for the implementer, not a gate this
review runs (a test hold is in force).

## 7. Omission detection
No finding. Wait classes W1 to W4 have a rule for a hit outside the table, and a `load-sensitive` W4 row
goes to the coordinator (`design.md:538,622`).

## 8. Execution risks (top 5 failures)
1. The cap projects about 820 s unless the work falls by more than 60%, so AC-2 can miss. Prevention:
   tasks 2.1 to 2.3 profile first and stop to report.
2. `FLIP_CAP` of one minute still runs out under an extreme load. Prevention: the plan reports it to the
   coordinator rather than raising it again (`design.md` risks).
3. The bash fake `gh` drifts from the Node one. Prevention: the Node fallback and the 13 `fakeGh()` files.
4. `contentTouched` misreads a rename or a hand-resolved merge. Prevention: the fail-safe list and T-9 to T-12.
5. A sibling merges a map or fixture edit first. Prevention: the base-merge rule in CLAUDE.md.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
No findings.

## 11. Explicitly out of scope
- The CI runner's speed, the `docs/openspec-flow.md` sentence on the merged ref, declaring
  `devkit.tests.unit` here, and editing W2 to W4 waits.

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes: 300 s, 120 s, 180 s per file, same sorted test names, a proof row per search hit.
3. Error behaviours defined? Yes.
4. Edge cases covered? Yes, including a W1 hit missing from D-11's table.
5. Dependencies clear? Yes: phase 3 waits for `test-map-hub-links`, task 3.1 checks it.
6. Contracts defined? Yes.
7. Can two developers interpret this differently? Little.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes, subject to the measures.
10. Discovered too late? Whether L1 and L2 reach 300 s (task 2.3 measures first); whether the search finds a load-sensitive W4 timer.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing.
- Main risk if ignored? AC-2 misses the 300 s target; the plan already stops to report in task 2.3.
