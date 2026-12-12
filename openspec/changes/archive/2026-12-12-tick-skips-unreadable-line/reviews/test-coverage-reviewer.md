Verdict: approved
Commit: 0b4a6add98b5247378367bade3dd5b9848bb742c

## Coverage analysis — tick-skips-unreadable-line (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1744 — [4] No tick test has an unplaced line (folder only in a worktree whose branch is not its id): replacing `readAction` with `readNext` here would leave such a line with a `cannot be read` entry instead of claiming it, and no assertion goes red - write in: roadmap-loop-conductor.test.mjs, beside `unreadable-line AC-1`, with the `unplacedProject` setup of roadmap-loop-upfront-board.test.mjs
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1745 — [3] Every test leaves exactly one line, so keeping only the last entry (assigning instead of `lines.push`) stays green although AC-1 asks for one entry per line left; queue `x`, `y`, `a` with both unreadable would catch it - write in: roadmap-loop-conductor.test.mjs
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1672 — [3] `lines` is asserted only on the claim and `claim: null` replies; a tick that leaves `x` and then answers with a delegated hand-off (rule 4b, `action.kind` record-delegated) could drop `lines` with no test red - write in: roadmap-loop-conductor.test.mjs, one case with a handed delegated hold plus an unreadable ready line
- [nit] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:2106 — [3] The skill test pins only `each entry` and `as printed`: deleting `character for character (never translate, shorten or rephrase ...)`, the wording proof/real-run.txt shows was needed to stop a rewrite, leaves it green - write in: the same test, add `character for character` and `never translate` to its marks
- [praise] plugins/openspec/hooks/roadmap-loop-conductor.test.mjs:485 — The new tick seam is verified by outcome (claim, holds, exact `lines`) for both error classes in both languages, plus the take-over path, a prior hold, the other-error exit 3 and equality with the board's reason

In-scope surfaces: `plugins/openspec` (hooks/roadmap-loop.mjs, skills/devkit/SKILL.md)
Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs: 0; no test file was run, the pass record is proof/own-files.txt at 7b685b8e):

- `tickCmd` read before the claim, error leaves the line: caught by the four `AC-1 a tick leaves a line that fails with ...` tests (claim on `a`, exact `lines`, no hold).
- `here = true` after `takeOver`: caught by `AC-1 a tick leaves a line it has just taken over from its pushed branch` (claim on `b`).
- `if (here)` scoping (a line with no folder is claimed without a read): the read of a folderless line throws `FlowUsageError` (probed with `nextAction`), so dropping the guard would leave it unclaimed and the existing tick claim tests such as `conductor AC-4 tick: two items, one claim` would go red.
- Other errors are still thrown from `readNext`: caught by `AC-3` (exit 3, `claims` empty).
- `lines` absent when nothing was left, and the line behind the claimed one not read: caught by the extended `unreadable-line AC-5` (`'lines' in` false, `openspec.calls` unchanged).
- `readAction` rather than `readNext` in the tick (unplaced line): gap, F1.
- One entry per line left: gap, F2. `lines` on the other reply paths: gap, F3.
- `collectRoadmap` moved onto `readAction`/`readNext`: a behaviour-preserving refactor, exercised by the board tests of `unreadable-line` and `unlocated 2`.
- Skill step 1 sentence: caught in part by `AC-5 step 1 of a tick ...`, see F4.

### Well covered
- AC-1, AC-2 and AC-3 at the `tick` command level, with assertions on the run file and the reply rather than on calls made. The injected `openspec` double only simulates the external failure, and `calls > 0` shows the failure was reached.

### Summary
- 4 findings (0 blocking, 0 important, 4 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
