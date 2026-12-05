<!-- devkit-stage proposal result=passed attempt=1 commit=200455df14d1229dd69d8a57056084cc2fa0e0b9 -->
# Proposal

Change: `project-archive-rewrite-links` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: `requirements.md`; the roadmap line `openspec/roadmaps/train.md:8`; `release.md`).
Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`, H-1 to H-4). Plan base: `200455d`;
`origin/main` at `02f6962` adds only `openspec/roadmaps/coordinator.md`, no file this plan names.

## Why

`openspec archive` moves a folder from `openspec/changes/<id>/` to
`openspec/changes/archive/<date>-<id>/`, one level deeper, so every relative link that left the folder
breaks. Change `round-29-link-and-criteria-fixes` fixed it for a change's archive step with
`plugins/openspec/hooks/archive-links.mjs`, but the archive of a `/devkit project` slice
(`plugins/openspec/hooks/project-loop.mjs archive <slice>`, `archiveCommand`) calls `openspec archive`
and never runs the rewrite, so a slice's archived records keep broken links and
`python3 scripts/check.py` reports them on the slice's pull request.

## What Changes

- `plugins/openspec/hooks/project-loop.mjs#archiveCommand` calls the exported
  `rewriteArchivedLinks(root, slice)` of `plugins/openspec/hooks/archive-links.mjs` right after it has
  checked that `openspec archive <slice> --yes` moved the folder. No second copy of the rewrite is
  written; `archive-links.mjs` is not edited.
- The successful output is unchanged: the same JSON keys (`version`, `slice`, `result`, `reply`), the
  same `result` `archived` and the same `archived-slice` reply. The rewritten links are not listed.
- Any failure of the rewrite after the folder moved (the helper's exit-2 cases, two archived folders
  of the id, or any other error it throws) ends as the command's usage error: exit 3, the `error`
  field and the standard error line hold the helper's message and say the slice folder was already
  moved. The move is not undone.
- `scripts/test-map.json`: the `files` entry of `plugins/openspec/hooks/archive-links.mjs` gains
  `plugins/openspec/hooks/project-loop-rounds.test.mjs`, which now runs the rewrite through the slice
  archive, so a later edit of the helper selects the slice tests too.
- New tests in `plugins/openspec/hooks/project-loop-rounds.test.mjs`; no existing test is edited.

Non-goals (from `requirements.md`, Out of scope): links in files outside the moved slice folder;
repairing slices archived before this change; listing the rewritten links in the output; any change
to a change's archive step (`deliver-check.mjs`) or to `archive-links.mjs`.

## Acceptance criteria

- AC-1 `slice-archive-rewrites-links`: after `project-loop.mjs archive <slice>` exits 0, a relative link of a Markdown file of the archived slice folder that left the folder and resolved from `openspec/changes/<slice>/` has one more `../` and resolves from the archived folder.
- AC-2 `other-links-stay`: after the same run, a link that stays inside the folder and an `http` link of those files are as written before.
- AC-3 `archive-output-unchanged`: the successful run prints the same JSON keys (`version`, `slice`, `result`, `reply`) and the same reply text as before the change.
- AC-4 `failed-rewrite-exits-3`: when the rewrite fails after `openspec archive` moved the folder (two archived folders of the slice id), the command exits 3 and its message holds the helper's message and says the slice folder was already moved.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-definition`: one ADDED requirement, "The slice archive rewrites the links that leave the
  moved folder": the rewrite after the slice's move, the links it leaves alone, the unchanged output
  and the exit 3 when the rewrite fails after the move (`specs/project-definition/spec.md`).

## Impact

- `plugins/openspec/hooks/project-loop.mjs`: one import, one guarded call in `archiveCommand`, and the
  header comment's `archive` line. No other function changes.
- `scripts/test-map.json`: one value added to an existing `files` key; the `direct` entries are
  unchanged (`test-suite.test.mjs` pins them exactly).
- Tests: `plugins/openspec/hooks/project-loop-rounds.test.mjs` gains two tests. The existing tests
  that run the slice archive (`project-loop-rounds.test.mjs`, and `archivedSlice` of
  `plugins/openspec/hooks/project-loop-fixtures.mjs`, used by `project-loop-next.test.mjs` and
  `project-loop-documents.test.mjs`) hold no link that leaves the folder and no second archived
  folder of the slice, so they pass unchanged.
- Docs: none. The `archive-links.mjs` row of `plugins/openspec/README.md` and the slice delivery
  paragraph of `docs/openspec-flow.md` stay true as written.
- Release: `devkit-openspec`, a patch (`release.md`).
- Dependencies: change `round-29-link-and-criteria-fixes`, archived on `main`
  (`openspec/changes/archive/2026-11-29-round-29-link-and-criteria-fixes/`), which delivered
  `archive-links.mjs`. Decisions cited: ADR 0015 decision 4 (the slice's folder is archived on its
  branch before its one pull request), ADR 0034 (the release note; no version or ADR number written
  by the change), ADR 0036 and ADR 0037 (the own-files gates). No ADR is amended, none is written, and
  no open decision is touched.

## Exit criteria

- `openspec validate project-archive-rewrite-links --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exits 0.
- `claude plugin validate .` passes.
