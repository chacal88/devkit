<!-- devkit-stage requirements result=passed attempt=1 commit=11195805b1a1551273f90a43485c6f710ad2407f -->
# Requirements

## Request

> conductor-real-run-direct-train-merge (after: helper-conductor) — found by helper-conductor's real-run summary after round 5 (2026-11-30, `openspec/changes/helper-conductor/proof/real-run-summary.md`): the `merge-train` step (design D-38 (a)1, defect 15) was not exercised: in round 5 both trains' checks were still running at the read, so GitHub's auto-merge merged them. A real run with a train whose check is green before the read (a check that ends at once), reading the merge commit's body on `main`, the three equal SHAs and `train-end merged`.

## Assumptions

<!-- Answered by the coordinator under the owner's delegation (the owner types nothing in this session). -->
- This is a proof change: no product behaviour changes; it delivers the proof files of one real run under `openspec/changes/conductor-real-run-direct-train-merge/proof/` and, if the run finds a defect, one line for it in `openspec/roadmaps/coordinator.md` (not its fix).
- The run uses its own scratch project under `~/devkit-proof/` and its own scratch GitHub repository (never the devkit repository), the packs of this branch at project scope from a local marketplace of another name, `claude -p` through `~/.nvm/versions/node/v22.22.0/bin/claude` with `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`.
- The scratch repository's required check ends at once, so the train pull request is `CLEAN` before the session's read and the conductor takes the `merge-train` direct-merge branch (design D-38 (a)1).
- The three SHAs are the train branch head at the read, the pull request's `headRefOid` and the `--match-head-commit` value.
- Scheduled tasks the run creates are deleted at its end and listed in the report; the scratch repository is deleted after the run only on the owner's word.

## Acceptance criteria

- AC-1: In the real run, a train pull request whose check is green before the read is merged by the `merge-train` step directly (not by GitHub's auto-merge); the run's proof file shows the step's line and the merge.
- AC-2: The merge commit's body on the scratch repository's `main`, read with `git log -1 --format=%B <sha>`, carries the direct-merge text and not the auto-merge text of round 5; the proof file quotes it.
- AC-3: The three SHAs (train branch head at the read, `headRefOid`, `--match-head-commit` value) are equal; the proof file shows the three values.
- AC-4: The ledger or hook line of the run records `train-end merged` for that train, and the train claim is released.
- AC-5: Every outcome of the run (including any defect it finds) is written in `proof/` before the first review round; a defect found becomes one line of `openspec/roadmaps/coordinator.md`, not a fix.
- AC-6: No behaviour of the product changes: no file under `plugins/` or `scripts/` is edited.

## Out of scope

- Fixing any defect the run finds (a roadmap line instead).
- The other lines of round 30 (idle train claim, write-refused, typed train-pull-request refusals).
- Any merge, train, tag or push in the devkit repository.
