Verdict: approved
Commit: b44cb2178584897b388015a87f1b6fcd293477fd

## Architecture review — commit-message-from-diff (re-review, 8a3880bf..HEAD)

### Findings

- [important] plugins/core/agents/commit-and-pr.md:18 — friction: the refusal of a faulty caller's body, a check that must run before any mutation, lived inside a `## Receives` bullet instead of `## Preconditions`, and in real run C4 the agent staged the file and then unstaged it - why: single owner; an unstage would drop an index entry the caller had staged - direction: make the body-label check a numbered precondition. · fixed in fedc9f5a099b082b7ca810e4b24eba87e32aecae
- [nit] plugins/core/agents/commit-and-pr.md:45 — friction: step 3 names two commit commands, `git commit --cleanup=verbatim -F <file>` in the caller's-body bullet (line 43) and `git commit -F <file>` in the check bullet, joined only by `the check and the confirmation below still apply` - why: locality; the byte-for-byte guarantee depends on the reader merging two bullets - direction: at a later edit of step 3, let one bullet own the commit command and state the verbatim flag there as its variant.
- [nit] plugins/core/skills/commit-message-guidelines/SKILL.md:58 — friction: the records-only rule is stated in the skill and again, more strictly (neither `feat` nor `fix`, scoped to the change's own folder), in the agent that loads that skill - why: leverage; a later change to the rule has two homes pinned independently by M3 and M7, though the plan asks for both (AC-4, AC-5) - direction: keep the skill as the general rule and treat the agent bullet as its stated specialisation when either is next edited.

Analyzed:

- Scope: the previous three findings and the lines changed in `8a3880bf..HEAD` by `519b8fd5`, `fedc9f5a` and `b44cb217`; the base merge `431901c6` is not under review, as the round states.
- F1: the check is now item 5 of `## Preconditions (check without mutating)`, it names the ordering (before any command that changes the index, the files or the remote) and forbids `git add` and `git restore` on a refusal; the Receives bullet only describes the input and points to it, so the rule has one owner. M5 moved its pins to the Preconditions slice. `proof/real-run-c4b.txt` runs the case that was missing (a version the caller had staged plus a further working-tree edit): head, remote, staged diff and unstaged diff are the same before and after, and the logged commands are read-only. The check sections of C4, C5 and C6 report no `git add` or `git restore`.
- Owners and boundaries: the other product edit is one reworded sentence of step 3 (a log under `proof/` may be named; its content is not described), in the agent that owns the message rules. No new module, script or home, so no new deletion test applies.
- Contract consumers: a grep of `plugins`, `.compozy` and `docs` for the start label line finds it only in the agent, its two generated copies and the test file; moving the check changes no label, refusal string or outcome shape. `gen-agents.mjs --check` reports 21 agents up to date and `cmp` of the compozy template against the installed copy shows them equal.
- ADRs: no conflict seen in the changed lines; the revised Dependencies line of the proposal cites ADR 0038 beside ADR 0025.
- Not run: no test file was run by this review. The change-folder records (proof logs, evidence, round 1 review files) were read in part (headers, check sections, suite lines, C4b in full), not line by line. `git status --porcelain` showed no uncommitted path.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F2, F3; fixed: F1; refuted: none
