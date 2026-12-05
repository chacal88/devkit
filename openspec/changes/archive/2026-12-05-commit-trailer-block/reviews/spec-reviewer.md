Verdict: approved
Commit: 4b818a719ed46d3a931261001feb4cecd9f317fd

## Spec review — commit-trailer-block

### Findings
- [important] plugins/core/agents/commit-and-pr.md:42 — Requirement "The commit agent checks the trailer block before and after the commit", scenarios "Every message the agent writes is checked" and "None runs no check": the agent also skips both checks "when the message has no attribution line of trailer form" (no block and no environment line, a block with only PR footer lines or only lines not of trailer form); the delta exempts only `none` and calls that write no message, so this second exemption lives only in tasks.md H-1 and T5. No line could go missing in that case, but the spec should state the exemption or the text should drop it. · fixed in 341fcf0d
- [important] docs/openspec-flow.md:236 — The added sentence says the commit agent "pushes no commit that misses one", which no requirement states and the change itself says is not so: scenario "The confirmation misses a line" bars the push only in the call that made the commit, a later `push` writes no message and runs no check (scenario "A call that writes no message"), and evidence.md and proof/checks.txt record that the loop's next `push` would push the refused commit. Scope the sentence to that call. · fixed in 341fcf0d
- [nit] plugins/core/agents/commit-and-pr.md:78 — The bullet "End the commit message with exactly the text after each `Commit trailer:` line, in order" reads against the MODIFIED scenario "The caller gives lines" (lines not of trailer form go before the block, order kept within each group); in case c4 the agent's first message file followed the block's order in one paragraph and only the pre-commit check corrected it (proof/run-c4.jsonl). · fixed in 341fcf0d
- [nit] .compozy/kit-manifest.json:18 — The recorded digest of agents/commit-and-pr/AGENT.md equals the file at origin/main (8f543499...) and is stale after the hand copy (now cd70bdd0...); under compozy-kit-setup "A re-run never replaces an edited file without the owner's yes", if the template changes again before an installer run records the new bytes, this unedited file is reported edited. tasks.md H-4 justifies leaving it by pr-verifier's digest and does not mention that this one matched.

In-scope specs: openspec/changes/commit-trailer-block/specs/commit-attribution/spec.md (delta), openspec/specs/commit-attribution/spec.md (baseline). Cross-cutting, read for the parts the change touches: openspec/specs/shell-writes/spec.md, openspec/specs/compozy-kit-setup/spec.md.

Re-review of range e8350314946e617a69ae0116f879478d17122dbe..HEAD: the previous findings and the lines changed since. No new finding.

### Coverage
| Requirement | Status |
|-------------|--------|
| The commit agent writes the caller's attribution lines over its own (MODIFIED) | covered (c1, c3, c4, c9, c10, c11; T12; the baseline scenarios are kept in the delta) |
| The commit agent ends the message with a separated trailer block (ADDED) | covered (c1, c2, c3, c4, c5, c7, c11; T1 to T7, T11, T12) |
| The commit agent checks the trailer block before and after the commit (ADDED) | covered (the delta now states the exemption in scenario "A message with no attribution line of trailer form": agent step 3, T13, c3, c12; archive call c9, ordinary call c10, call that writes no message c8; `push-support` and the test-branch cherry-picks rest on T10, as evidence.md says) |
| The session appends its own attribution lines to the commit agent's prompt (unchanged) | covered (not touched by the diff) |
| Every hand-off to the commit agent asks the session for its attribution lines (unchanged) | covered (not touched by the diff) |

### Checks run
- `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-|^commit-attribution AC-"` on change-loop-remote-state-locate.test.mjs and deliver-check-archive-review-fix.test.mjs: 2 files, 45 tests, 45 pass, 0 fail.
- `python3 scripts/check.py` passed; `gen-agents.mjs --check` and `gen-catalog.py --check` exit 0; the template and `.compozy/agents/commit-and-pr/AGENT.md` are byte-equal.
- `openspec validate commit-trailer-block --type change --strict`: valid.
- Streams of c8 to c12: c8 made no commit and ran no check; c9 gated `git commit -F` on the parsed line and confirmed before the push; c10 and c11 ran the check, the commit, the confirmation and then the push; c12 ran neither check.
- `proof/gate-fix1.txt`, read by its command, exit and suite lines: 38 selected files, 2696 tests, 2692 pass, 0 fail; each of the five commands exit 0.

### Recorded decisions
The lines changed since the previous round bump no version and add no ADR, and contradict none of ADR 0034, ADR 0035 or ADR 0036 as the proposal cites them. No open decision is presupposed.

### Summary
- 4 findings (0 blocking, 2 important, 2 nit) + 0 praise; open: F4; fixed: F1, F2, F3; refuted: none
