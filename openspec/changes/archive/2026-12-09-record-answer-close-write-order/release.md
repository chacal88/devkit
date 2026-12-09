# Release note

packs:
- devkit-openspec: patch

## a failed grill record leaves the requirements header as it was

- **devkit-openspec**: `change-loop.mjs record-answer --gate grill --close` no longer leaves `requirements.md` at
  `result=passed` when the run record cannot be written: the header it closed is written back to what it was, and
  the command fails with the record's error, so the loop still asks for the grill and the answer can be given
  again. The success path, the refusals and the output are unchanged.
