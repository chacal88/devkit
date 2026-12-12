Verdict: rejected
Commit: 2923d8cad7ead2c63dad691cb999e1b6e263fe54

## Coverage analysis — session-titles-show-stage (origin/main...HEAD)

### Findings
- [blocking] plugins/openspec/hooks/roadmap-loop.mjs:2193 — [8] helper-next on an end or a hold: T18 only drives `kind: 'agent'`, so moving `const mine` after `helperEnd` (which releases the claim), or reading `title` from `printed` instead of `gated` (line 2211, helperEnd strips it from held actions), leaves every test green while the item's session keeps 🏃 when it now waits for the owner (🙋), is blocked or is held (💤) - write in: plugins/openspec/hooks/roadmap-loop-sessions.test.mjs beside T18 (node:test, `session-titles T<n>`, itemsRoot + cmd helper-next): one case ending waiting-for-owner and one held, each asserting the printed sessionTitle and titles.a
- [important] plugins/openspec/hooks/roadmap-loop.mjs:1891 — [7] titlesOf row 6 (ordered, no hold, no live claim gives no rename) has no case: every ordered item in T19 and T20 has a hold or a claim, so dropping `|| Object.hasOwn(run.orders, id)` stays green while a train-merged item recorded `🚂 <machine> - delivery #12 - <id>` is renamed to `💤 <machine> - request - <id>` - write in: roadmap-loop-sessions.test.mjs, add to T20 an ordered item with no hold and no claim whose recorded title differs from the waiting one
- [important] plugins/openspec/hooks/change-loop.mjs:1946 — [6] the `deliveredPr?.number` half of the number argument is unprotected: T13 is a boarded end, whose `params.number` alone satisfies it, and T5 passes the number by hand, so dropping it leaves an on-train or wait-train change (params only `what: 'train'`) titled `🚂 <machine> - delivery - <id>` with no `#<n>` - write in: delivery-train-boarding.test.mjs beside T13, nextAction on a change carried by a train, asserting `delivery #<n>`
- [important] plugins/openspec/hooks/change-loop.mjs:1946 — [5] the `archiving` argument is only tested by hand in T6; no test reads sessionTitle from nextAction on a `chore/archive-<id>` branch, so dropping it leaves every test green while a change waiting on its archive merge shows 🏃 instead of 🏁 - write in: change-loop-remote-state-budget.test.mjs, `next` on the archive-branch fixture used near line 95, asserting the 🏁 title
- [important] plugins/openspec/hooks/run-file.mjs:264 — [5] giveTitle's `last?.session === session` half has no case: comparing the title alone stays green, and a restarted item (lost session, new one started with the same waiting title) is then not recorded under its new session, so renamesDue never renames it until its own helper-next records one - write in: roadmap-loop-sessions.test.mjs beside T24, a second giveTitle with another session and the same title returns true and rewrites the record
- [nit] plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs:1447 — fragile: exact titles built with the real `thisMachine()` pass only while the hostname is short, since the 59-code-point cut reaches them (T14's title is 32 code points plus the name, so a name over 27 turns it red; T13, T19 have the same limit at larger sizes)

In-scope surfaces: plugins/openspec hooks (change-loop, roadmap-loop, run-file), the devkit skill, docs/openspec-flow.md and ADR notes. Runner: node:test through scripts/test-suite.mjs; no test was run in this stage (round rule), the recorded gate results are relied on. Mutation runs: 0; every gap below was judged by reading the tests.

Blocking gaps (8-10 without a plan): 1

Seams checked (seam: test that catches it, or gap):
- nextAction machine from the claim: T12
- nextAction task key: T14
- nextAction call language: T11
- nextAction pull request number: boarded by T13; on-train and wait-train: gap (F3)
- nextAction archiving flag: gap (F4)
- sessionDecide held title: T23, E-5, E-8
- startInputOf and startedCmd start title: T16, T17, E-4
- helperNext item-session rule (claim, order, lost session, once per title): T18; on an end or a hold: gap (F1)
- helperNext gives no title to a session that is not the item's: T18 and the existing tick tests in roadmap-loop-followups and roadmap-loop-conductor
- conduct titlesOf rows 1 to 5: T19, T20; row 6: gap (F2)
- conduct order against the delegated action and the end: T22, T21
- giveTitle session condition: gap (F5)
- run-file titles read, write and OUTLIVES: T15, T24, E-6, E-7, E-9

### Well covered
- The pure title form, stage words in both languages, mark precedence, task-key shapes and the 59 and 60 code-point boundaries: T1 to T9 assert literal strings.
- The merged lost-session condition: a lost case on each side (T18 for helperNext, T20 for renamesDue).
- The holds that must not rename, with and without an order, with a control item that proves the call does rename: T20.
- Renames recorded and not repeated on a second conduct: T19.

### Summary
- 6 findings (1 blocking, 4 important, 1 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
