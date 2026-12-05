Verdict: approved
Commit: 4b818a719ed46d3a931261001feb4cecd9f317fd

## Test coverage review of commit-trailer-block

### Findings
- [nit] scripts/test-map.json:165 (key docs/openspec-flow.md); plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:608 and :633 — [3] The flow-page half of T11, and now T14, are not in the selective gates: the docs/openspec-flow.md key does not list change-loop-remote-state-locate.test.mjs, so a later edit that drops or reverts the Attribution sentence alone stays green under --own-files and goes red only in the whole suite; this follows the map's existing rule against slow files under document keys, so it is a note, with the train's whole suite as the cover.
- [nit] openspec/changes/commit-trailer-block/evidence.md (Limits of the proof); plugins/core/agents/commit-and-pr.md:43 — [4] The real run had only commit-only calls: no ordinary call with a PR, no archive call and no call that writes no message, so an agent that skipped the checks on the first two, or ran them on the third, was caught by no behaviour proof, only by T10's text. · fixed in 1dace043f8553a109a31a10e450ff5e0b0e82592
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:576 (T8) and :591 (T9) — [2] Some clauses of the new text still have no assertion: deleting 'whatever its result' (message file removed after a failed commit, commit-and-pr.md:40), 'use the path it prints in every later command' (:36) or the Escalate bullet's 'show the sha and each missing line' (:102) leaves T1 to T14 green; write in T8 and T9 as more includesAll parts.
- [praise] openspec/changes/commit-trailer-block/proof/ (run-c4.jsonl, run-c6.jsonl, run-c7.jsonl, run-c8.jsonl to run-c12.jsonl, 1.1-red.txt, fix1-red.txt) — The behaviour a text test cannot hold is proven on real runs: the fix-before-commit path (c4), the hook failure with no push and no amend (c6), two trailer lines read in order (c7), and after the round 1 fix a push-only call, an archive call, an ordinary call, the c4 shape again and a message with no trailer-form line (c8 to c12).

## Coverage analysis — commit-trailer-block, e8350314946e617a69ae0116f879478d17122dbe..HEAD (round 2)

In-scope surfaces: the commit agent's text (devkit-core) and its generated and installed copies (devkit-compozy), docs/openspec-flow.md, the openspec hooks test file, the change's spec delta, plan, evidence and proofs.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs by this reviewer: 0; the 4 saved fix1 mutation outputs each show 0 pass, 1 fail on an AssertionError):
- the caller's lines placed as the shape states, each group in the block's order, footer lines ending the PR body: caught by T12; real runs c11 (message), c9 and c10 (body given to gh pr create; no pull request opened, stated in Limits)
- a message with no attribution line of trailer form takes neither check (new spec sentence and scenario): caught by T13 and T5; real runs c3 and c12; the PR-footer-only and no-block variants rest on text, stated in Limits
- the flow page scopes the refusal to the call that made the commit: caught by T14 (selective-gate reach, see F1)
- calls that take the checks and a call that writes none: T10; real runs c8, c9, c10; push-support and the test-branch cherry-picks rest on text, stated in Limits
- the reworded bullet against the existing pin: commit-attribution AC-2 T27 still passes
- agent source to compozy template to installed copy: gen-agents.test.mjs and adoption.test.mjs (repo-adopts, byte for byte)

Red first: proof/fix1-red.txt shows T12 and T14 red before the text edit; T13 passed there because the exemption was already stated, so its red is its mutation, as evidence.md says.

Test run at this commit: `node scripts/test-suite.mjs` on change-loop-remote-state-locate.test.mjs, gen-agents.test.mjs, adoption.test.mjs and deliver-check-archive-review-fix.test.mjs: 4 files, 279 tests, 279 pass, 0 fail; the tree was clean afterwards.

How files were read: gate-fix1.txt by its command, selection, suite, exit and commit-trailer-block lines; the run streams c8 to c12 by their lines cut to a fixed width.

### Well covered
- The placement of the caller's lines: T12 asserts the new wording and the absence of the old one, and c11 repeats the prompt shape that failed the first check in c4, with one check and no rewrite.
- The no-trailer-form exemption: T13 pins the text and c12 shows neither check ran on a real call.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F3; fixed: F2; refuted: none
