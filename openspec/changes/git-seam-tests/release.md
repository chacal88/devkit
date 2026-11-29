# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch

## the hooks reach git through one seam, and the suite's tests run on a fake git

- **devkit-openspec**: every hook and skill script of the pack spawns git through one seam, a marked
  block of `guard.mjs` (a copy in `machine-probe.mjs`, which runs alone on another machine), with the
  same arguments and options as before (ADR [git-seam-tests]). No output, exit code or side effect
  of a hook changes, and the CI download set stays `guard.mjs`, `deliver-check.mjs` and
  `merge-setup.mjs`.
- **devkit-core**: `review-round.mjs` reaches git through the same seam, copied in
  `skills/review-change/scripts/git-seam.mjs`.
- Repository: the suite's tests run on a fake git by default (`scripts/git-fake.mjs`, in no pack);
  `DEVKIT_SUITE_GIT=real` runs the same tests on real git, and the train's command, CI on a push to
  `main` and a train's pull request set it. The tests of the guard's readings, the collectors'
  contract, the train's and the release's merges and worktree creation stay on real git. A test
  fails on a production git spawn outside the seam. The suite and gate times the documents state are
  the measured ones.
