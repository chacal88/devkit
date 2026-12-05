Verdict: approved
Commit: b44cb2178584897b388015a87f1b6fcd293477fd

## Quality review — commit-message-from-diff, 8a3880bf..HEAD (round 2)

### Findings
- [important] plugins/core/agents/commit-and-pr.md:18 — Round 1: the caller's-body label check lived only in a Receives bullet and real run C4 staged the file before refusing; it is now Preconditions item 5 (no `git add`, no `git restore`), pinned by M5, in both copies, and C4 and C4b (caller-staged version) were re-run with staged and unstaged diffs unchanged. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:715 — Round 1, half dealt with: fedc9f5a pins the records-only bullet in M7, but the staged-content half of the skill's 'Read it all first' (`git diff --cached`) is still unpinned, since deleting ' and the staged content (`git diff --cached`)' leaves every M7 string present; fix: add '`git diff --cached`' to M7's cmHolds list.
- [nit] plugins/core/agents/commit-and-pr.md:45 — Round 1, unchanged: the check bullet still says 'Commit with `git commit -F <file>`' while the caller's-body bullet (line 43) requires `--cleanup=verbatim`; the real run C3 combined them, but fix at the next edit of step 3 by saying a caller's body keeps `--cleanup=verbatim` in that command.
- [nit] plugins/core/agents/commit-and-pr.md:32 — Round 1, unchanged by the move to precondition 5: repeated labels (a body holding the end label alone on a line) are undecided, and an end line before the start line matches both the 'no end line' and 'no start line' reasons; fix: say the body runs from the first start line to the last end line, or refuse a repeated label, and name one reason for the reversed order.
- [praise] openspec/changes/commit-message-from-diff/proof/real-run-c3.txt — A literal two-line signal tells a caller's body apart without guessing, and the redone real runs show both sides: C3 holds the byte-hostile body of proof/c3-body.txt in the commit object, and C7 leaves an unlabelled body-shaped paragraph out.
- [praise] openspec/changes/commit-message-from-diff/proof/real-run-c4b.txt — The fix is proven on the case that exposed the risk, a caller's staged version plus a further unstaged edit, and the refusal proofs list the agent's own commands, so 'no git add or restore' is observed and not inferred from an unchanged end state.

### Checks run in this review
- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-(message-from-diff|trailer-block|attribution) " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: `suite: 1 files, 41 tests, 41 pass, 0 fail`.
- `node plugins/compozy/kit/scripts/gen-agents.mjs --check`: 21 agents up to date; `cmp` of the template and the installed copy: same.
- `openspec validate commit-message-from-diff --type change --strict`: valid.
- The `sha256` values recorded in proof/mutations.txt (14 runs on the agent file, 3 on the skill) equal those of the files now.
- F2 confirmed in memory, with no file edited: the skill section without the staged-content clause still holds all five M7 strings.

### Acceptance, from the saved real output
- AC-1 to AC-3: real-run C1, C2, C3, C7 and C8 commit objects and the C4, C4b, C5 and C6 refusals with state before and after. The body of proof/c3-body.txt is contained in C3's commit object.
- AC-4 to AC-6: proof/red-2.txt (M1 and M5 red on the old text), proof/mutations.txt, proof/locate-alone.txt (99 pass, 0 fail) and proof/gate-own-files.txt (35 files, 2320 pass, 0 fail, no 'selected the whole suite' line).
- The long proof logs were read by headers, commands, reports, checks and result lines, not line by line. The whole suite and --own-files were not run in this review.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 2 praise; open: F2, F3, F4; fixed: F1; refuted: none
