<!-- devkit-stage tasks result=passed attempt=1 commit=b75b8299e33d947a06aaa59d1b4e4d8e4254d842 -->
# Tasks

Change: `suite-tmpdir-nested-root` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `b75b8299` on `main` `1f341437`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5).

Work only in this change's worktree, on its branch. The implementer makes no design choice: names,
constants, the line's literal and the test cases are fixed in H-2 to H-4. The files edited outside
`openspec/changes/suite-tmpdir-nested-root/` are `scripts/test-suite.mjs`,
`plugins/openspec/hooks/test-suite.test.mjs` and `CONTRIBUTING.md`; nothing else. No test file is added or
moved, so `scripts/test-map.json` is not edited. No task bumps a version, edits a `CHANGELOG.md` line or a
CI pin, or writes an ADR: `release.md` carries the release (`packs: []`). `CLAUDE.md` is never edited.

Every run of this plan goes through `node scripts/test-suite.mjs` (never a bare `node --test`), as a
background command of the tool (never with a shell `&`), on the fake git (no `DEVKIT_SUITE_GIT`), with
`TMPDIR=/var/tmp` unless the task names another (on this machine: the memory note on `/tmp` inodes; `/var/tmp`
is 8 bytes and leaves room for the nested run roots). While `/var/tmp/devkit-suite/whole-suite.lock` exists
no run starts, and no run uses more than `--concurrency=3` while another suite runs on the machine. Proof
files are saved, as printed, under `openspec/changes/suite-tmpdir-nested-root/proof/`, each headed
`# <command> at <git rev-parse HEAD>` and ended `# exit <code>`; scratch output lives in the session's
scratchpad. End every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `nested-limit` | 1.2, 1.3, 1.7 |
| AC-2 | `one-line` | 1.2, 1.4, 1.6, 1.7 |
| AC-3 | `docs` | 1.2, 1.5, 1.7 |

## The how

**H-1 The defect, measured.** `main()` of `scripts/test-suite.mjs` (line 840) makes the run root with
`makeRunRoot({ tmp: tmpdir(), short, limit: runRootLimit(files.length) })`: under the real `TMPDIR` when
`runRootFits` (its bytes plus `RUN_ROOT_NAME_BYTES`, 20, at most `runRootLimit`, 71 up to 100 files),
else under the real `/tmp`. `runFile` (line 611) gives each file `TMPDIR=<run root>/NN` (the place,
`padStart(2, '0')`, 3 bytes with its slash up to 100 files). `start()` of
`plugins/openspec/hooks/test-suite.test.mjs` (line 124) runs a copy of the script with
`TMPDIR=tmpFolder('devkit-b-')`, a `/devkit-b-XXXXXX` folder (16 bytes) under that file's `TMPDIR`, and the
nested script makes its own run root there (+20). The nested run root therefore takes
`T + 20 + 3 + 16 + 20` bytes for a real `TMPDIR` of `T` bytes, and fits the nested limit (71: the nested
trees hold fewer than 101 files) only when `T <= 12`. Over it, the nested script falls back to `/tmp` and
prints a `run root:` line, so the nested runs' tests that assert no such line, or a run root under their
base, fail (13 false failures under `/var/tmp/devkit-suite`, 21 bytes, in the retro of
`checker-fence-reader`). ADR 0026 decision 4, the scope sentence: "Each test file runs with its own empty
`TMPDIR`, a real path (`fs.realpathSync`), and a file that leaves a folder or a file in it fails with the
file's name in the output". This change keeps that side of it: where the run root goes and each file's
`TMPDIR` are unchanged; it adds a warning only, so no ADR changes.

**H-2 The script (`scripts/test-suite.mjs`), beside `runRootLimit`.** Exported, in this order after
`SHORT_TMP` and after `runRootFits`:

- `export const NESTED_BASE_BYTES = 16; // /devkit-b-XXXXXX: the base start() of plugins/openspec/hooks/test-suite.test.mjs gives a nested run`
- `export const NESTED_RUN_ROOT_BYTES = NESTED_BASE_BYTES + RUN_ROOT_NAME_BYTES; // 36: what a nested run adds under a file's TMPDIR before its own place`
- `export const NESTING_FILES = ['plugins/openspec/hooks/test-suite.test.mjs']; // the suite files that run the suite again inside their TMPDIR`
- `export function placeBytes(fileCount)`: `1 + Math.max(2, String(fileCount - 1).length)`, the file's
  place with its slash; `runRootLimit` calls it instead of its inline expression (values unchanged).
