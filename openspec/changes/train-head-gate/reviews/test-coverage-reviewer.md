Verdict: rejected
Commit: d3a50cfd4307b329389faa0d15d0b7f48b9529fa

## Coverage analysis — train-head-gate (origin/main...HEAD)

### Findings
- [blocking] plugins/openspec/hooks/train-head.mjs:215 — [8] producer/consumer seam of the killed-run sweep: with the `owner.pid` write removed, a SIGKILLed run's worktree is never swept (spec scenario "A killed run's leftover") and all 29 tests of train-head.test.mjs still pass (mutation run in a scratch copy), because H10 writes `owner.pid` by hand - write in: plugins/openspec/hooks/train-head.test.mjs, name `train-head-gate H10 ...`, with realGit(t): have the declared command assert that `../owner.pid` holds the step's pid (`$PPID`), or SIGKILL a spawned step and assert the next run lists its worktree in `swept`
- [important] plugins/openspec/hooks/deliver-check.mjs:723 — [6] `addedAdrs` passes `--no-renames` but no test moves a file into a records folder: without the flag, a branch that does `git mv docs/drafts/foo.md docs/adr/foo.md` reports a rename, `--diff-filter=A` drops it, no `train head` row is asked and the ADR reaches its pull request unproven (T4 only deletes one record and adds unrelated texts) - write in: plugins/openspec/hooks/train-head-gate.test.mjs, a T4 case on real git (`realGit(t)`) that moves a draft of several lines into docs/adr/ · refuted: deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source outside them is never paired as a rename: on 9b3fbf9e `git diff -M --name-status` over both paths of proposal.md gives R100, but `git diff -M --name-status --diff-filter=A 9b3fbf9e~1 9b3fbf9e -- openspec/changes/archive` lists it as A; so `git mv docs/drafts/foo.md docs/adr/foo.md` is counted without --no-renames and the proposed T4 case would pass either way. / deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source in docs/drafts is outside rename detection; real git: `git -c diff.renames=true diff --name-only --diff-filter=A 9b3fbf9e~1...9b3fbf9e -- openspec/changes/archive/2026-12-04-project-archive-rewrite-links` (no --no-renames) lists all the files moved in from outside (R100 in the whole diff) as added, so the claimed drop does not happen and the proposed test would pass without the flag (scripts/git-fake.mjs changes() also filters by pathspec before detecting renames) / deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source in docs/drafts is filtered out before rename detection: in a scratch repo (git 2.50.1) after `git mv docs/drafts/foo.md docs/adr/foo.md` (R100 with no pathspec), `git -c diff.renames=true diff --name-only --diff-filter=A main...HEAD -- docs/adr docs/decisions` without --no-renames still lists docs/adr/foo.md, so the claimed unproven ADR cannot happen and the proposed T4 case would not catch removal of the flag (the flag only matters for renames within the records folders, a different case).
- [important] plugins/openspec/hooks/train-loop.mjs:329 — [5] the new `JoinError` to `TrainError` translation in `build` has no behavioural test (H2 stops at `joinHead`, H3 only matches source text, no delivery-train test asserts a join exit other than 0 or 2): without it a depart whose join exits 3 answers the generic `request-unreadable` failure instead of the train's own blocked/unreadable answer naming the join; this path had no test at the fork point either, only the translation is new - write in: plugins/openspec/hooks/train-head.test.mjs (already a direct test of train-loop.mjs), driving the train over a boarded head the join cannot take
- [nit] plugins/openspec/hooks/deliver-check.mjs:4159 — [4] nothing pins that `--ci` (`checkOne`) calls `tasksItem` without `trainHead`: if it started passing it, `devkit-reviews` would judge a change differently, against the flow page's "judges a change and a train as without the key", and train-head-gate.test.mjs has no `--ci` case - write in: plugins/openspec/hooks/train-head-gate.test.mjs, one `--ci` run on a `project()` that adds a record and has no train head row
- [nit] plugins/openspec/hooks/deliver-check.mjs:722 — [3] the no-merge-base condition of `addedAdrs` has no case (T5 covers no base, no origin/<base>, no head, head in base and a record from the base): with unrelated histories and the guard gone, the three-dot diff fails and the checker errors instead of asking nothing - write in: plugins/openspec/hooks/train-head-gate.test.mjs, T5, with an orphan `origin/main`
- [nit] plugins/openspec/hooks/train-head.test.mjs:103 — implementation-coupled: H3 asserts source text (the import list, `joinHead(` inside `build`, the literal line `const removeWorktree = dropHead;`); an equivalent refactor reddens it and it does not exercise the train's use of the helper
- [praise] plugins/openspec/hooks/train-head.test.mjs:182 — H5 reproduces the reported failure (a test pinning the record's placeholder name, green at the branch head, red on the joined head), and H9 proves the process-group kill with a grandchild under SIGTERM, SIGINT and SIGHUP
- [praise] plugins/openspec/hooks/train-head-gate.test.mjs:429 — T14 feeds the rows pr-verifier.md tells the verifier to write through `trainHeadRow`, and T8 covers the set-aside rule with its negatives (same-base rerun, unmerged base, unresolved sha, no recorded commits)

In-scope surfaces: plugins/openspec/hooks (train-head, deliver-check, guard, change-loop, conduct-check, train-loop), the pr-verifier agent and its two copies, scripts/test-map.json, the flow documents and openspec/config.yaml.

Blocking gaps (8-10 without a plan): 1

Seams checked (mutation runs: 1, on a scratch copy outside the repository, since removed):

| Seam | Caught by |
|---|---|
| `devkit.delivery.train_head` parse and refusals | T1, T2, T3, T6, H7 |
| `collectState` -> `tasksItem` (`trainHead`) | T10 (asked; no key, no added record, no train) |
| Item 1 row -> `nextStep` `verify` / `fix-train-head`, `describeNext` | T9, T11 |
| `nextStep` -> boarding | T9 (`boarding` states, synthetic item 1) |
| Loop `ROWS`, brief, `actorOf`, CompozyOS hand-off list | T12, change-loop compozy view |
| `verify` detail `trainHead` -> verifier brief | generic detail passthrough; real runs `proof/verifier-*` only |
| Verifier row text -> `trainHeadRow` | T14 |
| Step: setting, fetch, join, `classifyJoin`, exit codes, `--output`, signals | H4 to H9, H11 to H13, T15 |
| Step writes `owner.pid` -> `sweepHeads` reads it | gap (owner.pid finding) |
| `train-loop` `build` -> `joinHead` conflicts | existing delivery-train tests (unchanged), H2 |
| `train-loop` `build` -> `JoinError` | gap (translation finding) |
| `--ci` judged as without the key | gap (nit) |

Cross-process flow (step -> verifier row -> checker -> loop): the real runs of the verifier variants and of the red, conflict, signal and fetch cases predate the train 41 merge (stated in evidence.md); at 82204b3b the join with that merge is covered by the real-git tests and by this change's own simulated-head run (`result: passed`, record numbered 0045).

Suite runs: neither the whole suite nor the own-files gate was run again, as asked. The one run was `train-head.test.mjs` in the mutated scratch copy, with `whole-suite.lock` absent: 29 tests, 29 pass, 0 fail with the `owner.pid` write removed.

### Summary
- 6 findings (1 blocking, 2 important, 3 nit) + 2 praise; open: F1, F3, F4, F5, F6; fixed: none; refuted: F2
