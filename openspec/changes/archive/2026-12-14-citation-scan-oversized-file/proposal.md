<!-- devkit-stage proposal result=passed attempt=1 commit=80779a4de90f4be0a3101263829f0c85e711ed4d -->
# Proposal

Change: `citation-scan-oversized-file` · Date: 2026-12-13 · Owner: the roadmap coordinator, as the owner's delegate ·
PRD / tech spec: n/a (`requirements.md`; the lines of `openspec/roadmaps/coordinator.md` this change delivers). Plan
base: `80779a4d` on `main`. Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-6).

## Why

The ADR citation scan of the delivery (`citationsOf` in `plugins/openspec/hooks/deliver-check.mjs`) skips a
changed file that `git show` cannot read, a head file over the 64 MiB read buffer, without a word. A citation added
in that file is never checked. The same scan reads only the added lines, so a citation of another change's ADR
that wraps after the word `ADR`, with one of its two lines added, is neither refused nor numbered. With the git
setting `diff.interHunkContext`, the scan can join two added lines of different hunks into one citation. The
content rule of a merge of the base (`contentTouched`, ADR 0038) runs `git diff -U0` with none of the scan's
flags, so a user's `diff.external`, textconv driver or colour setting empties both diffs and answers "not
touched", which fails open against ADR 0038 decision 2. The owner decided, through the coordinator, to deliver
these open lines on `deliver-check.mjs` in one package. The package also carries the two diff-reading rules
for `docs/conventions.md` that an earlier retro approved but never applied, and the nits of
`merge-setup-release-note`.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs`, `citationsOf`:
  - When `reader.file(head, path)` answers `null`, the scan asks `git ls-tree` what the head holds at that path.
    No entry (a deleted path, or the old name of a rename) or a gitlink is skipped, as today. Anything else
    throws the `ReleaseError` `cannot read the ADR citations: git show cannot read <path> at the head`.
    `releaseStateAt` already turns that error into the error state, which the checker blocks on and which the step
    and the join refuse. A readable head text that holds a NUL byte is still skipped.
  - The diff of each file runs with one context line (`-U1`) and `-c diff.interHunkContext=0`. A citation is
    matched on each hunk's new-side text, its context lines included, and counts only when its match overlaps an
    added line. A wrapped citation with one of its two lines added counts. One that stands whole on the base's
    lines does not. No citation is read across two hunks.
  - `addedLinesOf` is replaced by `hunksOf`, which returns those hunk texts with their added spans.
- `plugins/openspec/hooks/deliver-check.mjs`, `contentTouched`: its two `git diff -U0` reads pass `--no-ext-diff
  --no-textconv` and run under `-c color.diff=false -c diff.interHunkContext=0`, the same constants `citationsOf`
  reads. The two `--numstat` reads stay as they are: `--numstat` runs no external diff and no textconv driver
  (measured on git 2.50.1: a binary file still reads as binary, two dashes, with a textconv driver set). A failing `git` still answers
  touched.
- `plugins/openspec/hooks/deliver-check.mjs`, `repoReader.file`: a `git show` result that carries an error is no file
  text, whatever its status (`r.status === 0 && !r.error`). With a file just over the read buffer, git can exit
  before Node kills it, and the result is status 0 with `ENOBUFS`. The reader then returned the output as the
  file's text, so on Linux the scan skipped a binary file over the buffer in silence and reported the others as a
  failed `git diff`. Found by the `check` run of the pull request on Linux (four of the change's tests red), where
  it is a race; macOS kills first. The other callers of `file` now get `null` there too, as they already did when
  the kill came first.
- `docs/conventions.md`: the two rules of `conventions-git-diff-and-blocking-check-rules`, in its words.
- `docs/openspec-flow.md`: the sentence that says where a change's own citations are read names the wrapped
  citation's other line and the unreadable file.
- `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`: the T10 assertion that cannot fail is dropped.
- Tests: new tests, and one test that pinned the old limit replaced by a new one, in five existing test files (`tasks.md`, Test table). No new test file,
  so `scripts/test-map.json` is not edited. `scripts/git-fake.mjs` is not edited: the fake already takes `-U1`,
  a `-c` value and `ls-tree -z <rev> -- <path>`. A differential test pins the parity of the two new forms.
- Spec delta on `change-delivery`, four requirements MODIFIED, every scenario kept (`specs/change-delivery/spec.md`).

Non-goals (requirements.md, Out of scope): the "still cited" check `citedAt`, which also reads an unreadable
file as empty text; `repoReader.dir`, `textAt` and the rewrite and give-back of `release-merge.mjs`; any other reader
of a head text over the buffer; every roadmap line not named here. `openspec/roadmaps/coordinator.md` is not
edited by this plan (Workflow follow-up of `tasks.md`).

## Acceptance criteria

- AC-1 `unreadable-head-file-blocks` — when the branch adds a line to a changed head file over 64 MiB, the release state is an error that starts `cannot read the ADR citations:` and names that file, and the delivery checker answers `blocked` with it.
- AC-2 `step-and-join-refuse` — with the same file, `--assign` and the train's join exit 2 with that error, commit nothing and leave the worktree as it was.
- AC-3 `binary-over-buffer-blocks` — a binary file (holds a NUL byte) over 64 MiB that the branch changes blocks in the same way; the spec delta says so.
- AC-4 `other-skips-unchanged` — a deleted or renamed-away path, a gitlink and a binary file under the buffer do not block.
- AC-5 `content-touched-reads-past-diff-settings` — with a user's `diff.external` or textconv setting that empties `git diff` output, `contentTouched` still answers touched for a merge that changes lines the branch changed, and a failing `git` answers touched.
- AC-6 `wrapped-citation-one-added-line` — a citation of another change's unlanded ADR wrapped between the word and the bracket is refused when only one of its two lines is added, the `ADR` line or the bracket line; one whose two lines the base already holds is not.
- AC-7 `inter-hunk-context-pinned` — with `diff.interHunkContext` set, two added lines of different hunks are not read as one wrapped citation.
- AC-8 `diff-reading-rules-in-conventions` — `docs/conventions.md` holds the two rules of the line `conventions-git-diff-and-blocking-check-rules`, in its words.
- AC-9 `merge-setup-release-note-nits` — the change-delivery spec says the merge setup row lets the change pass only with item 5 not blocked; a test holds that a noted change whose pull request head is not in local history keeps `stop-merge-setup`; the assertion of the T10 walk test that cannot fail is gone.

Exit criteria: the gates of `tasks.md` section 1 pass (`node scripts/test-suite.mjs --own-files`, `python3
scripts/check.py`, `npx --no-install openspec validate citation-scan-oversized-file --type change --strict`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`:
  - "A citation lives in every text file but tests and fixtures" gains three scenarios: a changed file over the
    read buffer, a binary one over it, and the paths the scan skips.
  - "The content comparison fails safe" reads its diffs whatever git's diff settings say, with three scenarios
    added.
  - "A citation that wraps after the word ADR is read as one citation" counts a citation when the branch adds at
    least one of its lines. The scenario on one added line is reworded, and three scenarios are added.
  - "A change with a release note assigns its release when only the base holds the reviews workflow" names item 5
    not blocked, and gains a scenario for a pull request head not in local history.