- `export function nestedTmpLimit(fileCount)`: `runRootLimit(1) - NESTED_RUN_ROOT_BYTES -
  placeBytes(fileCount) - RUN_ROOT_NAME_BYTES`, the longest real folder, in bytes, whose run root leaves
  room for a nested run root (12 up to 100 files, 11 from 101). The nested run's limit is
  `runRootLimit(1)`: a nested tree holds fewer than 101 files.
- `export function nestedRunRootFits(realBase, fileCount)`: `Buffer.byteLength(realBase) <=
  nestedTmpLimit(fileCount)` (bytes, not characters, as `runRootBytes`).
- `export function nestedRunRootLine({ runRoot, chosen, fileCount })`: `null` when `chosen` holds no
  `NESTING_FILES` entry or `nestedRunRootFits(dirname(runRoot), fileCount)`; else the one line, with
  `folder = dirname(runRoot)`, `nesting` the `NESTING_FILES` entries in `chosen` joined by `, `, and
  `max = nestedTmpLimit(fileCount)`:
  `` `nested run root: TMPDIR ${folder} takes ${Buffer.byteLength(folder)} bytes, over ${max}, so the run roots ${nesting} makes inside its TMPDIR would put Unix socket paths over ${SOCKET_PATH_MAX_BYTES} bytes; shorten TMPDIR to ${max} bytes or fewer` ``.
  The folder measured is the real parent of the run root made, which is the real `TMPDIR` whenever the
  run root fits there; when it went to the short folder (`/tmp`, 4 bytes; `/private/tmp`, 12) no line is
  printed up to 100 files.
- In `main()`: inside the `try`, right after `made = makeRunRoot(...)`, `nested = nestedRunRootLine({
  runRoot: made.runRoot, chosen, fileCount: files.length })` (a `let nested = null` beside `let made`);
  after `if (line) process.stdout.write(...)` (line 848), `if (nested) process.stdout.write(`${nested}\n`)`,
  before the selection lines. Nothing else in `main()` changes: the run root, the pool, the summary and
  the exit code are those of today. The header comment of the script (line 6) gains one clause: a run
  that selects a file of `NESTING_FILES` under a folder over `nestedTmpLimit` prints one `nested run
  root:` line.

**H-3 The tests (`plugins/openspec/hooks/test-suite.test.mjs`).** A new section after the
`suite-socket-path` tests (before line 851, `selective-tests-by-map-2: the selection`), headed
`// ---------------------------------------------------------------- suite-tmpdir-nested-root: the nested run roots`
and one comment per invariant, `// Invariant: ... Layer: ... Suite: test-suite.test.mjs.`. No existing
test changes (H-5). Each name starts `suite-tmpdir-nested-root AC-<n> T-<n> `:

