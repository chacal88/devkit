# Review: suite-slot-outside-a-run, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | c5860df |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | c5860df |
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | c5860df |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | c5860df |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [important] CONTRIBUTING.md:66 — "an inner whole-suite call waits for ever on the slot its outer call holds" is false: the outer entry's `at` is never renewed, so `liveOnly` in test-slots.mjs drops it after `SLOT_MAX_AGE_MS` (2 h) even with its pid alive, and the inner call then takes the slot - fix: say the inner call waits until the outer entry ages out, two hours after it was taken
- code-quality-reviewer — [important] openspec/changes/suite-slot-outside-a-run/proof/red.txt:1 — CONTRIBUTING.md requires a first line `# <command> at <git rev-parse HEAD>` in every proof/ file; red.txt, green.txt, touched-files.txt, own-files.txt and real-run.txt start with a load line or prose, so red and green name neither the command nor the tree they ran on - fix: add that header line to each (the plan's load line can follow it)

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: suite-slot-outside-a-run, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 6b924a9 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 6b924a9 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 6b924a9 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 6b924a9 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
