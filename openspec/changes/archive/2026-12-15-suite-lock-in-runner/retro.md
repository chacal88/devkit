<!-- devkit-stage retro result=passed attempt=1 commit=9378ee247724280a25268e1a616a94f40b839673 -->
## Retro: suite-lock-in-runner

1. Went wrong:
   - Round 1 failed on two blocking test gaps and five important findings. The plan's specs read wider than
     the code (every run, where only the runs that take a slot are covered), so the fix was a plan revision,
     a second readiness pass (the first said NEEDS-REVISION for a missing exception sentence) and a second
     approval, before any code moved.
   - The refactor of the fix (`d2c327f5`, the `slotHold` helper) changed product code after the train head run,
     and the evidence row still cited the older head. Round 2 failed on that single row (ADR 0046, decisions 4
     and 5). Landing the repeated run and its row before the verdict files was not possible: the review runs on
     the head it is given, so the stale row was a finding. A round 3 with the owner's word followed, for one
     reviewer.
   - `deliver-check` accepts any passing `train head` row without comparing its head to the branch's product
     files, so the stale row passed that check and only a reviewer caught it.
   - `origin/main` moved (train 151, `test-suite.test.mjs` and `scripts/test-map.json`) after the last green
     gate and the last review; the merge was clean but gate, train head and evidence ran again (about 1.5 h on
     the Avell).
   - `test-suite.test.mjs` grew from 45.4 s to about 130 s (more than the 60 s that task 2.7 asks to note).
   - Review nits left open: the order of a waiting train against a waiting whole suite is untested; `startedAt`
     and the `ps` timeout are unasserted; a failed load of the `machineSlot` module gives a raw stack;
     `run-file.mjs` is imported only for `DEFAULT_GATES`; the start order of S-10 and which of two waiting whole
     suites goes first are unsaid in the delta.
2. Better next time: write each spec requirement for the runs it actually covers before the first approval, and
   after any product commit of a review fix rerun the train head and rewrite its row before the next review
   round starts, so the row names the head the round reviews.
3. Remember: a product commit after a gate run makes that run's evidence row stale.

Absorbed roadmap lines and what delivers each: `test-run-nested-slot` is delivered by AC-7 (a `test-run` nested in another's command runs under the outer slot, found through the process tree by `slotHold` in `plugins/openspec/hooks/test-slots.mjs`, proven in `evidence.md`); `suite-slot-nits` is delivered by AC-8 (SIGHUP gives the slot back and ends the command's process group, `testRunCmd` resolves the root once and its change check says what it tests, the test and `CONTRIBUTING.md` gaps the line names, proven in `evidence.md`).

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A product commit of a review fix stales the train head row; rerun it before the next round | process-friction | rule | project |
| 2 | `deliver-check` takes a passing train head row without comparing its head to the branch | bug-class | followup | project |

## Proposed updates

### `CONTRIBUTING.md` (process-friction)
A review fix that changes a product file reruns the train head, and its row names the new head, before the next review round.
- before: (no rule)
+ after: A commit that changes a product file after a review round (a fix, a refactor) leaves the `train head` row of `evidence.md` and `proof/train-head.txt` stale: before the next round the fix reruns the train head on the new head and the row copies that run's `head` and `suite:` lines.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (followup)
A new roadmap line for the checker gap in learning 2.
- before: (no line)
+ after: - [ ] deliver-check-train-head-sha — found by suite-lock-in-runner (2026-12-15): `deliver-check` accepts a passing `train head` row of `evidence.md` without comparing the `head` its proof file names to the branch's product files, so a row that predates a product commit passes the delivery check and only a reviewer catches it; make the check read the proof's `head` and refuse a row whose head differs from `HEAD` in any file outside `openspec/`.
- Answer: approved
- Applied: yes
