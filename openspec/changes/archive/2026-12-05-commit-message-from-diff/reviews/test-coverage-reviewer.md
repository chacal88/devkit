Verdict: approved
Commit: b44cb2178584897b388015a87f1b6fcd293477fd

## Coverage analysis — commit-message-from-diff (round 2, 8a3880bf..HEAD)

### Findings
- [important] plugins/core/skills/commit-message-guidelines/SKILL.md:58 — [6] The new skill bullet 'A commit of records only (evidence, logs, plan files) says so and claims no product change' was pinned by no assertion; M7 in change-loop-remote-state-locate.test.mjs now asserts the whole sentence, and mutation M7 C in proof/mutations.txt turns M7 red on it. · fixed in fedc9f5a
- [important] plugins/core/agents/commit-and-pr.md:43 — [5] The clause 'the check and the confirmation below still apply', joining the caller's-body path to the trailer check, was unpinned; M4 now asserts it on step 3, and mutation M4 C in proof/mutations.txt turns M4 red on it. · fixed in fedc9f5a
- [important] openspec/changes/commit-message-from-diff/proof/real-run-c4b.txt — [5] The refusal runs started with an empty index and could not tell 'never staged' from 'staged then unstaged'; C4b now starts with a staged and further-modified file and shows the staged and unstaged diffs unchanged, and the listed commands of C4, C4b, C5 and C6 hold no git add and no git restore. · fixed in fedc9f5a
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs (M5); plugins/core/agents/commit-and-pr.md:32 — [4] M5 pins the three refusal strings but not which fault returns which: swapping 'no end line' and 'no start line' between their conditions, or rewording the empty condition while keeping its literal, stays green (C4 to C6 observed the mapping once each). Write in: M5, assert each condition together with its outcome as one string.
- [nit] plugins/core/agents/commit-and-pr.md:18,39,43; plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs (M1, M4) — [3] Unpinned qualifiers that carry behaviour: 'all of it however large' (M1), 'each alone on its line' and 'write only the title, from the staged diff' (M4): removing any of them leaves the suite green. The log sentence beside the first is now pinned; these three are not. Write in: M1 and M4.
- [praise] openspec/changes/commit-message-from-diff/proof/real-run-c3.txt; proof/real-run-c7.txt — The behaviour prose tests cannot reach is covered by real runs, redone on the fixed agent: C3 compares the committed bytes of a hostile body (trailing spaces, double empty lines, '#', 'EOF', '$HOME', backticks, an inner trailer-like line), and C7 shows an unlabelled body-shaped paragraph is not copied.
- [nit] plugins/core/agents/commit-and-pr.md:32; plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs (M5) — [4] The trigger of the new precondition 5, 'when the prompt holds either of its label lines', is asserted by no test: changing 'either of its label lines' to 'both of its label lines' would skip the check for a missing end or start line and leave M5 green (C4, C4b and C5 observed the current text). Write in: M5, add that clause to the cmPre() strings.
- [praise] openspec/changes/commit-message-from-diff/proof/red-2.txt; proof/real-run-c4b.txt; proof/real-run-c8.txt — The fix is proven on both sides: the revised M1 and M5 are shown red on the old text, M1 C rejects the old permissive log sentence, C4b covers a caller's staged version, and C8 shows a proof/ log named with its content not described.

In-scope surfaces: plugins/core (agent commit-and-pr; skill commit-message-guidelines, unchanged in this range), the two generated agent copies, plugins/openspec/hooks (prose tests), the change folder's plan and proofs. The base merge 431901c6 was not reviewed, as the task states.

Blocking gaps (8-10 without a plan): 0

Seams checked in this round (by reading; mutation runs by this reviewer: 0):
- Precondition 5 runs before any command that changes the index, files or remote -> M5; mutation M5 A; real runs C4, C4b, C5, C6
- A refusal runs no `git add` and no `git restore` -> M5; mutation M5 B; the command lists of C4, C4b, C5, C6
- Precondition 5's trigger (either label line) -> gap, nit (F7)
- Which fault returns which refusal -> gap, nit (F4)
- A `proof/` log is named, its content not described -> M1; mutation M1 C; real run C8
- Caller's body joined to the trailer check and confirmation -> M4; mutation M4 C; real run C3
- Skill's records-only bullet -> M7; mutation M7 C
- Generated copies -> the template and the installed copy compare equal (`cmp` run here); gen-agents passes in proof/gate-own-files.txt

Runs: `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-message-from-diff " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` -> 7 tests, 7 pass, 0 fail. The 17 runs saved in proof/mutations.txt were parsed: each fails only its own row's test, on the mutated string. proof/red-2.txt shows M1 and M5 red on the old text. The saved test file run reads 99 pass, 0 fail, and the saved gate 35 files, 2320 pass, 0 fail.

### Well covered
- The order of the caller's-body check (before anything is staged): M5 plus four refusal real runs whose command lists hold no staging command.
- The log wording: M1 pins the strict sentence and mutation M1 C rejects the permissive one.

### Summary
- 6 findings (0 blocking, 3 important, 3 nit) + 2 praise; open: F4, F5, F7; fixed: F1, F2, F3; refuted: none
