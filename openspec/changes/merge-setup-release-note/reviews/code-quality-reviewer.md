Verdict: approved
Commit: 8c8cab7da041f36855205664aedc3c14abd9a8a4

## Quality review — merge-setup-release-note (round 3)

### Findings
- [nit] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:590 — Round 1: the fixture noteAtBaseRepo had the branch delete the workflow while origin/main was its ancestor, and no test ran the step's command on the real history; behindRepo now builds a branch really behind, and T10 runs the command and walks to enable-auto-merge. · fixed in 10d8184ce97261564c577993472c5eea7b314264
- [nit] plugins/openspec/hooks/deliver-check.mjs:3599 — Round 1: a stray untracked file (state.dirty) kept a stop whose reason did not name it; a noted change now passes the setup row and gets the commit step, whose reason names the paths. · fixed in 030f81e97a03df5631ed8fec56d4f9dae8e8765e
- [nit] openspec/changes/merge-setup-release-note/evidence.md — Round 1: the records named a proof file that did not exist and the real run had no row of its own; evidence.md has a 2.6 real run R-2 row, and the proof files it cites exist. · fixed in 8160cb6f4acbcf00f5db84e84feb35bd8f4bedc7
- [praise] plugins/openspec/hooks/deliver-check.mjs:3118 — One assignStep builder serves every assign-release answer with the same key order, setupStep is in main's form, and the consumer-downloaded file gains no import (ADR 0048).
- [praise] openspec/changes/merge-setup-release-note/proof/mutations-2.txt — Each condition of the byRelease statement and of the line at row N5's place has a mutation (MA to MO) that turns a named test red, with the file's sha256 recorded (the sum of deliver-check.mjs as round 2 reviewed it, before the later base merge, as evidence.md says).
- [nit] openspec/changes/merge-setup-release-note/specs/change-delivery/spec.md:7 — The SHALL lets a noted change pass the setup row when its PR is open without a conflict and no release row blocks, but the code (deliver-check.mjs:3619, item 5 not blocked) also keeps the stop when the PR head is not in local history; neither the spec, release.md nor D-9 lists that case and no test holds it (the behaviour is the safe one, as on main); suggested fix: say 'item 5 not blocked' when the delta is next edited, or record it as a follow-up.
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:525 — behindRepo and walkTo test the real flow: a branch really behind its base is walked step by step, the returned command is executed, and any stop or unexpected step fails with the list of steps taken.
- [nit] openspec/changes/merge-setup-release-note/proposal.md:39 — The proposal still says ten tests T1 to T10 are added, and the diff adds eleven (T11, added after the last base merge and recorded in evidence.md); it understates the delivery and changes no behaviour, and editing a plan file would stale the approval; suggested fix: leave it, and name T11 in the PR body.
- [praise] plugins/openspec/hooks/deliver-check-merge-mode.test.mjs:716 — T11 tests the joint of this change's unlanded-citation guard with the wrapped-citation reading main brought, both the landed and the unlanded side, and proof/mutations-4.txt turns it red from each side.

### Scope of this round
- This is the third round: review.md records rounds 1 and 2, and evidence.md records the owner's answer allowing a third. Checked: my round 2 findings and what this change edited since `8160cb6f` (test cases added to T8 in `397f469a`, test T11 in `2a0e5a0e`, evidence and proof commits) plus the merge `c56c5c78`. Other changes' work brought from `origin/main` was not reviewed.
- `git diff 96a99218..HEAD` for `deliver-check.mjs` is the `assignStep` builder, the `byRelease` rows and the line at row N5's place; the base merge changed the citation functions only and left `nextStep` as round 2 saw it (hunk headers from `13b8bb92`).

### Checked beyond reading
- No test suite and no test file was run.
- `python3 scripts/check.py`: all checks passed. `openspec validate merge-setup-release-note --type change --strict`: valid.
- `HEAD` lacks no commit of the local `origin/main`; from `17857424` to `HEAD` only files of the change folder changed; the sha256 of `deliver-check.mjs` equals the one in `proof/mutations-4.txt`.
- The merge did not change the two canonical requirements this delta modifies.
- The long `selected` lists under `proof/` were read in part (start, end and the `suite:` and exit lines), not line by line.

### Acceptance
- AC-1: T1, T6, T8 to T11 in the own-files run (`proof/own-files-5.txt`: 70 files, 4800 pass, 0 fail) and T1 to T11 on real git on the merged code (`proof/real-git-6.txt`: 11 pass); `proof/real-run-2.txt` case 1 (`exit=0`, `workflow-at-head=yes`, `base-ancestor=yes`, next `enable-auto-merge`), made before the last base merge, as evidence.md says.
- AC-2: T2, T3, T4, T8 and T11 in the same runs; real-run cases 2, 3 and 5.
- AC-3: T5; real-run case 4 (`update-branch` 12).

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 4 praise; open: F6, F8; fixed: F1, F2, F3; refuted: none
