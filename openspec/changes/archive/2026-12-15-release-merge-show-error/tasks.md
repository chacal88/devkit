<!-- devkit-stage tasks result=passed attempt=1 commit=3c5b1227136277793c328d7922a816b25f0d36bd -->
# Tasks

Change: `release-merge-show-error` · Date: 2026-12-15 · Owner: the roadmap coordinator, as the owner's delegate ·
PRD / tech spec: n/a (`requirements.md`, `proposal.md`, `release.md`). Script: `devkit-lite`, so there is no
`design.md`: the how is below, H-1 to H-5. Plan base: the branch at `3c5b1227`, opened on `main` at `0935ed3a`
(train 151). Two phases: phase 1 lands the shared helper and the test of the kept meanings, green on the base code;
phase 2 lands the test of the `error` branch, red first, then the fix.

After the plan approval, the plan files (`proposal.md`, `release.md` and this `tasks.md`) are not edited but for
ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks here, and a
tick does not make the approval stale, while any other edit of a plan file does.

A file under `proof/` keeps the extracted lines of a run only (the `selected` lines, the test names with their
result, the `suite:` line, the exit line), never the raw log, with no home path, login or host name in it.

Every task whose check runs a test, a mutation run or a gate is the conducting session's, under the machine's
test slot (H-4); the implementer writes the files and applies and puts back the mutations, and runs no test.

## Test table

Both tests live in `plugins/openspec/hooks/release-merge.test.mjs`, in a new section at the end of the file headed
`// ---- release-merge-show-error: a git show result that carries an error is no file`. Each opens with a comment
naming its invariant, its layer (`show`, read through `assignBlocking`) and its suite (this file), as its
neighbours do. Neither spawns git: the runner is injected (H-1), so both run the same on the fake and on real git,
on macOS and on Linux. "At the base" is what the plan expects on the code of the plan base; the runs of tasks 1.3
and 2.2 record the measured result.

| id | test name | covers | at the base |
| --- | --- | --- | --- |
| T1 | `release-merge-show-error AC-1 show: a git show result of status 0 that carries an error is no file to its caller` | AC-1 | red |
| T2 | `release-merge-show-error AC-2 show: a status-0 result with no error is the file's text, and a non-zero status is no file` | AC-2: asserts each of its two variants, one labelled assertion each | green |

The criteria and their variants:

- AC-1 (status 0 with `error`): T1, which asserts the caller's result, so "its callers see no file" is what is
  checked, not the helper's return alone. Mutation M1 proves T1 fails without the fix.
- AC-2, variant "status 0, no `error`, read as text": T2's first labelled assertion; mutation M3 proves it can fail.
- AC-2, variant "non-zero status, null": T2's second labelled assertion; mutation M2 proves it can fail.
- AC-3 (no other behaviour changes): task 2.6 (the diff of `release-merge.mjs` is the two lines of `show`, and no
  other product file changes) and the evidence gate 2.7, whose 69 selected files include every existing test of
  `release-merge.test.mjs` and every test file the map names for `release-merge.mjs`.

Existing tests that pin `show`'s current behaviour, searched at the plan base in every `*.test.mjs` under `plugins/`
and `scripts/` by `show(`, `status: 0`, `ENOBUFS`, `OVER_BUFFER`, `useGit`, `assignBlocking` and
`r.status === 0 ? r.stdout : null`. None asserts that a status-0 result carrying `error` is text, and no test of
`release-merge.test.mjs` injects a git runner. They stay unedited and green, each for the reason given:

- Every test of `release-merge.test.mjs` that reads a revision through `show` runs on real git (the file calls no
  `fakeGitFile`), where a missing path answers a non-zero status and no `error`: null before and after.
- `citation-scan-oversized-file AC-2 assign: a changed file over the read buffer refuses --assign, which commits
  nothing` and `citation-scan-oversized-file AC-2 join: a changed file over the read buffer refuses the train's join,
  which commits nothing` (`release-merge.test.mjs`): `numberRelease` refuses at `releaseStateAt`, through
  `repoReader`, before any `show` of `docs/big.md`; the only earlier `show` is of the small release note (join), and
  `--assign` reads the note from disk. Their error text does not change.
- `citation-scan-oversized-file AC-1 reader: a git show result that carries an error is no file text, whatever its
  status` (`release-note.test.mjs`): it pins `repoReader.file` of `deliver-check.mjs`, which this change does not
  touch.
- `removed-reader-prose` (`removed-reader-prose.test.mjs`, in the direct tier of `release-merge.mjs`): it scans the
  comments of `release-merge.mjs` for two phrases about the removed reader; the new comment of `show` (H-1) holds
  neither.

