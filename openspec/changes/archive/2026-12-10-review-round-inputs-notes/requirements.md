<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> review-round-inputs-notes (after: review-round-agents-path-input-helper) — declared by the retro of review-round-agents-path-input-helper (2026-12-09): `review-round.mjs inputs` writes `consolidate.json` with an empty `notes` list, so a round's note (`Workflow result invalid: ...`, `Workflow lost: ...`) is added by hand; `inputs` accepts a `notes` list at the `finish` stage and writes it to `consolidate.json`. Test: a `finish` run with notes writes them, one without leaves the list empty.

## Classification

domain=process type=feature flags=[contract] (an input field of an existing subcommand of the review skill's script)

## Assumptions

- `plugins/core/skills/review-change/scripts/review-round.mjs` `inputs` already reads its whole input from `--input <json>` (`{ stage, args, answerDir, votes? }`), so the notes arrive as one more key of that JSON: `notes`, a list of strings. No new flag and no stdin: a flag would be a second way to pass what the file already carries, and the session builds that JSON for every `inputs` call.
- At `stage: "finish"`, `inputs` writes `consolidate.json` = `{ args, outcomes, failed, notes }` with `notes` as given, `[]` when absent. `consolidate` already accepts a `notes` list and prints it, unchanged.
- `notes` that is not a list of non-empty strings is refused with exit 3 (`review input invalid: notes must be a list of strings`) and writes nothing. `notes` at `stage: "verify"` or `"outcomes"` is refused with exit 3 and a message naming the stage (`review input invalid: notes belong to stage finish`) and writes nothing: no later file reads them there, so silently dropping them would hide a note.
- `SKILL.md` line 100 (agents path) says a round's note goes into the `notes` list of the consolidate file; it now tells the caller to pass the notes in the `notes` key of the `inputs` finish call, so the hand edit of `consolidate.json` is gone.

## Acceptance criteria

- AC-1 `finish-writes-notes`: `inputs` with `stage: "finish"` and `notes: [<text>]` writes `inputs/consolidate.json` whose `notes` equals the list given, and `consolidate` run on it prints those notes.
- AC-2 `finish-without-notes-empty`: `stage: "finish"` without `notes` writes `notes: []`, as today.
- AC-3 `notes-refused-outside-finish`: `notes` at `stage: "verify"` or `"outcomes"` is refused with exit 3 and the message above, and no file is written.
- AC-4 `notes-must-be-strings`: a `notes` value that is not a list of non-empty strings is refused with exit 3 and no file is written.
- AC-5 `skill-names-notes-key`: `SKILL.md` tells the caller to pass a round's notes in the `notes` key of the `inputs` finish call and no longer says to edit `consolidate.json` by hand; the tests that pin its text stay green.

## Out of scope

- The `consolidate` command, the verdict path rule (change `review-round-verdict-path-one-source`), the Workflow path, the CompozyOS `devkit-review` loop.
