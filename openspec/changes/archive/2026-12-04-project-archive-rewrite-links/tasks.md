<!-- devkit-stage tasks result=passed attempt=1 commit=200455df14d1229dd69d8a57056084cc2fa0e0b9 -->
# Tasks

Change: `project-archive-rewrite-links` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `specs/project-definition/spec.md`, `release.md`). Plan base:
`200455d`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-4).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. `archive-links.mjs`, `deliver-check.mjs`, the fixtures module, the docs and the
skills are not edited, and no existing test is edited. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034). Every
new test's name starts `project-archive-rewrite-links AC-`, and every folder a new test makes goes
through the fixtures helpers that already use `tmpFolder` of `plugins/openspec/hooks/test-tmp.mjs`
(`loopProject`, `readySlice`). Run every test file through `node scripts/test-suite.mjs`, never bare
`node --test`; on the Avell prefix every test command with `TMPDIR=/var/tmp`. Run each gate as a
background command of the tool (never with a shell `&`), with no other suite running on the machine,
and save its output, as printed, under `openspec/changes/project-archive-rewrite-links/proof/`. Leave
no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `slice-archive-rewrites-links` | 1.1, 1.2, 1.4, 2.1, 2.2 |
| AC-2 | `other-links-stay` | 1.1, 1.2, 1.4, 2.1, 2.2 |
| AC-3 | `archive-output-unchanged` | 1.1, 1.2, 1.4, 2.1, 2.2 |
| AC-4 | `failed-rewrite-exits-3` | 1.1, 1.2, 1.4, 2.1, 2.2 |

## The how

**H-1 The call** (`plugins/openspec/hooks/project-loop.mjs`). Three edits, nothing else:

- Imports: after the line `import { mergeSetup, makeGh, withoutSetupPointer } from './merge-setup.mjs';`
  add `import { rewriteArchivedLinks } from './archive-links.mjs';`. `archive-links.mjs` imports only
  Node built-ins, so no import cycle; its command-line guard compares `process.argv[1]` with its own
  path, so importing it runs nothing.
- `archiveCommand`: between the line that throws `openspec archive did not move ${slice}` and the
  `return { code: 0, ... 'archived-slice' ... }` line, add:

  ```js
  try {
    rewriteArchivedLinks(root, slice);
  } catch (e) {
    throw new LoopUsageError(`the slice folder ${slice} was already moved by openspec archive, and its link rewrite failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  ```

  `root` is the slice checkout's real path the function already computed, where `openspec archive`
  ran; the call's return value is not used, so the body and the reply stay as they are (AC-3). Every
  error is caught, the helper's `ArchiveLinksError` (exit-2 cases: no archived folder, two of them)
  and any other (a file it cannot read or write), so each ends as `failure`'s exit 3 with `error` set
  to the message above and the reply `project-unreadable`, and the standard error line
  `project-loop: <message>` (AC-4). Nothing undoes the move.
- Comments: the header's command line `//   archive <slice> --lang <l>             archives the slice when every stage before the delivery is settled`
  gains `, then rewrites the links that left its moved folder (archive-links.mjs)`; the comment above
  `archiveCommand` gains the sentence `After the move it rewrites the links that left the folder; a
  failed rewrite is a usage error, the move kept.`

No parser is written or moved: the rewrite's reading of links (fences, backtick spans, an unclosed
fence) is `archive-links.mjs`'s, unchanged and tested in `archive-links.test.mjs`.

**H-2 The test map** (`scripts/test-map.json`, `files` only). Append
`plugins/openspec/hooks/project-loop-rounds.test.mjs` to the list of the key
`plugins/openspec/hooks/archive-links.mjs`, which stays sorted (after `git-seam.test.mjs`). The file
now runs the helper through `project-loop.mjs` and holds the tests written for it there, so an edit of
the helper selects them. The other project-loop test files run the slice archive only through
`archivedSlice` of `project-loop-fixtures.mjs`, with no link to rewrite, and are left to the train, as
the map's rule for a script run only through another product module reads (`CONTRIBUTING.md`, the
`files` paragraph). The `direct` entries are not edited: `fast-suite AC-8 the repository's map gives
each hook script its direct entry` (`plugins/openspec/hooks/test-suite.test.mjs`) pins them exactly,
and `archive-links.mjs`'s direct entry stays its own test file. Every own file of this change is
already a key or a suite test: `project-loop.mjs` (its `files` and `direct` keys),
`project-loop-rounds.test.mjs` (S1, a suite test), `scripts/test-map.json` (its key), and the change's
files under `openspec/` (S5).

