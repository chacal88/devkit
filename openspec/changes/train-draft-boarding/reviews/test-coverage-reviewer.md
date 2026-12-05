Verdict: approved
Commit: 33d84ed465a11c54537f54638efdc469fbd7cdff

## Coverage analysis — train-draft-boarding (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3296 — [5] AC-3, change side of 'a pull request that boards no train': in a conducted run a draft change whose files are all under openspec/ has state.pr.isDraft true and no state.train, so only the `train &&` guard of T8a keeps it from draft-pr; with that guard removed (mutated in a scratch copy) delivery-train-boarding, -next and -archives stay green (168/168), so such a change would end waiting-draft instead of keeping its step (enable-auto-merge in trunk-auto) and no test goes red; T5 cannot see it (no train key, so isDraft is never set) and T11 covers only the archive row - write in: plugins/openspec/hooks/delivery-train-next.test.mjs, beside 'train AC-22 openspec-only: a change pull request of openspec/ files only is not boarded either' (conduct(p), p.sim.setPr(number, { isDraft: true }), assert p.next('docs') deep-equals the non-draft step and is not draft-pr) · fixed in ae8b6f760b49fbbeffcbc9260ff508f36fbbf20c
- [nit] plugins/openspec/hooks/flow-check.mjs:277-279 — [3] readout order of auto-merge against draft: a draft with auto-merge on must read disable-auto-merge, but the flow-check test covers only a plain draft and a draft carried by an open train, so moving the draft line above the autoMergeRequest line would read waiting-for-owner draft-pr and no flow-check test would go red (by reading; the checker's own order is pinned for archives by T11) - write in: plugins/openspec/hooks/flow-check.test.mjs, one more read() step in 'flow-check delivery train: a draft change waits for the owner' with auto-merge set on the draft
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs (T22, T23) — The --leave command line is pinned at its seam: exact error and reply in both languages, run in and outside a git repository with a gh spy and a held lock, an accepted reason as the positive control, the exported depart() refusing too, and --update leaving the open train's ref and record unchanged
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs (T16 to T21) — The departure tests assert observable effects (record text, refs, worktree trace, suite run count, lock absence, the next boarded set) for a skipped draft change and archive, one and two held pairs, a number outside the set, every one held, and held plus red

Re-review of the range `5f01df1dc2764762bbc2663ec0712fd2758c7c1c..33d84ed465a11c54537f54638efdc469fbd7cdff`: only the previous findings and the lines changed since.

In-scope surfaces: plugins/openspec/hooks (one added test in delivery-train-next.test.mjs, no product code changed outside openspec/), and this change's evidence and proof files.

Blocking gaps (8-10 without a plan): 0

### Seams checked

- change row of draft-pr, the `train &&` guard (deliver-check.mjs:3296) -> caught by 'train AC-22 openspec-only: a draft change pull request of openspec/ files only gets the same step as a non-draft one, never draft-pr'. The test goes through collectState in a conducted run, asserts openspecOnly true, no train fact and the isDraft value read, pins the non-draft step to enable-auto-merge and deep-equals the draft step to it. proof/review-1-mutation.txt records it red with the guard removed (37 pass, 1 fail: actual draft-pr).
- flow-check readDelivery, order of auto-merge against draft -> still no assertion (F2); flow-check.test.mjs did not change in this range.

Mutation runs in this round: 0 (the author's recorded mutation run was read, and the test's assertions were checked by reading).

### Test run

`node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` at the reviewed head: `suite: 1 files, 38 tests, 38 pass, 0 fail, 47.9s, concurrency 3`, on the fake git default. `git status --porcelain` printed nothing afterwards. The whole suite, --own-files and real git were not run.

### Well covered

- AC-3, change side of a pull request that boards no train: the added test in delivery-train-next.test.mjs, which also re-proves the change at the new head so that a stale proof cannot make both reads equal for the wrong reason.

### Limits

The draft and held flows are proven on fixtures (real or fake git and a simulated GitHub); evidence.md states that no real draft pull request was observed and no departure with --leave was dispatched on GitHub. This is not scored as a test gap. The gate in proof/gate-2.9.txt was read as recorded evidence, not run again.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F2; fixed: F1; refuted: none
