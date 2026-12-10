# Release note

packs:
- devkit-core: patch

## The review round computes the verdict path in one place

- **devkit-core**: no behaviour changes. The verdict path a stage-3 writer is told to write
  (`<changeDir>/reviews/<reviewer>.md`, or `<changeDir>/<verdictDir>/<reviewer>.md` in a resolution call) and the
  `file` of each `check-file-<reviewer>.json` that `review-round.mjs inputs` writes at `finish` now come from one
  function, `verdictFileOf`, in the rules section of `review-round.workflow.js`, which `review-round.mjs` exports;
  the copy `review-round.mjs` kept is gone. Every prompt and every input file stays as it was.
- Repository: `review-round.test.mjs` adds three tests: the exported rule, and one mutation test per reader (the
  writer prompt and the `inputs` CLI, each run on a scratch copy of the workflow file whose rule returns a marker).
