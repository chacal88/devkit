<!-- devkit-stage tasks result=passed attempt=1 commit=3c33a71db70aec8d6e6105f33895c20e5c75c5bd -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `fixture-scripts-stdout-forms-tidy` · Date: 2026-12-08 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md) attempt 1, [release.md](release.md)).
Plan base: the branch at `3c33a71d` on `main` `fa3f560d`. Script: `devkit-lite` (no `design.md`: the how
is below, H-1 to H-3). Single phase.

Work only in this change's worktree, on its branch. Tests only: edit `plugins/openspec/hooks/fixture-scripts.test.mjs`
and nothing else under the product tree. Not edited:

- `stdoutForms` and `stdoutWrites`: their committed text stays as at the plan base.
- `test-fixtures.mjs`.
- `scripts/test-map.json`: no file is added or moved.
- Every other test, hook, skill, agent, document, ADR and `openspec/specs/`.

No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md`
carries the release.

**How every test run is made.**

- Run through `node scripts/test-suite.mjs`, never bare `node --test`.
- On the Avell, set `TMPDIR=/var/tmp/...` and `--concurrency=3`.
- Run it as a background command of the tool, never with a shell `&`.
- Save each run's output as printed under `openspec/changes/fixture-scripts-stdout-forms-tidy/proof/`,
  with home paths redacted.

The gate commands below are written without that prefix. Scratch files go to the session's scratchpad,
never into the tree. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.4, 2.1 |
| AC-2 | 1.2, 1.4, 2.1 |
| AC-3 | 1.3, 1.4, 2.1 |

## The how

**Each rewritten test: invariant, layer, suite.**

| Test | Invariant it keeps | Layer that owns it | Suite it lives in |
|---|---|---|---|
| `fake-gh-writes-whole AC-4 no fixture script of test-fixtures.mjs writes on stdout outside the whole-write helper` (comment only; body unchanged) | `stdoutWrites` flags a line holding `process.stdout.write`, does not flag `answer(x, 1);`, and finds no such line in `test-fixtures.mjs` | test of the fixture-scripts guard helper (`stdoutWrites` / `stdoutForms`, defined in the test file itself, reading `test-fixtures.mjs` as source) | `scripts/test-suite.mjs`, file `plugins/openspec/hooks/fixture-scripts.test.mjs`, in a process of its own |
| the new table-driven test (replaces the two `fixture-scripts-answer-forms AC-1 stdoutWrites flags ...` tests) | `stdoutWrites` flags a line holding `console.log(` and a line holding `process.stdout.end(`, one row each, and does not flag `answer(x, 1);` | test of the fixture-scripts guard helper | `scripts/test-suite.mjs`, file `plugins/openspec/hooks/fixture-scripts.test.mjs`, in a process of its own |

**H-1 The comments.** In `plugins/openspec/hooks/fixture-scripts.test.mjs`, three comments are
rewritten:

- the comment above the AC-4 test (line ~36), which says "a stdout write outside the helper, with an exit
  in the same line or the next, is what cuts an answer on a Mac";
- the two comments above the form tests (lines ~44 and ~50), which say "beside an exit".

The rewritten comments say what the helper checks: it flags each line holding one of the three forms
(`process.stdout.write`, `console.log(`, `process.stdout.end(`), whatever the other lines hold, and the
fixture module has no such line. No comment of the guard tests mentions an exit. The comment above
`stdoutForms` (line ~17) already says "a line holding one of these forms" and stays as it is. The two
form-test comments become the single comment above the table-driven test (H-2), which names its
invariant: `Invariant (fixture-scripts-answer-forms AC-1, fixture-scripts-stdout-forms-tidy AC-2): ...`.

**H-2 The table-driven test.** One test replaces the two tests at lines ~44-54, in the same place:

- Name: `fixture-scripts-stdout-forms-tidy AC-2 stdoutWrites flags a line holding console.log( or process.stdout.end(`.
  The test function takes `t`.
- The body first asserts `assert.deepEqual(stdoutWrites('answer(x, 1);'), [])`, once.
- It then loops over a table of the two forms, `['console.log(', 'process.stdout.end(']`. For each form
  it runs `await t.test(form, ...)`, which asserts that
  ``stdoutWrites(`${form}x);\nprocess.exit(0);`).length`` is `1`, with the form as the assertion's
  message.

The subtest name makes a red row name its form. The shape follows `state-listing-speed AC-2` in
`change-state-listing.test.mjs`. The AC-4 test keeps `process.stdout.write` and
`deepEqual(stdoutWrites(MODULE), [])`; the table does not repeat them.

**H-3 The scratch mutation.** With H-1 and H-2 in place, edit `stdoutForms` by hand (not with
`git checkout`) and make these runs, saving each output:

1. Drop `console.log(` and run the file.
2. Restore it, drop `process.stdout.end(` and run the file.
3. Restore it and run the file again.

Expected: each mutated run is red on exactly the dropped form's subtest, with the AC-4 test and the other
row green, and the restored run is green. Nothing of the mutation is committed: after the task,
`git diff` of `stdoutForms` against the plan base is empty.

## 1. `plugins/openspec/hooks/fixture-scripts.test.mjs`

- [x] 1.1 Rewrite the comments above the guard tests (H-1; AC-1); check: `grep -n -E "^// .*(beside an exit|an exit in the same line)" plugins/openspec/hooks/fixture-scripts.test.mjs` prints nothing, the comments above the AC-4 test and the table-driven test say the helper flags a line holding one of the forms, and the file still passes in a run of `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs`.
- [x] 1.2 Replace the two form tests with the table-driven test (H-2; AC-2); check: `grep -c "stdoutWrites('answer(x, 1);')" plugins/openspec/hooks/fixture-scripts.test.mjs` is `2` (once in the AC-4 test, once in the table-driven test), `grep -c -e "stdoutWrites flags console.log(" -e "stdoutWrites flags process.stdout.end(" plugins/openspec/hooks/fixture-scripts.test.mjs` is `0`, a run of the file passes and lists the two subtests `console.log(` and `process.stdout.end(`, and `git status --short` lists only the test file and the change folder.
- [x] 1.3 Scratch mutation proof (H-3; AC-3): run `node scripts/test-suite.mjs plugins/openspec/hooks/fixture-scripts.test.mjs` three times: once with `console.log(` dropped from `stdoutForms`, once with `process.stdout.end(` dropped, and once restored. Check: `proof/red-drop-console-log.txt` and `proof/red-drop-stdout-end.txt` each show the table-driven test failing on the dropped form's subtest alone; `proof/green-restored.txt` shows the file passing; and `git diff origin/main -- plugins/openspec/hooks/fixture-scripts.test.mjs` shows no line of `stdoutForms` or `stdoutWrites`. The evidence row reads "pass: red on the mutated helper as the plan expects", with the measured counts.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3); the run's `tier: direct`, `selected` and `suite:` lines saved under `proof/`, its own `pass` row in `evidence.md`.

## 2. Validation

- [ ] 2.1 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate fixture-scripts-stdout-forms-tidy --type change --strict` (AC-1, AC-2, AC-3); each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line.

## Workflow follow-up

- No real run of a stage agent: the change rewrites comments and merges two tests. It does not change
  what an agent writes, and no plan rule reacts to an agent's failure, so CLAUDE.md's real-run rules do
  not apply.
- `scripts/test-map.json` needs no edit: no script or test is added or moved, and the file keeps its own
  entry.
- Archive the change after the review bench approves and the train merges it.
