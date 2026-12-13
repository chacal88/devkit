<!-- devkit-stage decisions result=passed attempt=1 commit=d0cfa26eb4e63fea9157dde8ebe072e471bd1b54 -->
# Decisions and ADRs

- ADR: `docs/adr/suite-lock-in-runner.md` — The test runner takes the machine's test slot itself, and a whole suite and a gate never run together on one machine

The record is proposed: it amends ADR 0044 decision 13 and answers ADR 0037's rejected alternative "A
global lock so only one suite runs per machine" (it takes a narrower lock, a whole suite against every
gate, and that alternative stays rejected). The owner's plan approval accepts it. Two of its points were
not put to the owner by themselves and are stated in the record for him to read: reusing the existing
ledger `test-slots.json` instead of a lock file of the runner's own, and counting a run of named files
as a gate.
