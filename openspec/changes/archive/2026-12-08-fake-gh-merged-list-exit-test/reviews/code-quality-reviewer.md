Verdict: approved
Commit: 98a6961b7c27424bcf2bd2d0ff836bc5b4eaace6

## Quality review — fake-gh-merged-list-exit-test (round 1)

### Findings
- [praise] plugins/openspec/hooks/fixture-scripts.test.mjs:140-149 — Test pins exit code, projected array (extra title key dropped, two elements) and empty stderr; invariant, layer and suite named in the comment; red proof shows 0 !== 4 on a mutated scratch copy while the branch's test-fixtures.mjs is unchanged.
- [nit] plugins/openspec/hooks/fixture-scripts.test.mjs:145 — Test runs gh-node.cjs directly via spawnSync, so it does not cover the shell wrapper path (gh) that AC-1 of fake-gh-writes-whole uses; acceptable since the claim is about the node script.


### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
