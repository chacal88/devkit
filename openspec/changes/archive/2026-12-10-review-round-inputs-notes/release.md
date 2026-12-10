# Release note

packs:
- devkit-core: patch

## The review round takes a round's notes in the inputs finish call

- **devkit-core**: `review-round.mjs inputs` takes an optional `notes` key in its `--input` JSON, a list of
  strings: with `stage: "finish"`, `consolidate.json` holds those notes, and `notes: []` when the call gives none,
  as before. `notes` with `stage: "verify"` or `"outcomes"` is refused (`review input invalid: notes belong to stage
  finish`), and so is a value that is not a list of non-blank strings (`review input invalid: notes must be a list
  of strings`); a refused call exits 3 and writes nothing. On the `agents` path of `review-change` the session
  passes a round's notes (`Workflow result invalid: ...`, `Workflow lost: ...`) in that key and no longer edits
  `consolidate.json` by hand.
- Repository: `review-round.test.mjs` adds five tests (the notes written and printed, the empty list without them,
  the refusal at each other stage, the refusal of each bad value, the skill's text).
