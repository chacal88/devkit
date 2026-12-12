<!-- devkit-stage retro result=passed attempt=1 commit=d1052d2096408f8937f53304080e078ee6648e65 -->
## Retro: unreadable-action-fake-git

1. Went wrong: the gate ran with a `TMPDIR` whose real path (19 bytes under `/private`) is over the suite's 11-byte limit for nested run roots, so the run printed a notice; task 1.8 asked for a `pass` row where `pr-verifier` writes a `train:` row; the branch's commits carry a placeholder author that the shared repository config held during the change.
2. Better next time: start a gate with a `TMPDIR` whose real path is 11 bytes or fewer; word a task on a part of `devkit.delivery.train` as a `train:` row; read `git config --show-origin user.email` before the first commit of a change.
3. Remember: check the commit identity and the real `TMPDIR` length before the first commit and the first gate.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The nested-run-root limit counts the real path of `TMPDIR` | environment | memory-only | user |
| 2 | A `devkit.delivery.train` check is a `train:` row, never a `pass` row | process-friction | memory-only | user |
| 3 | A placeholder `user.name` and `user.email` sat in the shared repository config; the override is gone, the writer is unknown | environment | followup | project |

## Proposed updates

### user memory (memory-only)
A gate's `TMPDIR` must have a real path of 11 bytes or fewer (`/private` counts on macOS), or the suite prints a nested-run-root notice.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A plan task on a `devkit.delivery.train` check asks for a `train:` row in `evidence.md`, not a `pass` row.
Answered by the coordinator session, delegated in `openspec/standing-answers.md:7`.
- Answer: approved
- Applied: yes
