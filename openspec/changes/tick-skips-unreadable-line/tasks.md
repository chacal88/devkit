<!-- devkit-stage tasks result=passed attempt=1 commit=97d69357852f75f8ab26c89a77bc3ce3bdc7edaa -->
# Tasks

Change: `tick-skips-unreadable-line` ([proposal.md](proposal.md), [requirements.md](requirements.md),
[release.md](release.md), [spec delta](specs/roadmap-coordination/spec.md)). Test files run through
`node scripts/test-suite.mjs <file>`, never a bare `node --test`.

## 1. The tick leaves a line it cannot read

- [x] 1.1 Add the failing tests to `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, beside
  `unreadable-line AC-5`, with `openspecFailingFor`: queue `x`, `a` with `x` failing by
  `LoopUsageError` and by `FlowUsageError`, in `en` and `pt-BR`: `a` claimed, no claim or hold for
  `x`, `lines` is the rendered `line.unreadable` (AC-1, AC-2); `x` alone: exit 0, `claim: null`,
  `lines` (AC-2); another error: exit 3, no claim (AC-3); a line taken over from a pushed branch and
  unreadable is left too (AC-1); extend `unreadable-line AC-5` to assert no `lines` key and reword its
  comment (AC-4).
- [x] 1.2 In `plugins/openspec/hooks/roadmap-loop.mjs` add `readNext(start, id, opts)` (`nextAction`;
  `{ error }` on `LoopUsageError` or `FlowUsageError`) and `readAction(start, id, opts)` over it
  (`unplacedAction`, else `readNext`); call `readAction` from `collectRoadmap`, and in `tickCmd` before
  the claim of an item whose folder is in this clone, collecting `lines` that `print` adds only when not
  empty (AC-1 to AC-4).
- [x] 1.3 Add to step 1 of `### A tick` in `plugins/openspec/skills/devkit/SKILL.md` that each entry of
  `lines` is shown as printed, character for character (never translated, shortened or rephrased), with
  a mark-based test in the same suite (AC-5).
- [x] 1.4 Run alone, one at a time, each through `node scripts/test-suite.mjs <file>`, the test files
  of `plugins/openspec/hooks/` that run `tick` (`roadmap-loop-conductor`, `roadmap-loop-sessions`,
  `tick-gate`, `request-file`, `roadmap-named`, `deliver-check-archive-review-fix`) and
  `roadmap-board`: all green (AC-4).
- [x] 1.5 Conductor: real run on a scratch project outside the repository: `tick` with an unreadable
  open line first in the queue and with it alone, and one tick session (`/devkit roadmap tick`, this
  worktree's plugin) that shows the entry; save the outputs under `proof/` (AC-1, AC-2, AC-5).
- [x] 1.6 Gate: `node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py`
  green; AC-1 to AC-5.