## The how

- H-1 The code and the tests.
  - The fix, in `plugins/openspec/hooks/release-merge.mjs#show`: the return becomes
    `return r.status === 0 && !r.error ? r.stdout : null;`, the form `repoReader.file` of `deliver-check.mjs` reads.
    The comment line above `show` becomes one line: `// File text at a revision, or null when the file is not
    there or git did not read it whole (a result that carries an error, whatever its status).` Nothing else in the
    file changes: `mergeTexts`, `dirtyOutsideOpenspec` and `sh` keep their reads (requirements.md, Out of scope).
  - How the tests reach `show`. `show` is not exported, and it stays so: the exported `assignBlocking` calls it
    and its result shows what `show` returned. With `conflicts: ['package.json']`, `file: 'package.json'` and no
    own records, `assignBlocking` reads `show(root, target, 'package.json')`; text with a `version` is merged into
    `masked`, and no file (null) makes the path `blocking`. `package.json` matches neither `RELEASE_FILE` nor
    `ROADMAP_FILE`, so the `path === file` branch is the one taken. The other exported callers were weighed:
    `numberRelease` and `main` need a repository and a merge, `ownRecords` takes a reader and never calls `show`,
    and `assignBlockingAt` adds `merge-base` and `changeAdrs` reads before the same call.
  - The runner. The test file imports `useGit` from `./guard.mjs` (the seam of ADR 0041; `release-note.test.mjs`
    does the same). A helper of the new section, `showAnswers(result)`, installs
    `useGit({ spawnSync: (args) => (args[0] === '-C' && args[2] === 'show' ? result : { status: 0, stdout: '' }) })`,
    calls `R.assignBlocking(<this test file's folder>, { side: 'side', target: 'target', mergeBase: 'base',
    conflicts: ['package.json'], own: [], file: 'package.json' })`, restores the runner in a `finally`, and returns
    `{ blocking, masked: [...masked.keys()] }`. Every other git call of that path answers status 0 and an empty
    output: the `diff --name-only` of the side lists no path, and the `merge-file` of `mergeTexts` returns empty
    text, which is a merge (not null). `pinPackVersion` reads `show` of `PIN_PACK`, whose answer names no
    `devkit-openspec`, so the pin is null either way. The folder holds no `scripts/gen-catalog.py`, and nothing is
    written in it; `mergeTexts` writes only its own temporary folder, which it removes.
  - The answers. `TEXT` is `'{\n  "name": "app",\n  "version": "1.0.0"\n}\n'`. `ENOBUFS` is
    `Object.assign(new Error('spawnSync git ENOBUFS'), { code: 'ENOBUFS' })`, as in the precedent test.
    - T1: `showAnswers({ status: 0, stdout: TEXT, error: ENOBUFS })` deep-equals
      `{ blocking: ['package.json'], masked: [] }`. On the base code it is `{ blocking: [], masked: ['package.json'] }`.
    - T2, label `status 0 with no error is the text`: `showAnswers({ status: 0, stdout: TEXT })` deep-equals
      `{ blocking: [], masked: ['package.json'] }`. Label `a non-zero status is no file, whatever its output`:
      `showAnswers({ status: 128, stdout: TEXT })` deep-equals `{ blocking: ['package.json'], masked: [] }`. The
      output is `TEXT`, not empty, so that a `show` judging by `error` alone fails this label by its assertion
      rather than by a `JSON.parse` of an empty string.
- H-2 Files. Modified: `plugins/openspec/hooks/release-merge.mjs` (`show` and its comment) and
  `plugins/openspec/hooks/release-merge.test.mjs` (one import line, the helper, T1, T2). Created: the change's
  `proof/` files. Deleted: none. No script or test is added or moved, so `scripts/test-map.json` is not edited (its
  `files` and `direct` keys for both files already exist).
- H-3 Gate selection, by the rules of `scripts/test-suite.mjs` on `scripts/test-map.json` at the plan base. The
  files under `openspec/` select nothing (S5).
  - Phase 1 (`--own-files --direct`): the own product file is `release-merge.test.mjs` only, which selects itself
    (S1) and the six scanners (S8: `git-seam.test.mjs`, `guard.test.mjs`, `test-map-documents.test.mjs`,
    `test-suite.test.mjs`, `test-tmp.test.mjs`, `unnumbered-adr-citations.test.mjs`): 7 files.
  - Phase 2 (`--own-files`): `release-merge.mjs` adds its `files` entry (S4: 65 files, `release-merge.test.mjs` and
    two of the scanners among them), so the run selects 69 files. A merge of the base that moves the map moves the
    figures; the gate's `selected` lines are the record.
