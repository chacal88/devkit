Verdict: rejected
Commit: 8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23

## Coverage analysis — commit-message-from-diff (origin/main...HEAD)

### Findings
- [important] plugins/core/skills/commit-message-guidelines/SKILL.md:58 — [6] The new skill bullet 'A commit of records only (evidence, logs, plan files) says so and claims no product change' is pinned by no assertion (M7 checks the two commands, the 'every statement' sentence, the proposal clause and 'never a fact'): delete the bullet and every test stays green, so the skill can lose the records-only rule silently. Write in: plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs, M7, cmHolds on cmSkill() for that sentence, with its mutation.
- [important] plugins/core/agents/commit-and-pr.md:42 — [5] The clause 'the check and the confirmation below still apply', which joins the new caller's-body path to the existing trailer check (whose bullet names `git commit -F <file>`, not the `--cleanup=verbatim` form), is unpinned: delete it and M4 and the commit-trailer-block tests stay green, leaving a caller-body commit that may be read as exempt from the pre-commit check and the post-commit confirmation before push. Write in: change-loop-remote-state-locate.test.mjs, M4, cmHolds on cmStep3().
- [important] openspec/changes/commit-message-from-diff/proof/real-run-c4.txt (state before/after); openspec/changes/commit-message-from-diff/tasks.md H-7 C4-C6 — [5] The refusal check compares only the state before and after with an empty index, so it cannot tell 'never staged' from 'staged then unstaged': in C4 the agent staged src/greet.txt and ran `git restore --staged` and the case passed. With the file (or some of its hunks) already staged by the caller and no end line, that behaviour would change the index, against the spec scenario 'state as before the call', and no test or run would go red. Write in: a real-run case (proof/, not a prose test) that starts with a pre-staged, further-modified file and compares `git diff --cached` before and after.
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:659-665 (M5); plugins/core/agents/commit-and-pr.md:18 — [4] M5 pins the three refusal strings but not which fault returns which: swapping 'no end line' and 'no start line' between their conditions, or rewording the empty condition while keeping its literal, stays green (C4-C6 observed the mapping once). Write in: M5, assert each condition together with its outcome as one string.
- [nit] plugins/core/agents/commit-and-pr.md:18,38,42; plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs M1, M4 — [3] Unpinned qualifiers that carry behaviour: 'read the whole staged list ... all of it however large' (M1 pins only the heading, the commands and the proof/ sentence), 'each alone on its line' and 'write only the title, from the staged diff' (M4): removing any of them leaves the suite green. Write in: M1 and M4.
- [praise] openspec/changes/commit-message-from-diff/proof/real-run-c3.txt; proof/real-run-c7.txt — The behaviour prose tests cannot reach is covered by real runs: C3 compares the committed bytes of a hostile body (trailing spaces, double empty lines, '#', 'EOF', '$HOME', backticks, an inner trailer-like line), and C7 shows an unlabelled body-shaped paragraph is not copied.

In-scope surfaces: plugins/core (agent commit-and-pr, skill commit-message-guidelines), the two generated agent copies, plugins/openspec/hooks (prose tests), the change folder's proofs.

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this reviewer: 0):
- Step 3 reads the staged list and content before the title -> M1 (qualifiers: F5)
- Facts from the staged diff; proposal gives the why, change id and branch the scope; Never bullet -> M2
- Old 'derive it from the diff and the proposal' sentence not restored -> M1 negative assertion
- Commit of the change's own folder claims no product change -> M3; real run C2
- Caller's body labels, byte for byte, `--cleanup=verbatim`, heredoc delimiter, Never bullet -> M4; real run C3
- Caller's body joined to the trailer check and confirmation -> gap (F2)
- Three refusals -> M5 (strings only: F4); real runs C4-C6 (pre-staged index: F3)
- Why summary and unlabelled text are not a body -> M6; real runs C1, C7
- Skill section placement and staged-diff rule -> M7; records-only bullet -> gap (F1)
- Generated copies -> gen-agents and adoption tests, selected in proof/gate-own-files.txt; `cmp` of template against installed copy re-run here: same

Runs: `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-message-from-diff " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` -> 7 tests, 7 pass, 0 fail. The saved proofs show M1 to M7 red on the unchanged text and each of the 14 saved mutation runs at 6 pass, 1 fail. The large logs under proof/ were read by their headers, result lines and relevant sections.

### Well covered
- Each rule's main sentence in the agent has a test shown red before the edit and under two mutations (proof/red-1.txt, proof/mutations.txt).
- The records-only rule in the agent: M3 pins both the 'says so' half and the 'neither feat nor fix' half.

### Summary
- 5 findings (0 blocking, 3 important, 2 nit) + 1 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
