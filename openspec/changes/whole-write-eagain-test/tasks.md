<!-- devkit-stage tasks result=passed attempt=1 commit=305bd454c8c8ec42b67694032be0f8369b99af78 -->
# Tasks

Change: `whole-write-eagain-test` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `305bd454` on `main` `9d6ed0cc` (train 88). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `plugins/openspec/hooks/test-fixtures.mjs`, `scripts/test-map.json`, every
other test file, hook, skill, agent, document, ADR and `openspec/specs/`. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034).

**How every test run is made (this Mac).** Through `node scripts/test-suite.mjs`, never bare `node --test`,
as `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs ...`, as a background command of the
tool, never with a shell `&`. While `/var/tmp/devkit-suite/whole-suite.lock` exists, run nothing through
the suite, not even one file; check the lock before each run and again after it, and redo a run the lock
overlapped. If `test-suite.test.mjs` fails on a socket or run-root byte limit, retry the run with
`TMPDIR=/var/tmp/ds` before suspecting the change. A gate command below is written without the `env`
prefix; the run adds it and the `evidence.md` row names it in its result column, never in its command
column. Save each run's output, as printed, under `openspec/changes/whole-write-eagain-test/proof/`
(home paths redacted). Scratch files go to the session's scratchpad, never into the tree; end every task
with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.4, 2.2 |
| AC-2 | 1.1, 1.2, 1.4, 2.2 |
| AC-3 | 1.1, 1.2 |
| AC-4 | 1.1, 1.3, 2.1 |

## The how

**H-1 The base.** The local `origin/main` is `9d6ed0cc`, the branch's own base. If a later `origin/main`
moves a file or a line this plan names (`ANSWER_SOURCE`, `drainSlowly`, the `fake-gh-writes-whole`
tests, the `shared` key of `test-fixtures.mjs`), the same merge commit corrects `proposal.md` and
`tasks.md` (CLAUDE.md, the base-merge rules).

**H-2 What the case drives.** `fakeGh()` installs `<bin>/gh-node.cjs`, whose `answer` (from
`ANSWER_SOURCE`) runs `const { writeSync } = require('node:fs');` at each call and loops on
`writeSync(1, bytes, at)`, catching an error whose `code` is `EAGAIN` and retrying after a 5 ms wait. A
preload loaded with `node --require` replaces the `writeSync` property of the `node:fs` module before the
script runs, so the destructuring inside `answer` takes the wrapper. The wrapper throws once, on its first
call for fd 1, and passes every other call (later fd 1 writes, real `EAGAIN` included, and every other fd)
to the original.

**H-3 The case (`plugins/openspec/hooks/fixture-scripts.test.mjs`).** The import line of `node:fs` becomes
`import { readFileSync, writeFileSync } from 'node:fs';`. Right after the
`fake-gh-writes-whole AC-1` test (which ends at line ~73), add:

- A module constant `EAGAIN_ONCE(counter)` returning the preload's source, with the counter's path
  put in through `JSON.stringify`:

```js
const fs = require('node:fs');
const writeSync = fs.writeSync;
let thrown = false;
fs.writeSync = function (fd, ...rest) {
  if (fd === 1 && !thrown) {
    thrown = true;
    fs.appendFileSync(COUNTER, 'x');
    throw Object.assign(new Error('EAGAIN: resource temporarily unavailable, write (simulated)'), { code: 'EAGAIN' });
  }
  return writeSync.call(fs, fd, ...rest);
};
```

  (`COUNTER` stands for the `JSON.stringify(counter)` substitution.)
- A local helper `eagainOnce(gh, script)`: `folder = tmpFolder('devkit-eagain-')`;
  `counter = join(folder, 'throws')`, written empty first; the preload written as
  `join(folder, 'eagain-once.cjs')`; then
  `drainSlowly(process.execPath, ['--require', preload, script, 'pr', 'checks', '5'], gh.env)`; it resolves
  the run's `{ status, stdout, stderr }` plus `throws: readFileSync(counter, 'utf8')`.
- The test, with its invariant comment
  `// Invariant (whole-write-eagain-test AC-1, AC-2): the whole-write loop retries a stdout write that throws EAGAIN, so the answer still arrives whole.`:

| Test | Asserts (AC) | At the base |
|---|---|---|
| T-5 `whole-write-eagain-test AC-1 AC-2 the node fake gh retries a stdout write that throws EAGAIN once and hands a 200 KiB answer over whole, with its code` | `gh = fakeGh()`; `gh.set('pr-checks', { stdout: big, stderr: 'warn\n', exit: 3 })`; `run = await eagainOnce(gh, join(gh.bin, 'gh-node.cjs'))`. In this order: `run.throws` is `'x'` (the preload threw exactly once, AC-2); `run.status` is 3; `run.stdout.toString()` is `big` (204800 bytes, more than one 64 KiB pipe write, byte for byte, AC-1); `run.stderr.toString()` is `'warn\n'` | Green (the retry is in the base); red against the copy of H-4 |

