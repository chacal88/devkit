# Release note

packs: []

## A dispute is never delegated, said and pinned

- Repository: `docs/openspec-flow.md` now says that an end of `stop-review-deadlock` is always a line
  for the owner in a conducted run. `## Delegations` of `openspec/standing-answers.md` names no
  `dispute` gate, a `- dispute:` line there is not read, and a `review-round` delegation is not applied
  to that end. New tests in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` and
  `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` pin the rule and the paragraph. They also pin
  that `request --gate review-round` still takes a `review-round` delegation. No behaviour changes and
  no pack changes.
