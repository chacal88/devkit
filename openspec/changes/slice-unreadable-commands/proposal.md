<!-- devkit-stage proposal result=passed attempt=2 commit=1a05bf19f0743b033183b60925b7e56b049dd5dd -->
# Proposal: the slice commands say which file to restore when a slice's stages cannot be read

Change: `slice-unreadable-commands` · Script: `devkit-lite` · Date: 2026-12-13 · Owner: the project owner ·
PRD / tech spec: n/a (`requirements.md`; the how is in `tasks.md`). Plan base: `1a05bf19`, the merge of
`origin/main` `7f88c314` (train 141) into the branch; a later base merge (train 142 edits `change-loop.mjs`) comes
before the first gate.

## Why

On a slice whose stage check ends `marker-missing` or reads it as begun under the previous script,
`project-loop.mjs status` fails with "Cannot read properties of null (reading 'id')", `next` fails
("reading 'state'") or answers `unknown-step`, and the `archive` refusal tells the person to finish the slice
with `/ship-change`, which finishes a change, not a slice (reproduced on 2026-12-13 on `f87627a4`;
roadmap line `slice-unreadable-commands`, found by the review of `panel-null-stages-sentence`).

## What Changes

- **One reading of an unreadable slice** in `plugins/openspec/hooks/project-loop.mjs`: a new exported helper
  `unreadableOf(report, facts, flow)` gives `{ stage, file }` of the stage file whose first line a slice lost,
  or `null` for a readable slice. A `marker-missing` end gives its own file. A slice never begins under the
  previous script, so a report read as previous is read again as a lost marker: the helper runs `computeFlow` on
  the same facts with the flow version marked pinned, which names the first file of the earliest stage that has
  files, as it does for a pinned slice. `status`, `next` (and `wait`, which polls it) and `archive` all call it.
- **`status <slice>`** of an unreadable slice exits 0 and prints the title, the machine line when the slice's
  metadata names a machine, and one line that names the file, says to restore its first line from the last
  commit of the file that has it and then to type `/devkit project <slice>`. No stage line.
- **`next --slice <slice>`** ends blocked, exit 2, why `slice-marker-missing`, at the lost file's stage, with a
  reply that says the same; `wait --slice` returns that end at once, as it does every end that is not a wait on
  GitHub.
- **`archive <slice>`** keeps refusing before any folder moves (exit 2, `archive-refused`, folder active), now
  with the reply `next` gives; its two lines of its own become one call of the helper.
- **Two message keys**, en and pt-BR, added to the tables of `plugins/openspec/hooks/change-loop.mjs`:
  `blocked-why.slice-marker-missing` (the reason inside the `blocked` reply of `next` and `archive`) and
  `slice-unreadable` (the readout's line). Neither names `/ship-change` or a git command. No other line of
  `change-loop.mjs` changes; `blocked-why.previous-script` and `blocked-why.marker-missing` keep their words
  for a change.

## Not changed

Any reply or readout of a change (`change-loop.mjs next`, `open`, `state`, `flow-check.mjs`); `flow-check.mjs`,
`guard.mjs`, `roadmap-loop.mjs` and `deliver-check.mjs` (sibling sessions edit them); `rounds`, `record-review`
and the unfinished-slice list of `/devkit project` (requirements, Out of scope); a readable slice's `status`,
`next` and `archive`; the `blocked` wrapper, which reads "The change {id} stopped" for a slice as it does today
for every blocked slice end.

## Acceptance criteria

- AC-1 `status-gives-reason`: `project-loop.mjs status <slice>` on a slice whose check ends `marker-missing` or reads the previous script exits 0 and prints the title, the machine line if any and one line with the reason, with no stage line.
- AC-2 `next-gives-reason`: `project-loop.mjs next --slice <slice>` on the same two slices exits 2 with a blocked end whose reply gives the reason; it neither fails nor answers `unknown-step`, and `wait --slice` follows it.
- AC-3 `slice-reply-own-text`: the reply of `next` and of `archive` on those slices, in en and pt-BR, names the file whose first line is missing, says to restore that line from the last commit that has it and then to type `/devkit project <slice>`, with no git recipe to adapt and no `/ship-change`.
- AC-4 `change-texts-unchanged`: no behaviour changes for a change: its readout, `next`, `open` and their replies stay as they are.
- AC-5 `readable-slice-unchanged`: on a readable slice `status`, `next` and `archive` behave as before.
- AC-6 `one-test-per-reason`: `marker-missing`, previous-script and the readable slice each have their own test, and each of `status`, `next` and `archive` on an unreadable slice has a real run recorded in the change's evidence.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-definition`: two modified requirements, "The slice readout shows the five stages" (the five stages are
  listed unless the stage check cannot read them) and "The slice archive is refused while the stage check cannot
  read the slice's stages" (its reply is the one `next` gives, naming the file to restore and
  `/devkit project <slice>`; its previous-script scenario no longer says the slice began under the previous
  script); two added requirements, "The slice readout names the file to restore when the stage check cannot read
  the slice's stages" and "The project command stops a slice whose stages cannot be read with the file to
  restore".

## Impact

- **devkit-openspec** (patch): `plugins/openspec/hooks/project-loop.mjs` (`unreadableOf`, `readFacts`,
  `decideSlice`, `statusText`, `archiveCommand`), `plugins/openspec/hooks/change-loop.mjs` (two keys in each of
  the two tables), `plugins/openspec/hooks/project-loop-rounds.test.mjs`,
  `plugins/openspec/hooks/change-loop-next.test.mjs`. No file is added or moved, so `scripts/test-map.json` is not
  edited.
- Surfaces that print the new text, which tells the person to type `/devkit project <slice>` (that command
  resumes the slice, `is-slice`): the `reply` of `next` and of `wait --slice`, which the `devkit` skill says as it
  is and which ends the run (a `blocked` end); the `reply` of `archive`, run by the session at the archive step;
  the `status` line, which the skill shows exactly as it is. No roadmap row, panel or change readout prints it:
  only a slice's end carries why `slice-marker-missing`.
- Release: `release.md` (ADR 0034: the delivery writes the version and the changelog at the merge). No ADR: the
  change keeps ADR 0015 (a slice is a change on `devkit-project`) and supersedes none.
- Dependencies: `panel-null-stages-sentence` (archived with train 141, merged into this branch) delivered the
  archive refusal this change rewords; its requirement in `openspec/specs/project-definition/spec.md` is the one
  this delta modifies (previous-script scenario: "a reply that says the slice began under the previous script"
  becomes the reply that names the file). The roadmap line `slice-unreadable-commands` of
  `openspec/roadmaps/coordinator.md` is on the branch and reads as the request of `requirements.md`. No open
  decision is touched.
