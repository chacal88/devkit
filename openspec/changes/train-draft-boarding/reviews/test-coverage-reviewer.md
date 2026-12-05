Verdict: rejected
Commit: 5f01df1dc2764762bbc2663ec0712fd2758c7c1c

## Coverage analysis — train-draft-boarding

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3296 — [5] AC-3, change side of 'a pull request that boards no train': in a conducted run a draft change whose files are all under openspec/ has state.pr.isDraft true and no state.train, so only the `train &&` guard of T8a keeps it from draft-pr; with that guard removed (mutated in a scratch copy) delivery-train-boarding, -next and -archives stay green (168/168), so such a change would end waiting-draft instead of keeping its step (enable-auto-merge in trunk-auto) and no test goes red; T5 cannot see it (no train key, so isDraft is never set) and T11 covers only the archive row - write in: plugins/openspec/hooks/delivery-train-next.test.mjs, beside 'train AC-22 openspec-only: a change pull request of openspec/ files only is not boarded either' (conduct(p), p.sim.setPr(number, { isDraft: true }), assert p.next('docs') deep-equals the non-draft step and is not draft-pr)
- [nit] plugins/openspec/hooks/flow-check.mjs:277-279 — [3] readout order of auto-merge against draft: a draft with auto-merge on must read disable-auto-merge, but the new flow-check test covers only a plain draft and a draft carried by an open train, so moving the draft line above the autoMergeRequest line would read waiting-for-owner draft-pr and no flow-check test would go red (by reading; the checker's own order is pinned for archives by T11) - write in: plugins/openspec/hooks/flow-check.test.mjs, one more read() step in 'flow-check delivery train: a draft change waits for the owner' with auto-merge set on the draft
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs (T22, T23) — The --leave command line is pinned at its seam: exact error and reply in both languages, run in and outside a git repository with a gh spy and a held lock, an accepted reason as the positive control, the exported depart() refusing too, and --update leaving the open train's ref and record unchanged
- [praise] plugins/openspec/hooks/delivery-train-depart.test.mjs (T16 to T21) — The departure tests assert observable effects (record text, refs, worktree trace, suite run count, lock absence, the next boarded set) for a skipped draft change and archive, one and two held pairs, a number outside the set, every one held, and held plus red

In-scope surfaces: plugins/openspec/hooks (deliver-check, train-loop, change-loop, conduct-check, flow-check and their node:test suites), scripts/test-map.json, the skills and documents pinned by tests.

Blocking gaps (8-10 without a plan): 0

### Seams checked

- MERGE_FIELDS / prFacts isDraft only with the train on -> caught by 'delivery-train P3 fields' (boarding)
- archivePrList / archivePrFacts isDraft -> 'delivery-train draft fields' (archives), T16
- change row T8a and its order (failing check, on-train, no train key) -> T1 to T5; the openspec/-only conducted change -> gap (F1)
- archive row A4a and its order, openspec/-only archive -> T11
- deliver-check summary and exit code of draft-pr -> T1
- change-loop draft-pr row, owner step, gate, reply; conduct-check actor -> T13, T28
- flow-check readDelivery draft -> 'flow-check delivery train' (T27); order against auto-merge -> gap (F2)
- parseTrainRecord held; writer to parser round trip -> T10, T15, T17
- held change wait-train / rejoin-train / older head; brief -> T7, T8, T9, T14
- held archive stop and blocked reason archive-held -> T12, T30, the sample tables
- boardedSet draft in skipped -> T16
- parseDepart / leaveProblem / refusal -> T22, T23
- not-boarded refusal, held filtering outside build, all-held and held-plus-red empty record and reply -> T17 to T21
- no script or document marks a pull request ready -> the 'delivery-train docs: no script marks a pull request ready' scan, T1 (no gh write)

Mutation runs: 1 (the `train &&` guard of T8a, in a copy under the session scratch folder; the worktree was not modified).

### Test run

`node scripts/test-suite.mjs` over delivery-train-boarding, -depart, -after, -archives and flow-check at the reviewed head: `suite: 5 files, 449 tests, 449 pass, 0 fail, 161.2s, concurrency 3`. The whole suite, --own-files and real-git runs were not made.

### Limits

The draft and held flows are proven on fixtures (real or fake git and a simulated GitHub). evidence.md states that no real draft pull request was observed and no departure with --leave was dispatched on GitHub; this is not scored as a test gap. Proof logs under proof/ were only spot-read (headers and summary lines), as evidence rather than as test code.

### Well covered

See the praise findings; also the held change cycle (T7 to T10) runs through the real trainFacts read of a launched train record, including the negative case of an older head.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
