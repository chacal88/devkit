# Task 6.4 proof: dispatch, archive pull request, parked branches, machine split (AC-18 to AC-22)

Status: **NOT PROVEN** (one piece observed). Same limits as `run-1.md`.

- **Archive pull request merged on required checks with no train (AC-22):** NOT PROVEN. The scratch repository has no required check and no `delivery.live`;
  `item-a`'s pull request #1 and the archive pull request #2 (`chore/archive-item-a`, `openspec/` files only, opened by the proof session; both merged by it
  with `gh pr merge --squash`, not by GitHub on checks) show merged pull requests, not the conditions. `liveChecked` stayed `{}` in every run-file snapshot
  (`run-real-2/run-file-*.json`): the `live-check` step never ran.
- **Observed on the way:** after the merge of #1 the tick's session wrote the retro and ran `openspec archive` in `item-a`'s worktree on `chore/archive-item-a`,
  then `helper-next` answered `start` (it would have reopened a delivered change) because the main checkout was behind `origin/main`; the tick escalated a
  `decision` line instead (`ownerWaits["item-a"]`, 12:19Z) and left the archive uncommitted. The proof session committed the archive, ticked `item-a` in the
  roadmap and opened #2 by hand, then `answered --gate decision`; `item-b` was dispatched by the next tick at 12:36:48Z (AC-18 observed once, after that
  manual step). **Possible defect 4:** the archive step does not bring the main checkout up to date with `origin/main` before `helper-next`.
- **Parked branch reused / already-delivered item skipped (AC-19):** `precheck --change a` answered `check: delivered` for a repository with no code (the tick's
  session checked the repository itself and went on; `run-real-2/firing1-summary.txt`). The reuse of a parked branch: not observed.
- **Planner escalation answered and re-handed (AC-20):** `item-c`'s `decision` request was answered with `answer` (no `reopened` in its output) and `answered`; the
  re-hand did not clearly follow (the next drive ended `blocked no-progress` again): NOT PROVEN.
- **Machine split (AC-21):** not tried (`machines` was `[]`).
