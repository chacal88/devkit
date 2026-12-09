# Release note

packs:
- devkit-core: patch

## The review writer prompt drops its empty verbatim block

- **devkit-core**: the stage-3 writer prompt of `review-change` (built by `writerPrompt`, printed in the `jobs`
  of `review-round.mjs outcomes` and sent by the Workflow script's write stage) no longer asks for "then a
  blank line, then this text, verbatim:" when a reviewer's own sections hold only its summary, so the writer
  is never told to copy an empty text. A reviewer whose sections hold anything else gets the block as before.
- Repository: `review-round.test.mjs` adds three tests: the empty block dropped, the block with text kept, and
  both paths of the round following the two rules.
