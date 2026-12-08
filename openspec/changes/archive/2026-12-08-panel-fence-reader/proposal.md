<!-- devkit-stage proposal result=passed attempt=1 commit=98fbceb210ed99f20e1760ea829821207a300b92 -->
# Proposal

Change: `panel-fence-reader` · Date: 2026-12-07 · Owner: the repository owner · PRD / tech spec: n/a
(`requirements.md`, `design.md`, `release.md`, spec delta `specs/devkit-panel/spec.md`). Script:
`devkit-lite`. Base: `origin/main` at `9d6ed0cc` (train 88) when the branch was cut. Roadmap line:
`panel-fence-reader` of `openspec/roadmaps/train.md`, declared by `checker-fence-reader`'s review
(2026-12-06).

## Why

`checker-fence-reader` made `deliver-check.mjs` read fenced blocks as CommonMark does at the top level
of a text (`fenceOpening`, `closesFence`, `fenceBlocks`), but `plugins/panel/hooks/phases.ts` still
keeps the old rule (`FENCE_RE`, an unclosed fence read as no fence, any indentation, a closing run
with text after it). The stage detail's task counts therefore differ from the delivery checker's on an
unclosed fence and on the CommonMark corners, and the `devkit-panel` spec states that window ("until
the roadmap line `panel-fence-reader` lands"). This change closes it.

## What Changes

- **`phases.ts` reads fences by the checker's rule**: an opening line has 0 to 3 spaces, then three or
  more backticks or tildes, and a backtick opening holds no backtick in its info string; a closing line
  has 0 to 3 spaces, a run of the opening's character at least as long, then only spaces or tabs; a
  fence that never closes runs to the end of the text; lines split on `\r?\n`; fences nested in a list
  item or a block quote are not read. The rule is ported, not imported: the desktop app loads the
  panel pack apart from the openspec pack, and ADR 0042 decision 4 has the pane run no
  `deliver-check`. `FENCE_RE` and the rescanning `fencedLines` are removed.
- **Visible fix**: a `tasks.md` whose fence never closes now shows, in the stage detail and the band,
  no task after that fence, as `deliver-check` counts it. No other reading changes.
- **Tests**: a new `plugins/panel/hooks/phases.test.tsx` with one case per rule, its table in a new
  fixture `plugins/panel/hooks/fixtures/fences.ts`; each case goes red on the old reading. In
  `model.test.tsx` only the case `readPhases reads the lines after a fence that never closes` changes:
  it pinned the old rule and is inverted. A parity case against `deliver-check.mjs` is added only if
  `plugin test` can import that file (decided by the first task; `design.md` records which).
- **Spec**: the `devkit-panel` scenario "Tasks inside a fenced block" states the new reading and drops
  the roadmap-line clause.

Non-goals: fences nested in a list item or a block quote; every other panel file, which the sibling
change `change-state-other-machine` edits (`roadmap-panel.ts`, `panel.test.tsx`, `screens.test.tsx`,
`types/index.d.ts`, the rest of `model.test.tsx`); any change to `deliver-check.mjs`; a static parity
check of the fence literals in `scripts/check.py` (see `design.md`, Alternatives).

## Acceptance criteria

- AC-1: `phases.ts` reads fences by the rule above, and `readPhases` counts equal those of `parseTasks` of `deliver-check.mjs` on an unclosed fence, on a fence indented 0 to 3 spaces, on a closing line with text after it, and on a backtick opening line whose info string holds a backtick.
- AC-2: `phases.test.tsx` holds one case per rule, each going red on the old reading.
- AC-3: the `devkit-panel` spec states the new reading in the modified scenario, with no clause about the roadmap line.
- AC-4: `claude plugin test plugins/panel` passes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `devkit-panel`: the requirement "The stage detail shows the current stage", scenario "Tasks inside a
  fenced block": the panel's counts equal the delivery checker's on every fence, an unclosed fence
  included.

## Impact

- devkit-panel (`plugins/panel/hooks/phases.ts`, new `phases.test.tsx` and `fixtures/fences.ts`, one
  case of `model.test.tsx`): patch release; the stage detail and the band count fewer tasks for a
  `tasks.md` with an unclosed fence or a corner the old rule misread.
- devkit-openspec: none (read only, as the reference of the rule).
- Repository: `scripts/test-map.json` unchanged (its `plugins/panel/` key already covers the new
  files; the panel's tests are not suite files); the canonical spec changes at archive.

Dependencies: `checker-fence-reader` (archived 2026-12-06; delivered the rule in `deliver-check.mjs`).
Sibling: `change-state-other-machine` edits other panel files and other cases of `model.test.tsx`;
`origin/main` is merged before the last review.

Exit criteria: the phase gate of `tasks.md` (the desktop app's bundled `plugin test plugins/panel`,
run on the Mac, then `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py`) and
`openspec validate panel-fence-reader --type change --strict`.

Decisions cited: ADR 0042 (decision 4 and its Consequences: the pane runs no `deliver-check` and
reads `tasks.md` itself), ADR 0010 (fenced lines of `tasks.md` are not tasks), ADR 0036 and ADR 0037
(the selective gate parts). Open decisions inherited: none.
