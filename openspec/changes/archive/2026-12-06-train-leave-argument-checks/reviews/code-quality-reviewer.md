Verdict: approved
Commit: 2af57c94a048ece7cf33ffe839cc47bc9a9180a5

## Quality review — train-leave-argument-checks (round 2)

### Findings
- [important] openspec/changes/train-leave-argument-checks/evidence.md:1 — the gate had not been rerun on the merged head after the base merge `d4d3ed27` · fixed in 2af57c94a048ece7cf33ffe839cc47bc9a9180a5. `proof/gate-2.txt` holds the nine `selected` lines (lines 1-9, the same nine files as gate-1), `suite: 9 files, 681 tests, 681 pass, 0 fail, 789.8s, concurrency 3` (line 800), the single-file run `suite: 1 files, 109 tests, 109 pass, 0 fail` (line 922) and `all checks passed` (line 923). T22, T22a and T22b pass in both runs (lines 688-690 and 818-820). The evidence's `Commit:` line is `bca7ec4c`, and `git diff bca7ec4c HEAD -- plugins scripts` is empty, so no product or map change came after the run. The gate rows in the new section name the proof file and copy the `suite:` lines, as `CLAUDE.md` asks.
- [nit] plugins/openspec/hooks/train-loop.mjs:812 — still open from round 1: the repeat check compares `number` with `===`, so an API caller that passes `{ number: '12' }` and `{ number: 12 }` gets past it. `leaveProblem` never checked that `number` is an integer, even before this change. A follow-up could compare `Number(number)` here.
- [nit] openspec/changes/train-leave-argument-checks/evidence.md:22 — still open from round 1: the real-run line for AC-2 shows the command line and `leaveProblem`. Only T22b shows the exported `depart()` itself.
- [nit] openspec/changes/train-leave-argument-checks/proof/gate-2.txt:1 — the proof file does not record the commit it ran on. Only the evidence's `Commit: bca7ec4c` ties it to the merged head. You could add a first `git rev-parse HEAD` line to the next proof file.
- [praise] plugins/openspec/hooks/train-loop.mjs:1005 — the round 1 nit on the comment is fixed: the header comment of `parseDepart` now says that a `--why` followed by an option of `depart` has no reason. It matches the guard at line 1018.
- [praise] plugins/openspec/hooks/train-loop.mjs:1018 — the guard leaves the option it finds unconsumed, so a trailing `--lang` still sets the reply's language. Setting `open = null` stops the first refusal from being followed by a second one. A `--why` given as the last argument is still the exit-3 usage error.

### Summary
- 4 findings (0 blocking, 1 important fixed, 3 nit) + 2 praise
- Justification: this is a re-review. I checked the round 1 findings and the lines changed since `b55309e6`. Those changes are the comment edit in `train-loop.mjs` (one line, comment only), the new gate section in `evidence.md` and `proof/gate-2.txt`. I read the proof file against the evidence rows, and I confirmed that the base is merged (`origin/main` is an ancestor of HEAD) and that no product file changed after the gated commit. The only important finding is fixed, and the open nits do not block. Per the caller's instruction, I ran no suite.
