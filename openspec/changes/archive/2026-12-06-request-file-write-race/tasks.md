<!-- devkit-stage tasks result=passed attempt=1 commit=746cd2133d738919223da66b975fea18a60d15ac -->
# Tasks

Change: `request-file-write-race` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`). Plan base: `746cd213` on `main` `c9d1feb2`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

Work only in this change's worktree, on its branch. The only edited files outside
`openspec/changes/request-file-write-race/` are `plugins/openspec/hooks/request-file.mjs` and
`plugins/openspec/hooks/request-file.test.mjs`. No file is added or moved under the suite's folders, so
`scripts/test-map.json` is not edited. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin,
or writes an ADR: `release.md` carries the release. `CLAUDE.md` is never edited.

Every run of this plan is a background command of the tool (never with a shell `&`), on the fake git
(no `DEVKIT_SUITE_GIT`). Before a run, `df -h /` shows free space, and while
`/var/tmp/devkit-suite/whole-suite.lock` exists no test file runs (`while [ -e
/var/tmp/devkit-suite/whole-suite.lock ]; do sleep 30; done` first). A test file runs alone as
`env TMPDIR=/var/tmp/devkit-suite node --test <file>`. No whole-suite run. The suite gate is written
without a prefix; on this machine it runs as
`env TMPDIR=/private/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files`. Proof files are
saved, as printed, under `openspec/changes/request-file-write-race/proof/`; scratch output lives in the
session's scratchpad, never in the tree. End every task with `git status --short`.

| Id | Tests (H-4) | Tasks |
|---|---|---|
| AC-1 | T1, T6, T7 | 1.1, 1.2, 1.3, 1.4, 1.5 |
| AC-2 | T2, T6 | 1.1, 1.2, 1.3, 1.4, 1.5 |
| AC-3 | T3 | 1.1, 1.4, 1.5 |
| AC-4 | T4, T9 | 1.1, 1.2, 1.3, 1.4, 1.5 |
| AC-5 | T5, the edited listing test | 1.1, 1.2, 1.3, 1.4, 1.5 |
| AC-6 | T8, T9 | 1.1, 1.2, 1.3, 1.4, 1.5 |

## The how

**H-1 The defect, at the plan base (`746cd213`).** `writeRequest` (`plugins/openspec/hooks/request-file.mjs`,
line 101) checks the draft's shape, then computes
`n = 1 + max(0, every entry of requests/ matching /^(\d+)-/)` (line 112), makes the folder (line 114)
and writes `requests/<n>-<gate>.md` with a plain `writeFileSync` (line 115). Two processes that list the
folder before either writes take the same `n`. `writeAnswer` (line 132) already writes with
`{ flag: 'wx' }` and maps `EEXIST` to `already-answered` (`e00f608c`). `request-file.test.mjs` has 19
tests, all passing when run alone at the plan base (about 6 s, of which the 15-round answer race takes
about 6 s).

**H-2 The fix, in `request-file.mjs`.**

- A constant `CLAIM_FILE = /^\.(\d+)\.claim$/` beside `REQUEST_FILE` and `ANSWER_FILE`.
- A private helper `nextNumber(change)`: `1 + max(0, n of every entry matching /^(\d+)-/ (as line 112
  reads today), n of every entry matching CLAIM_FILE)`. Any other entry (`.DS_Store`, `.x.claim`) counts
  for nothing. Line 112 calls it.
- `writeRequest` keeps every check before the number exactly as today, so a refused draft still writes
  nothing, not even the folder (pinned by `request-file.test.mjs`, tests `a missing heading is refused ...`
  and `13 non-blank lines are refused ...`, and by `roadmap-loop-conductor.test.mjs`, test
  `conductor AC-16 request: an approval line holds its summary ...`). After the checks it makes the folder,
  then loops from `n = nextNumber(change)`: `writeFileSync(join(dir, '.<n>.claim'), '', { flag: 'wx' })`;
  `EEXIST` → `n += 1` and the loop goes on; any other error is thrown unchanged. Then
  `writeFileSync(join(dir, '<n>-<gate>.md'), <the text stamped with this n>, { flag: 'wx' })`; `EEXIST` →
  `n += 1` and the loop goes on (the claim of the skipped number stays); any other error is thrown
  unchanged (the claim stays: a dead claim, AC-4). On success it returns `{ n, file }` as today. The text
  is built for each `n` tried, since its title line carries the number. There is no ceiling: each
  `EEXIST` means a file exists at that number, and the folder is finite.
- The claim is empty and is never removed. Removing it after the request is written would reopen the
  race across gates: a writer whose scan ran before the removal could claim the freed number and write
  `<n>-<other gate>.md` beside the first request.
- The header comment (lines 1 to 4) adds one sentence: each number is first claimed by an empty
  `requests/.<n>.claim`, which no reader lists.
- `listRequests`, `writeAnswer`, `readAnswer` and `parseRequest` do not change: `REQUEST_FILE`
  (line 28) needs a leading digit, so a claim is never a request.

**H-3 Tests that pin the changed behaviour, searched at the plan base.** `git grep -n "requests"` over
every `*.test.mjs` finds the request folder named in `request-file.test.mjs`, `guard.test.mjs` (answer
paths of the guard, no listing), `roadmap-loop-conductor.test.mjs` (reads `1-grill.md` and
`1-approval.answer.md` by name, and asserts no `requests` folder after a refusal, line 789) and
`tick-gate.test.mjs` (writes answer files by hand). The one test that lists the folder is
`request-file.test.mjs`, test `request AC-14 write: n counts from 1 in the folder and the slug is the gate
id` (line 57), which asserts `readdirSync(requests).sort()` equals `['1-grill.md', '2-decision.md']`.
Its invariant: numbers count from 1 in the folder and the slug is the gate id; it lives in
`request-file.test.mjs`, the module's own suite. After the fix the folder also holds the two claims, so
its expected list becomes `['.1.claim', '.2.claim', '1-grill.md', '2-decision.md']`, which pins the
claim names too. No other test pins the number scan or the folder's entries; the map entry for
`test-suite.test.mjs` (`'request-file.mjs': ['request-file']`, line 2180) names files, which do not change.

**H-4 The new tests, in `request-file.test.mjs`, one per guard.** Names start
`request write race:`.

- A file-level helper `runAt(script, args)` (the `run` of the `writeAnswer` race test, line 205, moved
  out unchanged) spawns `node --input-type=module -e <script> <args>` and resolves with its trimmed
  stdout. The `writeAnswer` race test calls it; its assertions and its 15 rounds do not change (its
  invariant: exactly one of two racing answers wins, owned by this file).
- A file-level helper `withWrite(intercept, fn)`, on the model of `countReads` of
  `plugins/openspec/hooks/stage-models-fixtures.mjs` (lines 85 to 92): it wraps `fs.writeFileSync` (default import of `node:fs`), calls
  `syncBuiltinESMExports()` from `node:module`, runs `fn`, and restores the original and syncs again in
  `finally`. `intercept(path)` returns an error code to throw (an `Error` with that `code`) or `null` to
  write for real. This drives each `EEXIST` and non-`EEXIST` branch of H-2 deterministically, as any
  user, root included.
- T1 (AC-1) same gate, two processes, 15 rounds: each round a fresh fixture and two drafts titled `A` and
  `B`; two children call `writeRequest({ change, gate: 'merge', file })` after the same start instant
  (start = now + 400 ms, as line 214) and print `n`. Per round: the printed numbers sorted are `['1', '2']`;
  the folder holds `1-merge.md` and `2-merge.md`, each whose title line reads `# Request <its n>:`; the
  two titles are `A` and `B` (neither draft lost); `listRequests` gives n `[1, 2]`.
