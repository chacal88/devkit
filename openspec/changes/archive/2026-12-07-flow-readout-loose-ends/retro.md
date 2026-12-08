<!-- devkit-stage retro result=passed attempt=1 commit=7545feecbbbd02d66cd678d43703327801827a7d -->
## Retro: flow-readout-loose-ends

1. Went wrong: the session wrote the new test in `flow-check.test.mjs` while the grill was still open, before the plan was approved. The hooks guard did not refuse the edit. It was undone at once (the draft kept as a patch outside the repository, nothing committed), and the test was written again after the approval was recorded. The guard also refused the session's own `evidence.md`, which only `pr-verifier` writes, and the loop's `next` and `open` calls took several tries to get their flags right.
2. Better next time: no write to a product test file before `record-approval`, whatever the hook lets through; dispatch `pr-verifier` for `evidence.md` from the start of the evidence step; build each loop call from its usage line.
3. Remember: a tests-and-comments change is still a change; the plan gate applies to the test file as to product code.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The session edited a test file before the plan approval was recorded; the guard did not refuse it | process-friction | lesson in this retro only | repo |
| 2 | The hooks guard does not refuse a write to a product test file while the plan approval is not recorded | tooling | roadmap line | repo |
| 3 | `change-loop.mjs open` needs `--script`, `--why` and the request on standard input, and `next` needs `--lang` | tooling | rejected as a repository change; lesson only (child briefs carry the exact `open` call) | repo |
| 4 | `evidence.md` is written only by `pr-verifier`; the main session dispatches it | process-friction | lesson (memory scope), no repository file | user |

## Proposed updates

### lesson: write no test file before the plan approval (retro only)
No write to a product test file before `record-approval`, even where the hooks guard lets it through; the plan gate covers tests as it covers code.
- Answer: approved
  - Scope: a lesson in this retro only, no rule file edit (`CLAUDE.md` stays a map; a rule, if one is ever written, goes to `docs/conventions.md`, and the roadmap line below covers it mechanically)
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### roadmap line: the guard refuses a test write before the plan approval
A line in this archive's `## Round` section of `openspec/roadmaps/train.md`: the hooks guard refuses a write to a product test file while the plan approval is not recorded.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### lesson: exact loop calls (retro only)
`change-loop.mjs open` needs `--script`, `--why` and the request on standard input, and `next` needs `--lang`.
- Answer: rejected: not a repository change, lesson only (child briefs already carry the exact `open` call)
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: no

### user memory (memory-only)
Dispatch `pr-verifier` for `evidence.md`; the guard refuses the main session's own write of it.
- Answer: approved
  - Scope: a lesson (brief note, memory scope), no repository file
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
