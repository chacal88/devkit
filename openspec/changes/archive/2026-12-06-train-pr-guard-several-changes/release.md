# Release note

packs:
- devkit-openspec: patch

## a train's own pull request passes the hook on its record, in every folder of the clone

- **devkit-openspec**: with no live train claim and outside a tick, the `gh pr create` hook judges a
  `train/<n>` pull request by the train's record, not by the changes active on the base. It lets the
  pull request through when the branch `train/<n>` holds `openspec/trains/<n>.md` recording train `<n>`,
  whatever changes are active, and refuses it with a message that names the missing, foreign or
  unreadable record otherwise. The loop's `open-train-pr` command run at the root checkout with several
  active change folders now gets the same verdict as in the train's worktree, where it already passed. A
  `train/<n>` pull request with no active change and no record, which passed before, is now refused. The
  tick's session that holds the train's live claim, and the refusals to other sessions, agents and ticks
  without the claim, are unchanged. `guard.mjs` reads the record with `deliver-check.mjs`'s reader
  through a dynamic import, so it keeps no static import and consumer CI downloads the same three files.
- Repository: `docs/openspec-flow.md` states the rule in "The conductor" and in the gate table.