**H-3 The tests.** New tests only, in `plugins/openspec/hooks/project-loop-rounds.test.mjs`, in the
section `// ---------------------------------------------------------------- archive (D-9)`, right
after the test `project-loop archive: with every stage settled it archives the folder on the branch`.
Add `header` and `archivedDirOf` to the file's import from `./project-loop-fixtures.mjs` if missing,
and `resolve` to its `node:path` import. One shared constant above the tests:

```js
const LINKS = '\n[vision](../../../docs/design/billing/1-business-vision.md)\n[roadmap](roadmap.md)\n[site](https://example.com/x.md)\n';
```

The grep the plan ran (`'archive'` calls of `lp`, `archiveCommand`, `archived-slice`,
`openspec archive did not move`, `openspec archive failed`, `archive-links`, the header comment's
`archive` line) found these tests that run or pin what this change touches; none is edited:

| Existing test (file) | What it pins | Effect of this change |
|---|---|---|
| `project-loop archive: it is refused while a stage is unsettled ...` (`project-loop-rounds.test.mjs`) | exit 2, `archive-refused`, nothing moved | the refusal returns before the call; passes unchanged |
| `project-loop archive: with every stage settled it archives the folder on the branch` (`project-loop-rounds.test.mjs`) | exit 0, the `archived-slice` reply, the folder moved, a second archive exits 3 | records hold no link, nothing rewritten; passes unchanged |
| `project-loop status: the line after the five ...` and the six-step walk (`project-loop-rounds.test.mjs`) | `archive` exits 0 | as above |
| `archivedSlice` users: `project-loop-next.test.mjs` (S11 to S16, followups 9), `project-loop-documents.test.mjs` | `archive` exits 0 through the fixture | no link and one archived folder of the slice; pass unchanged |
| `the archive step names archive-links as its command ...` (`deliver-check-archive-summary.test.mjs`) | the change archive step's command | `deliver-check.mjs` not edited |
| `archive-links ...` tests (`archive-links.test.mjs`) | the helper's rewrite and command line | the helper is not edited |
| `fast-suite AC-8 ... direct entry` (`test-suite.test.mjs`) | the `direct` entries | not edited |

No test pins the header comment, `openspec archive did not move` or `openspec archive failed`.

The new tests:

| T | Name (after `project-archive-rewrite-links `) | AC | Invariant | Layer | Suite (file) |
|---|---|---|---|---|---|
| T-1 | `AC-1 AC-2 AC-3 the slice archive rewrites the link that left the folder, leaves the others and prints the same body` | AC-1, AC-2, AC-3 | `t = loopProject()`, `wt = readySlice(t)`; `rec(wt, 'billing', 'business', 'passed', header('business') + LINKS)`; `commitAll(wt, 'links')`; `verdictFor(wt, 'billing', headOf2(wt))`; `record-review` exits 0; then `r = lp(wt, ['archive', 'billing'])` exits 0 with an empty `r.stderr`; `Object.keys(body(r))` deep-equals `['version', 'slice', 'result', 'reply']` and `body(r)` deep-equals `{ version: 1, slice: 'billing', result: 'archived', reply: CL.render('en', 'archived-slice', { id: 'billing' }) }`; `business.md` of `archivedDirOf(wt)` equals `header('business')` followed by `LINKS` with `../../../docs/` replaced by `../../../../docs/` (the `roadmap.md` and `https://` links byte for byte as written); and `existsSync(resolve(archivedDirOf(wt), '../../../../docs/design/billing/1-business-vision.md'))` is true | `project-loop.mjs#archiveCommand` through `main` | `project-loop-rounds.test.mjs` |
| T-2 | `AC-4 a rewrite that fails after the move exits 3 with the helper's message and says the folder was already moved` | AC-4 | as T-1, but before `commitAll` also `put(wt, { 'openspec/changes/archive/2020-01-01-billing/notes.md': '[vision](../../../docs/design/billing/1-business-vision.md)\n' })`; `r = lp(wt, ['archive', 'billing'])` exits 3; `body(r).error` includes `more than one archived folder of billing under openspec/changes/archive/: 2020-01-01-billing, ` and `the slice folder billing was already moved by openspec archive`; `body(r).reply` equals `CL.render('en', 'project-unreadable')`; `r.stderr` starts with `project-loop: ` and includes the same helper message; `openspec/changes/billing` does not exist (the move is not undone); the new folder (the entry of `openspec/changes/archive/` matching `/^\d{4}-\d{2}-\d{2}-billing$/` other than `2020-01-01-billing`; not `archivedDirOf`, whose pick is order-dependent with two folders) holds `business.md` equal to `header('business') + LINKS`, and `2020-01-01-billing/notes.md` is as written (nothing written) | `project-loop.mjs#archiveCommand` through `main`, its usage-error form (`failure`) | `project-loop-rounds.test.mjs` |

