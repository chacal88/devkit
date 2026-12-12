<!-- devkit-stage retro result=passed attempt=1 commit=1faa35b587a50268ad2a3ae8bd628a57ded71654 -->
## Retro: board-next-tick-wording

1. Went wrong: the plan gave a ready change a row that says to type `/devkit roadmap` and did not ask which other rows print it, so a named roadmap's change named the wrong command. Review round 1 rejected it and the fix cost a plan revision, a second gate and a second round. A check of the revised plan also stated a `grep -c` count that was never run (it gives 4, not 2).
2. Better next time: a plan that writes or changes a text telling the person to type a command lists every surface that prints it and what the command does on each, with a test for each. A count a plan's check states is run at the plan base first.
3. Remember: a command in a status row is checked on the named roadmap too.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A row that names a command was planned without its named-roadmap surface | project-rule | rule | project |
| 2 | A plan check stated a count nobody had run | process-friction | memory-only | user |

## Proposed updates

### `openspec/config.yaml` (project-rule)
A rule under `rules.proposal`: a text that names a command is checked on every surface that prints it.
- before: no proposal rule on texts that name a command
+ after: - "A change to a text that tells the person to type a command lists every surface that prints it (a named roadmap's row among them) and what the command does on each"
- Answer: approved
  (by the coordinator session, delegated in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes

### user memory (memory-only)
Run every count a plan's check states at the plan base before the plan is approved; a wrong count can only be fixed by a new approval.
- before: no memory line on counts in plan checks
+ after: one memory line with that sentence
- Answer: approved
  (by the coordinator session, delegated in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes

Follow-ups: the three roadmap lines (Round 70) land with the archive of archive-project-slug-scrub (PR 594), not with this one.
