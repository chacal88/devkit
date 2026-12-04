<!-- devkit-stage retro result=passed attempt=1 commit=28d81045024bc3971e35c44d7e31e6259fa62b2d -->
# Retro

1. What went wrong: on the short script the loop handed the implementation right after the plan, with no
   approval step, and the conducting session dispatched it before sending the plan to the coordinator. The
   verdicts commit `28d81045` has its `Co-Authored-By` line with no blank line before it, so git reads no
   trailer. The same stale `Number: none` item still stands in four other records.
2. How to do it better next time: send the plan and wait for its approval before dispatching the
   implementer, whatever the script; check the trailer of an agent's commit with `git log`.
3. Remember: the plan is approved before the implementation starts, on the short script too.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Records 0036, 0037, 0038 and 0044 are numbered and still say `Number: none` | doc-gap | followup | project |
| 2 | A commit by the commit agent can lose its attribution trailer for lack of a blank line | tooling | followup | project |
| 3 | The short script asks no plan approval; the conductor must send the plan and wait | process-friction | memory-only | user |
| 4 | The short script and the rule of plan approval before `implement` disagree | process-friction | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-gap)
One roadmap line for the stale number item of the other records.
- before: (no line for it)
+ after: ## Round 33: follow-ups of adr-0039-number-line
+ after: - [ ] adr-stale-number-lines (after: adr-0039-number-line) — found by adr-0039-number-line's plan (2026-12-04): `docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`, `docs/adr/0037-fast-suite.md`, `docs/adr/0038-fast-suite-own-files-by-content.md` and `docs/adr/0044-helper-conductor.md` (a second `Number:` item) are numbered and still say `Number: none`; each states its number and how it was given, from the commit that numbered it, and 0044 keeps one `Number:` item.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (tooling)
One roadmap line for the trailer the commit agent wrote without a blank line.
- before: (no line for it)
+ after: - [ ] commit-trailer-block (after: adr-0039-number-line) — found by adr-0039-number-line's delivery (2026-12-04): commit `28d81045`, written by `devkit-core:commit-and-pr`, has its `Co-Authored-By` line directly under the body's last paragraph, so git reads no trailer. The commit agent separates the caller's trailers with a blank line and checks them with `git log --format=%(trailers)`, with a test of the rule in the suite that owns the agent's text.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (process-friction)
One roadmap line for the plan approval the short script never asks.
- before: (no line for it)
+ after: - [ ] lite-plan-approval (after: adr-0039-number-line) — found by adr-0039-number-line (2026-12-04): the `devkit-lite` loop asks no plan approval at any point, while `CLAUDE.md` (Gates) says the owner approves the plan before `implement`; the approval of that change was given only in conversation and no file records it. Decide whether the short script records an approval or the rule is reworded.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04
- Answer: approved
- Applied: yes

### user memory (memory-only)
On the short script too, send the plan and wait for its approval before dispatching the implementer.
- Answered by: the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-04
- Answer: approved
- Applied: yes