The test block opens with the file's comment form: `// Invariant: the slice archive runs the link
rewrite of archive-links.mjs on the moved folder, keeps its output, and turns a failed rewrite after the
move into a usage error that says the folder moved. Layer: project-loop.mjs#archiveCommand. Suite:
project-loop-rounds.`

If the red run of 1.1 shows that the committed second folder of T-2 stops an earlier step (`readySlice`
is already done; `record-review` or the archive's stage check), the implementer writes that folder
after `record-review`, uncommitted, right before the `archive` call, and says so in the task's note;
nothing else of T-2 changes.

**H-4 The spec delta and the release note** are written with the plan:
`specs/project-definition/spec.md` (one ADDED requirement) and `release.md` (`devkit-openspec: patch`).
The canonical `openspec/specs/project-definition/spec.md` is synced by the archive, never edited here.

## 1. The slice archive runs the link rewrite

- [x] 1.1 Write T-1 and T-2 (H-3) and run them on the code as it is:
  `node scripts/test-suite.mjs --test-name-pattern="^project-archive-rewrite-links " plugins/openspec/hooks/project-loop-rounds.test.mjs`.
  Save its output, as printed, to `openspec/changes/project-archive-rewrite-links/proof/red-1.txt`.
  Check: both fail, T-1 on the `business.md` text (the link left as `../../../docs/`), T-2 on the exit
  code (0, not 3). This run is the task's check, never a gate. Files:
  `plugins/openspec/hooks/project-loop-rounds.test.mjs` (AC-1, AC-2, AC-3, AC-4).
- [x] 1.2 Add the import, the guarded call and the two comments (H-1). Check: the command of 1.1 passes
  T-1 and T-2, and the four project-loop test files pass whole:
  `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs plugins/openspec/hooks/project-loop-next.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs plugins/openspec/hooks/project-loop-start.test.mjs`.
  Files: `plugins/openspec/hooks/project-loop.mjs` (AC-1, AC-2, AC-3, AC-4).
- [x] 1.3 Edit the test map (H-2). Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes, and `node scripts/test-suite.mjs --own-files --direct --test-name-pattern="^project-archive-rewrite-links "`
  prints no `refused:` line and no `selected the whole suite` line. Files: `scripts/test-map.json`.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green
  (AC-1, AC-2, AC-3, AC-4).

## 2. The real run and the evidence gate

- [x] 2.1 Conductor: prove both declared paths on the shipped command of this branch's worktree, with
  real git and the real `openspec` CLI, and save each output, as printed, under
  `openspec/changes/project-archive-rewrite-links/proof/`. In the session's scratchpad, a script
  (kept in the scratchpad, never in the tree) imports `loopProject`, `readySlice`, `rec`, `header`,
  `put`, `commitAll`, `verdictFor`, `headOf2` and `lp` from this worktree's
  `plugins/openspec/hooks/project-loop-fixtures.mjs` (without `fakeGitFile`, so git is real), builds
  the slice of T-1, records its review, then runs
  `node <worktree>/plugins/openspec/hooks/project-loop.mjs archive billing --lang en` as a child
  process in the slice's checkout and prints its exit code, its standard output, its standard error,
  the archived `business.md`, and, for each of its three links, whether its target exists from the
  archived folder (the `docs/` and `roadmap.md` links resolve; the `https://` link is not a path). Save it as `real-run-success.txt` (exit 0, the unchanged body, the link with
  four `../`, AC-1, AC-2, AC-3). Run it again with T-2's second folder and save `real-run-failure.txt`
  (exit 3, the helper's message and `was already moved` in `error` and on standard error, the folder
  not moved back, AC-4). The script prints the scratch folders it made, and the session deletes those
  named folders only. These files land before the first review round (CLAUDE.md, the real-run rule).
  Check: both files exist, and `git status --short` shows only them under `proof/`.
- [x] 2.2 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green (AC-1,
  AC-2, AC-3, AC-4); its `selected` lines and `suite:` line are its own `pass` row in `evidence.md`.

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/project-definition/spec.md` into `openspec/specs/project-definition/spec.md`.