| Test | AC | Invariant | Layer | Cases |
|---|---|---|---|---|
| T-1 the nested need equals what the file's own nested runs take | AC-1 | the constant's parts are the bytes `start()` and the nested script add | `scripts/test-suite.mjs#nestedTmpLimit` and its constants | `NESTED_BASE_BYTES === Buffer.byteLength('/' + basename(tmpFolder('devkit-b-')))`; `nestedTmpLimit(1) === 12`, `nestedTmpLimit(100) === 12`, `nestedTmpLimit(101) === 11`; `nestedTmpLimit(1) + RUN_ROOT_NAME_BYTES + placeBytes(1) + NESTED_RUN_ROOT_BYTES === runRootLimit(1)` |
| T-2 12 bytes fit, 13 do not, a non-ASCII byte counts | AC-1 | the limit is in bytes, inclusive | `scripts/test-suite.mjs#nestedRunRootFits` | for `fileCount` 1 and `suiteFiles().length`: `'/' + 'a'.repeat(11)` true, `'/' + 'a'.repeat(12)` false, `'/é' + 'a'.repeat(9)` true, `'/é' + 'a'.repeat(10)` false |
| T-3 the line is one line naming the folder, its bytes, the limit and shorten TMPDIR, only for a long folder with a nesting file | AC-2 | the warning's text and its two silences | `scripts/test-suite.mjs#nestedRunRootLine` | `runRoot` strings only, no folder made: `'/var/tmp/devkit-suite/devkit-suite-abcdef'` with `chosen` holding `NESTING_FILES[0]` and another file gives a string starting `nested run root: TMPDIR /var/tmp/devkit-suite takes 21 bytes, over 12, ` and ending `shorten TMPDIR to 12 bytes or fewer`, with no `\n`; the same with `'/var/tmp/ds/devkit-suite-abcdef'` (11 bytes) and with `'/var/tmp/d12/devkit-suite-abcdef'` (12) gives `null`; the long one with `chosen` lacking the nesting file gives `null` |
| T-4 end to end, the line is printed once and changes nothing else | AC-2 | the warning is a print only: same exit code, run root under the same base | `scripts/test-suite.mjs#main` | `tree({ [`${HOOKS}/test-suite${TEST_EXT}`]: probe(), [`${HOOKS}/a${TEST_EXT}`]: probe() })`, `{ folder: base, cleanup } = exactTmp(30)` (round-1 fix, train 86: a `tmpFolder` base nested under the file's own TMPDIR passes 51 bytes on the Mac, so the run root fell to `/tmp` and the test failed there; `exactTmp(30)` keeps 12 < bytes <= 51 on both platforms); precondition asserted with a message naming the need for a short `TMPDIR`: `Buffer.byteLength(realpathSync(base)) > 12` and `runParent(base, 2) === realpathSync(base)`. Run 1, no arguments: exit 0, exactly one stdout line starting `nested run root: TMPDIR ${realpathSync(base)} takes `, `runRootLines(out)` is `[]`, `readdirSync(base)` is `[]`. Run 2, argument `${HOOKS}/a${TEST_EXT}`: exit 0, no `nested run root: ` line, `runRootLines(out)` is `[]` |
| T-5 the CONTRIBUTING.md paragraph states the nested limit and the line | AC-3 | the docs state the number the script computes | the text of `CONTRIBUTING.md` | the paragraph holding `so the run root takes at most 71` includes `` `${nestedTmpLimit(suiteFiles(REPO_ROOT).length)} bytes` `` and `` `nested run root:` `` and `/var/tmp/ds` |

A short-`TMPDIR` end-to-end run is not a test: a real folder of 12 bytes or fewer is `/tmp` itself, which no
test owns; T-3 covers the silence for a short folder and the real run of 1.6 covers it on the machine.

**H-4 The doc (`CONTRIBUTING.md`, line 62).** One sentence, inserted in the same paragraph right after
"when neither folder can hold it, the script exits 2." (no new paragraph: suite-speed AC-8 reads the
paragraph after the command block):
"A test file that runs the suite again inside its own `TMPDIR` (`plugins/openspec/hooks/test-suite.test.mjs`
makes a `/devkit-b-XXXXXX` folder there and a run root under it) needs that nested run root within the
same 71 bytes, which leaves room only when the real `TMPDIR` holding the run root takes at most 12 bytes
(`/tmp`, and `/var/tmp/ds` for gate runs, do; `/var/tmp/devkit-suite`, 21 bytes, does not): over it, a run
that selects such a file prints one `nested run root:` line naming that `TMPDIR`, its bytes and the 12,
and runs on unchanged, so its nested tests may fail for that cause only."

**H-5 The greps behind "no existing test changes".** At the plan base: `run root: ` lines are read only
through `runRootLines` (a `startsWith('run root: ')` filter, lines 119, 688, 713, 767), which a `nested run
root:` line does not match; no synthetic tree of any test file holds a file at
`plugins/openspec/hooks/test-suite.test.mjs` (`grep -rn "test-suite\${TEST_EXT}" plugins/openspec/hooks/`
finds none), so no nested run prints the line; the readers of the script's output
(`plugins/openspec/hooks/delivery-train-fixtures.mjs` names the command only, `scripts/test-suite-ran.mjs`
and `scripts/test-suite-failed.mjs` are reporters) parse no unknown line; the `CONTRIBUTING.md` pins are
suite-speed AC-7 and AC-8, selective-tests-by-map-2 T-30 (`test-suite.test.mjs`), the recipe paragraph of
`forced-failure-recipe.test.mjs` (another paragraph) and `guard.test.mjs` (paths only), none of which the
inserted sentence changes; `runRootLimit` keeps its values (suite-socket-path AC-4, lines 806-811).

Estimate: 1.5 / 2.5 / 4 hours (optimistic / likely / pessimistic), the gate's run included.
Risks: the T-4 base was a nested `tmpFolder`, which left the 12 to 51 byte window on the Mac (fixed in the round-1 fix: its base is `exactTmp(30)`, in the window by construction); the line names `/private/tmp` once the suite passes 100 files on macOS (LOW x LOW;
mitigation: T-1 pins `nestedTmpLimit(101) === 11` and the retro adds a line when the suite nears 100 files).

## 1. The nested run root warning

