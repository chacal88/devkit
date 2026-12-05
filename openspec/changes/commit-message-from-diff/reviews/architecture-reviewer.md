Verdict: rejected
Commit: 8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23

## Architecture review — commit-message-from-diff (origin/main...HEAD)

### Findings

- [important] plugins/core/agents/commit-and-pr.md:18 — friction: the refusal of a faulty caller's body, a check that must run before any mutation, lives inside an input bullet of `## Receives` instead of `## Preconditions (check without mutating)`, and in real run C4 the agent staged the file first and then ran `git restore --staged` (proof/real-run-c4.txt, evidence.md notes) - why: single owner; the section that owns pre-mutation refusals is bypassed, and that unstage would drop an index entry the caller had staged before the call, against the spec's `staged files are as before the call` (that case was not run) - direction: make the body-label check a numbered precondition and leave `## Receives` to describe the input and its two label lines, moving the strings M5 pins along with it.
- [nit] plugins/core/agents/commit-and-pr.md:44 — friction: step 3 now names two commit commands, `git commit --cleanup=verbatim -F <file>` in the caller's-body bullet (line 42) and `git commit -F <file>` in the check bullet, joined only by `the check and the confirmation below still apply` - why: locality; the byte-for-byte guarantee depends on the reader merging two bullets (C3 did so correctly) - direction: at a later edit of step 3, let one bullet own the commit command and state the verbatim flag there as its variant.
- [nit] plugins/core/skills/commit-message-guidelines/SKILL.md:58 — friction: the records-only rule is stated in the skill and again, more strictly (neither `feat` nor `fix`, scoped to the change's own folder), in the agent that loads that skill - why: leverage; a later change to the rule has two homes and M3 and M7 pin them independently, though the plan asks for both (AC-4, AC-5) - direction: keep the skill as the general rule and treat the agent bullet as its stated specialisation when either is next edited.

Analyzed:

- Owners: the commit agent (`plugins/core/agents/commit-and-pr.md`) owns the message rules and the caller's-body contract; the `commit-message-guidelines` skill owns the general format rule; the two compozy copies are generated (`gen-agents.mjs --check` reports 21 agents up to date, and `cmp` of the template against `.compozy/agents/commit-and-pr/AGENT.md` shows them equal).
- Boundaries: no code layer or import changes; the diff touches agent and skill prose, one test file and the change folder. No vendor-specific code and no persistence.
- Contract consumers enumerated: the `ship-change` rows that dispatch `devkit-core:commit-and-pr` and its Attribution section, the hand-offs of the `devkit` skill, `project-loop.mjs` (`COMMIT_RULE` and the slice's commit, open-pr and push actions), the hand-off table and `ATTRIBUTION_ASK` of `change-loop.mjs`, and the compozy copies. None of those read passes the two label lines, so the new optional input breaks no caller; the attribution block stays the last lines of the prompt, as `ship-change` writes it. No producer of a caller's body exists yet in what was read, which the proposal states as a non-goal.
- Deletion tests: skill section `## Write from the staged diff` passes (it serves sessions that write a commit without the agent); the caller's-body contract is a new optional input, not a new module, and its home is the one agent that writes commit messages; no new script, module or test file.
- ADRs: no conflict found with the decisions the proposal cites (ADR 0002 and ADR 0034 are unaffected by the diff); the new input contract is recorded in the `change-delivery` spec delta, so no new ADR is asked for.
- Not run: no test file was run by this review; the proof logs were read in part (headers, suite lines and the real-run reports and checks), not line by line.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
