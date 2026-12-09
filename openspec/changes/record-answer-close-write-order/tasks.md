<!-- devkit-stage tasks result=passed attempt=1 commit=a000586a83deb1da5ddf494ad0a0e08fabd04d67 -->
# Tasks

Change: `record-answer-close-write-order` · Date: 2026-12-08 · Owner: the devkit owner · PRD / tech spec: n/a ·
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4) · Requirements: [requirements.md](requirements.md)
attempt 1 · Proposal: [proposal.md](proposal.md) · Spec delta: [specs/compozy-driver/spec.md](specs/compozy-driver/spec.md) ·
Release note: [release.md](release.md) · Plan base: the branch at `a000586a` on `main` `3784d582`. Two phases.

Work only in this change's worktree, on its branch. Edited: `plugins/openspec/hooks/change-loop.mjs` (`recordAnswer`
and the one-line comment above it, nothing else) and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`
(new cases appended, `chmodSync` and `statSync` added to its `node:fs` import line). Not edited: `updateRunRecord`,
`applyAnswer`, `closeRequirementsHeader`, `stateFor`, `headOf`, `runRecord`, `USAGE`, `docs/openspec-flow.md`,
`scripts/test-map.json` (task 1.4 checks it), every other test file, ADR and `openspec/specs/`. No task bumps a
version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release (ADR 0034
decision 2). No message, output key or usage text changes, so no test that pins one is edited; the comment above
`recordAnswer` is the only text that changes, and no file but `change-loop.mjs` holds its words
(`grep -rn "before the answer is recorded" plugins docs scripts`).

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`. In a conducted roadmap run (a run file that records a task) every
test command, the red run included, takes the machine's test slot:
`node plugins/openspec/hooks/roadmap-loop.mjs test-run --change record-answer-close-write-order --kind gate -- '<command>'`;
outside one, the command runs as written. Before each run check `pgrep -fa "[s]cripts/test-suite.mjs"`: while
another suite runs, start nothing. A machine whose `/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds`
(after `mkdir -p /var/tmp/ds`) and `--concurrency=3`. Record `/proc/loadavg` next to each run. Save each run's
output under `openspec/changes/record-answer-close-write-order/proof/`, every home path written `$HOME` and the
scratch folder `<scratch>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.5, 2.2, 2.3, 2.4 |
| AC-2 | 1.1, 1.3, 1.5, 2.2, 2.4 |
| AC-3 | 1.1, 1.2, 1.5, 2.3, 2.4 |

## The how

**H-1 `recordAnswer`** (`plugins/openspec/hooks/change-loop.mjs`, the only function edited). The option bag gains
`write = writeFileSync`: `recordAnswer(cwd, id, { gate, answer, question, source, close = false, lang, env, openspec, gh, write = writeFileSync } = {})`.
`runRecord` does not pass it, so the command line always uses `writeFileSync`. The usage checks, `stateFor` and the
`close` block keep their order; `current` (the text read from `requirements.md`) and `file` are declared before the
block so the `catch` below can read them, and `if (done.closed) write(file, done.text)` replaces the
`writeFileSync` call. Then:

```
try {
  updateRunRecord(st.file, (record) => applyAnswer(record, gate, { ... as today ... }));
} catch (e) {
  if (done?.closed) {
    try { write(file, current); } catch { /* the record's error explains the failure: it is the one rethrown below */ }
  }
  throw e;
}
```

The return value is unchanged. The comment above the function says, in one sentence each: with `close` the header
goes from pending to passed before the answer is recorded; when the record cannot be written, the text
`requirements.md` held is written back and the record's error is rethrown.

**H-2 Why the original error is the one rethrown.** The write-back sits in its own `try` whose `catch` keeps
nothing, and `throw e` follows it, so the error that reaches `main`'s `failure` (exit 3, `{ version, error, reply }`)
is the same object `updateRunRecord` threw, whatever the write-back did. In that double failure the header stays
`result=passed` with no answer recorded, today's state; the risk is named in H-4.

**H-3 The tests** (`plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, one block appended after the
`grill-answer-closes-requirements-header` block, reusing its `GACRH_REQ`, `GACRH_ANSWER` and `GACRH_PENDING`).
Each test's name starts `record-answer-close-write-order T<n>`, with a comment above naming its invariant, its
layer and its suite (this file, in the `slow` list of `scripts/test-map.json`). The record folder is
`dirname(recFile(root))` (`<root>/.git/devkit-compozy`, where `runRecordPath` points through
`git rev-parse --git-common-dir`, on the fake and on real git). Each test first asserts that folder does not exist,
so the fixture alone decides its state. One test per condition of the new code: the `catch` taken with
`done.closed` true (T1), the `catch` not taken (T2), the `catch` taken with `done.closed` false (T3), and the
write-back's own `catch` (T4).
- T1 (AC-1, AC-3; layer: `recordAnswer` through `main`, on the fake git): `t` is the test context. First line:
  `if (process.getuid?.() === 0) return t.diagnostic('record-answer-close-write-order T1 does not hold as root: a folder of mode 0555 does not stop root');`
  (no `skip`, `docs/conventions.md`). `GACRH_PENDING()`, the view is `grill`; `before = readFileSync(GACRH_REQ(root))`
  (a Buffer); create the record folder and `chmodSync(folder, 0o555)`; assert `statSync(folder).mode & 0o777` is
  `0o555`. In `try`: `r = step(root, GACRH_ANSWER('--question', 'Who uses it?', '--answer', 'The admins', '--close'))`;
  `r.code` is 3 (non-zero, AC-1); `r.stdout + r.stderr` matches `/devkit-compozy/` and does not match
  `/does not ask for/` (the failure is the record write, after `stateFor` read the read-only folder); the
  file's bytes `equal` `before` (`Buffer.equals`) and its line 1 holds `result=pending`; `existsSync(recFile(root))`
  is false; `viewOf(root)`'s kind is still `grill`. In `finally`: `chmodSync(folder, 0o755)`. The assertions name
  no error code (the effect, not `EACCES`, `docs/conventions.md`). Red today: line 1 reads `result=passed`.
