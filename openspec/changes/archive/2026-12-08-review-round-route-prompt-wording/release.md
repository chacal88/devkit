# Release note

packs:
- devkit-core: patch

## The review writer's route line says which part of the heredoc is quoted

- **devkit-core**: the route line of the stage-3 writer prompt of `review-change` (the Bash heredoc a writer
  uses when the Write tool refuses its verdict path) now says the heredoc's delimiter is quoted and its
  redirection target is that same path, unquoted, as the `review-round` spec states, instead of "one quoted
  heredoc to that same path". The rest of the prompt is unchanged.
- Repository: `review-round.test.mjs` drops an assertion that compared `routeLine` with itself and checks the
  line's structure instead (the heredoc opening once, the closing instruction after it, the spec's wording).