- H-4 Runs.
  - Every suite run waits for the machine's slot (the conducting session asks for it), runs as a background command
    of the tool and never with a shell `&`, with a short `TMPDIR` (`env TMPDIR=/var/tmp/d`) and `--concurrency=3`,
    and with no other suite on the machine. The whole-suite lock covers every run.
  - The short runs of tasks 1.3, 2.2, 2.4 and 2.5 use
    `node scripts/test-suite.mjs --test-name-pattern="^release-merge-show-error" plugins/openspec/hooks/release-merge.test.mjs`,
    which runs T1 and T2 only and fails if the pattern matches no test of the file.
  - The evidence row's command cell is the literal command of the gate task; the `env` prefix and the flag go in its
    result column (`docs/conventions.md`). Each gate part is its own `pass` row: its summary copies the run's
    `selected` lines, or names the `proof/` file that holds them, with the `suite:` line.
  - No `DEVKIT_SUITE_GIT=real` run is owed: T1 and T2 spawn no git, and `release-merge.test.mjs` already runs on
    real git; the train runs the whole suite on real git.
- H-5 Mutations, estimate, risks, assumptions, dependencies.
  - Mutations. Each is a scratch edit of `plugins/openspec/hooks/release-merge.mjs#show` that the implementer applies
    and later puts back by an edit, never by a git restore. `shasum -a 256 plugins/openspec/hooks/release-merge.mjs`
    is recorded before the edit and checked equal after the put-back. The session runs the short command of H-4,
    and the test names with their result and the `suite:` line go to `proof/mutations.txt`.
    - M1: `&& !r.error` is removed (the base line). Red: T1; T2 green.
    - M2: `r.status === 0 && ` is removed (the error alone decides). Red: T2, its label `a non-zero status is no
      file, whatever its output`; T1 green.
    - M3: the return becomes `return null;`. Red: T2, its label `status 0 with no error is the text`; T1 green.
  - Estimate: optimistic 1 h, likely 2 h, pessimistic 4 h (the pessimistic case is a slot wait and a re-run of the
    evidence gate after a flake).

    | Component | Hours | Type | Risk |
    | --- | --- | --- | --- |
    | Helper and T2 (phase 1), with the run at the base | 0.5 | Testing | LOW |
    | T1, red run, the fix and the green run (phase 2) | 0.5 | Core | LOW |
    | Mutations M1 to M3 | 0.25 | Testing | LOW |
    | Gates and evidence | 0.75 | Testing | MEDIUM |

  - Risks.
    - The injected runner misses a git form of the `assignBlocking` path, so a default answer sends the call down
      another branch (LOW × MEDIUM). Mitigation: the tests assert both `blocking` and `masked`, and T2 is green on
      the base code in phase 1 before T1 relies on the same helper.
    - A merge of the base brings an edit of `show`, `assignBlocking`, `pinPackVersion`, `mergeTexts` or the seam
      (LOW × MEDIUM). Mitigation: task 1.1 stops and asks the coordinator before any edit.
    - A file of the 69 flakes under load at the evidence gate (MEDIUM × LOW). Mitigation: the run waits for an idle
      slot; a lone failure is re-run alone before any diagnosis, and a real failure stops the delivery.
  - Assumptions.
    - `release-merge.test.mjs` installs no fake git (no `fakeGitFile` call at the plan base), so `useGit`'s restore
      leaves no runner. Should a merge add one, the restore puts the fake back, which `useGit` already does.
    - `assignBlocking` stays exported and calls `show` for the `path === file` conflict (read at the plan base).
    - Node can answer a spawn over `maxBuffer` with status 0 and `error` set, as the Linux check of
      `citation-scan-oversized-file` showed (its `evidence.md`); the tests inject that result, so no machine has to
      reproduce it.
  - Dependencies: ADR 0041 (the seam and `useGit`), delivered by `git-seam-tests`; the precedent fix of
    `repoReader.file`, delivered by `citation-scan-oversized-file`.

## 1. The kept meanings, green on the base code (phase 1; exit gate 1.4, 1.5)

