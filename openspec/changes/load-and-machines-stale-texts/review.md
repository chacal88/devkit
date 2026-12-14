# Review: load-and-machines-stale-texts, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 2b54a1f |
| spec-reviewer | rejected | 1 | 0 | 1 | 0 | 2b54a1f |
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | 2b54a1f |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 2b54a1f |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/change-loop.mjs#MESSAGES 'roadmap-held-unordered' (en and pt-BR); openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md, scenario "The machine loaded" — The new line and scenario say the held start begins by itself once the load eases, but ADR 0054 (`docs/adr/0054-roadmap-run-preopens-sessions.md`, decision 7 and Consequences) runs nothing on a timer and gives an order only on a later turn of the run's session, and `owner-watch` ends only on a new owner line or with no conducted run, so with no item session reporting nothing starts until the owner types; fix by saying it starts on the run session's next turn once the load is below the limit, as "The load." of `docs/openspec-flow.md` does (the wording is in the approved plan, so this is a plan revision, not a silent edit).
- spec-reviewer — [blocking] openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md:5-10,40-42 — Two specs disagree: this delta of "The run's session orders each item once, when it is ready" still says at most once ("Ordered once" unconditional), while unsent-order-redo (in train 141, not archived; its delta of the same requirement and the code at HEAD) gives an untaken order again after 30 minutes; on a scratch copy, archiving it first and this change second drops that exception from the canonical spec, and the reverse order restores "the owner may say to start anyway" (undoes AC-5); the plan does not mention it, so this delta must carry the other's text and be archived after it, unless the owner decides otherwise.
- code-quality-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:330 — The new promise "then it starts by itself" (pt-BR at :679, and the delta's THEN "its start begins by itself") is not true of `conduct` when no other turn comes: orderReady runs only inside conductCmd, owner-watch ends only on an owner line or no-task, nothing watches the load, and ADR 0054 says "nothing periodic wakes the run's session; an order waits for its next turn"; with every item held from the start, nothing is ordered after the load falls until the owner types something - fix: say that the start happens on a later turn of this session once the load eases (for example, send any message), in the key, the delta scenario, the tests and the troubleshooting row (the compozy-tick line may keep "by itself", its loop ticks on a timer); this edits H-1 and a spec scenario, so it is a plan revision
- code-quality-reviewer — [important] openspec/changes/load-and-machines-stale-texts/evidence.md:28 — The AC-2 row says `conduct` at the limit is proven by `sessions T-19`, but that test passes load 95 against the limit 80 (roadmap-loop-sessions.test.mjs, its `conduct(root, { load: 95 })` call), despite "at the limit" in its name; no test drives the new conduct line at load 80 - fix: have the row cite `sessions T-17 orderReady condition 7` (load 80) for the boundary and T-19 for above it, or run T-19 at load 80

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: load-and-machines-stale-texts, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 735b00e |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 735b00e |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 735b00e |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 735b00e |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
