Verdict: approved
Commit: b44cb2178584897b388015a87f1b6fcd293477fd

## Spec review — commit-message-from-diff

### Findings
- [important] plugins/core/agents/commit-and-pr.md:18 and :32; openspec/changes/commit-message-from-diff/proof/real-run-c4.txt, proof/real-run-c4b.txt — Partial: requirement "A caller's body with a missing label or no line is refused", scenario "No end line" (staged files as before the call): in round 1 the agent staged the file before checking the labels and then unstaged it, a caller's pre-staged file was not run, and the order of the check sat only in Receives. Now Preconditions item 5 holds the check, M5 pins it, and C4 and C4b (pre-staged version) ran one read-only command each with the state unchanged. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae
- [important] plugins/core/agents/commit-and-pr.md:39; openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (scenario "A log under proof/ is named, not described") — Partial: requirement "The commit agent writes the message from the staged diff", scenario "A log under proof/ is named, not described": the agent text only permitted leaving the log's content out, M1 pinned the permissive wording and no commit mixing a product file with a proof/ log was run. Now step 3 says its content is not described, M1 pins that (mutation C), and C8 names the log without describing it. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae
- [important] openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (requirements 1, 2 and 3); plugins/core/agents/commit-and-pr.md:43 and :132-133 — Spec ambiguity resolved silently: requirements "writes the message from the staged diff" and "A commit of the change's own folder claims no product change" are unqualified, while "A caller's body between the two labelled lines is kept as given" keeps any body byte for byte; neither says which wins when a handed body states what the diff does not hold. · refuted: spec.md:33-37 and commit-and-pr.md:43 give the specific rule (the handed body is written byte for byte and the agent writes only the title, from the staged diff), and requirements.md records that a handed body is kept as given while anything else the caller says stays bound to staged-diff facts, so the precedence is stated, not resolved silently
- [nit] openspec/changes/commit-message-from-diff/proof/real-run-c2.txt (committed body); spec delta requirement "A commit of the change's own folder claims no product change" — C2's body, also in the redone run, says "before verify and review run", which comes from the caller's prompt and not the staged diff, against "says that it records those files and nothing more"; it claims no product change, and evidence.md notes it for the owner.
- [nit] openspec/changes/commit-message-from-diff/proof/real-run-c3.txt, proof/real-run-c6.txt; tasks.md H-7 — Verification step deviation: C3 and C6 did not pass the fixture prompt unchanged as H-7 asks (lines added after the attribution block). Both were redone and each records the prompt passed to the agent as equal to the fixture text. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae
- [nit] openspec/changes/commit-message-from-diff/proposal.md:6 — Plan metadata stale: proposal.md said the how is in tasks.md H-1 to H-6 while tasks.md has H-1 to H-7; it now says H-1 to H-7. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae

Re-review (round 2): the previous findings and the lines changed in 8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23..HEAD (fix fedc9f5a, records b44cb217; the merge of origin/main 431901c6 is not under review). No new finding.

In-scope specs: openspec/changes/commit-message-from-diff/specs/change-delivery/spec.md (delta, four ADDED requirements, unchanged in the range), openspec/specs/commit-attribution/spec.md (cross-cutting: the attribution lines and trailer checks of the same agent, as the merged base now holds it), openspec/specs/change-delivery/spec.md (baseline; the commit-step hand-off to the commit role). No paired tech spec (devkit-lite, no design.md). Recorded decisions: ADR 0002 (the agent never merges, unchanged), ADR 0034 (release note), ADR 0025 as amended by ADR 0038 (now both cited by proposal.md, and the citation matches ADR 0038 decision 1); no contradiction and no open decision touched.

### Coverage
| Requirement | Status |
|-------------|--------|
| The commit agent writes the message from the staged diff | covered (M1, M2, M6; C1, C7, C8) |
| A commit of the change's own folder claims no product change | covered (M3, M7; C2; see F4) |
| A caller's body between the two labelled lines is kept as given | covered (M4; C3, C7; see F3) |
| A caller's body with a missing label or no line is refused | covered (M5; C4, C4b, C5, C6) |
| commit-attribution: The commit agent writes the caller's attribution lines over its own | covered (Attribution section not edited; the committing runs carry exactly the caller's trailer) |
| commit-attribution: The commit agent ends the message with a separated trailer block, and checks it before and after the commit | covered (those bullets not edited; the caller's-body bullet keeps both checks, now pinned by M4) |

### Scope
No scope creep: the new Preconditions item 5 is the refusal requirement moved to where the agent acts, its "no git add and no git restore" sentence serves the scenario "No end line", the reworded log sentence matches the scenario "A log under proof/ is named, not described", and the test edits pin delta text. The two generated copies carry the same edits. The skill text is not changed in the range.

### Checks run in this review
- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-message-from-diff " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: 7 tests, 7 pass.
- `openspec validate commit-message-from-diff --type change --strict`, `gen-agents.mjs --check`, `gen-catalog.py --check` and `scripts/check.py` pass; the template and the installed .compozy agent are identical; `git status --porcelain` is empty afterwards.
- The large proof logs (mutations, locate-alone, gate-own-files, real-run-session-logs) were read by targeted extraction of headers, selected, result and summary lines; the mutations log holds 17 runs, each 6 pass and 1 fail.

### Summary
- 6 findings (0 blocking, 3 important, 3 nit) + 0 praise; open: F4; fixed: F1, F2, F5, F6; refuted: F3
