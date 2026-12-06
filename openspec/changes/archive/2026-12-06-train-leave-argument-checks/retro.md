<!-- devkit-stage retro result=passed attempt=1 commit=413ec1dbdb7c13155eaece98aa8e8399fb8672fe -->
## Retro: train-leave-argument-checks

1. Went wrong: (a) The plan claimed T22's usage-error case `--leave 12 --why` stayed a usage error, but the loop appended `--lang en` after it, so the new guard would have turned it into a refusal; the readiness round caught it, not the plan's author. (b) Round 1 of the review rejected on process, not on code: the gates had not been run again after a second base merge, and the evidence said "not rerun here", so a 25-minute gate ran on a loaded machine before round 2. (c) Open nits, none blocking: the repeat check compares numbers with `===` without a type check, a trailing `--why` is a usage error that does not name the pull request, and T22 pins only exit 3 for it.
2. Better next time: a plan that says an existing test "still passes" reads the test's real argument list first; after the last base merge run the selective gate before the first review round, as CLAUDE.md already says.
3. Remember: a parser that takes the next argument as a value must check it is not an option of the same command.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A plan claim about an existing test was false until readiness ran it | process-friction | memory-only | project |
| 2 | Gates after the last base merge were already a rule; it was skipped | process-friction | memory-only | project |

## Proposed updates

None.
