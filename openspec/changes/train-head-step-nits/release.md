# Release note

packs:
- devkit-openspec: patch

## The simulated train head step cleans up and answers by what happened, and a red row outgrown in openspec/ is asked again

- **devkit-openspec**: `train-head.mjs` removes a dead run's worktree before its dirty check and its
  fetch, so their refusals list it in `swept`; a signal during the join ends the run `interrupted` (exit
  128 + n) even when the join conflicted or failed; the cleanup removes only the run's own worktree and
  no longer runs `git worktree prune`; a command that ignores `SIGTERM` gets `SIGKILL` after a grace of
  10 seconds; and a command ended by a signal the step never received is an `error` (exit 3) naming the
  signal, not `failed`.
- **devkit-openspec**: the delivery checker sets a failing `train head` row aside as missing, and asks
  for the step again, when the branch has changed since the run only under `openspec/`, the change's own
  `evidence.md` and `proof/` apart; and an evidence table cell keeps an escaped `\|`, so a row whose
  summary holds one reads by its last cell.
- Repository: five H cases in `plugins/openspec/hooks/train-head.test.mjs`, four T cases in
  `plugins/openspec/hooks/train-head-gate.test.mjs`, and two sentences of `docs/openspec-flow.md`.
