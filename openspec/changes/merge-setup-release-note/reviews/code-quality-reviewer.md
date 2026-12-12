Verdict: approved
Commit: 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7

## Quality review — merge-setup-release-note (round 2)

### Findings
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:590 — Round 1: the fixture noteAtBaseRepo had the branch delete the workflow while origin/main was its ancestor, and no test ran the step's command on the real history; now behindRepo builds a branch really behind, and T10 runs the command and walks to enable-auto-merge. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check.mjs:3599 — Round 1: a stray untracked file (state.dirty) kept a stop whose reason did not name it; a noted change now passes the setup row and gets the commit step, whose reason names the paths. · fixed in 030f81e97a03df5631ed8fec56d4f9dae8e8765e
- [nit] openspec/changes/merge-setup-release-note/evidence.md — Round 1: the records named a proof file that did not exist and the real run had no row of its own; the rewritten evidence.md has a 2.6 real run R-2 row and cites proof/check-2.txt, which exists. · fixed in 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7
- [praise] plugins/openspec/hooks/deliver-check.mjs:3720 — One assignStep builder serves every assign-release answer with the same key order, setupStep is back to main's form (no changed line names it against origin/main), and the consumer-downloaded file gains no import (ADR 0048).
- [praise] openspec/changes/merge-setup-release-note/proof/mutations-2.txt — Each condition of the new byRelease statement and of the line at row N5's place has a mutation (MA to MO) that turns a named test red, and the sha256 recorded before MA is the sum of deliver-check.mjs at the reviewed commit.
- [nit] openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md:7 — The SHALL lets a noted change pass the setup row when its PR is open without a conflict and no release row blocks, but the code (deliver-check.mjs:3597, item 5 not blocked) also keeps the stop when the PR head is not in local history; neither the spec, release.md nor D-9 lists that case and no test holds it (the behaviour is the safe one, as on main); suggested fix: say 'item 5 not blocked' in the spec wording when the delta is next edited, or record it as a follow-up.
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:525 — behindRepo and walkTo test the real flow: a branch really behind its base is walked step by step, the returned command is executed, and any stop or unexpected step fails with the list of steps taken.

### Checked beyond reading
- No test suite and no test file was run.
- `openspec validate merge-setup-release-note --type change --strict`: valid. `python3 scripts/check.py`: all checks passed.
- Evidence claims: b0c279ba..962364e5 and 962364e5..HEAD change only files of the change folder; 719ab3d5 is an ancestor of HEAD; against origin/main only the three declared files outside openspec/changes differ; the sha256 of deliver-check.mjs equals the one in proof/mutations-2.txt; own-files-2.txt has the 70 selected lines and the suite line the evidence quotes; each mutation's red tests include those of its row in tasks.md.
- The quote of ADR 0034 decision 1 in the revised plan matches the ADR's text.
- Not a finding: the proposal's Dependencies paragraph still says 'task 1.10, and T1 to T7' from the first delivery.

### Acceptance
- AC-1: proof/real-run-2.txt case 1 (steps ending in assign-release, exit=0, workflow-at-head=yes, base-ancestor=yes, next enable-auto-merge, merge.setup ok); T1, T6, T9, T10 in the recorded runs.
- AC-2: real-run cases 2, 3 (stop-merge-setup, exit 2) and 5 (push, then assign-release); T2, T3, T4, T8.
- AC-3: real-run case 4 (update-branch 12); T5.

### Summary
- 4 findings (0 blocking, 0 important, 4 nit) + 3 praise; open: F6; fixed: F1, F2, F3; refuted: none
