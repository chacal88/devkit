<!-- devkit-stage retro result=passed attempt=1 commit=88663f6b7c20944b8eff0a469803aa8f2163abe7 -->
## Retro: overlap-mediator

1. Went wrong: Round 1 of the review rejected the first design, which stored the overlap map in the run file: ADR 0044 decision 8 and ADR 0013 decision 4 close the run file's field list, so the map moved to its own advice-only file `roadmap-overlaps.json` beside it (round 2 approved). The conflict with the base after train 68 staled the evidence and all six reviews, so the gate (73 files) and the review round ran twice. A `sed` multi-line edit failed on macOS and a direct edit of `evidence.md` was refused by the guard (only `pr-verifier` writes it).
2. Better next time: Read the ADRs that close a file's shape before the plan puts new data in it (the grill should ask "which file holds this?" against the ADRs). Ask the coordinator for the landing order of siblings that edit the same files before the first long evidence run, so a train landing between gate and push does not stale everything. Use scratchpad scripts, not `sed`, for multi-line edits on macOS.
3. Remember: The overlap check is only an instruction in the roadmap skill; no hook forces it. The post-planner check is unexercised in a real tick, and a sibling's merge removing an entry is proven by tests only. The map-file decision has no ADR of its own yet.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The overlap map lives in its own advice-only file, a decision no ADR records | process-friction | roadmap line for an ADR that records it | roadmap |
| 2 | Nothing forces the overlap check: it is a skill instruction only, unexercised in a real tick | process-friction | roadmap line to prove it in a real tick and decide on a hook | roadmap |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (process-friction)
Add Round 54 with two lines: an ADR that records the overlap-map file (advice-only, beside the run file, closed run file) and a live proof of the overlap check in a real roadmap tick, deciding whether a hook must force it.
- before: the coordinator roadmap holds no line for the overlap map's ADR or its live proof
+ after: `## Round 54: follow-ups of overlap-mediator` with `- [ ] overlap-mediator-adr` (an ADR for the map file, proposed for the owner) and `- [ ] overlap-check-live-proof` (run the check in a real tick; decide on a hook that forces it)
- Answer: approved
delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
