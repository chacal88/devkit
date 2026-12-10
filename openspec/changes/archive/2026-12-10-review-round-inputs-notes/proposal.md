<!-- devkit-stage proposal result=passed attempt=1 commit=a6e45625ffa8db6cf0ffba4df0222ab3c4c378d8 -->
# Proposal

Change: `review-round-inputs-notes` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md); the roadmap line in `openspec/roadmaps/train.md`, declared by the
retro of `review-round-agents-path-input-helper`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`:
the how is in [tasks.md](tasks.md), H-1 to H-4). Plan base: the branch at `a6e45625`, cut from `origin/main` at
`fa134c42` (train 115).

## Why

On the `agents` path of `review-change`, `review-round.mjs inputs` writes `consolidate.json` with `notes: []`, so
a round's note (`Workflow result invalid: ...`, `Workflow lost: ...`) is still added to that file by hand: it is the
one input of the round that the session edits after the script wrote it. The session already builds the JSON of
every `inputs` call, so the notes can travel in it.

## What Changes

- `plugins/core/skills/review-change/scripts/review-round.mjs` `inputs` takes one more optional key of its
  `--input` JSON, `notes`, a list of strings: `{ stage, args, answerDir, votes?, notes? }`. No new flag, no stdin.
- With `stage: "finish"`, `consolidate.json` holds `{ args, outcomes, failed, notes }` with `notes` as given, and
  `[]` when the call gives none (today's file). `consolidate` reads it as it reads any input; it is not edited.
- `notes` with `stage: "verify"` or `"outcomes"` (any value, `[]` included) is refused with exit 3 and
  `review input invalid: notes belong to stage finish`, before anything is written: no file of those stages reads
  them, so dropping them in silence would hide a note.
- `notes` that is not a list of strings each holding a non-blank character (a string, an object, `null`, a list
  holding `''`, a whitespace-only string or a non-string) is refused with exit 3 and
  `review input invalid: notes must be a list of strings`, before anything is written.
- `plugins/core/skills/review-change/SKILL.md`, line 100 (the sentence after the `agents` steps): the session passes
  the round's notes in the `notes` key of the `inputs` finish call and no longer puts them into `consolidate.json`
  by hand.
- `review-round.test.mjs` gains five tests: the notes written and printed, the list empty without them (green at the
  base), the refusal outside `finish` at both stages, the refusal of each bad value, and the skill's text.

Non-goals: the `consolidate` command and its own `notes must be a list` check; the `{ stage, args, answerDir,
votes? }` shape on line 94 of `SKILL.md` (line 100 names the key); the verdict path rule (the roadmap line
`review-round-verdict-path-one-source`); the Workflow path, whose script builds its own notes; the CompozyOS
`devkit-review` loop; `docs/openspec-flow.md`, whose line on `inputs` names the files it writes and stays true. No
ADR: ADR 0008 decision 5 keeps the three stages and the file shapes of both paths; this change only fills a field
of a file that already exists, in the round's scratch folder.

## Acceptance criteria

- AC-1 `finish-writes-notes`: `inputs` with `stage: "finish"` and `notes: [<text>]` writes `inputs/consolidate.json` whose `notes` equals the list given, and `consolidate` run on it prints those notes.
- AC-2 `finish-without-notes-empty`: `stage: "finish"` without `notes` writes `notes: []`, as today.
- AC-3 `notes-refused-outside-finish`: `notes` at `stage: "verify"` or `"outcomes"` is refused with exit 3 and the message above, and no file is written.
- AC-4 `notes-must-be-strings`: a `notes` value that is not a list of non-empty strings is refused with exit 3 and no file is written.
- AC-5 `skill-names-notes-key`: `SKILL.md` tells the caller to pass a round's notes in the `notes` key of the `inputs` finish call and no longer says to edit `consolidate.json` by hand; the tests that pin its text stay green.

AC-4 reads "non-empty" as "holding a non-blank character": a whitespace-only note would print as an empty bullet of
`review.md`, so it is refused as `''` is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-round`: in [specs/review-round/spec.md](specs/review-round/spec.md), two MODIFIED requirements and one
  ADDED. "The inputs command writes the check-file and consolidate inputs of a finished round" now writes the
  notes given (its text said `notes: []`), with a scenario for a call with notes and one without. "The review skill
  passes the files the inputs command writes" adds the round's notes to what the session passes, with a scenario on
  the line that names the `notes` key. The ADDED "The inputs command takes a round's notes at the finish stage only"
  holds the two refusals, one scenario per refused stage and per kind of bad value. The other `inputs` requirements
  stay true as written ("The inputs command refuses a bad call and writes nothing" lists refusals that all still
  hold).

## Impact

- Surfaces: `plugins/core` only: `review-round.mjs` (`inputsCommand` and the CLI's header comment),
  `review-round.test.mjs` (five tests), `SKILL.md` (line 100). No agent, schema, doc page or generated file changes;
  the skill's description is not edited, so `python3 scripts/gen-catalog.py --check` stays clean.
- Tests: no script or test file is added or moved, so `scripts/test-map.json` is not edited (H-4).
- Dependencies: `review-round-agents-path-input-helper` (archived 2026-12-09: the `inputs` subcommand and its
  `consolidate.json`). The roadmap line `review-round-verdict-path-one-source`, not opened at the plan base, edits
  `verdictFileOf` in the same file, whose call sits in `inputsCommand` on the line above the one this change edits;
  whichever merges later merges the base and runs its gate again. Decisions cited: ADR 0008 (reviews as a workflow,
  decision 5), ADR 0034 (the release note), ADR 0036 (the selective gate), ADR 0041 (the fake git by default),
  ADR 0052 (the short script's plan approval).
- Open decisions inherited: none.

Exit criteria: the gates of [tasks.md](tasks.md) (`node scripts/test-suite.mjs --own-files`, then
`python3 scripts/check.py`) green and saved under `proof/`; the red run, the four scratch mutations and the real CLI
run saved under `proof/`; `openspec validate review-round-inputs-notes --type change --strict` passes.
