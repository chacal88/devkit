Verdict: approved
Commit: e8350314946e617a69ae0116f879478d17122dbe

## Test coverage review of commit-trailer-block

### Findings
- [nit] scripts/test-map.json (key docs/openspec-flow.md); plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:611 — [3] T11's flow-page half is not in the selective gates: the docs/openspec-flow.md key does not list change-loop-remote-state-locate.test.mjs, so a later edit that drops the new Attribution sentence stays green under --own-files and goes red only in the whole suite; this follows the map's existing rule against slow files under document keys, so it is a note, with the train's whole suite as the cover.
- [nit] openspec/changes/commit-trailer-block/evidence.md (Limits of the proof); plugins/core/agents/commit-and-pr.md:43 — [4] The real run has only commit-only calls: no ordinary call with a PR and no archive call ran the two checks, and no call that writes no message ran, so an agent that skips the checks on those call kinds would be caught only by T10, which pins the sentence and not the behaviour; evidence.md already states the archive and no-message limit. Where: one more scratch case under proof/ (task 1.8's shape) if the owner wants it.
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs (T8, T9) — [2] Some clauses of the new text have no assertion: deleting 'whatever its result' (message file removed after a failed commit), 'use the path it prints in every later command', or the Escalate bullet's 'show the sha and each missing line' leaves T1 to T11 green; write in T8 and T9 as more includesAll parts.
- [praise] openspec/changes/commit-trailer-block/proof/ (run-c4.jsonl, run-c6.jsonl, run-c7.jsonl, 1.1-red.txt) — The behaviour that a text test cannot hold is proven on real runs: c4 takes the fix-before-commit path, c6 takes the hook failure path with no push and no amend, c7 shows two trailer lines read in order, and the eleven tests were shown red first.

## Coverage analysis — commit-trailer-block, origin/main...HEAD

In-scope surfaces: the commit agent's text (devkit-core) and its generated and installed copies (devkit-compozy), the commit-message skill, docs/openspec-flow.md, scripts/test-map.json, the openspec hooks test file.

Blocking gaps (8-10 without a plan): 0

Seams checked (mutation runs by this reviewer: 0; the change's 13 saved mutation outputs each show 0 pass, 1 fail):
- shape of the block (trailer form, last paragraph, one per line): caught by T1, T2, T3
- caller and environment lines take the same shape: caught by T4; real runs c1, c2
- none writes no block and runs no check: caught by T5; real run c3
- non-trailer line and BREAKING CHANGE footer before the block: caught by T6, T7; real runs c4, c5
- check before commit with --no-divider and fix in the message: caught by T8; real run c4; git behaviour in proof/git-probe.txt
- confirm after commit, miss means no push, no amend, refused: caught by T9; real run c6
- which calls take the checks: caught by T10 (text only, see F2)
- skill bullet and flow page: caught by T11 (selective-gate reach, see F1)
- agent source to compozy template to installed copy: caught by gen-agents.test.mjs and adoption.test.mjs (AC-9 repo-adopts, byte for byte)
- new test-map key for the commit-message skill: gate-1.9 shows it selecting change-loop-remote-state-locate.test.mjs

Test run: `node scripts/test-suite.mjs` on change-loop-remote-state-locate.test.mjs and gen-agents.test.mjs at this commit: 2 files, 114 tests, 114 pass, 0 fail; the tree was clean afterwards.

Not counted as a gap of this change: the loop's next push reading git and not the refused Outcome line is outside the diff and recorded as accepted in tasks.md (Workflow follow-up).

### Well covered
- Shape of the block: T2 and T3 read the fenced example as git's last-paragraph rule would, so a glued or split block turns red, beyond a plain string pin.
- Refusal after a rewriting hook: T9 pins the text and run c6 shows the behaviour on a real commit-msg hook.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
