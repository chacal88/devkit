Verdict: rejected
Commit: e8350314946e617a69ae0116f879478d17122dbe

## Spec review — commit-trailer-block

### Findings
- [important] plugins/core/agents/commit-and-pr.md:42 — Requirement "The commit agent checks the trailer block before and after the commit", scenarios "Every message the agent writes is checked" and "None runs no check": the agent also skips both checks "when the message has no attribution line of trailer form" (no block and no environment line, a block with only PR footer lines or only lines not of trailer form); the delta exempts only `none` and calls that write no message, so this second exemption lives only in tasks.md H-1 and T5. No line could go missing in that case, but the spec should state the exemption or the text should drop it.
- [important] docs/openspec-flow.md:236 — The added sentence says the commit agent "pushes no commit that misses one", which no requirement states and the change itself says is not so: scenario "The confirmation misses a line" bars the push only in the call that made the commit, a later `push` writes no message and runs no check (agent line 43, scenario "A call that writes no message"), and evidence.md and proof/checks.txt record that the loop's next `push` would push the refused commit. Scope the sentence to that call.
- [nit] plugins/core/agents/commit-and-pr.md:78 — The unchanged bullet "End the commit message with exactly the text after each `Commit trailer:` line, in order" reads against the MODIFIED scenario "The caller gives lines" (lines not of trailer form go before the block, order kept within each group); in case c4 the agent's first message file followed the block's order in one paragraph and only the pre-commit check corrected it (proof/run-c4.jsonl). "The shape" paragraph does state the right order.
- [nit] .compozy/kit-manifest.json:18 — The recorded digest of agents/commit-and-pr/AGENT.md equalled the file at origin/main and is stale after the hand copy; under compozy-kit-setup "A re-run never replaces an edited file without the owner's yes", if the template changes again before an installer run records the new bytes, this unedited file is reported `edited`. tasks.md H-4 justifies leaving it by pr-verifier's digest and does not mention that this one matched.

In-scope specs: openspec/changes/commit-trailer-block/specs/commit-attribution/spec.md (delta), openspec/specs/commit-attribution/spec.md (baseline). Cross-cutting, read for the parts the diff touches: openspec/specs/shell-writes/spec.md, openspec/specs/compozy-kit-setup/spec.md.

### Coverage
| Requirement | Status |
|-------------|--------|
| The commit agent writes the caller's attribution lines over its own (MODIFIED) | covered (c1, c3, c4; every baseline scenario is kept in the delta) |
| The commit agent ends the message with a separated trailer block (ADDED) | covered (c1, c2, c3, c4, c5, c7; T1 to T7, T11) |
| The commit agent checks the trailer block before and after the commit (ADDED) | partial: an exemption the delta does not state (F1); all six scenarios have agent text, the archive call and calls that write no message rest on text and T10 only, as evidence.md says |
| The session appends its own attribution lines to the commit agent's prompt (unchanged) | covered (not touched by the diff) |
| Every hand-off to the commit agent asks the session for its attribution lines (unchanged) | covered (not touched by the diff) |

### Checks run
- `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: 11 tests, 11 pass, 0 fail.
- `python3 scripts/check.py` passed; `gen-agents.mjs --check` and `gen-catalog.py --check` exit 0; the template and `.compozy/agents/commit-and-pr/AGENT.md` are byte-equal.
- `openspec validate commit-trailer-block --type change --strict`: valid.
- `git log -1 --format='[%(trailers)]' 28d81045` prints `[]`; commit 28d81045 is not rewritten.

### Recorded decisions
ADR 0034 (release note, no version bumped by the change), ADR 0035 (the release step's own trailers are not the commit agent's) and ADR 0036 (the new map key) are not contradicted. No open decision is presupposed.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
