<!-- devkit-stage tasks result=passed attempt=1 commit=c720a58d081a6af225d6904deaa0132b6f47e678 -->
# Tasks

Change: `train-record-body-bound` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md` attempt 2, `specs/delivery-train/spec.md`, `release.md`). Plan base:
`c720a58d` on `origin/main` `bae38cbf`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-6).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit
is fixed below. Not edited: `NAMES_LIST_CHARS` and every other limit, `writeTrainRecord`,
`renderDetails`, `updateTrain`, ADR 0047, `openspec/specs/`, `scripts/test-map.json`,
`delivery-train-depart.test.mjs`, `delivery-train-after.test.mjs`, and every existing test (the P9 N3
test of `delivery-train-next.test.mjs` and the `the body is the record` assertion of
`delivery-train-depart.test.mjs` stay as they are and prove AC-2). No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034).

**How every test run is made (the Avell).** Through `node scripts/test-suite.mjs`, never bare
`node --test`, as `env TMPDIR=/var/tmp node scripts/test-suite.mjs ...`, as a background command of the
tool, never with a shell `&`, with no other suite running on the machine (while a train runs its whole
suite, run nothing; else at most `--concurrency=3`), its output saved as printed under
`openspec/changes/train-record-body-bound/proof/`. No whole-suite run. Scratch files go to the session's
scratchpad, never into the tree; end every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.3, 1.5, 1.7, 2.2 |
| AC-2 | 1.2, 1.4, 1.5, 1.7, 2.2 |
| AC-3 | 1.2, 1.4, 1.7, 2.2 |
| AC-4 | 1.3, 1.5, 1.7, 2.2 |

## The how

**H-1 The base.** The plan reads `origin/main` at `bae38cbf`. `train-loop-worktree-guard` is on it
(`push-train` and `clean-train` name no `-C`). `delivery-train-test-split`, before this line on
`openspec/roadmaps/train.md`, has only its `requirements.md` on `origin/delivery-train-test-split`
(`70494e10`): it will split `delivery-train-depart.test.mjs` and `delivery-train-after.test.mjs`, which
this change does not edit, so no test of this change moves with the split. When `origin/main` has moved
by the time task 1.2 starts, task 1.1 merges it and corrects this plan in the same commit (CLAUDE.md,
the base-merge rules); if the split landed and moved or mapped `delivery-train-next.test.mjs` or
`delivery-train-archives.test.mjs`, the tests below go to the file the map now names for
`train-loop.mjs` and the section named here.

**H-2 `bodyOf` (`plugins/openspec/hooks/train-loop.mjs`).** Beside the limits (after
`NAMES_LIST_CHARS`, line ~56): `const BODY_CHARS = 65000; // the train pull request's body, under GitHub's 65,536 characters`
and `const BODY_FILE = 'devkit-train-body.md';`. In the section `the record (D-4)`, after
`writeTrainRecord`, an exported `bodyOf(text, n)`:

- `text.length <= BODY_CHARS`: return `text` itself.
- Else `lines = text.split('\n')`, `fenced = fencedLines(text)`; the cut points are the indexes `i` with
  `!fenced.has(i + 1) && lines[i].startsWith('## ')`. For each cut point from the last to the first:
  `kept = lines.slice(0, i).join('\n')`, ``body = `${kept.replace(/\n+$/, '')}\n\n${note(text.length - kept.length, n)}\n` ``;
  return the first `body` with `body.length <= BODY_CHARS`.
- None fits (or there is no cut point): return `` `# Train ${n}\n\n${note(text.length, n)}\n` ``.
- `note(k, n)` is exactly
  `` `> devkit-train: this body is cut to fit GitHub's limit of 65,536 characters; the last ${k} characters of the record are left out. The whole record is \`openspec/trains/${n}.md\` on the branch \`train/${n}\`.` ``

Comment above it: the body of train `n`'s pull request (train-record-body-bound): the record whole while
it fits `BODY_CHARS`; else its start cut before a `## ` heading outside every fence and a note naming the
whole record, so the record file itself is never cut.

**H-3 `open-train-pr` (`nextAction`, line ~906-913).** Read the record once into `text`
(`readFileSync(join(wt, recordPath(remote)), 'utf8')`, which `parseTrainRecord` then reads, as today).
`const body = bodyOf(text, remote);` `let bodyFile = join(wt, recordPath(remote));` When
`body !== text`: `const dir = gitOut(wt, env, 'rev-parse', '--absolute-git-dir');`
`mkdirSync(dir, { recursive: true });` (real git always has it; the suite's fake git keeps no such
folder on disk) `bodyFile = join(dir, BODY_FILE); writeFileSync(bodyFile, body);`. The command's last
element is `bodyFile`; every other element is today's.

**H-4 The tests.** Each states its invariant, layer and suite in a comment, as the file's tests do.

