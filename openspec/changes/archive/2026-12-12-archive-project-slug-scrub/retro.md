<!-- devkit-stage retro result=passed attempt=1 commit=5d51b1f9ef1175e23a9df3455766aac058f02750 -->
## Retro: archive-project-slug-scrub

1. Went wrong: review round 1 rejected the change: "a letter or a digit and a dash" was tested only with
   a letter, while the archive held the digit case. A synthetic example in a round-1 verdict file was
   refused by the change's own new rule, so the commits from that record to the redaction fail
   `scripts/check.py`; history is not rewritten.
2. Better next time: a rule with a character class gets one test per class the data holds, and
   `check.py` runs right after the verdict files are written.
3. Remember: the check reads verdict and proof files too; write `<name>` in them.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The rule misses some boundaries and has no digit-start test | tech-debt | followup | project |
| 2 | The login remains in specs and test fixtures | tech-debt | followup | project |
| 3 | Verdict files can trip a content check | process-friction | memory-only | project |
| 4 | Character classes need one test per class | process-friction | memory-only | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (follow-up)
Round 71, line `dashed-home-boundary-gaps`.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (follow-up)
Round 71, line `dashed-home-login-outside-changes`.
- Answer: approved
- Applied: yes

### Brief notes (memory)
Run `scripts/check.py` after writing verdict files.
- Answer: approved
- Scope: memory scope, no repository file
- Applied: yes

### Brief notes (memory)
One test per character class the data holds (added to the one-test-per-guard note).
- Answer: approved
- Scope: memory scope, no repository file
- Applied: yes
