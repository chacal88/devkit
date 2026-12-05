Verdict: rejected
Commit: e8350314946e617a69ae0116f879478d17122dbe

## Quality review — commit-trailer-block (round 1)

### Findings
- [important] plugins/core/agents/commit-and-pr.md:78 — The unedited bullet 'The block gives lines' still says to end the message with each Commit trailer line 'in order', which contradicts line 82 and the MODIFIED scenario (non-trailer lines move before the block, order kept only within each group) when a non-trailer line follows a trailer line; in proof/run-c4.jsonl the first message file followed the block order, glued, and the check read nothing. Fix: reword the bullet to place the lines as 'The shape' states (each group in the block's order), pin it in a test, regenerate the template and .compozy copy, and update the 'Four edits' of tasks.md H-1.
- [important] openspec/changes/commit-trailer-block/evidence.md (Limits of the proof) — The spec declares call variants (ordinary, commit-only, archive, and a call that writes no message which runs no check) but all seven real runs are commit-only calls; the others rest on the prose test T10, against the CLAUDE.md rule that the real run covers every declared input variant, and the ordinary-call gap is not even listed under Limits. Fix: add real runs for at least a push-only call and an archive call (its commit and push in the scratch project) plus an ordinary call or a stated reason, and record them in evidence.md.
- [nit] plugins/core/agents/commit-and-pr.md:82 — 'A body footer ... goes in a paragraph before the block' also moves footers of trailer form a project may want git to read (Refs:, Closes:) out of the last paragraph, where git no longer reads them; the approved spec chose this, so consider a follow-up that limits the rule to footers not of trailer form.
- [nit] plugins/core/agents/commit-and-pr.md:108-112 — A confirmation refusal on an ordinary or archive call has no fitting PR value in Returns ('<url> | none (commit only)'); allowing plain 'none' on a refusal would keep the reply unambiguous.
- [praise] plugins/core/agents/commit-and-pr.md:40-41; openspec/changes/commit-trailer-block/proof/git-probe.txt; proof/run-c6.jsonl — The pre-commit check uses --no-divider so it reads what the post-commit confirmation reads, proven on real git with a '---' body, and the failure path was exercised for real with a commit-msg hook (refused, no push, no amend).

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
