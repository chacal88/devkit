<!-- devkit-stage retro result=passed attempt=1 commit=d644faa067717afd0980309ea70ad628ad1cd7a0 -->
## Retro: panels-board-extras

**What went wrong.** The live pane could not draw the roadmap board: the board read took 221 s by hand (26 s of CPU) against the panel's 120 s limit, so the counts, the machine on each card and the foot line were proven on the panel's own render of the real board, not on the live desktop pane. The Open press was not pressed in a live session either, because a pane has no host call that opens a session. Separately, the base moved by 43 commits during the verifier's run, which made the first evidence stale and cost a second merge and a second own-files gate run.

**What went well.** The grill kept the real hostname out of every repository file from the start: tests and the rendered proof use made-up names, and the one carve-out (the flow's own `x-devkit-machine` claim in the change's `.openspec.yaml`) was named in the plan before the review found it. The readiness review caught two real plan defects (the working count and the line order) before any code. The review bench approved in round 1 with two nits left (`openPress` repeats the action of `changePress`; one over-long comment).

**What to remember.** A panel feature that depends on a slow read must be proven on the live pane as well as on the panel's own render; when the read does not fit the pane's limit, the live proof is blocked until the read is fast. The change leaves the real board read as it is.

## Proposed updates

### Proposal 1: speed up the roadmap board read

The roadmap panel's board read (`roadmap-loop.mjs` run by the panel) took 221 s by hand, 26 s of it CPU, on the real roadmap, against the panel's 120 s limit, so the live pane cannot draw the board that this change extends. Add a roadmap line to `openspec/roadmaps/panels.md`, after `panels-board-extras`, that makes the board read fit inside the limit (measure the read first, then cut the part that waits rather than computes) and proves it on the live pane, which also lets the live proof of this change's counts, machine and Open link run.
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
