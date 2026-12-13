<!-- devkit-stage retro result=passed attempt=1 commit=df15576989af9d88b4cd07f64b344e9df531b12f -->
# Retro: session-per-change-doc

1. Went wrong: the first version of the flow page's "The load." and "Other machines." paragraphs claimed what the code does not do ("start anyway" reaching an item never ordered; a typed run placing changes on listed machines), and review round 1 rejected them. A rewrap split a phrase a test pins, and the first full gate failed one test in 5743. The plan estimated the evidence gate at 8 minutes; the runs took about 25 to 29 minutes at concurrency 3, three times over.
2. Better next time: a rewritten paragraph of a document names, sentence by sentence, the function each claim describes before the plan approval, not only after a rejection; a claim no test asserts gets a replay with real output; after any rewrap, the test files that pin the document run alone before the full gate.
3. Remember: a documentation change that describes behaviour is checked against the code sentence by sentence, the whole paragraph and not only the edited words.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Three texts a person reads still carry claims this change removed elsewhere | doc-gap | followup | project |
| 2 | Paragraph claims checked against code in the plan, pinned phrases run after a rewrap, gate times measured on this machine | process-friction | memory-only | project |

## Notes (no proposal)

- Review nits left open: "The locks." reads as if only an item's session never writes `openspec/standing-answers.md`, though neither session does, and the session holding the claim writes the retro's proposals into `retro.md`; "Where you answer." names an item's session in the delegated-gate exception, where the run's session or a tick is the writer; "The load." leaves out that an order also needs a free place; `README.md` lists ADR 0021 without saying ADR 0044 superseded it; the `hooks/tick-gate.mjs` and prompt-hook rows of the pack README name the run's scheduled task without marking it an earlier release's; the AC-5 test would stay green with one refusal's subject reverted.
- ADR 0054's Amends line (ADR 0023 decision 4 for an item's session) stands against the `roadmap-conductor` scenario "No switch".
- The `roadmap-conductor` requirement "The run's session orders each item once, when it is ready" and the `roadmap-coordination` requirement "The owner can start held changes anyway" read as if "start anyway" reached an item not yet ordered; the code does not.
- The plan approval and the re-approval were recorded as a delegate's, from the coordinator session's words; the standing answers name only the retro.
- The run file paragraph's "the changes opened for another machine (`placed`)" and the dated design records of `docs/coordination-design.md` are left as written.
- Handed over to the change `tick-leftover-code-removal`, noted here only as handed over: the boarded reason "by the conductor's tick" and its copies, the pull request hook's refusal "only by the tick's session", and the devkit-core sentences of `requirements-grill` and `pr-verifier`.

## Proposed updates

### `openspec/roadmaps/coordinator.md` (doc-gap)
One roadmap line, appended at the end under a new round heading, for the three stale texts a person reads and is misled by.
- before: no line names them
+ after: - [ ] load-and-machines-stale-texts (after: session-per-change-doc) — left out by session-per-change-doc (2026-12-13): three texts a person reads still say what its flow page no longer does: the `machines` description of `plugins/openspec/.claude-plugin/plugin.json` ("Other machines /devkit roadmap may open changes on", pinned by `roadmap-loop setting: the load_limit user setting`), the troubleshooting row of the held start in `docs/openspec-flow.md` ("or tell the session to start anyway") and the `roadmap-held` message of `plugins/openspec/hooks/change-loop.mjs` ("Tell me to start anyway and it starts now"), both false for an item not yet ordered.
- Answer: approved
- Applied: yes

Delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change". Its words for this change: "retro under the tap rule (the one roadmap line for the three stale texts, everything else as retro notes)".
