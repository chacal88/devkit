<!-- devkit-stage retro result=passed attempt=1 commit=7111b8b2c8045b681b6844afe18ecfdc2869c9dc -->
## Retro: conductor-real-run-write-refused

1. Went wrong: the first real run gave the tick the bare stored prompt, so the guard did not read the session as a tick and no refusal line was recorded; it looked like a pack defect until the diagnosis showed the guard reads a tick only from the scheduler envelope. Two raw tick transcripts reached the branch with another project's session-start output and home paths and were caught only by review round 1. Writing the flag `--concurrency=3` into the gate row's command column made `deliver-check` report a missing gate.
2. Better next time: send the envelope prompt from the first run of any proof about a tick; extract the lines a proof needs from a transcript and redact paths before anything is committed; keep the gate command column literal and put flags in the result column.
3. Remember: a proof run that "does nothing" may be testing nothing; check what the guard reads before blaming the code under proof.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A real run about a tick must send the scheduler envelope, not the bare stored prompt | memory-only | remember | user |
| 2 | Proof files keep extracted lines only, never a raw transcript, and redact home paths in a public repo | memory-only | remember | user |
| 3 | The gate row's command column is the literal `tasks.md` command; flags go in the result column | memory-only | remember | user |

## Proposed updates

### user memory (memory-only)
A real run about a tick sends the scheduler envelope (`<scheduled-task name="devkit-roadmap-tick-...">` around the stored prompt); the guard reads a tick only from it, so a bare prompt runs the session with no recorded refusal.
- before: none
+ after: one memory line with the rule above
- Answer: approved
Delegation: answered by the coordinator under `openspec/standing-answers.md`, Delegations, retro.
- Applied: yes

### user memory (memory-only)
Proof files of a real run in a public repository hold only the extracted lines the criteria cite, with home paths redacted; a raw transcript can carry another project's session-start output.
- before: none
+ after: one memory line with the rule above
- Answer: approved
Delegation: answered by the coordinator under `openspec/standing-answers.md`, Delegations, retro.
- Applied: yes

### user memory (memory-only)
In `evidence.md` a gate row's command column is exactly the command `tasks.md` names; extra flags go in the result column, because `deliver-check` matches the command text literally.
- before: none
+ after: one memory line with the rule above
- Answer: approved
Delegation: answered by the coordinator under `openspec/standing-answers.md`, Delegations, retro.
- Applied: yes
