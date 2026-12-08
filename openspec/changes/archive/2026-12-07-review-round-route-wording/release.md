# Release note

packs:
- devkit-core: patch

## The review writer's shell route has one source, and its spec says which part is quoted

- **devkit-core**: the route line of the stage-3 writer prompt of `review-change` (the Bash heredoc a writer
  uses when the Write tool refuses its verdict path) is now built by one function, `routeLine`, in the rules
  section of `review-round.workflow.js`, exported by `review-round.mjs`. The prompt is unchanged, byte for
  byte, on both paths of the round.
- Spec: the `review-round` requirement now says the heredoc's delimiter is quoted and its redirection target
  is that same path, unquoted; its scenarios are unchanged.
- Repository: `review-round.test.mjs` reads the route line from `routeLine` instead of a copy, with two new
  tests.