- T2 (AC-2) different gates, two processes, 15 rounds: children with `merge` and `grill`. Per round: the
  printed numbers sorted are `['1', '2']`; `listRequests` gives two requests with n `[1, 2]` and gates
  `merge` and `grill` in some order; no two request files share a number.
- T3 (AC-3) readers ignore claims: a fixture with two written requests plus a hand-made `.7.claim`;
  `listRequests` gives only n `[1, 2]`; `writeAnswer` on 1 writes its answer; `writeAnswer` on 7 is
  refused `no-request`; `readAnswer` on 7 is `null`.
- T4 (AC-4) a dead claim only skips its number: a fixture with only `.1.claim`; `writeRequest` returns
  n 2 and file `2-merge.md` whose title reads `# Request 2:`; `listRequests` gives n `[2]`; `readAnswer`
  on 1 is `null`; `writeAnswer` on 2 succeeds; the folder sorted is
  `['.1.claim', '.2.claim', '2-merge.answer.md', '2-merge.md']`.
- T5 (AC-5) the next number is above both: (a) `1-grill.md` and `.4.claim` → n 5; (b) `.2.claim`,
  `6-merge.md` and `6-merge.answer.md` → n 7; (c) `.DS_Store` and `.x.claim` alone → n 1. The hand-made
  request files are written by `writeFileSync` in the fixture, with a valid header.
