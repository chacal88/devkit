# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch
- devkit-compozy: patch

## a refused commit holds the loop even when the git common directory cannot be written

- **devkit-core**: when its confirmation after a commit misses an attribution line and the marker
  `<git common dir>/devkit-refused/<full sha>` cannot be written, the `commit-and-pr` agent now writes
  the same marker under `.claude/devkit-refused/` of the working tree it committed in. Its reply says
  `marker not written` only when neither could be written; the refusal then lives only in the reply.
  The agent never stages a path under `.claude/devkit-refused/`, and refuses to commit one that is
  staged.
- **devkit-openspec**: `deliver-check` reads the markers of both folders with the same rule: while one
  names a commit reachable from the branch it judges and from no remote-tracking ref, its next step is
  `blocked` with `why` `refused-commit`; a commit named in both is listed once. A marker under
  `.claude/` never counts as an uncommitted file. `ship-change` names both folders in its stop.
  `deliver-check.mjs` imports no new file.
- **devkit-compozy**: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: ADR [refused-marker-unwritable] records the fallback and amends ADR 0048, whose first
  known limit now names both markers; `docs/openspec-flow.md` states it in its Attribution paragraph;
  tests in `refused-commit.test.mjs`.
