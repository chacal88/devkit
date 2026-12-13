Verdict: approved
Commit: f4cde704c93ac58c6acb04c601dae08896532331

## Security audit — tick-leftover-code-removal (round 1)

### Findings

No exploitable vulnerability introduced or left unprotected by this diff.

**Triaged scope**
- High: `guard.mjs`, `hooks.json`, `run-file.mjs`, `roadmap-loop.mjs`, the deleted `tick-gate.mjs`.
- Medium: `change-loop.mjs`, `deliver-check.mjs`, `flow-check.mjs` (message texts and a comment), `scripts/test-map.json`, the skill and agent texts, the Compozy kit template and its manifest hash.
- Low: documents, spec deltas, tests, change records.

**Categories walked**
- Injection: no new input reaches a shell, a path or git. `takeOver` (a fetch and a worktree add) and the `@run` line target are removed. The leftover `task.id` printed by `roadmap-task-left` comes from the local run file, as the removed `end.task` did.
- Authn/authz (the guard's locks):
  - The delegated-gate exception (`recordedDelegation`) is removed. An item's session still writes no `approval.md`, answer file or standing answers; the one exception stays the retro proposals of the change whose live claim it holds. This is not a loosening.
  - The ask lock, the refusal log and the train pull-request rule still hold an item's session. The train claim rule and the record check are unchanged.
  - The `guard.mjs` copy of the conducted-run predicate and `isConducted` dropped `task` together.
  - The `review-change` Workflow exception for a scheduled prompt is removed, which is stricter.
- Exposure: the removed hook leaves no prompt reading or logging. A pattern scan of the change folder found no home path, token, private key or e-mail address.
- Crypto: none. The unused `createHash` import left the guard.
- Secrets: none added.
- Config: `hooks.json` loses only the `UserPromptSubmit` entry. No default changed.

**Discarded false positives**
- authz: a session opened by the scheduler's envelope can now write `approval.md` and ask questions (test T7) - the prompt is the one an earlier devkit stored in the owner's own task, it says to change nothing with no note, no third party feeds it, the session has only the rights of any plain session, and `proof/claude-C.txt` shows a real firing with no tool call. It is AC-5 and ADR 0054 decision 10.
- authz: a run file with only `task` is no longer conducted, so the "typed session hands nothing" rule no longer applies to it - nothing drives such a run, and the legacy roadmap locks apply instead.
- config: the drive part now forbids only creating a cron or a task, no longer naming `delete_scheduled_task`, `update_scheduled_task` and `run_scheduled_task` - no path in this diff leads a session to call them, and no code control was removed.

**The modified-requirements table (security view)**
The two lock entry points it names read the pinned predicate directly (`roadmap-loop.mjs`: `isConducted(state) || state.ended` in the stop decision, `isConducted(readRun(file))` in the agent decision), so the "condition after" column matches the code. The missing hook-level test with a task-only run opens no security path: such a run file falls to the legacy locks. I did not search every test file to confirm that no test drives it.

**How this was reviewed**
- Read the diffs of the product code, texts, spec deltas and `guard.test.mjs`.
- The other test diffs were read filtered to test names and refusal assertions; of the deleted `tick-gate.test.mjs`, the test names.
- Proof files and change records were mostly covered by the pattern scan and partial reads, not line by line.
- Ran no test. Imported the pack's hook modules from a scratch copy: all linked except `machine-probe.mjs`, which this diff does not touch and which fails on a bare import with no message.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
