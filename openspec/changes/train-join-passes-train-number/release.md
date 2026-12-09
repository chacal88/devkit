# Release note

packs:
- devkit-openspec: patch

## a departure's join writes the number of its train in the ADR's Number item

- **devkit-openspec**: `release-merge.mjs --merge <rev>` takes `--train <n>`: the `- Number:` item the join
  writes in a record it numbers ends ` (train <n>)` from it, whatever the checkout's branch; with no `--train`
  the join reads the checkout's own `train/<n>` branch as before. A `--train` that is not digits, or given
  without `--merge`, is a usage error (exit 3, nothing written). The departure (`train-loop.mjs`, through
  `joinHead` of `train-head.mjs`) passes the number of the train it builds, so a real departure, which joins
  in a detached worktree, now writes the suffix the train's pull request check accepts; the simulated train
  head passes none and writes no suffix, as before.
- Repository: the flow page states the option; tests in `release-merge.test.mjs`, `train-head.test.mjs` and
  `delivery-train-after-citations.test.mjs`.