- [x] 1.1 The base greps of H-5, run again on the working tree: `grep -n "runRootLines\|startsWith('run root: ')"
  plugins/openspec/hooks/test-suite.test.mjs`, `grep -rn "test-suite\${TEST_EXT}\|hooks/test-suite.test.mjs'"
  plugins/openspec/hooks/*.mjs`, `grep -rln "test-suite.mjs" plugins scripts --include=*.mjs | grep -v
  "\.test\.mjs$"` and `grep -rn "CONTRIBUTING" plugins/openspec/hooks/*.test.mjs`, saved with their
  commands in `proof/greps.txt`. Check: every hit is one H-5 names; a hit it does not name stops the
  phase and goes back to the planner.
- [x] 1.2 Red: the tests T-1 to T-5 of H-3 in `plugins/openspec/hooks/test-suite.test.mjs` (AC-1, AC-2,
  AC-3), then `node scripts/test-suite.mjs --test-name-pattern="^suite-tmpdir-nested-root "
  plugins/openspec/hooks/test-suite.test.mjs` saved as `proof/red.txt`. Check: the run exits 1, its
  output names T-1 to T-5 each as failing (the functions are undefined, no line is printed, the paragraph
  lacks the sentence) and no other test of the file fails.
- [x] 1.3 The constants and functions of H-2 in `scripts/test-suite.mjs`: `NESTED_BASE_BYTES`,
  `NESTED_RUN_ROOT_BYTES`, `NESTING_FILES`, `placeBytes` (and `runRootLimit` calling it),
  `nestedTmpLimit`, `nestedRunRootFits` (AC-1). Check: `node scripts/test-suite.mjs
  --test-name-pattern="^suite-tmpdir-nested-root AC-1 |^suite-socket-path AC-4 "
  plugins/openspec/hooks/test-suite.test.mjs` exits 0 with T-1, T-2 and the `runRootLimit` tests passing.
- [x] 1.4 `nestedRunRootLine` and the two lines of `main()` of H-2, and the clause of the script's header
  comment (AC-2). Check: `node scripts/test-suite.mjs --test-name-pattern="^suite-tmpdir-nested-root AC-2
  |^suite-socket-path " plugins/openspec/hooks/test-suite.test.mjs` exits 0 with T-3, T-4 and every
  `suite-socket-path` test passing.
- [x] 1.5 The sentence of H-4 in `CONTRIBUTING.md` line 62, in the same paragraph (AC-3). Check: `node
  scripts/test-suite.mjs --test-name-pattern="^suite-tmpdir-nested-root AC-3 |^suite-speed AC-[78] |^selective-tests-by-map-2 AC-5 T-30 "
  plugins/openspec/hooks/test-suite.test.mjs` exits 0, and `python3 scripts/check.py` prints `all checks
  passed`.
- [x] 1.6 The real runs (AC-2): `mkdir -p /var/tmp/devkit-suite /var/tmp/ds`, then, one at a time,
  `TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  saved as `proof/long-nesting.txt`, `TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs
  plugins/openspec/hooks/test-tmp.test.mjs` saved as `proof/long-other.txt`, and `TMPDIR=/var/tmp/ds node
  scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` saved as `proof/short-nesting.txt`.
  Check: `grep -c "^nested run root: TMPDIR /var/tmp/devkit-suite takes 21 bytes, over 12, "` gives 1 on
  `long-nesting.txt` and 0 on the other two; `short-nesting.txt` ends `# exit 0` with no `run root:` line;
  `long-nesting.txt` has no `run root:` line (the run root stayed under `/var/tmp/devkit-suite`) and its
  exit code and failing tests are those of the nested-root defect only (every failing test is one whose
  nested run printed a `run root:` line), recorded in the proof's last line; `ls /var/tmp/devkit-suite/
  /var/tmp/ds/` shows no `devkit-suite-*` folder left.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1, AC-2,
  AC-3); its output saved as `proof/gate.txt`, and its `selected` lines and `suite:` line are its own
  `pass` row in `evidence.md`.

## Workflow follow-up

- Before the plan approval the conductor checks `scripts/test-map.json` (no edit expected) and merges
  `origin/main` if it moved; right before the evidence gate it merges the base again, and a merge that
  touches `scripts/test-suite.mjs`, `test-suite.test.mjs` or line 62 of `CONTRIBUTING.md` redoes 1.1 and
  the checks of 1.3 to 1.6 on the merged head.
- The pr-verifier writes `evidence.md`: AC-1 from T-1 and T-2, AC-2 from T-3, T-4 and the three proofs of
  1.6, AC-3 from T-5 and the diff of `CONTRIBUTING.md`, `proof/red.txt` as the red run, and the gate as
  its own `pass` row with its `selected` and `suite:` lines.
- The delivery reads `release.md` (`packs: []`): no version, no `CHANGELOG.md` entry, no ADR number.
- The train runs the whole suite on real git at the merge.
