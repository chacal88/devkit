# Release note

packs:
- devkit-openspec: minor
- devkit-core: patch

## a grill answer can close the requirements stage

- **devkit-openspec**: `change-loop.mjs record-answer --gate grill` takes a new flag, `--close`. With it, a
  `requirements.md` whose stage header is `result=pending` gets `result=passed`, the same attempt and the change
  worktree's `HEAD` as its commit, every other line kept, and the answer is recorded as before; the loop then
  moves past the grill. A header already passed is kept. A `failed`, `not-applicable`, malformed or missing header
  refuses with nothing recorded, and `--close` with `--gate approval` or `retro` is a usage error. Without the
  flag nothing changes: a grill settled from the project's files no longer needs its header edited by hand.
- **devkit-core**: the `requirements-grill` skill tells a session whose triage settled every question to record
  the last answer with `--close`, and never while a question waits for the owner.
