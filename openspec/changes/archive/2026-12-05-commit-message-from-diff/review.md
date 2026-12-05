# Review: commit-message-from-diff, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 8a3880b |
| spec-reviewer | rejected | 0 | 2 | 3 | 1 | 8a3880b |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 8a3880b |
| test-coverage-reviewer | rejected | 0 | 3 | 3 | 0 | 8a3880b |
| architecture-reviewer | rejected | 0 | 1 | 1 | 0 | 8a3880b |

Consensus: FAIL (round 1/2)

## Open findings
- spec-reviewer — [important] plugins/core/agents/commit-and-pr.md:18 and :35; openspec/changes/commit-message-from-diff/proof/real-run-c4.txt — Partial: requirement "A caller's body with a missing label or no line is refused", scenario "No end line" (staged files as before the call): in C4 the agent staged src/greet.txt before checking the labels and then ran git restore --staged, so the state matched only because the index started empty; with a file the caller had already staged, that unstage would change the index, a case not run, and the order "check before Method step 1" sits only in Receives while Method step 1 does not name it.
- spec-reviewer — [important] plugins/core/agents/commit-and-pr.md:38; openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (scenario "A log under proof/ is named, not described") — Partial: requirement "The commit agent writes the message from the staged diff", scenario "A log under proof/ is named, not described": the THEN says the message does not describe what the log says, but the agent text only permits it ("may be named without its content being described"), neither the skill nor Never forbids it, M1 pins the permissive wording, and only a records-only commit (C2) was run, so a commit mixing product files with a proof/ log has no rule against describing the log.
- code-quality-reviewer — [important] plugins/core/agents/commit-and-pr.md:18 — The label check that must run "before Method step 1, with nothing staged" lives only in a Receives bullet, with no gate in Preconditions or step 1, and real run C4 broke it: the agent ran `git add src/greet.txt` first and then `git restore --staged` (proof/real-run-c4.txt, proof/real-run-session-logs.txt c4); the proof's check passes only because nothing was staged before the call, while on a caller's pre-staged or partly staged file that unstage would not give back the earlier index, against the spec scenario "No end line" (staged files as before the call); fix: state the check where the agent acts (a precondition, since Preconditions is "check without mutating", or the lead of Method step 1), regenerate both copies, pin it with a test, and re-run C4 with a file already staged, through a plan revision because H-2 fixes the text.
- test-coverage-reviewer — [important] plugins/core/skills/commit-message-guidelines/SKILL.md:58 — [6] The new skill bullet 'A commit of records only (evidence, logs, plan files) says so and claims no product change' is pinned by no assertion (M7 checks the two commands, the 'every statement' sentence, the proposal clause and 'never a fact'): delete the bullet and every test stays green, so the skill can lose the records-only rule silently. Write in: plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs, M7, cmHolds on cmSkill() for that sentence, with its mutation.
- test-coverage-reviewer — [important] plugins/core/agents/commit-and-pr.md:42 — [5] The clause 'the check and the confirmation below still apply', which joins the new caller's-body path to the existing trailer check (whose bullet names `git commit -F <file>`, not the `--cleanup=verbatim` form), is unpinned: delete it and M4 and the commit-trailer-block tests stay green, leaving a caller-body commit that may be read as exempt from the pre-commit check and the post-commit confirmation before push. Write in: change-loop-remote-state-locate.test.mjs, M4, cmHolds on cmStep3().
- test-coverage-reviewer — [important] openspec/changes/commit-message-from-diff/proof/real-run-c4.txt (state before/after); openspec/changes/commit-message-from-diff/tasks.md H-7 C4-C6 — [5] The refusal check compares only the state before and after with an empty index, so it cannot tell 'never staged' from 'staged then unstaged': in C4 the agent staged src/greet.txt and ran `git restore --staged` and the case passed. With the file (or some of its hunks) already staged by the caller and no end line, that behaviour would change the index, against the spec scenario 'state as before the call', and no test or run would go red. Write in: a real-run case (proof/, not a prose test) that starts with a pre-staged, further-modified file and compares `git diff --cached` before and after.
- architecture-reviewer — [important] plugins/core/agents/commit-and-pr.md:18 — friction: the refusal of a faulty caller's body, a check that must run before any mutation, lives inside an input bullet of `## Receives` instead of `## Preconditions (check without mutating)`, and in real run C4 the agent staged the file first and then ran `git restore --staged` (proof/real-run-c4.txt, evidence.md notes) - why: single owner; the section that owns pre-mutation refusals is bypassed, and that unstage would drop an index entry the caller had staged before the call, against the spec's `staged files are as before the call` (that case was not run) - direction: make the body-label check a numbered precondition and leave `## Receives` to describe the input and its two label lines, moving the strings M5 pins along with it.

## Refuted by verification
- spec-reviewer — [important] openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (requirements 1, 2 and 3); plugins/core/agents/commit-and-pr.md:40-42 and :131-132 — Spec ambiguity resolved silently: requirements "writes the message from the staged diff" (every statement of the title or body is in the staged diff) and "A commit of the change's own folder claims no product change" (title and body) are unqualified, while "A caller's body between the two labelled lines is kept as given" keeps any body byte for byte; neither the delta nor the agent says which wins when a handed body states what the diff does not hold or claims a product change on a records-only commit (the Never bullets at :131 and :132 then collide). · refuted: spec.md:34-37 and commit-and-pr.md:42 give the specific rule (handed body written byte for byte; agent writes only the title from the staged diff), and requirements.md:15-16,42 record that precedence openly: handed body kept as given, only 'anything else' the caller says must yield facts to the staged diff. / spec.md requirement 3 and commit-and-pr.md step 3 bullet 'With a caller's body' say the body is the caller's text byte for byte and the agent writes 'only the title, from the staged diff'; requirements.md:16 records that only 'anything else the caller says' stays bound to staged-diff facts, so the precedence is stated, not resolved silently (2 of 3)

## Notes
- agents path: the turn was not typed by the owner. Bench: the matrix plus architecture-reviewer (a new input contract of the commit agent), on the coordinator request for the full matrix; security-reviewer not summoned (no auth, secret, crypto or config surface).
- Transient tree state: while stage 2 ran, the conducting session mutated plugins/core/agents/commit-and-pr.md and the skill for two confirmation runs and restored both (sha256 equal, git status empty after each); one verifier saw the agent file modified during that run.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: commit-message-from-diff, round 2

Path: agents · range `8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | b44cb21 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | b44cb21 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | b44cb21 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | b44cb21 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | b44cb21 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
