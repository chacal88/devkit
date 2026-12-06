# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch
- devkit-compozy: patch

## a commit the commit agent refused holds the loop until the owner settles it

- **devkit-core**: when its confirmation after a commit misses an attribution line, the
  `commit-and-pr` agent now also writes the marker `<git common dir>/devkit-refused/<full sha>`, one
  missing line per line, with one command that works from any worktree of the clone; it still neither
  pushes nor amends, and says in its reply when the marker could not be written.
- **devkit-openspec**: `deliver-check` reads those markers on every run. While one names a commit
  reachable from the branch it judges (the change branch, the archive branch, or in a `two-prs` change
  the support branch) and from no remote-tracking ref, its next step is `blocked` with `why`
  `refused-commit`, ahead of every other step. A marker of a commit already pushed, rewritten away or on
  another branch holds nothing. `/devkit change` ends the run blocked with the new reason
  `refused-commit`, in one plain line naming the commit, in English or Brazilian Portuguese. The loop
  never amends, resets or deletes the marker: the owner rewrites the commit, pushes it by hand or deletes
  the marker. `ship-change` names the stop. `deliver-check.mjs` imports no new file, so consumer CI
  downloads the same three files.
- **devkit-compozy**: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: `docs/openspec-flow.md` states the hold in its Attribution paragraph; ADR
  [push-after-refused-commit] records it and amends ADR 0017; tests in `refused-commit.test.mjs`,
  `change-loop-next.test.mjs`, `change-loop-remote-state-budget.test.mjs`, `test-suite.test.mjs` (two map
  pins) and `roadmap-board.test.mjs` (ADR 0017's header).
