<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> loop-place-and-evidence-followups: from the loop-place-and-evidence retro: a filtered gate (`--test-name-pattern`) that matches no test in the files it names fails instead of passing; the guard's refusal of product writes through the shell also covers `patch`; the `agents` path of review-change reads each agent's stage-1 answer from a file instead of the session retyping it as JSON; and the rest of the roadmap line. Split into what must be fixed and what can be dropped as a nit.

Classification: domain=process type=bug flags=[contract] (strict-assumed: the `devkit` script; the guard and the review-change `agents` path are relied on by every change)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Order: `fast-suite` lands before this change on `scripts/test-suite.mjs`; this change's plan is written against `scripts/test-suite.mjs` as `fast-suite` leaves it (coordinator's decision, 2026-11-28).
- A filtered run is one where `scripts/test-suite.mjs` gets `--test-name-pattern=<re>` or `--test-skip-pattern=<re>`. "No test ran" for a file means the file's child run reports zero tests that passed or failed (`pass` + `fail` = 0 in the counts `counts()` reads); a test skipped or left out by the pattern does not count as run. The planner checks how `node --test` reports tests a name pattern leaves out (the retro's case reported `tests 1` and `tests 8` on a file whose intended tests had moved away) and states it in the design.
- The check is per file: one named or selected file where no test ran makes the whole run fail, even when other files ran tests (grill question 1).
- An unfiltered run keeps today's behaviour: a file with no test is not made red by this change.
- Under `--own-files`, a selection of no test file still exits 0 and prints `selected no test file ...` (CLAUDE.md working rule). The new rule applies to the files that were selected when a pattern is also given.
- Guard: while product code is closed, `plugins/openspec/hooks/guard.mjs` refuses `patch` through the shell when the diff it applies touches a product-code path; when the targets cannot be read (diff on standard input from a pipe, a path built from a variable), it refuses as well, with a reason that says the targets could not be read (grill question 2). `git apply`, `python -c`, `node -e`, `dd` and `ed` stay out.
- A `patch` whose diff touches only non-product paths (the change folder, docs) is allowed, as `sed -i` on those paths is today.
- `agents` path of review-change: each stage-1 reviewer agent writes its stage-1 object to a JSON file at a path its job gives, in the scratch or temp folder, never in the repository (`plugins/core/skills/review-change/SKILL.md`, "Inputs are JSON files in the scratch or temp folder"). `plugins/core/skills/review-change/scripts/review-round.mjs` `verify` and `outcomes` read those files by path, so the session no longer retypes the objects as JSON.
- A reviewer that leaves no file, or a file that does not parse, is the existing `failed` entry `review stage failed: <reviewer> review`, re-run once with the Agent tool, as today.
- The Workflow path (`plugins/core/skills/review-change/scripts/review-round.workflow.js`) is not changed.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1 `filtered-empty-file-fails`: `node scripts/test-suite.mjs --test-name-pattern=<re> <file>` where no test of `<file>` runs exits non-zero and names `<file>` as the file where no test ran; the same run with a pattern that matches a test of `<file>` exits 0.
- AC-2 `filtered-one-empty-among-many`: a filtered run over two files, where tests run in one and none in the other, exits non-zero and names only the empty file.
- AC-3 `skip-pattern-same-rule`: `--test-skip-pattern=<re>` that leaves no test to run in a named file fails the same way as AC-1.
- AC-4 `unfiltered-and-own-files-unchanged`: an unfiltered run and an `--own-files` run that selects no test file keep today's exit code and lines.
- AC-5 `guard-refuses-patch`: while product code is closed, the guard refuses `patch -p1 < x.diff` and `patch -p1 -i x.diff` when `x.diff` touches a product-code path, and its reason names the path; the same commands on a diff that touches only the change folder are allowed.
- AC-6 `guard-patch-unreadable-target`: while product code is closed, the guard refuses a `patch` whose diff it cannot read, with a reason saying so.
- AC-7 `stage1-from-files`: on the `agents` path, `review-round.mjs verify` and `outcomes` accept the stage-1 answers as file paths and give the same jobs, `failed` and outcomes as when the same objects are passed inline; a missing or unparseable file gives `review stage failed: <reviewer> review`.
- AC-8 `agents-path-real-run`: one real review round on the `agents` path, run in this change before its first review round, shows each stage-1 reviewer writing its file and the session passing only paths; its record is in `evidence.md` (CLAUDE.md: a change that alters what an agent writes has its real-run proof in `evidence.md` before the first review round).

## Out of scope

- Shell writers other than `patch` (`git apply`, `python -c`, `node -e`, `dd`, `ed`): the retro saw only `patch`.
- The review nits of the old roadmap line: the three-path cap of deliver-check's `commit` reason in the spec delta, and a test pairing a dirty change folder with a stale reviewer and an undisposed finding (coordinator's decision, 2026-11-28).
- The Workflow path of review-change.
- Making an unfiltered run fail on a file with no test.

## Grill

### Answered by triage

1. [edges] A reviewer that leaves no valid stage-1 answer → the existing entry `review stage failed: <reviewer> review`, re-run once with the Agent tool (source: `plugins/core/skills/review-change/scripts/review-round.mjs:64-88`, `plugins/core/skills/review-change/SKILL.md:100`).
2. [scope] Where the stage-1 files live, and which path changes → scratch or temp folder, never the repository; only the `agents` path (source: `plugins/core/skills/review-change/SKILL.md:94`, `openspec/changes/archive/2026-11-24-loop-place-and-evidence/retro.md:17`).
3. [end effect] `--own-files` with no selected test file → stays a pass, `selected no test file (<n> own files)` (source: `CLAUDE.md`, Working rules; `scripts/test-suite.mjs:531-534`).

### Questions asked

1. [end effect] When a name-filtered gate over one or more files goes red → per file: any named or selected file where no test ran makes the run fail, even when other files ran tests; it is the reading that catches the retro's case, where the gate's other files hid the empty one (answered by the coordinator's session on the owner's delegation of 2026-11-28)
2. [scope] What the guard refuses beyond today's shell writers → only `patch`, the writer the retro saw; refused when its diff touches a product-code path, and also when the guard cannot read the diff's targets, the conservative reading for a gate (answered by the coordinator's session on the owner's delegation of 2026-11-28)

### Decided by the coordinator

1. [project rules] Order against `fast-suite` on `scripts/test-suite.mjs` → `fast-suite` goes first; on `plugins/openspec/hooks/deliver-check.mjs` the order is `fast-suite`, `forced-merge-release-edit`, then this change.
2. [scope] The review nits of the old roadmap line → out of scope.
