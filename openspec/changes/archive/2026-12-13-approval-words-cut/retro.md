<!-- devkit-stage retro result=passed attempt=1 commit=e4ef9d5cfb7076ac567777145d1936cb0717f75e -->
## Retro: approval-words-cut

PR 669, landed by train 139 (merge 9a7d7a6d). The change delivered four roadmap lines: `approval-words-cut`, `review-round-limit-record`, `delta-strict-canonical-length` and `gate-proof-path-edges`. The release tag `v0.72.11` is on that merge commit.

1. Went wrong:
   - The plan stated that `openspec validate --strict` refuses a requirement name the canonical spec lacks. Nothing had run it on such a name, and openspec 2.0.0 exits 0. The applied-spec test therefore skipped a requirement renamed and modified in one delta, which review round 1 found.
   - One planned mutation (M5) passed on the planned rows; a row had to be added.
   - The map key that wires the new test into every change's gate had no test until review round 1.
   - Undoing a mutation with a global replacement also changed a neighbouring line; the diff showed it and the line was put back.
2. Better next time: run a tool on the exact input before a plan states what it refuses; when a change wires a check in through a map or a config key, plan the test that pins the key; undo a mutation with an exact replacement and read the diff.
3. Remember: a claim about what a validator refuses is proven by running it.

Notes on the nits left open (none is a defect a person would hit; no roadmap line):
- The loop over open changes in `specs-strict.test.mjs` is not pinned by a test of its own.
- The assertion that no round 1 is handed cannot fail in its test in `change-loop-compozy` rounds; another rewritten test pins the round.
- `requirementBlocks` and `renamedPairs` read fences more simply than `fenceBlocks` of the checker.
- Delta section headings are matched by case, while openspec also accepts other case; no delta here is written that way.
- No fixture renames a requirement without modifying it.
- `proof/5.1-scope.txt` is the run from before the review fixes and lacks `test-suite.test.mjs`; the diff itself matched the task's list.
- Task 5.4 names a shorter `TMPDIR` than the gate used; the gate passed with the nested-run-root warning.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan claim about a tool's behaviour is proven by running it | process-friction | memory-only | user |
| 2 | A wiring key added by a change gets its own pinning test | process-friction | memory-only | user |

## Proposed updates

None.