- T-1, `plugins/openspec/hooks/delivery-train-archives.test.mjs`, a new section at the end of the file,
  `// ---------------------------------------------------------------- the pull request body (train-record-body-bound)`.
  Invariant: the body a train's pull request gets is at most 65,000 characters; a record within that is
  its own body; a longer one keeps a start of the record cut before a `## ` heading outside every fence,
  then the note with the right count. Layer: `train-loop.mjs`'s `bodyOf`. Suite: the delivery-train
  files, this file. Synthetic texts (a head of the record's shape and `## ` sections padded with
  `'x'.repeat`). Cases, each its own `test`:
  - `train-record-body-bound AC-2 within: a record of 65,000 characters is its own body, one of 65,001 is cut` (`bodyOf(t, 4) === t` at exactly 65,000; at 65,001 the body differs, is at most 65,000 and ends with the note).
  - `train-record-body-bound AC-3 sections: a long record keeps whole sections before a heading outside fences and counts the rest` (three sections of 30,000 characters each: the body is the head and the first two sections, starts with `text.slice(0, kept)`, its note's count equals `text.length` minus the kept length, and the last kept line before the note is not inside a fence by `deliver.fencedLines(body)`).
  - `train-record-body-bound AC-3 fence: a ## line inside a fenced tail is no cut point` (a fenced block holding a `## not a heading` line where a cut would otherwise fit: the body is cut at the real heading before the fence, and every fence it keeps is closed).
  - `train-record-body-bound AC-3 first section: a first section over the limit leaves the head and the note, and a head over it the title and the note`.
- T-2, `plugins/openspec/hooks/delivery-train-next.test.mjs`, right after the test `delivery-train P9 N3: a train on origin with no pull request opens one from the branch with the record as its body`:
  `delivery-train P9 N3 train-record-body-bound AC-1 AC-4: a record of three leavers past 65,536 characters opens the pull request with a cut body from the train's git directory, and the body goes with the worktree`.
  Invariant: a red record too long for GitHub still opens its pull request, with a body of at most
  65,000 characters taken from the record, while the record on the branch and the worktree's status do
  not change; the body file goes when `clean-train` removes the worktree. Layer: `train-loop.mjs`'s
  `next` (`open-train-pr`, `clean-train`) on the simulated GitHub. Suite: the delivery-train files.
  Steps: `localTrain(p, 4)`, then the record replaced by `train.writeTrainRecord` of one boarded
  `alpha` (`boardedOf(p, 'alpha')`) and three left changes `beta`, `gamma`, `delta` (`why: 'red'`, an
  80-line `failure` tail), each with `details` `{ bounded: { total: 50, tests: <50 failing tests of 20-line errors>, taps: [], unread: <1,500 { name, why }>, testsLeftOut: 0, tapsLeftOut: <1,500 file names> }, taps: [], label, head }`,
  committed and pushed. Assert first: `deliver.parseTrainRecord(text).error` is undefined and
  `text.length > 65536`. Then `nextIn(p)` is `open-train-pr`; its command equals P9 N3's with the title
  `train 4: alpha` and the last element `join(git(wt, 'rev-parse', '--absolute-git-dir'), 'devkit-train-body.md')`;
  that file's text equals `train.bodyOf(text, 4)`, is at most 65,000 characters and ends with the note;
  `git(wt, 'status', '--porcelain')` is empty; `perform(p, action)` exits 0 and the created pull
  request's body equals the file; `showOn(p, 'train/4', 'openspec/trains/4.md')` equals `text`. Then,
  as P9 N13 does, merge the train's pull request and run the `clean-train` step's command: the
  worktree is gone, and on real git (`!fakeGitActive()`, imported from `../../../scripts/git-fake.mjs`)
  the body file is gone too.

**H-5 The doc (`docs/openspec-flow.md`, "The departure", line ~698).** `` `open-train-pr` opens one pull request to the base from it, its body the record; ``
becomes
`` `open-train-pr` opens one pull request to the base from it, its body the record, or, for a record over 65,000 characters, the record's start cut before a `## ` section and a note naming `openspec/trains/<n>.md` on `train/<n>`, written to `devkit-train-body.md` in the train worktree's git directory so the record itself stays whole; ``

**H-6 The test map.** `scripts/test-map.json` maps `plugins/openspec/hooks/train-loop.mjs` to both
test files in `files` and `direct`, and `docs/openspec-flow.md` in `files`; no test or script is added
or moved, so the map is not edited.

## 1. The body bound

- [x] 1.1 Merge `origin/main` when it moved past `bae38cbf` and correct this plan in the same commit (H-1); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 and `git status --short` is empty after the merge commit.
- [x] 1.2 Write T-1's four tests (H-4) in `plugins/openspec/hooks/delivery-train-archives.test.mjs` and run the file: they fail on `bodyOf` missing (the red half); check: the saved output under `proof/` names the four tests failing and no other test failing.
- [x] 1.3 Write T-2 (H-4) in `plugins/openspec/hooks/delivery-train-next.test.mjs` and run the file: it fails (the red half); check: the saved output names that test failing and no other.
- [x] 1.4 Add `BODY_CHARS`, `BODY_FILE` and `bodyOf` to `plugins/openspec/hooks/train-loop.mjs` (H-2); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs` passes, output saved.
- [x] 1.5 Change the `open-train-pr` step of `nextAction` (H-3); check: `env TMPDIR=/var/tmp node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` passes, P9 N3 unchanged among them, output saved.
- [x] 1.6 Edit the `open-train-pr` clause of `docs/openspec-flow.md` (H-5); check: `python3 scripts/check.py` passes.
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` (AC-1, AC-2, AC-3, AC-4); the run's `selected` lines and `suite:` line saved under `proof/`.

## 2. Validation

- [ ] 2.1 Run `openspec validate train-record-body-bound --type change --strict`; check: it exits 0, output saved under `proof/`.
- [ ] 2.2 Gate: `node scripts/test-suite.mjs --own-files && DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-record-body-bound --type change --strict` (AC-1, AC-2, AC-3, AC-4; the real-git part proves the body file in a real git directory and its removal with the worktree, AC-4). Each selective part is its own `pass` row in `evidence.md` with its `selected` lines and `suite:` line.

## Workflow follow-up

- No real run of a stage agent: the change alters text the hook-less script `train-loop.mjs` writes for
  `gh`, not what an agent writes, and no plan rule reacts to an agent's failure (CLAUDE.md's real-run
  rules do not apply). No real `gh pr create` against GitHub is made: the simulated GitHub reads the
  `--body-file` the step names.
- Archive the change after the review bench approves and the train merges it.
