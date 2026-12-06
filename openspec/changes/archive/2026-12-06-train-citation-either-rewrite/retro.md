## Retro: train-citation-either-rewrite

1. Went wrong: a test helper (`adrListings`) spawned git outside the guard's seam, so the first phase gate failed on `git-seam C-1`, and the conducting session edited that helper itself instead of handing it to the implementer. The evidence gate ran four times before it finished: sibling gates raised the machine load to 14-32 and the plan's 25-minute limit for the own-files run was too tight at that load.
2. Better next time: a plan that adds a test helper which counts or intercepts git calls names the seam (`guard.spawnGit`, `guard.execGit`, `guard.useGit`) in its task; every code edit, test helpers included, goes through the implementer; the evidence gate starts when the load is known to be low, with a limit that allows for it.
3. Remember: a helper that observes git calls is built on the seam from its first line.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test helper that spawned git directly failed the seam scan only at the first gate | tooling | memory-only | project |
| 2 | The own-files run at concurrency 3 outlasted its 25-minute plan limit under sibling load | environment | memory-only | project |

## Proposed updates

None.
