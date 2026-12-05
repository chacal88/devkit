Verdict: approved
Commit: 4b818a719ed46d3a931261001feb4cecd9f317fd

## Quality review — commit-trailer-block (round 2)

### Findings
- [important] plugins/core/agents/commit-and-pr.md:78 — The bullet 'The block gives lines' said to end the message with each Commit trailer line 'in order', which contradicted 'The shape' and the MODIFIED scenario when a line not of trailer form follows a trailer line; fix: reword it, pin it in a test, regenerate the copies and update tasks.md H-1. · fixed in 341fcf0d
- [important] openspec/changes/commit-trailer-block/evidence.md (Limits of the proof) — All real runs were commit-only calls while the spec declares ordinary, commit-only, archive and no-message call variants, and the ordinary-call gap was not listed under Limits; fix: add real runs for them and record them in evidence.md. · fixed in 4b818a71
- [nit] plugins/core/agents/commit-and-pr.md:82 — 'A body footer ... goes in a paragraph before the block' also moves footers of trailer form a project may want git to read (Refs:, Closes:) out of the last paragraph; the approved spec chose this, so consider a follow-up that limits the rule to footers not of trailer form.
- [nit] plugins/core/agents/commit-and-pr.md:108-112 — A refusal on an ordinary or archive call has no fitting PR value in Returns ('<url> | none (commit only)'), and runs c9 and c10 each improvised one ('none (creation failed)', 'none (`gh pr create` failed: ...)'); allowing plain 'none' on a refusal would keep the reply unambiguous.
- [praise] plugins/core/agents/commit-and-pr.md:40-41; openspec/changes/commit-trailer-block/proof/git-probe.txt; proof/run-c6.jsonl — The pre-commit check uses --no-divider so it reads what the post-commit confirmation reads, proven on real git with a '---' body, and the failure path was exercised for real with a commit-msg hook (refused, no push, no amend).
- [praise] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:619-637; openspec/changes/commit-trailer-block/proof/run-c8.jsonl to run-c12.jsonl — The fix pins both the new wording and the absence of the old one (T12, T14), says openly that T13 was green before the edit and rests on its mutation, and proves both exemptions and the archive and ordinary calls on real runs of the fixed text.

### Previous findings, how they were checked
- F1: `341fcf0d` rewords the bullet to place the lines as **The shape** states, each group in the block's order, and keeps the `PR footer:` half; T12 pins it (red first in `proof/fix1-red.txt`, red under `proof/fix1-mutation-T12.txt`); the template and `.compozy` copy carry the same line and are byte-equal; `tasks.md` H-1 now reads 'Five edits'. `commit-attribution AC-2 T27`, which reads the same bullet, passes.
- F2: `4b818a71` records in `evidence.md` the runs c8 (push of a commit already made), c9 (archive call), c10 (ordinary call with a pull request), c11 (the c4 prompt shape) and c12 (no attribution line of trailer form); the c8 to c11 proof files are in `1dace043`. The streams match the claims: c9, c10 and c11 run `git interpret-trailers --parse --no-divider` before `git commit -F` and read `%(trailers)` after it; c8 writes no message and runs no check; c12 runs neither check. `push-support`, the test-branch cherry-picks and the other two shapes of the no-trailer-line scenario are listed under Limits.
- F3 and F4: nits, not changed; they stand and do not block.

### Lines changed since round 1
- Spec delta, proposal, tasks.md (H-1, H-3, H-6, the existing-tests table), agent bullet, flow page sentence and tests agree with each other: the new exemption scenario matches step 3's bullet, and the flow page now scopes the refusal to the call that made the commit.
- `git diff 1dace043..HEAD` touches nothing under `plugins`, `.compozy`, `docs` or `scripts`, so the gate recorded at `1dace043` (`proof/gate-fix1.txt`: 38 files, 2696 tests, 2692 pass, 0 fail; touched file 92 of 92) covers the product files at HEAD.
- No new blocking or important finding.

### Checks run this round
- `node scripts/test-suite.mjs` on `change-loop-remote-state-locate.test.mjs`, `gen-agents.test.mjs`, `adoption.test.mjs` and `deliver-check-archive-review-fix.test.mjs`: 4 files, 279 tests, 279 pass, 0 fail.
- `gen-agents.mjs --check`: 21 agents up to date. `gen-catalog.py --check`: exit 0. `check.py`: all checks passed. `cmp` of the template and the `.compozy` copy: equal. Tree clean afterwards.

### How the files were read
Long logs (`proof/gate-fix1.txt`, the mutation outputs) were read by their selection, assertion, suite and exit lines; the run streams by their init, tool-call and result events.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 2 praise; open: F3, F4; fixed: F1, F2; refuted: none
