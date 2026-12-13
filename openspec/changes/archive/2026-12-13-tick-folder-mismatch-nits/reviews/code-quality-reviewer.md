Verdict: approved
Commit: 2a954f4f0af87c46673e5171c302343d15f5d5b6

## Quality review — tick-folder-mismatch-nits (round 1)

### Findings
- [nit] openspec/changes/tick-folder-mismatch-nits/proposal.md:20 — The plan still says the ADR 0051 heading rename is waiting for the owner's word (also requirements AC-3 and tasks 2.1), while approval.md records the word; the text is under the approved plan hash, so change it only if the plan is edited anyway.
- [praise] plugins/openspec/hooks/tick-gate.mjs:106 — One-condition fix at the only place payload.cwd is read; it matches findRoot's existing `start || process.cwd()`, so only the folder named in the block reason changes.
- [praise] plugins/openspec/hooks/tick-gate.test.mjs:481 — The no-run-file test adds an opted-in root with no git folder, the case that makes the block-ordering mutation fail; the red and mutation outputs are saved under proof/.

### Acceptance, with real output
- AC-2, run in this review from a folder in no project with `"cwd":""` and a prompt naming the worktree: `{"decision":"block","reason":"devkit roadmap: this scheduled task runs in <scratchpad folder>, not in the project its prompt names (<worktree>); ..."}` (paths shortened here). The reason names the hook's own folder. The root's-own-folder half rests on the test and `proof/tick-gate-green.txt`.
- AC-1: `proof/tick-gate-green.txt` reads 88 of 88; `proof/tick-gate-mutation2.txt` shows the three forms failing with `actual: null` when the block is moved after the run-file listing.
- AC-3 and AC-4: `proof/records.txt` agrees with the diff (1 line added, 1 removed in the ADR; five `proposed` lines, all with the acceptance).
- Gate: `proof/gate-own-files.txt` reads 904 of 904 and ends `gate-exit 0`. The test suite was not run again in this review; `python3 scripts/check.py` was run and reads `all checks passed`.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F1; fixed: none; refuted: none