The folders come from `tmpFolder` only (the `test-tmp.test.mjs` scan refuses `mkdtempSync` and
`tmpdir()`); no git runs, so the git-seam fake-aware scan does not apply; neither the preload nor the
test writes `process.stdout.write` or `writeSync(1,` into `test-fixtures.mjs`, whose text T-1 and T-2 read.

**H-4 The red run (AC-3), once, on this Mac.** In `eagainOnce`'s call inside T-5 only, the script argument
is changed for the run to a copy: read `join(gh.bin, 'gh-node.cjs')`, replace
`if (e.code !== 'EAGAIN') throw e; ` with `throw e; `, assert the text changed, write it as
`join(gh.bin, 'gh-node-no-retry.cjs')` and pass that path. The run is
`node scripts/test-suite.mjs --test-name-pattern="^whole-write-eagain-test" plugins/openspec/hooks/fixture-scripts.test.mjs`;
it must fail T-5 on `run.status` (the uncaught `EAGAIN` exits 1, not 3) with `run.throws` already `'x'`.
Then the temporary lines are removed by hand (an edit, never `git checkout`), and the green run of task 1.1
is made again. The `evidence.md` row of the red run reads
`pass: red against the copy without the EAGAIN catch, as the plan expects (...)` with the failing
assertion's actual and expected values, never `fail`, which `deliver-check` counts as an open defect.

**H-5 The test map.** No file is added, moved or deleted, so `scripts/test-map.json` needs no edit:
`fixture-scripts.test.mjs` is already a suite file linked from the `shared` key of `test-fixtures.mjs`, and
the runner refuses only a map that misses a suite file (CLAUDE.md). The gates select the file itself (S1)
and the five `scanners` (S8) in both tiers, since the file has no `direct` entry; the runner accepting the
map in the gate run is the proof.

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| A real `EAGAIN` on the Mac pipe also reaches the wrapper and is miscounted | LOW × LOW | the wrapper counts only its own throw (`thrown` is set before the record); later calls go to the original, and the loop catches a real `EAGAIN` as before |
| `fs.appendFileSync` inside the wrapper calls the wrapper again | LOW × LOW | `thrown` is already true and the counter's fd is not 1, so the call passes through |
| The red-run edit is left in the file | LOW × MEDIUM | task 1.2's check greps `no-retry` out of the file and repeats the green run |
| The long worktree name pushes `test-suite.test.mjs` (a scanner) past the socket byte limit | MEDIUM × LOW | retry with `TMPDIR=/var/tmp/ds`, named in the row's result column |

## 1. The EAGAIN case

- [x] 1.1 Add `EAGAIN_ONCE`, `eagainOnce` and T-5 to `plugins/openspec/hooks/fixture-scripts.test.mjs` and the `writeFileSync` import (H-2, H-3; AC-1, AC-2, AC-3 with the retry, AC-4); check: `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` passes all five tests (T-1 to T-4 unchanged, T-5 new), output saved as `proof/fixture-scripts-green.txt`, its own row in `evidence.md`.
- [x] 1.2 Make the red run of H-4 against the copy without the `EAGAIN` catch, then remove the temporary lines (AC-2, AC-3); check: `proof/red-no-eagain-catch.txt` shows T-5 failing on its status with `throws` at `'x'` and the other selected tests absent, `grep -c "no-retry" plugins/openspec/hooks/fixture-scripts.test.mjs` prints 0, and the run of task 1.1 passes again, saved as `proof/fixture-scripts-green-after-red.txt`; both rows in `evidence.md`, the red one worded as H-4 states.
- [x] 1.3 Confirm `scripts/test-map.json` needs no edit (H-5; AC-4); check: `git status --short` and `git diff --name-only origin/main` list neither `scripts/test-map.json` nor `plugins/openspec/hooks/test-fixtures.mjs`.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2); the run's `tier: direct`, `selected` and `suite:` lines saved under `proof/`, each part its own `pass` row in `evidence.md`, the `env TMPDIR=...` prefix named in the result column.

## 2. Validation

- [x] 2.1 Record the scope of the change (AC-4); check: `git diff --name-only origin/main` lists only `plugins/openspec/hooks/fixture-scripts.test.mjs` and files under `openspec/changes/whole-write-eagain-test/`, its output in an `evidence.md` row.
- [x] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate whole-write-eagain-test --type change --strict` (AC-1, AC-2); each part its own `pass` row in `evidence.md`, the selective part with its `selected` lines and `suite:` line, the `env TMPDIR=...` prefix named in the result column.

## Workflow follow-up

- No real run of a stage agent: the change adds a test, not what an agent writes, and no plan rule reacts
  to an agent's failure (CLAUDE.md's real-run rules do not apply).
- Archive the change after the review bench approves and the train merges it.