- T6 (AC-1, AC-2) `EEXIST` on the claim takes the next number: `withWrite` throws `EEXIST` for the first
  write to `.1.claim` only; `writeRequest` returns n 2, file `2-merge.md` titled `# Request 2:`; the folder
  holds no `1-merge.md`.
- T7 (AC-1) `EEXIST` on the request takes the next number: `withWrite` throws `EEXIST` for the first
  write to `1-merge.md` only; `writeRequest` returns n 2; the folder sorted is
  `['.1.claim', '.2.claim', '2-merge.md']`.
- T8 (AC-6) a non-`EEXIST` error on the claim is thrown: `withWrite` throws `EIO` for `.1.claim`;
  `writeRequest` throws an error whose `code` is `EIO` and which is no `RequestError`; the folder holds
  no request file.
- T9 (AC-6, AC-4) a non-`EEXIST` error on the request is thrown: `withWrite` throws `EIO` for
  `1-merge.md`; `writeRequest` throws `EIO` (no `RequestError`); the folder holds `.1.claim` only; a
  next `writeRequest`, without the intercept, returns n 2.

The two race tests add about 12 s to the file (2 × 15 rounds of a 400 ms start); the file stays well
under the largest test file of the gate's selection.

**H-5 Estimate and risks.** Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h, of which about
10 minutes are runs (two file runs of about 20 s, the gate's selection).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| tests T1 to T9, the two helpers and the listing test edit (1.1) | 1.0 | Testing | LOW |
| red run proof (1.2) | 0.2 | Testing | LOW |
| the fix and the header comment (1.3) | 0.5 | Core | LOW |
| green file run proof (1.4) | 0.2 | Testing | LOW |
| gate and evidence rows (1.5) | 0.6 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| T1 passes at the base by chance (the two children never overlap in 15 rounds), so the red run does not prove the race | LOW × MEDIUM | the 400 ms common start is the one that makes the `writeAnswer` race test reliable; T2, T6 and T7 are red at the base whatever the timing; a green T1 in 1.2 is written in the proof file and reported to the coordinator, who decides whether to raise the rounds |
| `syncBuiltinESMExports` does not reach the module's named import | LOW × MEDIUM | the same pattern works in `stage-models-fixtures.mjs` on `readFileSync`; T6 to T9 are red at the base, so a mock that never fires shows in 1.2 |
| A loaded machine slows the race tests past their usual time | MEDIUM × LOW | no criterion has a time bound; the lock wait and `uptime` before each run |
| A base merge before readiness touches `request-file.mjs` | LOW × MEDIUM | the conductor merges `origin/main` before the readiness round; a merge that touches the module or its test redoes H-1 and H-3 on the merged head |

Assumptions: the race is between processes on one machine sharing the folder, where `O_CREAT|O_EXCL` is
atomic (POSIX; a request reaches another machine only through the change's pushed branch, ADR 0044
decision 7); the fake git is the default (ADR 0041) and these tests start no git; the conductor's CI on
Linux runs the same tests (`withWrite` needs no root or permission trick).

**H-6 Alternatives considered.** A lock file around the scan and the write (`withLockFile` of
`plugins/openspec/hooks/change-loop.mjs`, line 2505): it waits and times out, and its stale-lock removal
can let two writers in after a long pause; it would also make `request-file.mjs` import the loop
module. Rejected for the claim, which never waits. An exclusive create of the request file alone (no
claim): two gates have two file names, so `wx` cannot stop two `<n>-<gate>.md` with one number (AC-2).
Removing the claim once written: reopens the cross-gate race (H-2).

## 1. The fix and its proofs (phase 1)

- [x] 1.1 Write the tests of H-4 and the listing test edit of H-3 in
  `plugins/openspec/hooks/request-file.test.mjs` (AC-1 to AC-6): the helpers `runAt` and `withWrite`,
  T1 to T9, and the new expected list of test `request AC-14 write: n counts from 1 in the folder and the
  slug is the gate id`. Check: `git diff -- plugins/openspec/hooks/request-file.test.mjs` shows nine new
  tests named `request write race: ...`, the `writeAnswer` race test calling `runAt` with its assertions
  unchanged, and the one changed expected list; `git status --short` lists no product file.
- [x] 1.2 Red run before the fix (AC-1 to AC-6): `env TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/request-file.test.mjs`, saved as printed in
  `openspec/changes/request-file-write-race/proof/before-fix.txt`, first line
  `# before the fix, at <git rev-parse HEAD>, with the tests of 1.1`, last line `# exit <code>`. This run
  is expected to fail; it is no gate. Check: the file ends `# exit 1`; the summary reads `tests 28`;
  T2, T4, T5, T6, T7, T8, T9 and the edited listing test fail, T3 and the 18 unedited tests pass, and T1
  fails in at least one round (else the risk row of H-5 applies).
- [x] 1.3 The fix of H-2 in `plugins/openspec/hooks/request-file.mjs` (AC-1, AC-2, AC-4, AC-5, AC-6):
  `CLAIM_FILE`, `nextNumber`, the claim-then-request loop in `writeRequest`, the header comment.
  Check: `git diff -- plugins/openspec/hooks/request-file.mjs` touches only the header comment, the new
  constant and helper, and `writeRequest` after its shape checks; `listRequests`, `writeAnswer`,
  `readAnswer` and `parseRequest` are unchanged.
- [x] 1.4 Green file runs after the fix (AC-1 to AC-6): `env TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/request-file.test.mjs` and `env TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, saved as `proof/after-fix.txt` and
  `proof/after-fix-conductor.txt`, each headed `# <command> at <git rev-parse HEAD>` and ended
  `# exit <code>`. Check: both end `# exit 0`; `after-fix.txt` reads `tests 28`, `pass 28`, `fail 0`.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1 to
  AC-6); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## Workflow follow-up

- Before the readiness round the conductor merges `origin/main` (no fetch was made for this plan); a
  merge that touches `request-file.mjs`, its test or `stage-models-fixtures.mjs` redoes H-1 and H-3 on
  the merged head.
- The pr-verifier writes `evidence.md`: AC-1 to AC-6 from `proof/before-fix.txt` (the red run) and
  `proof/after-fix.txt`, the conductor file run from `proof/after-fix-conductor.txt`, and the gate as its
  own `pass` row with its `selected` and `suite:` lines.
- The retro may propose a follow-up for dead claims if a change folder is ever found holding many.
- The delivery reads `release.md` (`devkit-openspec: patch`): it writes the version and the
  `CHANGELOG.md` entry at the merge.
- The train runs the whole suite on real git at the merge.
