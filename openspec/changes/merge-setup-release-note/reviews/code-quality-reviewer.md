Verdict: approved
Commit: fd358cef43208f259078d53f5c1143aa355c18d0

## Quality review — merge-setup-release-note (round 1)

### Findings
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:590 — noteAtBaseRepo (T6, and R-1 case 1) has the branch delete the workflow while origin/main is its ancestor, so running the returned command merges nothing and `next` answers assign-release again (seen in a scratch probe); the real history (workflow committed on the base after the branch was cut) worked in the probe (exit 0, then `implement`) but no test or recorded run holds it; fix: build the fixture with that history and run the returned command once.
- [nit] plugins/openspec/hooks/deliver-check.mjs:3599 — `state.dirty` counts untracked files (`status -uall`) while the release preflight it mirrors (D-3, 'a tracked edit') uses `--untracked-files=no`, so a stray untracked file keeps a stop whose reason tells the owner to merge by hand and does not name the file; the code matches the spec's 'uncommitted', so only the message or D-3's wording is at stake; fix: note it in the follow-ups or name the file in the reason.
- [nit] openspec/changes/merge-setup-release-note/tasks.md:297 — Records differ from the plan's wording: task 1.11 names `proof/check-py.txt` but the file is `proof/check.txt`, and the real run R-1 has no row of its own in evidence.md although the Workflow follow-up (tasks.md:303) asks for one (it is cited inside the AC rows); the gate and run outputs are present; fix: add the R-1 row and name the real proof file in evidence.md.
- [praise] plugins/openspec/hooks/deliver-check.mjs:3100 — One `assignStep` builder now serves N5, N6 and the setup row with the same key order, and `setupStep` takes it as a callback, so the archive call stays untouched and the consumer-downloaded file gains no import (ADR 0048).
- [praise] openspec/changes/merge-setup-release-note/proof/mutations.txt — Each new guard of the setup row has a mutation (M1 to M7) that turns a named test red, including the guards whose tests are green at the base.

### Checked beyond reading
- Scratch probe outside the repository (no test file or suite run; removed afterwards): with the workflow committed on the base after the branch was cut, `next` gave `assign-release` with a task still open, the command exited 0 and the following `next` was `implement`. With T6's history the same command gave exit 0 with no files and `next` repeated `assign-release`; tasks.md records that state as an accepted risk.
- `openspec validate merge-setup-release-note --type change --strict`: valid. `python3 scripts/check.py`: all checks passed. `origin/main` is an ancestor of HEAD.
- Evidence claims: the base merge `a5c6f0be..25ce37bf` changes `deliver-check.mjs` only outside the setup row and `assignStep`; the commits after `25ce37bf` touch only the change folder; no home path in the change folder.
- AC-1 to AC-3 each have a recorded demonstration (T1 to T7 in the 1.12 run, real run R-1, mutations M1 to M7).
- Release base against default branch: a configured `base` exists only under `two-prs`, which ships as `pr`, so the merge setup row does not meet a configured base that differs from the default branch.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 2 praise; open: F1, F2, F3; fixed: none; refuted: none
