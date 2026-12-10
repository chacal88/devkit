<!-- devkit-stage retro result=passed attempt=1 commit=none -->
## Retro: refused-commit-auto-merge-one-predicate

1. Went wrong: Nothing blocked the delivery: review round 1 approved with no blocking or important finding. One approval round was spent twice: the plan carried a phase-1 `--own-files --direct` gate beside the evidence gate, as `CLAUDE.md` words the gate parts, while `docs/conventions.md` line 69 says a devkit-lite plan names one selective gate; the coordinator corrected it after the first approval and the plan was approved again. A second thing: the PR of a later sibling change was refused by the delivery checker (`edit-pr-body`) because its body did not name `evidence.md`.
2. Better next time: The rule for a devkit-lite plan's gate sits in `docs/conventions.md` with the full-script `--direct` phase gate named as the other case, and `CLAUDE.md` points to it. The brief to the commit agent names the change's `evidence.md` path in the PR body beside the acceptance criteria and the gate line.
3. Remember: `isRefusedCommitOff(step, why)` in `plugins/openspec/hooks/change-loop.mjs` is the one home of "the row is a refused-commit `disable-auto-merge`"; `passesBudgetHold` and `buildPart`'s `refusedOff` both read it, and tests P-1 and P-2 pin both call sites to it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `CLAUDE.md`'s gate-part sentence and `docs/conventions.md` line 69 disagree for a devkit-lite plan | project-rule | rule | project |
| 2 | The PR body names the change's `evidence.md` path, or the delivery checker asks to edit it | process | memory | coordinator |

## Proposed updates

### `docs/conventions.md` and `CLAUDE.md` (project-rule)
`docs/conventions.md` line 69 says which plans carry the `--direct` phase gate; `CLAUDE.md` gets only a pointer.
- before: line 69 says a devkit-lite plan names one selective gate, `node scripts/test-suite.mjs --own-files`; the `CLAUDE.md` sentence on gate parts names both the `--own-files --direct` phase gate and the `--own-files` evidence gate with no script named
+ after: line 69 adds that the `--own-files --direct` phase gate belongs to the full `devkit` script and a devkit-lite plan has the one `--own-files` gate row; the `CLAUDE.md` sentence gets the pointer "(full `devkit` script; a devkit-lite plan: see `docs/conventions.md`)".
- Answer: approved
- Applied: yes

### user memory (memory)
The brief to the commit agent names the change's `evidence.md` path in the PR body.
- before: the brief names the acceptance criteria and the gate line
+ after: the brief also names the `evidence.md` path of the change
- Answer: approved
- Applied: yes
