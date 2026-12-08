<!-- devkit-stage retro result=passed attempt=1 commit=fa3f560dd89af3bdab6b73267b787ee010990f6d -->
## Retro: train-head-orphan-registration

1. Went wrong: H25 asserted one platform's error code (`EACCES|EPERM`) from a failed folder delete. On macOS, where the trains
   depart, removing a folder that holds a read-only subfolder reports `ENOTEMPTY` on the parent, so train 88 left the pull request
   behind and spent four whole-suite runs on it. The branch was also 91 commits behind `main`, so the review fix needed a base merge,
   new gates and a review round.
2. Better next time: a test that depends on the error code of a failed filesystem call accepts the codes of every platform the trains
   run on, or asserts the effect; a test that relies on file permissions gets a one-file run on the Mac before the change boards.
3. Remember: a Linux-green pull request proves nothing about permission-dependent tests on macOS.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test pinned one platform's error code for a failed delete | bug-class | followup | project |
| 2 | Permission-dependent tests need a one-file Mac run before boarding | doc-gap | followup | project |
| 3 | H25 relies on `chmod 500`, which does not block root | tooling | followup | project |
| 4 | A local tag can differ from origin's, and `git fetch --tags` refuses | environment | memory-only | user |

## Proposed updates

### `docs/conventions.md` (project-rule)
Add the rule on error codes of failed filesystem calls in tests and the Mac run for permission-dependent tests, as one roadmap line.
- before: no line for it
+ after: a roadmap line `conventions-fs-error-codes` in `openspec/roadmaps/train.md`: `docs/conventions.md` states that a test depending on the error code of a failed filesystem call (chmod, delete, rename) accepts the codes of every platform the trains run on (Linux and macOS) or asserts the effect, and that a test relying on file permissions gets a one-file Mac run (`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs <file>`) before the change boards.

Answered by the coordinator's session on the owner's delegation (`openspec/standing-answers.md`), 2026-12-07, with the rule placed in `docs/conventions.md` and not in `CLAUDE.md`.
- Answer: approved
- Applied: yes

### `plugins/openspec/hooks/train-head.test.mjs` (regression-gate)
Add a roadmap line so H25 skips itself when the process runs as root.
- before: no line for it
+ after: a roadmap line `train-head-h25-root-skip` in `openspec/roadmaps/train.md`: H25 of `train-head.test.mjs` skips itself when `process.getuid() === 0`, since `chmod 500` does not block root.

Answered by the coordinator's session on the owner's delegation (`openspec/standing-answers.md`), 2026-12-07.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A local tag can differ from origin's (`git fetch --tags` refuses with "would clobber"): fetch the tag needed by name and never force.

Answered by the coordinator's session on the owner's delegation (`openspec/standing-answers.md`), 2026-12-07.
- Answer: approved
- Applied: yes
