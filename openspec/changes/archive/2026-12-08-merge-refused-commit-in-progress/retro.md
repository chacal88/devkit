<!-- devkit-stage retro result=passed attempt=1 commit=df1ce9805ba877e98d62dea5834e783406cb1552 -->
## Retro: merge-refused-commit-in-progress

1. Went wrong: the plan was approved, then result notes and ticks were written into `tasks.md`, and the loop asked for the owner's approval again (`waiting-approval-again`, digest `sha256:ad46589c30b2` to `sha256:fd7d565b44ac`) although `proposal.md`, the specs and `release.md` were unchanged. The digest already reads every checkbox of `tasks.md` as `[ ]` (`maskedBytes` in `digestPlan`, `plugins/openspec/hooks/deliver-check.mjs`), so the ticks did not move it; the ` Note: ...` suffixes appended to the task lines did. The real-run recipe H-6 hit the same wall in its scratch clone (the clone's `tasks.md` carried the notes), and its setup needed the loop's own `record-approval`. Also, a slot wait made the tests and the code land in one pass, so no red run existed until a later scratch-edit run; the first scratch edit (`mergeInProgress` returning null) left T1 to T4 green because they feed `nextStep` a state directly, and a second scratch edit was needed. The brief said `open <id>` where the command needs `--script devkit-lite --why <code>` and the request on standard input.
2. Better next time: after approval, result notes go to `evidence.md` or `proof/`, never into `tasks.md`; a recipe that ticks tasks in a scratch clone runs `record-approval` in its setup; a plan whose tests and code land together owes a red run by scratch edits, one per seam the tests feed, in the next slot; a brief to a child names `open <id> --script devkit-lite --why <code>` with the request on standard input.
3. Remember: `mergeInProgress` is the only reader of `MERGE_HEAD` in `deliver-check.mjs` and holds the three `commit` returns; its second git call (`diff --diff-filter=U`) sits outside the `try`, a nit both reviewers left open.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The lite plan digest masks the checkboxes of `tasks.md` but not the ` Note:` result suffixes, so notes written after approval cost a second approval | process | roadmap line | project |
| 2 | After approval, result notes belong in `evidence.md` or `proof/`, not `tasks.md` | process | memory | user |
| 3 | A real-run recipe that ticks tasks in a scratch clone runs `record-approval` in its setup | process | memory | user |
| 4 | Tests and code written in one pass under a slot wait owe a red run by scratch edits, one per seam the tests feed | process | memory | user |
| 5 | A child's brief names `open <id> --script devkit-lite --why <code>` and the request on standard input | process | memory | user |

## Proposed updates

### roadmap line (openspec/roadmaps/train.md, Round 87)
Line `lite-plan-digest-ignores-ticks (after: merge-refused-commit-in-progress)`: the lite plan digest reads `tasks.md` with its checkbox state and its result-note suffixes masked; test: a `tasks.md` whose only edits since approval are ticks and `Note:` suffixes keeps its approval.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
  - Scope: line, for the digest change; the rule part is memory only, the coordinator's
- Applied: yes

### memory: result notes go to evidence (no update)
After approval, result notes go to `evidence.md` or `proof/`, not `tasks.md`.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
  - Scope: memory only
- Applied: yes

### memory: record-approval in a scratch recipe (no update)
A real-run recipe that ticks tasks in a scratch clone runs `record-approval` in its setup.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
  - Scope: memory only
- Applied: yes

### memory: red run owed after a one-pass slot wait (no update)
Tests and code written in one pass under a slot wait owe a red run by scratch edits, one per seam the tests feed.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
  - Scope: memory only
- Applied: yes

### memory: open command in a child's brief (no update)
A child's brief names `open <id> --script devkit-lite --why <code>` with the request on standard input.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
  - Scope: memory only (the coordinator's brief template)
- Applied: yes