- T2 (AC-2; layer: `recordAnswer` through `main`, on the fake git): `GACRH_PENDING()`, the record folder created
  with mode `0o755` (T1's fixture but the mode). `record-answer ... --answer 'The admins' --close` exits 0 and prints
  `closed: true`; line 1 of `requirements.md` is `result=passed attempt=2 commit=<git rev-parse HEAD>`;
  `readRec(root).answers.grill` holds one answer, `The admins`. Green today (a guard that the `try` keeps the
  success path).
- T3 (the `catch` with nothing to write back; layer: `changeLoopModule.recordAnswer`, called directly, on the fake
  git): T3's fixture of the archived block (`planChange({ have: ['requirements', 'decisions'] })`, a passed
  header and a `### Answered by triage` item, committed; the view is `grill`); the record folder's place taken by a
  file (`writeFileSync(folder, 'not a folder\n')`), so `updateRunRecord` throws for any user, root included.
  `recordAnswer(root, 'feat', { gate: 'grill', answer: 'yes', close: true, lang: 'en', env: cleanEnv, write })`
  with a `write` that counts its calls and delegates to `writeFileSync`: it throws; `write` was called 0 times;
  the file is byte-identical; no record file. Green today (a guard: nothing is written back when the header was
  not written).
- T4 (the write-back fails; layer: `changeLoopModule.recordAnswer`, called directly, on the fake git):
  `GACRH_PENDING()`, the record folder's place taken by a file as in T3, `before` read as text. `write` records
  each call's text; its first call delegates to `writeFileSync`, its second throws `refused = new Error('write-back refused')`.
  The call throws an error `e` with `e !== refused`, `e.message` not including `write-back refused` and
  including `devkit-compozy`; `write` was called twice, the second time with `before`; `requirements.md` reads
  `result=passed` (the writer refused, so the closed header stays: the double failure of H-2); no record file.
  Red today: `write` is not called.

**H-4 Effort, risks, assumptions.** One code phase, about 2 h (optimistic 1.5, pessimistic 4), of which the
selective gates take about 10 min on the machine.

| Component | Hours | Type | Risk |
|---|---|---|---|
| T1 to T4 and the red run (1.1, 1.2) | 0.75 | Testing | LOW |
| H-1 in `recordAnswer` (1.3) | 0.25 | Core | LOW |
| Phase gate, real-git run, Mac run, evidence gate (1.5, 2.1 to 2.4) | 1 | Testing | LOW |

