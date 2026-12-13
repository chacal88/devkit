# Setup of the real run (AC-5, tasks 2.1)

Date: 2026-12-13, avel, packs of this branch at `7efd598d` (`devkit-core` 0.20.25, `devkit-openspec` 0.72.3).

Places under `<home>/devkit-proof/`, none existed before: `obh-market` (marketplace `devkit-obh`), `obh-origin.git` (local bare
origin, no GitHub repository), `obh-scratch`, `obh-log` (raw streams, not committed), `obh-seed` (unused). A probe folder
`obh-probe` was created and removed first.

The scratch's `openspec/config.yaml` has `schema: devkit-lite` and no `ship:` key (`grep -c "ship:"` prints 0). The item
`obh-item` is seeded on its own branch with `requirements.md`, `proposal.md`, `tasks.md` and `approval.md`, and
`flow-check.mjs` names the implementation stage next (`flow-check.txt`). The installed packs are in `plugins.txt`; the
user's global devkit packs are disabled in the scratch.

Two deviations from the plan's R-1 and R-3:

- `core` and `openspec` are **copies** of this worktree's plugin folders, not symlinks: this Claude Code refuses to install a
  plugin whose marketplace path traverses a link. `diff -r` of the `openspec` copy against the worktree printed nothing.
- A typed `/devkit roadmap` run records **no scheduled task** today, and `tick` serves only a run that records one. So after
  `roadmap-loop.mjs run`, the scratch's run file got `task` (`taskIdOf(<root>)`, the shape an earlier run left) and an empty
  `items`, edited by hand in the scratch only. This stands for a run installed by an earlier version, which is what a tick
  serves. No scheduled task was created (`no-task.txt`).
