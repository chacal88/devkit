<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: guard-bash-dispatch-rejection-message

1. Went wrong: nothing blocked. Review round 1 approved at `92feff2e` with one nit and no blocking or important finding, so there was no verify stage and no round 2. The roadmap line said "a rejection", but the payload that reproduces the crash (`{"cwd":5,...}`) throws synchronously in `findRoot`, not as a rejection; the plan caught that by running the base first and put the catch behind `Promise.resolve().then(...)` so one catch covers both, with a test for each (T1, T2).
2. Better next time: a roadmap line that names a failure mode as "a rejection" is reproduced on the base before the plan names the test, as this plan did; the reproduction, not the line's wording, picks the payload. The exit code stays 1 as the line says, but for a Claude Code PreToolUse hook exit 1 is a non-blocking error, so a crash of the guard lets the command through: whether a guard failure should block (exit 2) is a decision of its own.
3. Remember: `guard.mjs bash` now prints `devkit guard: <message>` and exits 1 on any error inside `guardBash`, sync or async; a refusal still exits 2 through `block` and never reaches the catch.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The roadmap line 202 is delivered and still unticked | doc-gap | doc-update | project |
| 2 | A guard crash exits 1, which the host treats as non-blocking, so the command runs | tooling | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Tick the line of this change in its round, now that PR 558 is on main (v0.70.16).
- before: `- [ ] guard-bash-dispatch-rejection-message (after: train-pr-guard-loose-ends) — declared by the retro ...`
+ after: `- [x] guard-bash-dispatch-rejection-message (after: train-pr-guard-loose-ends) — declared by the retro ...`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A new line under a round of follow-ups of this change: decide whether a failure of the guard itself (the new `devkit guard: <err>` exit) should block the tool call (exit 2) or keep failing open (exit 1); today exit 1 is a non-blocking hook error, so the command that hit the crash runs unguarded.
- before: (no line)
+ after: `- [ ] guard-failure-blocks-or-opens (after: guard-bash-dispatch-rejection-message) — declared by the retro of guard-bash-dispatch-rejection-message (2026-12-10): a crash of \`guardBash\` now prints \`devkit guard: <err>\` and exits 1, which a PreToolUse hook treats as non-blocking; decide in an ADR whether the guard fails open (exit 1) or closed (exit 2) for the \`bash\` mode, and pin it with a test.`
- Answer: approved
- Applied: yes
