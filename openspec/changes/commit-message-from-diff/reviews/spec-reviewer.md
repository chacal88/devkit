Verdict: rejected
Commit: 8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23

## Spec review — commit-message-from-diff

### Findings
- [important] plugins/core/agents/commit-and-pr.md:18 and :35; openspec/changes/commit-message-from-diff/proof/real-run-c4.txt — Partial: requirement "A caller's body with a missing label or no line is refused", scenario "No end line" (staged files as before the call): in C4 the agent staged src/greet.txt before checking the labels and then ran git restore --staged, so the state matched only because the index started empty; with a file the caller had already staged, that unstage would change the index, a case not run, and the order "check before Method step 1" sits only in Receives while Method step 1 does not name it.
- [important] plugins/core/agents/commit-and-pr.md:38; openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (scenario "A log under proof/ is named, not described") — Partial: requirement "The commit agent writes the message from the staged diff", scenario "A log under proof/ is named, not described": the THEN says the message does not describe what the log says, but the agent text only permits it ("may be named without its content being described"), neither the skill nor Never forbids it, M1 pins the permissive wording, and only a records-only commit (C2) was run, so a commit mixing product files with a proof/ log has no rule against describing the log.
- [important] openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (requirements 1, 2 and 3); plugins/core/agents/commit-and-pr.md:40-42 and :131-132 — Spec ambiguity resolved silently: requirements "writes the message from the staged diff" (every statement of the title or body is in the staged diff) and "A commit of the change's own folder claims no product change" (title and body) are unqualified, while "A caller's body between the two labelled lines is kept as given" keeps any body byte for byte; neither the delta nor the agent says which wins when a handed body states what the diff does not hold or claims a product change on a records-only commit (the Never bullets at :131 and :132 then collide). · refuted: spec.md:34-37 and commit-and-pr.md:42 give the specific rule (handed body written byte for byte; agent writes only the title from the staged diff), and requirements.md:15-16,42 record that precedence openly: handed body kept as given, only 'anything else' the caller says must yield facts to the staged diff. / spec.md requirement 3 and commit-and-pr.md step 3 bullet 'With a caller's body' say the body is the caller's text byte for byte and the agent writes 'only the title, from the staged diff'; requirements.md:16 records that only 'anything else the caller says' stays bound to staged-diff facts, so the precedence is stated, not resolved silently
- [nit] openspec/changes/commit-message-from-diff/proof/real-run-c2.txt (committed body); spec delta requirement "A commit of the change's own folder claims no product change" — C2's body says "before verify and review run", which comes from the caller's prompt and not the staged diff, against "says that it records those files and nothing more"; it claims no product change, and evidence.md already notes it for the owner.
- [nit] openspec/changes/commit-message-from-diff/proof/real-run-session-logs.txt (c3, c6); tasks.md H-7 — Verification step deviation: C3 and C6 did not pass the fixture prompt unchanged as H-7 asks (END_PLACEHOLDER and END AGENT PROMPT added after the attribution block, so the block was not the last lines); neither line reached a commit and evidence.md records it.
- [nit] openspec/changes/commit-message-from-diff/proposal.md:6 — Plan metadata stale: proposal.md says the how is in tasks.md H-1 to H-6, but tasks.md has H-1 to H-7 (H-7 is the real run).

In-scope specs: openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (delta, four ADDED requirements), openspec/specs/commit-attribution/spec.md (cross-cutting: the attribution lines of the same agent), openspec/specs/change-delivery/spec.md (baseline; the commit-step hand-off to the commit role). No paired tech spec (devkit-lite, no design.md). Recorded decisions: ADR 0002 (the agent never merges, unchanged) and ADR 0034 (release note, no hand-edited version); no contradiction and no open decision touched.

### Coverage
| Requirement | Status |
|-------------|--------|
| The commit agent writes the message from the staged diff | partial (F2; scenarios "The proposal promises more than the staged diff holds" and "A why summary is motivation only" covered by the text, M1, M2, M6 and C1) |
| A commit of the change's own folder claims no product change | covered (M3, C2; see F3, F4) |
| A caller's body between the two labelled lines is kept as given | covered (M4, C3, C7; see F3) |
| A caller's body with a missing label or no line is refused | partial (F1; "No start line" and "An empty body" covered by C5 and C6) |
| commit-attribution: The commit agent writes the caller's attribution lines over its own | covered (Attribution section not edited; C1 to C3 and C7 carry exactly the caller's trailer) |

### Scope
No scope creep: each edit in the agent, the skill section, the two generated copies and the seven tests traces to a requirement of the delta or to AC-4 to AC-6 of requirements.md. The pull-request body, ship-change and change-loop.mjs are untouched, as requirements.md Out of scope states.

### Checks run in this review
- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-message-from-diff " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: 7 tests, 7 pass.
- `gen-agents.mjs --check`, `gen-catalog.py --check`, `scripts/check.py`, `openspec validate commit-message-from-diff --type change --strict`: all pass; the template and the installed .compozy agent are identical.
- The large proof logs (gate-own-files, mutations, red-1, base-tests, locate-alone) were read by targeted extraction of their selected, result and summary lines; change-loop.mjs, ship-change and the change-delivery baseline were read only where they name the commit agent.

### Summary
- 6 findings (0 blocking, 3 important, 3 nit) + 0 praise; open: F1, F2, F4, F5, F6; fixed: none; refuted: F3
