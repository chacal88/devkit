<!-- devkit-stage retro result=passed attempt=1 commit=49b05054b36d30395de21554e86b030713cec2d4 -->
## Retro: specs-strict-map-every-spec

1. Went wrong: the plan listed the readers of the `ship-change` skill by three literal read forms, so the reader that goes through the exported `shipSkill()` helper was missed until review round 1. The first evidence gate was red because a new sample string held an import line of a fixtures module, which the importers rule reads as a real import. The commit agent wrote "no spec delta" in the body of PR 665, which had three added requirements; the body was corrected by hand.
2. Better next time: before listing who reads a file, search the exported helpers that read it and then their callers. Keep a sample string from naming a real module. Hand the commit agent the spec delta and ADR facts of the body.
3. Remember: a reader list built from literal paths misses the readers that go through a helper.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A reader rule by literal forms misses a helper that reads the file | bug-class | memory-only | user |
| 2 | A sample string shaped as an import of a real module turns the importers rule red | process-friction | none (the rule caught it at the gate) | project |
| 3 | The PR body claimed no spec delta | process-friction | none (already covered by a memory on commit bodies) | user |

Notes, not proposals (the tap rule: a nit opens no roadmap line):

- The risks row of `tasks.md` still says the kept entries cover "the helper the rule does not see"; no such helper is left. It was left as is so the approved plan digest would not move.
- The plan allowed a retro proposal for a reader pin on every skill key, not only `ship-change`'s. Not proposed: no miss was seen on another key, and the train runs the whole suite.
- A refused write of `evidence.md` in a real isolated session was not reproduced; the next evidence stage run from such a session is its real run.

## Proposed updates

### user memory (memory-only)
A list of the tests that read a file also searches the exported helpers that read it, then the callers of each helper.
- Answer: approved
- Applied: yes

The coordinator session answered and applied this proposal, as the owner's delegate for this round; the owner did not type it.
