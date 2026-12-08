<!-- devkit-stage tasks result=passed attempt=1 commit=none -->
# Tasks

Change: `fixture-scripts-answer-forms` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `48182c5e` on `main` `9d6ed0cc`. Script: `devkit-lite` (no `design.md`: the how
is below, H-1 to H-3). Single phase.

Work only in this change's worktree, on its branch. Tests-only: edit `plugins/openspec/hooks/fixture-scripts.test.mjs`
and nothing else under the product tree. Not edited: `test-fixtures.mjs`, `scripts/test-map.json` (no
new test file), every other test, hook, skill, agent, document, ADR and `openspec/specs/`. No task bumps
a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, with
`TMPDIR=/var/tmp/...` on the Avell and `--concurrency=3`, as a background command of the tool, never with
a shell `&`. Save each run's output as printed under
`openspec/changes/fixture-scripts-answer-forms/proof/`, with home paths redacted. A gate command below is
written without that prefix. Scratch files go to the session's scratchpad, never into the tree; end every
task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5, 2.1 |
| AC-2 | 1.2, 1.3, 1.4, 1.5, 2.1 |
| AC-3 | 1.2, 1.3, 1.5, 2.1 |

## The how

**H-1 The helper.** In `plugins/openspec/hooks/fixture-scripts.test.mjs` (line ~18) `stdoutWrites` tests
`l.includes('process.stdout.write')`. Replace the test with a module constant of the three literal forms,
`['process.stdout.write', 'console.log(', 'process.stdout.end(']`, and `forms.some((f) => l.includes(f))`;
the `<line>: <text>` output and the name stay. Update the comment above it to say the lines flagged hold
one of those three forms.

**H-2 The tests.** Two new tests right after the AC-4 test, named
`fixture-scripts-answer-forms AC-1 stdoutWrites flags console.log(` and
`fixture-scripts-answer-forms AC-1 stdoutWrites flags process.stdout.end(`, each with a header comment
naming its invariant (a stdout write in that form beside an exit cuts an answer on a Mac). Each asserts
`stdoutWrites('<form>(x);\nprocess.exit(0);').length === 1` for its own form, and
`deepEqual(stdoutWrites('answer(x, 1);'), [])`. The AC-3 assertion `deepEqual(stdoutWrites(MODULE), [])`
already lives in the AC-4 test and now runs with the wider helper; it stays there.

**H-3 The red proof.** With the new tests in place, put the old one-form test back into `stdoutWrites` by
an edit (not by `git checkout`), run the file, save the output, then restore the three-form helper by an
edit. Expected: both new tests red, every other test green. Nothing of the red state is committed.

## 1. `plugins/openspec/hooks/fixture-scripts.test.mjs`

- [x] 1.1 Widen `stdoutWrites` to the three forms and update its comment (H-1; AC-1); check: `grep -c "console.log(" plugins/openspec/hooks/fixture-scripts.test.mjs` is at least `1` and the file's existing tests (T-1 to T-4) still pass in a run of it.
- [x] 1.2 Add the `console.log(` test (H-2; AC-1, AC-3); check: it passes in a run of the file, with the scratch script returning one flagged line, `answer(x, 1);` none, and `stdoutWrites(MODULE)` still `[]` in the AC-4 test.
- [x] 1.3 Add the `process.stdout.end(` test (H-2; AC-1, AC-3); check: it passes in a run of the file, with the same three results.
- [x] 1.4 Red proof (H-3; AC-2): run `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` with the old `stdoutWrites`, then restore it; check: the saved output `proof/red-old-stdoutwrites.txt` shows both new tests failing, and a second run with the three-form helper passes, saved as `proof/green-three-forms.txt`; `git diff --stat` lists only the test file. Its evidence row reads "pass: red on the base as the plan expects" with the measured counts.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3); the run's `tier: direct`, `selected` and `suite:` lines saved under `proof/`, its own `pass` row in `evidence.md`.

## 2. Validation

- [x] 2.1 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate fixture-scripts-answer-forms --type change --strict` (AC-1, AC-2, AC-3); each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line.

## Workflow follow-up

- No real run of a stage agent: the change alters a test helper, not what an agent writes, and no plan
  rule reacts to an agent's failure (CLAUDE.md's real-run rules do not apply).
- The comment above the AC-4 test ("with an exit in the same line or the next") is left as is: the
  helper flags every such line whether or not an exit is near, and the change does not widen it.
- Archive the change after the review bench approves and the train merges it.
