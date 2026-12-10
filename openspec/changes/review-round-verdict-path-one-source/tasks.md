<!-- devkit-stage tasks result=passed attempt=1 commit=2d1be13e25285741e244daf9f1db8916bc50f548 -->
# Tasks

Change: `review-round-verdict-path-one-source` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md); no spec delta,
`skip_specs: true`). Plan base: `2d1be13e`, cut from `origin/main` at `b16e4f2d` (train 116). Script: `devkit-lite`
(no `design.md`: the how is H-1 to H-4 below). One phase, one selective gate, as `docs/conventions.md` asks of a
devkit-lite plan.

After the owner approves this plan, the plan files (`proposal.md`, `release.md` and this `tasks.md`) are not edited
but for ticks: each task's box is ticked in this file when the task is done, the loop reads the ticks here, and a
tick does not make the approval stale, while any other edit of a plan file does. Result notes go to `evidence.md`
and `proof/`, never into a task line.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** Two files, nothing else.
  - `plugins/core/skills/review-change/scripts/review-round.workflow.js`, rules section: after the blank line that
    follows `summaryLine` (line 371 at the plan base) and before `// The route line of a writer prompt: ...`,
    insert these four lines and one blank line:
    a comment line `// The verdict file of a reviewer: the file writerPrompt names, and the file of each check-file input that review-round.mjs inputs writes.`,
    then `function verdictFileOf(args, reviewer) {`, then
    `  return args.changeDir + '/' + (args.verdictDir || 'reviews') + '/' + reviewer + '.md';`, then `}`.
    The body is one line (the tests' `VERDICT_RULE` reads it so). In `writerPrompt`, the line
    `  const file = args.changeDir + '/' + (args.verdictDir || 'reviews') + '/' + outcome.reviewer + '.md';`
    becomes `  const file = verdictFileOf(args, outcome.reviewer);`. The function is pure, so the static test
    `review round: the script holds no module loading, ...` stays green. Planned diff: 6 lines added, 1 deleted.
  - `plugins/core/skills/review-change/scripts/review-round.mjs`: the second line of `NAMES` (line 14 at the plan
    base) ends `'writeJobs', 'ownerLine', 'verdictFileOf',`; the second line of the exported destructuring of
    `loadRules()` (line 38) ends `writeJobs, ownerLine, verdictFileOf,`. Lines 190 to 192 (the comment
    `// The verdict file of a reviewer, as writerPrompt names it ...`, the `const verdictFileOf = ...` line and the
    blank line after it) are deleted, so `const INPUT_STAGES` follows the blank line after `outcomesCommand`. The
    call `verdictFileOf(a, o.reviewer)` in `inputsCommand` stays as it is and now reaches the exported rule. The
    module's header comment ("this module reads that section and exports what it defines") stays true and is not
    edited. Planned diff: 2 lines added, 5 deleted.
  - Nothing else changes: the other rules, the CLI's commands, `answerFileOf`, the `notes` lines of
    `inputsCommand`, `SKILL.md`, `git-seam.mjs`.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`, a new section
  `// ---- review-round-verdict-path-one-source: one verdict path rule for the writer prompt and the inputs (AC-1 to AC-4) ----`
  at the end of the file, after the `review-round-inputs-notes` section. The static `import` list from
  `./review-round.mjs` is not edited: a named import of `verdictFileOf` would fail the whole file at the base, so
  T-A reads the module's namespace with `await import('./review-round.mjs')`. The section reuses the file's
  helpers (`SCRIPT`, `CLI`, `here`, `baseArgs`, `bench`, `cq`, `tc`, `stage1Of`, `finding`, `mixed`, `SHA`, `seq`,
  `cli`, `answerFolder`, `answerFiles`, `tmpFolder`, `loadRules`, `spawnNodeSync`, and `readJson` and `inputVotes`
  of the `review-round-agents-path-input-helper` section); no import changes.
  - One shared helper for both mutation tests: `VERDICT_RULE = /^function verdictFileOf\(args, reviewer\) \{\n[^\n]*\n\}$/m`;
    `MARKED_RULE`, the same three-line function returning `args.changeDir + '/marker-verdicts/' + reviewer + '.md'`;
    `markerOf(args, reviewer)` giving `` `${args.changeDir}/marker-verdicts/${reviewer}.md` ``; and
    `markedWorkflow(dir)`, which reads `SCRIPT`, replaces `VERDICT_RULE` by `MARKED_RULE`, asserts the text changed
    (message: the rules section holds `function verdictFileOf(args, reviewer)`), writes it to
    `<dir>/review-round.workflow.js` and returns that path. Each folder comes from
    `tmpFolder('devkit-review-round-verdict-')`, which removes it, by its recorded path, when the test ends.
  - Three tests, each with its `// Invariant: ... Layer: ... Suite: review-round.` comment:
  - **T-A** `review-round-verdict-path-one-source AC-1 verdictFileOf is exported from the rules section, with and without verdictDir, and review-round.mjs holds no copy`
    (async). `const mod = await import('./review-round.mjs')`: `typeof mod.verdictFileOf` is `'function'`;
    `mod.verdictFileOf(baseArgs(), cq)` equals `openspec/changes/demo/reviews/code-quality-reviewer.md`;
    `mod.verdictFileOf(baseArgs({ verdictDir: 'reviews/resolution' }), cq)` equals
    `openspec/changes/demo/reviews/resolution/code-quality-reviewer.md`; `loadRules().verdictFileOf(baseArgs(), tc)`
    equals `mod.verdictFileOf(baseArgs(), tc)`. The text of `SCRIPT` between the `rules: begin` and `rules: end`
    markers matches `VERDICT_RULE`, and `SCRIPT` holds `/^function verdictFileOf\(/gm` once. The text of `CLI` does
    not match `/\b(?:const|let|var|function)\s+verdictFileOf\b/`. It asserts each variant of AC-1: without
    `verdictDir`, with it, and no copy in `review-round.mjs`. Red on the base (no export).
  - **T-B** `review-round-verdict-path-one-source AC-2 the writer prompt names the path the rule returns, a marker in a scratch copy, with and without verdictDir`.
    `const rules = loadRules(markedWorkflow(tmpFolder('devkit-review-round-verdict-')))`. For `over` in `{}` and
    `{ verdictDir: 'reviews/resolution' }`: `args = baseArgs(over)`; an outcome from `rules.outcomeOf(args,
    rules.validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit', text: 'a nit' })]), SHA), {})`;
    `rules.verdictFileOf(args, cq)` equals `markerOf(args, cq)`; `rules.writerPrompt(args, outcome)` includes
    `` `Write your verdict file ${markerOf(args, cq)}, overwriting it` `` and `` `cat > ${markerOf(args, cq)} <<'DEVKIT_VERDICT_EOF'` ``,
    and does not include `openspec/changes/demo/reviews/`. Each assertion's message is `JSON.stringify(over)`. A
    `writerPrompt` that computes its own path ignores the marker, so this test is red. Red on the base (the rules
    section holds no `verdictFileOf`, so `markedWorkflow` fails its assertion).
  - **T-C** `review-round-verdict-path-one-source AC-3 inputs finish writes the path the rule returns as each check-file file, a marker in a scratch copy, with and without verdictDir`.
    `dir = tmpFolder('devkit-review-round-verdict-')`; `markedWorkflow(dir)`; `review-round.mjs` and `git-seam.mjs`
    copied byte for byte from `here` into `dir` (`writeFileSync(join(dir, name), readFileSync(join(here, name)))`):
    `review-round.mjs` imports only `node:` modules and `./git-seam.mjs`, which imports only `node:child_process`,
    and it reads its rules from `review-round.workflow.js` beside itself (`SCRIPT_FILE`), so the copy runs on the
    marked rule. `changeDir = tmpFolder('devkit-review-round-verdict-')`; `votes = inputVotes()`. For `over` in `{}`
    and `{ verdictDir: 'reviews/resolution' }`: `args = baseArgs({ changeDir, bench: bench(cq, tc), ...over })`; a
    fresh `answerDir = answerFolder()` with `answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]:
    stage1Of(tc, [finding()]) })`; the input `{ stage: 'finish', args, answerDir, votes }` written to
    `` join(dir, `in-${seq += 1}.json`) ``; `spawnNodeSync(process.execPath, [join(dir, 'review-round.mjs'),
    'inputs', '--input', <that file>], { encoding: 'utf8' })` exits 0 with an empty stderr; for `cq` and `tc`, the
    parsed `check-file-<reviewer>.json` has `file` equal to `markerOf(args, reviewer)` and `outcome` equal to that
    reviewer's outcome from `cli('outcomes', { args, stage1Files, votes })`. Then the real CLI,
    `cli('inputs', { stage: 'finish', args, answerDir, votes })`, writes for each reviewer the `file`
    `loadRules().verdictFileOf(args, reviewer)`, which is not the marker. Each assertion's message names `over` and
    the reviewer. An `inputs` that computes its own path ignores the marker, so this test is red. Red on the base
    (`markedWorkflow` fails its assertion).
  - The existing tests stay as they are (AC-4): `delivery-models P15 ...` (two tests) and the seven
    `review-round-agents-path-input-helper` and five `review-round-inputs-notes` tests; their AC-3 test keeps its
    own path expression on line 2134, as AC-4 asks that they pass unchanged.
- **H-3, the proof by mutation of the real files** (task 1.6). (a) The literal put back in `writerPrompt` (the
  `const file` line as at the plan base): T-B fails, the other sixteen tests of the pattern pass. (b) A local copy
  put back in `review-round.mjs`: `verdictFileOf` taken out of the exported destructuring (it stays in `NAMES`,
  so `loadRules` still checks the rules section) and the line
  ``const verdictFileOf = (args, reviewer) => `${args.changeDir}/${args.verdictDir || 'reviews'}/${reviewer}.md`;``
  put back above `const INPUT_STAGES`: T-C and T-A fail, the other fifteen pass. The destructuring edit is part of
  (b) because a `const` beside the exported binding of the same name is a syntax error that would fail every test
  of the file, which proves nothing about the reader.
- **H-4, pins and files checked** (`git grep` at the plan base, outside `openspec/changes/archive/`, of
  `verdictFileOf`, `verdictDir || 'reviews'`, `loadRules`, `rules: begin`, `Write your verdict file` and
  `reviews/resolution/` in the test files and docs; to be run again after any merge of the base):
  - `review-round.test.mjs`, tests that pin the verdict path the writer prompt names: `review round: writerPrompt
    holds every line verbatim and the commit line`, both `delivery-models P15` tests,
    `review-writer-isolated-worktree AC-1 AC-3 ...`, `review-round-route-wording AC-3 routeLine is the line right
    after the verdict path line ...`, `review-writer-isolated-worktree AC-2 ...` and
    `review-round-agents-path-input-helper AC-3 ...` (which checks the writer prompt and the `check-file` input
    name the same path, by its own expression). The path does not change, so each stays green; none is edited.
  - `review-round.test.mjs`, tests that pin the rules section: `review round: the rules section loads and exports
    every name` (a fixed list; `verdictFileOf` is not added to it, T-A covers it), `review round: loadRules names
    the file when a marker or a name is missing`, `review round: VERIFIERS lives once in the rules section ...`
    (its scratch copy `five.js` and its check that `CLI` outside the rules section holds no verifier count) and
    `review round: the script holds no module loading, ...`. All stay green.
  - `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs` line 578 reads the path after
    `Write your verdict file` from `review-round.mjs outcomes` jobs; it is unchanged. `deliver-check-items.test.mjs`
    and `deliver-check-records.test.mjs` import `consolidate`, `outcomeOf`, `validateStage1`, `findingLine` and
    `recordedOwner`, none edited. `delivery-models-support.test.mjs` and `guard.test.mjs` pin
    `reviews/resolution/` in agent texts and the guard, not in these scripts.
  - The other tests the map gives `review-round.mjs` and `review-round.workflow.js`
    (`plugins/compozy/kit/scripts/devkit-kit.test.mjs`, `git-seam.test.mjs`) pin none of the edited lines; they
    run at the gate. `git-seam.test.mjs` compares the seam copies; `git-seam.mjs` is not edited.
  - `scripts/test-map.json`: no script or test file is added or moved, so it is not edited; its `files` entries map
    `review-round.mjs`, `review-round.workflow.js` and `git-seam.mjs` to `review-round.test.mjs` and the files
    above. The scratch copies are made by the tests in temporary folders, not in the repository.
  - Docs: `docs/openspec-flow.md` and `plugins/core/skills/review-change/SKILL.md` name the verdict paths, not
    where they are computed; neither is edited. No skill description or agent changes, so the catalog and the
    CompozyOS agents do not regenerate.

Every test run below is run by the session under its machine slot (the implementer runs none), with a short
`TMPDIR` (`/var/tmp/devkit-suite`, or `/var/tmp/ds` on a machine where that path is over the socket limit), named
in the evidence row's result column. Proof files hold extracted lines only (the `selected`, `suite:`, `# pass` and
`# fail` lines, each failing test's name and assertion line, the exit line), with home paths written `$HOME`, before
the first commit. The pattern runs select seventeen tests: the three new ones, the two `delivery-models P15` tests,
the seven of `review-round-agents-path-input-helper` and the five of `review-round-inputs-notes`.

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-A (new) | `review-round.mjs` exports `verdictFileOf` from the rules section; it returns the `reviews/` path without `verdictDir` and the `verdictDir` path with it; `review-round.mjs` declares no copy; asserts each of these three variants of AC-1 | the module's exports, the rules section, the two files' text | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-B (new) | the writer prompt names the path the rule returns: with the rule marked in a scratch copy, the path line and the route line name the marker, without and with `verdictDir`; asserts both variants | `loadRules` on a scratch workflow file, `writerPrompt` | same | AC-2 |
| T-C (new) | `inputs` at `finish` writes the path the rule returns as each `check-file` `file`: run from a scratch copy beside the marked workflow file, it writes the marker, without and with `verdictDir`, while the real CLI writes the rule's real path; asserts both variants | the `inputs` CLI, real process, scratch copy | same | AC-3 |
| `delivery-models P15` (two), `review-round-agents-path-input-helper` (seven), `review-round-inputs-notes` (five), existing | the verdict paths, the `inputs` files and the notes stay as they are | the rules and the CLIs | same | AC-4 |
| The pins of H-4 (existing) | the verdict path text the prompts and jobs carry stays | the rules, the CLIs, the deliver-check reader | `review-round.test.mjs`, `deliver-check-merge-mode.test.mjs` | AC-4 |
| Run 1.2, the pattern run on the base code | T-A, T-B and T-C fail; the fourteen existing tests pass | the base | real run, `proof/red.txt` | AC-1, AC-2, AC-3 (red before the code) |
| Run 1.6 (a), the literal put back in `writerPrompt` | T-B fails; the other sixteen pass | `writerPrompt`, scratch edit of the real file | real run, `proof/mutation-writer-literal.txt` | AC-2 |
| Run 1.6 (b), a local copy put back in `review-round.mjs` | T-A and T-C fail; the other fifteen pass | `review-round.mjs`, scratch edit of the real file | real run, `proof/mutation-inputs-copy.txt` | AC-1 (no copy), AC-3 |
| Run 1.7, base and branch side by side | the writer prompts of `outcomes` and the `check-file` inputs of `inputs` at `finish` are byte for byte the same on the base and on the branch, without and with `verdictDir` | the `outcomes` and `inputs` CLIs, real process, no agent | real run, `proof/real-run-same-paths.txt` | AC-4 |
| Gate 1.9 | every test the change's own files map to passes | the selection of `scripts/test-map.json` | `node scripts/test-suite.mjs --own-files`, `proof/evidence-gate-own-files.txt` | AC-1 to AC-4 |

## 1. One verdict path rule for the writer prompt and the inputs (phase 1)

- [x] 1.1 Add the section, the shared helper and T-A to T-C to `plugins/core/skills/review-change/scripts/review-round.test.mjs`, as H-2 says; all three are red at the base (AC-1, AC-2, AC-3). Check: `grep -c "^test('review-round-verdict-path-one-source" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `3`; `grep -c "^function markedWorkflow(dir) {" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `1`; `git diff --name-only origin/main -- plugins/` lists that test file only.
- [ ] 1.2 Conductor (run by the session): red run of the pattern on the base code, before 1.3 (AC-1, AC-2, AC-3). Check: `node scripts/test-suite.mjs --test-name-pattern="^(review-round-verdict-path-one-source|review-round-agents-path-input-helper|review-round-inputs-notes|delivery-models P15)" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with 17 tests, T-A, T-B and T-C failing and the fourteen existing tests passing; the extracted lines saved as `openspec/changes/review-round-verdict-path-one-source/proof/red.txt`.
- [ ] 1.3 Add `verdictFileOf` to the rules section of `plugins/core/skills/review-change/scripts/review-round.workflow.js` and make `writerPrompt` call it, as H-1 says (AC-1, AC-2). Check: `grep -c "^function verdictFileOf(args, reviewer) {" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1`; `grep -c "verdictDir || 'reviews'" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1`; `grep -c "const file = verdictFileOf(args, outcome.reviewer);" plugins/core/skills/review-change/scripts/review-round.workflow.js` prints `1`; `git diff --numstat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` prints 6 lines added and 1 deleted.
- [ ] 1.4 Export `verdictFileOf` from `plugins/core/skills/review-change/scripts/review-round.mjs` and delete its own copy, as H-1 says (AC-1, AC-3). Check: `grep -c "verdictFileOf" plugins/core/skills/review-change/scripts/review-round.mjs` prints `3` (the `NAMES` line, the destructuring line, the call in `inputsCommand`); `grep -cE "(const|let|var|function) verdictFileOf" plugins/core/skills/review-change/scripts/review-round.mjs` prints `0`; `git diff --numstat origin/main -- plugins/core/skills/review-change/scripts/review-round.mjs` prints 2 lines added and 5 deleted.
- [ ] 1.5 Conductor (run by the session): green run of the whole test file (AC-1, AC-2, AC-3, AC-4). Check: `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs` exits 0 with no failing test; the extracted lines saved as `openspec/changes/review-round-verdict-path-one-source/proof/green.txt`.
- [ ] 1.6 Conductor (run by the session): the two mutations of H-3 on the real files, each run with the command of 1.2 and restored before the next (AC-1, AC-2, AC-3). Copy `review-round.workflow.js` and `review-round.mjs` to a new folder `/var/tmp/devkit-rrvp-<n>/` outside the repository first. (a) In `review-round.workflow.js`, the `const file` line of `writerPrompt` put back as at the plan base: exits non-zero with T-B failing and the other sixteen passing, saved as `openspec/changes/review-round-verdict-path-one-source/proof/mutation-writer-literal.txt`. (b) In `review-round.mjs`, `verdictFileOf` taken out of the exported destructuring and the local `const verdictFileOf` line of H-3 put back above `const INPUT_STAGES`: exits non-zero with T-A and T-C failing and the other fifteen passing, saved as `openspec/changes/review-round-verdict-path-one-source/proof/mutation-inputs-copy.txt`. Each restore copies the saved file back. Check: the two files hold those lines; after the last restore `cmp` of each saved copy and its file prints nothing and the command of 1.2 exits 0 with 17 passing, its lines appended to `openspec/changes/review-round-verdict-path-one-source/proof/mutation-inputs-copy.txt`; the folder `/var/tmp/devkit-rrvp-<n>/` is removed by its literal path.
- [ ] 1.7 Conductor (run by the session): base and branch side by side on a scratch round, no agent (AC-4). In a new folder `/var/tmp/devkit-rrvp-run-<n>/` (outside the repository, removed after the run by its literal path): `base/` holding `review-round.mjs`, `review-round.workflow.js` and `git-seam.mjs` from `origin/main` (`git show origin/main:<path>`), `branch/` holding the worktree's three files; `args` with `change` this change's id, `changeDir` `<folder>/change`, `round: 1`, `path: 'agents'`, `range: 'origin/main..HEAD'`, `structural: 'PASS'`, `preamble: ''`, `head` the worktree's `git rev-parse HEAD`, `dirty: []` and the bench `code-quality-reviewer`, `test-coverage-reviewer`; one answer file per reviewer written by hand as a stage-1 object at that head, one with an `important` finding and one with a `nit`. For each of `base` and `branch`, and for `args` without `verdictDir` and with `verdictDir: 'reviews/resolution'`: `outcomes` with `stage1Files` and `votes: {}`, its `jobs[].prompt` saved; `inputs` with `stage: "finish"`, `votes: {}` and a fresh copy of the answer folder, its `check-file-<reviewer>.json` files saved. Check: every run exits 0; for each `verdictDir` case, `cmp` of the base and branch prompts and of each pair of `check-file` files prints nothing; the `file` value of each `check-file` input and the `Write your verdict file` line of each prompt, the four `cmp` results and the exit codes saved as `openspec/changes/review-round-verdict-path-one-source/proof/real-run-same-paths.txt`, home paths written `$HOME`.
- [ ] 1.8 Scope and plan check (AC-1, AC-4). Check: `git diff --name-only origin/main -- plugins/ docs/ scripts/ openspec/specs/` lists exactly `plugins/core/skills/review-change/scripts/review-round.mjs`, `plugins/core/skills/review-change/scripts/review-round.test.mjs` and `plugins/core/skills/review-change/scripts/review-round.workflow.js`; `git diff origin/main -- plugins/core/skills/review-change/scripts/review-round.test.mjs | grep -c '^-[^-]'` prints `0` (no existing test line removed or edited, so the fourteen existing tests of AC-4 are unchanged); and `openspec validate review-round-verdict-path-one-source --type change --strict` passes; output saved as `openspec/changes/review-round-verdict-path-one-source/proof/scope.txt`.
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under its slot after the last merge of the base, its `selected` and `suite:` lines saved as `openspec/changes/review-round-verdict-path-one-source/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3 and AC-4.
- [ ] 1.10 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/review-round-verdict-path-one-source/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (the slot waits and the gate's run included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| The helper, T-A to T-C and the red run (1.1, 1.2) | 0.7 | Testing | LOW |
| The rule in the rules section and `writerPrompt` (1.3) | 0.1 | Core | LOW |
| The export and the deleted copy in `review-round.mjs` (1.4) | 0.1 | Core | LOW |
| Green run and the two mutations (1.5, 1.6) | 0.5 | Testing | LOW |
| Base and branch side by side (1.7) | 0.4 | Testing | LOW |
| Scope check and the gates (1.8, 1.9, 1.10) | 0.7 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The scratch copy of `review-round.mjs` does not run beside the marked file (a missing import) | LOW × MEDIUM | it imports only `node:` modules and `./git-seam.mjs`, which imports only `node:child_process`; T-C copies both and asserts exit 0 and an empty stderr, so a missing file fails loudly |
| `VERDICT_RULE` stops matching after a reformat of the function, and both mutation tests fail for the wrong reason | LOW × LOW | `markedWorkflow` asserts the replacement happened, with a message naming the function, so the failure says what moved; H-1 fixes the one-line body |
| The moved rule changes a path by a byte (a slash, the `reviews` default) | LOW × HIGH | the expression is copied from `writerPrompt` as it is; P15, the AC-3 test of `review-round-agents-path-input-helper` with its own path expression, and run 1.7's `cmp` of base and branch catch any byte |
| Mutation (b) as a bare `const` beside the export fails the whole file and proves nothing | MEDIUM × LOW | H-3 makes the destructuring edit part of (b), and 1.6 expects exactly T-A and T-C to fail |
| A later sibling edits `inputsCommand` or `writerPrompt` and conflicts | LOW × LOW | the later of the two merges the base, runs the H-4 greps and the gate again |

Assumptions: `loadRules(file)` reads any file holding the two markers and returns every `NAMES` entry
(`review-round.mjs`, lines 19 to 34 at the plan base), as the `VERIFIERS` test's `five.js` copy relies on;
`SCRIPT_FILE` is `review-round.workflow.js` beside the module (line 10), so a copy in another folder reads the file
beside it; `tmpFolder` removes each folder it made when its test ends (`test-tmp.mjs`); `spawnNodeSync` runs a node
script with the fake git's environment and `inputs` spawns no git (`scripts/git-fake.mjs`, `inputsCommand`); the
map's `files` entries are as H-4 states (`scripts/test-map.json` at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: the gate parts 1.9 and 1.10 are each their own `pass` row, 1.9 with its
  `selected` and `suite:` lines; `proof/red.txt` and each mutation file are rows worded "pass: red ... as the plan
  expects" with the measured numbers; the side-by-side run of 1.7 is a row of its own, its two `verdictDir` cases
  named.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins are
  written at the merge; no task bumps them. The train runs the whole suite on real git.
- After the archive, tick the line `review-round-verdict-path-one-source` in `openspec/roadmaps/train.md`.
