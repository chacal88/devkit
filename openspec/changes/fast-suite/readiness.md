<!-- devkit-stage readiness result=passed attempt=8 commit=171d5cec16a4fbafe33e95f7c8b3a7d1d5adaaff -->
# Readiness review: fast-suite (round 8)

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 7 approved the plan at `d319e9ad`. Since then the plan changed for coordinator decision 9
(`requirements.md` item 9): AC-8 is restated as measured with the kept counts, the exit check of task 3.11
records counts instead of stopping on more than half, and the ADR carries the sentences. Phase 1, tasks 2.1 to
2.9 and 3.1 to 3.3 are implemented and out of this review's scope except for their proof files.
`openspec validate fast-suite --strict` passes and `python3 scripts/check.py` passes. The tree is clean. No
test file was run.

## 2. Scope validation
Classification: correct. Decision 9 narrows no behaviour: it changes what AC-8 promises (counts as measured,
not "no longer most of the suite") and what task 3.11 does with a count above half (record it). The map
narrowing, the direct tier and the stop rules (300 s) are as in round 7.

## 3. Proposal review
Clear. The "Why" adds the task 3.3 result; the AC-8 line states the six counts and says the direct tier, not
the map, brings a phase gate down; the ADR paragraph (`proposal.md:199`) lists the new record sentences.
`release.md` still reads and now says four of the six hub keys still list more than half the suite. No task
bumps a version, edits a CHANGELOG or CI pin, or numbers an ADR; `decisions.md` lists the records unnumbered.

## 4. Design review
Re-derived the counts the plan states against `proof/hub-classes.txt` (committed at `663f9d22`, counts text
at `171d5cec`): the `-> N kept of M` lines read 40 of 42 (`change-loop.mjs`, line 48), 53 of 53
(`deliver-check.mjs`, 105), 52 of 55 (`guard.mjs`, 164), 38 of 55 (`flow-check.mjs`, 223), 4 of 55
(`train-loop.mjs`, 282) and 29 of 56 (`conduct-check.mjs`, 342). They equal the 40, 53, 52, 38, 4 and 29 that
`proposal.md`, `design.md` (Context, D-8, risks), `tasks.md` 3.11, `release.md` and `docs/adr/fast-suite.md`
(Context bullet, decision 5, a new Negative consequence) state. Four of the six exceed 35 of 70, which is
what "above half" says. D-8 (`design.md:481-486`) has no stop on a count above half and keeps a stop for a
count that differs from the kept rows; the two do not conflict. D-7 lists the record's sentences, and the ADR
holds them. No stale "at most half" or "no longer selects most of the suite" assertion remains in the
proposal, design, tasks, specs or ADR (grep), and design.md:431 says the record states none.

## 5. Specs review
No finding. The three deltas do not mention AC-8 or the hub counts; they cover the stage text and the content
rule. T-15 (`design.md:514`) asserts the kept and dropped tests, not a count, so the restated AC-8 needs no
new test; the counts are checked by task 3.11 against the committed classes.

## 6. Tasks review
No task is added or renumbered. 3.4 (map edit) still precedes 3.11. 3.11's check is concrete: each hub count
equals its kept rows of `hub-classes.txt`, recorded as measured, the file opens with the six counts, and the
verifier's `evidence.md` row of AC-8 says the same. 3.2 and 3.3 are ticked and their proof files exist.

## 7. Omission detection
No open gap. A count differing from the classes has a stop (3.11); a count above half has a record, not a
stop (decision 9).

## 8. Execution risks (top 5 failures)
1. The direct tier for `change-loop.mjs` may exceed 120 s; 3.9 records it and stops above 300 s.
2. A reader of AC-8 expects "at most half" from the old wording. Prevention: the proposal, the ADR and the
   evidence row all say four of six stay above half.
3. The full selection at the evidence gate runs 40 to 53 files for four hubs; accepted, measured beside the
   direct figure in 3.9 and 3.13.
4. A hand-written direct entry misses a reader; the train's whole run is the backstop.
5. The whole-suite floor stays above 300 s; accepted by decision 7.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- F-1. Low, Nice to have. Line numbers cited in `tasks.md` and `design.md` drift as tasks edit those files;
  the tasks also name the tests and sentences.

## 11. Explicitly out of scope
The CI runner's speed, declaring `devkit.tests.unit` here, running the gate parts (the caller's), and
re-narrowing the hub classes to move a count.

## 12. Mandatory review questions
1. Objectively defined problem? Yes.
2. Measurable result? Yes: six counts of 70, the 120 s and 300 s bounds.
3. Error behaviours defined? Yes.
4. Edge cases covered? Yes.
5. Dependencies clear? Yes.
6. Contracts defined? Yes.
7. Can two developers interpret this differently? Not on a material point.
8. Implicit decisions? None found.
9. Do the tasks deliver the outcome? Yes, as measured.
10. Discovered too late? Whether the direct tier reaches 120 s, found at 3.9 with a stop.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing before implementation.
- Main risk if ignored? Reading AC-8 as "at most half"; the plan says plainly that it is not.
