# Review: session-titles-show-stage, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 1 | 3 | 4 | 0 | 2923d8c |
| test-coverage-reviewer | rejected | 1 | 4 | 5 | 0 | 2923d8c |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [blocking] plugins/openspec/hooks/change-loop.mjs:3700 — Ends a session declares itself print no action and so no title: a lone session ending through `reply` (waiting-pause, waiting-owner-decision, waiting-pr-decision, blocked: red gate or held) stays titled 🏃, and an item session's `owner-wait`, `request` or `reply blocked` after a non-end action does too while `conduct` skips those holds (roadmap-loop.mjs:1891), against answer 5 / AC-2 and against the claim in design D-10 row 4 and ADR decision 9 that the drive already gave the title then; fix: print the person-marked title on those replies (or have the skill mark the last title 🙋 there, and `conduct` rename those holds) and cover one real `reply` path by a test.
- code-quality-reviewer — [important] plugins/openspec/skills/devkit/SKILL.md:353 — An item session compares each printed title with the last one it set itself, not knowing the run renamed it: after a red live check it last set `🏃 … delivery`, `conduct` renames to `🙋 … delivery`, and on the wake `helper-next` prints `🏃 … delivery` again, which S-1 says not to set, so the app keeps 🙋 while the run file records 🏃 and never corrects it; fix: S-2 should say to set every `sessionTitle` that `helper-next` prints (the run file already dedupes), with the spec delta and T25 updated.
- code-quality-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1888 — `conduct` titles an archived or skipped item with `sessionTitleOf` and no key, so a change opened from a Jira task is renamed from `… - PROJ-482 - add-login` to `🏁 … - proj-482-add-login`, and an archived item is never woken to restore it (AC-3, the change-state delta's SHALL carry the key; T19 covers only keyless ids); fix: pass the key recorded in the change's requirements (readable from the archive folder) to this title, and add a keyed case to T19.
- code-quality-reviewer — [important] plugins/openspec/skills/devkit/SKILL.md:127 — S-1 is not limited to a `/devkit change` or item session, and every `next` now carries `sessionTitle`: the run's own session runs `change-loop.mjs next` to record an owner gate (step 6) and, by this sentence, would rename itself to that change's title, which AC-6 and ADR decision 1 forbid; T25 only checks where the tool is named; fix: scope the sentence to the `/devkit change` session and the item's session (the run's, tick's and train's sessions never set their own).
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/roadmap-loop.mjs:2193 — [8] helper-next on an end or a hold: T18 only drives `kind: 'agent'`, so moving `const mine` after `helperEnd` (which releases the claim), or reading `title` from `printed` instead of `gated` (line 2211, helperEnd strips it from held actions), leaves every test green while the item's session keeps 🏃 when it now waits for the owner (🙋), is blocked or is held (💤) - write in: plugins/openspec/hooks/roadmap-loop-sessions.test.mjs beside T18 (node:test, `session-titles T<n>`, itemsRoot + cmd helper-next): one case ending waiting-for-owner and one held, each asserting the printed sessionTitle and titles.a
- test-coverage-reviewer — [important] plugins/openspec/hooks/roadmap-loop.mjs:1891 — [7] titlesOf row 6 (ordered, no hold, no live claim gives no rename) has no case: every ordered item in T19 and T20 has a hold or a claim, so dropping `|| Object.hasOwn(run.orders, id)` stays green while a train-merged item recorded `🚂 <machine> - delivery #12 - <id>` is renamed to `💤 <machine> - request - <id>` - write in: roadmap-loop-sessions.test.mjs, add to T20 an ordered item with no hold and no claim whose recorded title differs from the waiting one
- test-coverage-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:1946 — [6] the `deliveredPr?.number` half of the number argument is unprotected: T13 is a boarded end, whose `params.number` alone satisfies it, and T5 passes the number by hand, so dropping it leaves an on-train or wait-train change (params only `what: 'train'`) titled `🚂 <machine> - delivery - <id>` with no `#<n>` - write in: delivery-train-boarding.test.mjs beside T13, nextAction on a change carried by a train, asserting `delivery #<n>`
- test-coverage-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:1946 — [5] the `archiving` argument is only tested by hand in T6; no test reads sessionTitle from nextAction on a `chore/archive-<id>` branch, so dropping it leaves every test green while a change waiting on its archive merge shows 🏃 instead of 🏁 - write in: change-loop-remote-state-budget.test.mjs, `next` on the archive-branch fixture used near line 95, asserting the 🏁 title
- test-coverage-reviewer — [important] plugins/openspec/hooks/run-file.mjs:264 — [5] giveTitle's `last?.session === session` half has no case: comparing the title alone stays green, and a restarted item (lost session, new one started with the same waiting title) is then not recorded under its new session, so renamesDue never renames it until its own helper-next records one - write in: roadmap-loop-sessions.test.mjs beside T24, a second giveTitle with another session and the same title returns true and rewrites the record

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: session-titles-show-stage, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 0174420 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 0174420 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.

# Review: session-titles-show-stage, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 9cdd86a |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 9cdd86a |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Re-check of stale verdicts after the merge of origin/main (train 129, 02546d0e), limited to what the merge did to the change's own files. Not a new round.

## Next
Ready to ship.
