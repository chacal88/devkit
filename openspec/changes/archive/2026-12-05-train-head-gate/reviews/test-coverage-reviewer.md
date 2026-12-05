Verdict: approved
Commit: 47b3d4495dcb9ac04259701444f3a2c4bb707f2e

## Coverage analysis — train-head-gate (d3a50cfd..HEAD, round 2)

### Findings
- [blocking] plugins/openspec/hooks/train-head.mjs:213 — [8] producer/consumer seam of the killed-run sweep: with the `owner.pid` write removed, a SIGKILLed run's worktree is never swept and all tests of train-head.test.mjs still passed, because H10 wrote `owner.pid` by hand - write in: plugins/openspec/hooks/train-head.test.mjs · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [important] plugins/openspec/hooks/deliver-check.mjs:723 — [6] `addedAdrs` passes `--no-renames` but no test moves a file into a records folder: without the flag a `git mv` of a draft into docs/adr/ would be reported as a rename and dropped by `--diff-filter=A` - write in: plugins/openspec/hooks/train-head-gate.test.mjs, a T4 case on real git · refuted: the diff is limited to `-- docs/adr docs/decisions`, so a source outside them is filtered out before rename detection; on real git (git 2.50.1) after `git mv docs/drafts/foo.md docs/adr/foo.md` the command without --no-renames still lists docs/adr/foo.md as added, so the claimed unproven ADR cannot happen and the proposed T4 case would pass either way
- [important] plugins/openspec/hooks/train-loop.mjs:329 — [5] the `JoinError` to `TrainError` translation in `build` had no behavioural test (H2 stops at `joinHead`, H3 only matches source text) - write in: plugins/openspec/hooks/train-head.test.mjs · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/deliver-check.mjs:4193 — [4] nothing pinned how `--ci` (`checkOne`) judges a change with a train head row or without one; the revised rule (CI asks for no row and keeps it apart) is now covered by the T16 cases through the real CLI · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/deliver-check.mjs:722 — [3] the no-merge-base condition of `addedAdrs` had no case (unrelated histories) - write in: plugins/openspec/hooks/train-head-gate.test.mjs, T5 · fixed in e5f56ffafe3d8ecae10a2ed237288d9c45b7c880
- [nit] plugins/openspec/hooks/train-head.test.mjs:103 — implementation-coupled: H3 asserts source text (the import list, `joinHead(` inside `build`, the literal line `const removeWorktree = dropHead;`); an equivalent refactor reddens it and it does not exercise the train's use of the helper
- [nit] scripts/test-map.json:1243 — [3] the `files` link from release-merge.mjs to train-head.test.mjs added for the `ownRecords` reuse is pinned by no test (test-suite.test.mjs names `train-head` only in the direct entries, and M6 stays green because the file has other links): with the line removed, a later edit of `ownRecords` would not select train-head.test.mjs at the own-files gate, leaving it to the train's whole suite - write in: plugins/openspec/hooks/test-suite.test.mjs, beside the repository-map cases
- [praise] plugins/openspec/hooks/train-head.test.mjs:198 — H5 reproduces the reported failure (a test pinning the record's placeholder name, green at the branch head, red on the joined head), and H9 proves the process-group kill with a grandchild under SIGTERM, SIGINT and SIGHUP
- [praise] plugins/openspec/hooks/train-head-gate.test.mjs:628 — T14 feeds the rows pr-verifier.md tells the verifier to write (now under a Gates heading) through `trainHeadRow`, and T8 covers the set-aside rule with its negatives
- [praise] plugins/openspec/hooks/train-head.test.mjs:554 — the merge's joined condition is tested on both sides: J1, J2, J5 to J7 at `nextStep`, J3 and J4 from a real evidence.md through the delivery checker and `boardedSet`, each of J1 to J7 recorded red under at least one of M1 to M6

In-scope surfaces: plugins/openspec/hooks (train-head, deliver-check, guard, change-loop, conduct-check, train-loop), the pr-verifier agent and its two copies, the ship-change skill, scripts/test-map.json, the flow documents and openspec/config.yaml.

Blocking gaps (8-10 without a plan): 0

Scope: re-review. Previous findings and what changed in d3a50cfd..HEAD on this branch's own work (the plan revision, e5f56ffa, the merge resolution of 9b979b26 and its tests J1 to J7).

Seams checked (mutation runs by this reviewer in this round: 0; the red results cited are those recorded in proof/mutations-round-1.txt, read and not re-run):

| Seam | Caught by |
|---|---|
| Step writes `owner.pid` -> `sweepHeads` reads it | H10 "the step writes owner.pid naming itself" (H10-a, H10-b recorded red) |
| `build` -> `JoinError` -> `TrainError` | H14, through a departure, exact message and no scratch left |
| `evidence.md` text -> `gatesSection` -> `trainHeadRow` | T7 section and fence cases (S1 to S6, F1 to F6), positives and negatives per rule |
| `checkOne` -> `ciTrainHeadApart` -> `tasksItem` | T16 through the CI CLI: row stands for no gate row, none asked, no key / no train / no record, refused value, branch's settings, non-devkit script |
| `decide` -> `trainHeadBrief(detail, id)` | T12, the exact brief of red and conflict with the change id |
| ship-change `verify` and `fix-train-head` rows, pr-verifier Gates sentence, flow page sentences | T12 and T14 text pins, with the real hand-off runs under proof/handoff-*/ |
| `numberedAt` -> `ownRecords` | H4, including the exactly-one-numbered-file case |
| `addedAdrs` with no merge base | T5 unrelated history |
| Merge: TH1/TH2 ahead of `draft-pr` and the held `rejoin-train` | J1, J2, J5, J6, J7 (a red or conflict row on a held change has no case of its own; it is the same TH2 block that J5 holds, placed above the block J6 holds) |
| Merge: `boardedSet` lists a draft as skipped only on `draft-pr` | J3, J4 on a real evidence.md |
| release-merge.mjs -> train-head.test.mjs selection | gap (nit) |

Cross-process flow (step -> verifier row -> checker -> loop -> fixer): the revised hand-offs have real runs under proof/handoff-*/ (the three deviations in them were accepted by the conductor's coordinator, as evidence.md records). evidence.md also lists the paths with no real run, among them the whole round from a red or conflict row through fix, commit and a passing re-run, the errored and interrupted steps through the revised verifier, and the CI side (T16 only). Those are stated as such there; they are not counted here as proven by the unit tests.

Suite runs: none by this reviewer. No file outside openspec/ changed since 9b979b26; the results taken as given are the own-files gate (70 files, 4774 tests, 4770 pass, 0 fail, 4 skipped), the direct run (61 files, 4146 tests, 4142 pass, 0 fail, 4 skipped) and the simulated train head run (pass, record numbered 0046).

### Summary
- 7 findings (1 blocking, 2 important, 4 nit) + 3 praise; open: F6, F7; fixed: F1, F3, F4, F5; refuted: F2