## Impact

- `plugins/openspec` (devkit-openspec): `deliver-check.mjs` (`citationsOf`, `hunksOf` in place of `addedLinesOf`,
  `contentTouched`, and two module constants). The checker, the `--assign` step and the train's join read the
  scan through `releaseStateAt`, unchanged. The staleness rule reads `contentTouched`, unchanged in its contract.
- Tests: `release-note.test.mjs`, `release-merge.test.mjs`, `deliver-check-own-files.test.mjs`,
  `deliver-check-merge-mode.test.mjs`, `git-fake.test.mjs`.
- Docs: `docs/conventions.md`, `docs/openspec-flow.md`. Release: `release.md`, a patch of devkit-openspec.
- Decisions cited: ADR 0034 decision 3 (an unlanded citation refuses the step), ADR 0038 decisions 1 and 2 (the
  content rule fails safe), ADR 0040 (the citations of the change's own folder), ADR 0041 decisions 3 and 5 (the
  fake git and the tests that stay on real git), ADR 0036 (the own-files gate). No ADR is added, amended or
  superseded. No open decision is inherited.
- Dependencies: `train-citation-scan-added-lines` and `rewrite-citations-wrapped-adr`, both archived on `main`
  (their `citationsOf`, `addedLinesOf` and `ADR_WORD`); `merge-setup-release-note`, archived (`nextStep`'s
  `byRelease`).