- Risk (LOW x MEDIUM): T1 leaves a folder of mode 0555 in the test's `TMPDIR` and the suite cannot remove it;
  mitigation: the mode is restored in `finally`, and the run's `suite:` line shows no `LEFT` file.
- Risk (LOW x MEDIUM): on macOS a 0555 folder stops the lock file by another code or not at all for the owner;
  mitigation: T1 asserts effects only, and task 2.3 runs the file on the Mac before the change boards
  (`docs/conventions.md`).
- Risk (LOW x LOW): the double failure of H-2 leaves the header passed with no answer; mitigation: it needs both
  the record and `requirements.md` unwritable in one call, the error still exits 3 naming the record, and T4
  pins that the record's error is the one reported.
- Assumption: `stateFor` only reads the run record (`compozyState` calls `readRunRecord`, which turns an unreadable
  or missing file into an empty record) and writes nothing under `devkit-compozy`; if it did, T1 would fail on
  `/does not ask for/` or before the step, not pass falsely.
- Assumption: `requirements.md` is UTF-8 text; the write-back writes the string read, as the header write already
  does (`readFileSync(file, 'utf8')`, `change-loop.mjs` `recordAnswer`).
- Alternatives rejected: the record first (A2: a retry after a failing header write records the answer twice);
  failing the write-back by timing (holding the lock while a second process changes the file's mode), which is
  slow and racy, instead of the `write` option; failing T3 and T4 by `chmod`, which would need the root guard for
  conditions that a file in the folder's place reaches for every user.

## 1. The record's failure leaves the header as it was (test first)

- [x] 1.1 Write T1 to T4 of H-3 in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (and add
  `chmodSync` and `statSync` to its `node:fs` import). Check: `node --check plugins/openspec/hooks/change-loop-compozy-record.test.mjs`
  exits 0 (not a test run) and `git status --short` lists only that file.
- [x] 1.2 The red run, before any code: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs --test-name-pattern="^record-answer-close-write-order "`
  through the machine slot. Check: it exits non-zero with T1 and T4 failing and T2 and T3 passing (T1 on a
  non-root run: as root it passes through its diagnostic, and the output shows the line); the output is
  `proof/red.txt` with its load line.
- [x] 1.3 Implement H-1 in `plugins/openspec/hooks/change-loop.mjs`. Check: the run of 1.2 exits 0
  (`proof/green.txt`), and the whole file `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` passes with
  its `grill-answer-closes-requirements-header` T1 to T6 and every other existing test unedited; `git diff
  origin/main -- plugins/openspec/hooks/change-loop.mjs` touches only `recordAnswer` and its comment.
- [x] 1.4 The test map. Check that `scripts/test-map.json` needs no edit: no file is added or moved, the test file
  is in `slow`, and `plugins/openspec/hooks/change-loop.mjs` lists it under `files` and `direct`. Check: the
  `selected` lines of 1.5 name `change-loop-compozy-record.test.mjs` and the run prints no
  `no entry of scripts/test-map.json covers` reason.
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2, AC-3); the run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-direct.txt`.

## 2. Evidence

- [x] 2.1 `openspec validate record-answer-close-write-order --type change --strict` passes on the working tree.
- [x] 2.2 Real-git run of the new tests:
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs --test-name-pattern="^record-answer-close-write-order "`
  (T1 reads the record folder through the real `git rev-parse --git-common-dir`). Its `selected` and `suite:`
  lines go to `proof/real-git.txt` and form a row of their own in `evidence.md` (AC-1, AC-2).
- [ ] 2.3 Conductor: the one-file Mac run `docs/conventions.md` asks of a test that relies on file permissions,
  before the change boards: `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs`
  on the owner's Mac, on the pushed head. Check: exit 0, T1 ran (no root diagnostic), output saved as
  `proof/mac-real-git.txt` with the head and the machine named, a row of its own in `evidence.md` (AC-1, AC-3).
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, after the last merge of `origin/main` (AC-1, AC-2, AC-3); its `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-own-files.txt`, handed to the pr-verifier.

## Workflow follow-up

- After the merge, the delivery writes the version and the `CHANGELOG.md` entry from `release.md`, and tags the
  devkit-openspec release (ADR 0019).
