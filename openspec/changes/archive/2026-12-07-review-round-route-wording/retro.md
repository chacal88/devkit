<!-- devkit-stage retro result=passed attempt=1 commit=731825c41237867b4fc6fd0298b192a316927639 -->
## Retro: review-round-route-wording

1. Went wrong: (a) The tdd-implementer ended its phase as `failure` because task 1.3's check (run `review-round.test.mjs`) was forbidden to it by the suite slot lock the brief named, so the session ran the file under its slot and ticked 1.3 itself; a task whose check runs a test cannot be done by the agent the slot excludes from running tests. (b) Two nits of the review stayed open by plan: the new position test compares `routeLine` with its own export (`review-round.test.mjs:1000`), and the production line in `routeLine` still says "one quoted heredoc to that same path" while the spec now words the route by delimiter and target.
2. Better next time: the plan marks each task whose check runs a test as run by the session under its slot, and the implementer's brief leaves those tasks to the session (no `failure` for a check the agent was told not to run); a test that pins a seam asserts on the output line, not on two names for one function.
3. Remember: the route sentence now has one home, `routeLine(file)` in the rules section of `review-round.workflow.js`, imported by the test through `review-round.mjs`; the test file holds no copy of the sentence, so a rewording is one edit plus the byte proof.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The position test compares `routeLine` with its own export, and the prompt's wording still differs from the spec's | tooling | followup | project |
| 2 | A task whose check runs a test is left to the session under its slot, so the implementer does not end as `failure` | process | memory | user |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
One roadmap line for the two nits of the review: the self-comparing assertion and the prompt wording.
- before: the file holds no `## Round 77` section
+ after: `## Round 77: follow-ups of review-round-route-wording` then `- [ ] review-round-route-prompt-wording (after: review-round-route-wording) — found by the code-quality review of review-round-route-wording (2026-12-07), two nits: the assertion at `review-round.test.mjs:1000` compares `routeLine` with `loadRules().routeLine`, the same function; the prompt in `routeLine` still says "one quoted heredoc to that same path" where the spec says the delimiter is quoted and the redirection target is that same path, unquoted. Test: that assertion is replaced by a structural check on the line, red when the heredoc text or the closing instruction changes; `routeLine` carries the spec's wording, with the position test still green`
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### user memory (memory-only)
A note for the owner's memory: a task of a plan whose check runs a test belongs to the session that holds the suite slot, so the implementer's brief leaves it out and the implementer does not report `failure` for it. No `docs/` rule: that is the owner's call and stays pending for them.
- before: no note says who runs a task whose check runs a test while a suite lock is held
+ after: a memory note says the plan marks such tasks as run by the session under its slot, and the implementer's brief excludes them
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