- [x] 1.1 Conductor: `git fetch origin main`, and when `origin/main` moved past `0935ed3a`, `git merge origin/main`
  before any edit. When the merge brings a change to `release-merge.mjs#show`, `release-merge.mjs#assignBlocking`,
  `release-merge.mjs#pinPackVersion`, `release-merge.mjs#mergeTexts`, the git seam of `guard.mjs` or
  `scripts/test-map.json`, stop and ask the coordinator before task 1.2. Check:
  `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.2 Write, in `plugins/openspec/hooks/release-merge.test.mjs`, the `useGit` import, the new section's header,
  `TEXT`, `ENOBUFS`, the helper `showAnswers` and T2, as H-1 states. The implementer runs no test. Check:
  `node --check plugins/openspec/hooks/release-merge.test.mjs` passes, and
  `grep -c "^test('release-merge-show-error" plugins/openspec/hooks/release-merge.test.mjs` prints 1.
  `git diff origin/main --name-only -- plugins scripts` lists `plugins/openspec/hooks/release-merge.test.mjs` only.
  (AC-2)
- [x] 1.3 Conductor: under the slot (H-4), run the short command of H-4 on the code of the plan base. Check: it exits
  0, with T2 passing and its two labelled assertions holding. The extracted lines go to `proof/t2-at-base.txt`.
  When T2 fails, stop and diagnose (H-5, the first risk) before task 1.4. (AC-2)
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct` green, run by the session under the slot as H-4
  states; its 7 `selected` files (H-3) and the `suite:` line go to `proof/gate-direct.txt` and its own `pass` row in
  `evidence.md`. (AC-2)
- [x] 1.5 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.

## 2. The error branch, red first, then the fix (phase 2, the evidence gate; exit gate 2.7, 2.8, 2.9)

- [x] 2.1 Write T1 in the new section of `plugins/openspec/hooks/release-merge.test.mjs`, as H-1 states. The
  implementer runs no test. Check: `node --check plugins/openspec/hooks/release-merge.test.mjs` passes, and
  `grep -c "^test('release-merge-show-error" plugins/openspec/hooks/release-merge.test.mjs` prints 2 (T1 and T2).
  (AC-1)
- [x] 2.2 Conductor: the red run, on the code of the plan base. Under the slot, run the short command of H-4. Check:
  the run fails, T1 is its one failed test (its result `{ blocking: [], masked: ['package.json'] }`), and T2 passes.
  The extracted lines go to `proof/red-before-fix.txt`, and its evidence row reads "pass: red on the base as the
  plan expects" with the measured numbers. When another test fails, stop and diagnose before task 2.3. (AC-1)
- [x] 2.3 Edit `plugins/openspec/hooks/release-merge.mjs#show`: its return and its comment line, as H-1 states, and
  nothing else. Check: `node --check plugins/openspec/hooks/release-merge.mjs` passes;
  `grep -c "r.status === 0 && !r.error ? r.stdout : null" plugins/openspec/hooks/release-merge.mjs` prints 1 (no test
  name holds that text); `grep -c "r.status === 0 ? r.stdout : null" plugins/openspec/hooks/release-merge.mjs` prints
  1 (the read of `mergeTexts`, which stays). (AC-1, AC-2)
- [x] 2.4 Conductor: the green run. Under the slot, run the short command of H-4. Check: it exits 0 with T1 and T2
  passing. The extracted lines go to `proof/green-after-fix.txt`. (AC-1, AC-2)
- [x] 2.5 The mutations M1 to M3 of H-5: the implementer applies and puts back each edit, and the session runs the
  short command of H-4 after each. Check: each run fails exactly as H-5 states, the file's `shasum -a 256` after the
  last put-back equals the one before M1, and `proof/mutations.txt` holds the three runs' test names, results and
  `suite:` lines. (AC-1, AC-2)
- [x] 2.6 Check that nothing else changed. Check: `git diff origin/main --name-only -- plugins scripts docs .claude-plugin`
  lists exactly `plugins/openspec/hooks/release-merge.mjs` and `plugins/openspec/hooks/release-merge.test.mjs`, and
  `git diff origin/main --numstat -- plugins/openspec/hooks/release-merge.mjs` prints `2`, `2` and the path (the
  comment line and the return line of `show`). (AC-3)
- [x] 2.7 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under the slot as H-4 states; its
  69 `selected` files (H-3) and the `suite:` line go to `proof/gate-own-files.txt` and its own `pass` row in
  `evidence.md`. (AC-1, AC-2, AC-3)
- [x] 2.8 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [x] 2.9 Gate: `npx --no-install openspec validate release-merge-show-error --type change --strict` green; its own
  `pass` row in `evidence.md`.

## Workflow follow-up

- At the archive, the loop ticks this change's own line of `openspec/roadmaps/coordinator.md`.
- The delivery writes the `devkit-openspec` patch version, the changelog entry and the CI pins from `release.md` at
  the merge (ADR 0034); no task here does.
