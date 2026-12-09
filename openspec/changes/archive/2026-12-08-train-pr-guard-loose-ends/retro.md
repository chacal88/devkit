<!-- devkit-stage retro result=passed attempt=1 commit=3784d582569954d48e7c49c1636459a78a2e5f19 -->
## Retro: train-pr-guard-loose-ends

1. Went wrong: nothing blocked. Review round 1 approved at `3525965f` with three nits. One test (a rejection while judging does not exit 0) also passes before the change, so it pins an invariant, not a red-before-fix case, and the plan did not say so. The awaited dispatch leaves Node's default unhandled-rejection exit (1) with a stack trace, not a `devkit guard:` message: fail-closed, but harder to diagnose.
2. Better next time: a plan that adds a test which is green at the base says so in its task line, so the reader does not look for a red run. The dispatch of `guard.mjs` could catch a rejection and print `devkit guard: <err>` before exiting 1.
3. Remember: the `bash` dispatch mirrors the `ci` path (`.then(() => process.exit(process.exitCode || 0))`), so a verdict written to stdout is not truncated, and `deliver-check.mjs` is still loaded dynamically beside `guard.mjs`, never imported.

## Proposed updates

### `docs/conventions.md` (process-friction)
One sentence under the rule about tasks and their checks: a task that adds a test which is already green at the base says so in its line, so a reader does not look for a red run.
- before: (no sentence)
+ after: a bullet in `docs/conventions.md` saying so
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (followup)
A roadmap line `guard-bash-dispatch-rejection-message (after: train-pr-guard-loose-ends)` under a new section `## Round 100: follow-ups of train-pr-guard-loose-ends` at the end of the file: a rejection from the awaited `guardBash` dispatch exits 1 with a `devkit guard:` message, not a stack trace.
- before: (no line)
+ after: `- [ ] guard-bash-dispatch-rejection-message (after: train-pr-guard-loose-ends)`
- Answer: approved
- Applied: yes
