<!-- devkit-stage review result=passed attempt=2 commit=47b3d4495dcb9ac04259701444f3a2c4bb707f2e -->
# Review: train-head-gate, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | d3a50cf |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | d3a50cf |
| code-quality-reviewer | rejected | 0 | 2 | 2 | 0 | d3a50cf |
| test-coverage-reviewer | rejected | 1 | 1 | 3 | 1 | d3a50cf |
| architecture-reviewer | rejected | 1 | 2 | 3 | 0 | d3a50cf |
| security-reviewer | approved | 0 | 0 | 0 | 0 | d3a50cf |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:4159 — checkOne (devkit-reviews) calls tasksItem without trainHead, so the exclusion at line 689 does not apply in CI and a passing `train head` row naming `node scripts/test-suite.mjs --own-files` can stand for the change's own gate row of that command; this drifts from ADR 0036 decision 4 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0012 decision 4 (`docs/adr/0012-the-reviews-check-follows-the-change-script.md`), ADR [train-head-gate] decision 7 (`docs/adr/train-head-gate.md`) and the limit stated in specs/delivery-train/spec.md:33 and docs/openspec-flow.md (not blocking: the local loop still holds it before the pull request and boarding, and design D-14 leaves CI unchanged on purpose). Fix: have CI's ordinary gate matching skip train-head rows when the project declares the key, without demanding the row, with a test, or state the CI limit in the record, flow page and spec.
- spec-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:746 — Requirement 'A change that adds an ADR needs a simulated-head row before its pull request' asks for a current pass row in the `## Gates` table, but `trainHeadRow` reads every `|` line of evidence.md, fenced blocks included, and any pass row wins: a probe with a quoted `train head` pass row in a fence under Notes and a `fail:` row under Gates answered `pass`, so the pull request would not be held (design.md D-4 states this reading, the spec delta does not); read only the Gates table, or have the spec say what is read.
- code-quality-reviewer — [important] plugins/openspec/skills/ship-change/SKILL.md:61 — The `verify` row still dispatches `pr-verifier` with a fixed sentence that never hands over `next.trainHead`, while the new D-11 bullet acts only "when the `verify` hand-off's detail names `trainHead`": a delivery driven by `ship-change` itself (not the `/devkit change` brief, which embeds the JSON) writes no `train head` row, gets `verify` again and stops on "no progress". Fix: make the row append `next.trainHead` verbatim to the prompt when present, with a test beside T14 that pins it.
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:722 — The `!gitOk(root, ['merge-base', tip, facts.head])` guard of `addedAdrs` (design D-2, "git finds no merge base") has no test: T5 (train-head-gate.test.mjs:80) covers every other empty case, and without the guard the `tip...head` diff fails and `collectState` throws. Fix: add a T5 case whose `origin/main` has an unrelated history (orphan commit) and assert `[]`.
- test-coverage-reviewer — [blocking] plugins/openspec/hooks/train-head.mjs:215 — [8] producer/consumer seam of the killed-run sweep: with the `owner.pid` write removed, a SIGKILLed run's worktree is never swept (spec scenario "A killed run's leftover") and all 29 tests of train-head.test.mjs still pass (mutation run in a scratch copy), because H10 writes `owner.pid` by hand - write in: plugins/openspec/hooks/train-head.test.mjs, name `train-head-gate H10 ...`, with realGit(t): have the declared command assert that `../owner.pid` holds the step's pid (`$PPID`), or SIGKILL a spawned step and assert the next run lists its worktree in `swept`
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:329 — [5] the new `JoinError` to `TrainError` translation in `build` has no behavioural test (H2 stops at `joinHead`, H3 only matches source text, no delivery-train test asserts a join exit other than 0 or 2): without it a depart whose join exits 3 answers the generic `request-unreadable` failure instead of the train's own blocked/unreadable answer naming the join; this path had no test at the fork point either, only the translation is new - write in: plugins/openspec/hooks/train-head.test.mjs (already a direct test of train-loop.mjs), driving the train over a boarded head the join cannot take
- architecture-reviewer — [blocking] plugins/openspec/skills/ship-change/SKILL.md:61 — friction: the `verify` step now carries `next.trainHead`, but the `ship-change` `verify` row still dispatches `pr-verifier` with a fixed sentence that passes none of it (only the new `fix-train-head` row was added), while the verifier runs the step only "when the verify hand-off's detail names trainHead" - why: contract changed with a consumer left behind; a delivery driven by `ship-change` (deliver-check loop, not change-loop's JSON brief) in a project with the key records no `train head` row, so item 1 stays open and `deliver-check` answers `verify` again with no way forward - direction: make the `verify` row hand `next.trainHead` (declared and command) to the verifier when present, checking that the sentence still reads correctly where the devkit loop appends it to a brief that already holds the detail.
- architecture-reviewer — [important] plugins/openspec/hooks/change-loop.mjs:1081 — friction: the red brief of `fix-train-head` (and the `red` half of the `ship-change` row, SKILL.md:101) asserts one cause (a test reading text the join rewrites), asks only for a test fix, and names neither the saved output (`proof/train-head.txt`) nor the evidence row - why: the simulated head is the base plus the branch, so a run can be red from an interaction with newer base commits, which design D-5 point 2 itself says a base merge may fix; the implementer is steered away from that remedy and from the failure text, unlike `rejoin-train`, whose brief carries the failure - direction: name the recorded output and the failing row in the hand-off, present the join rewrite as the usual cause, and allow merging the base when the failure comes from it.
- architecture-reviewer — [important] plugins/openspec/hooks/train-head.mjs:107 — friction: `numberedAt` rewrites the rule "the unnumbered record's folder holds exactly one <NNNN>-<slug>.md at this revision" that `ownRecords` in release-merge.mjs:343 already exports as the shared owner (and `ownNumbers` in deliver-check.mjs applies) - why: single owner and leverage; a change to how the join names a numbered record has to be repeated in the step's report - direction: have the step ask the existing owner over `repoReader` for the joined head instead of listing and matching names itself.

## Refuted by verification
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:723 — [6] `addedAdrs` passes `--no-renames` but no test moves a file into a records folder: without the flag, a branch that does `git mv docs/drafts/foo.md docs/adr/foo.md` reports a rename, `--diff-filter=A` drops it, no `train head` row is asked and the ADR reaches its pull request unproven (T4 only deletes one record and adds unrelated texts) - write in: plugins/openspec/hooks/train-head-gate.test.mjs, a T4 case on real git (`realGit(t)`) that moves a draft of several lines into docs/adr/ · refuted: deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source outside them is never paired as a rename: on 9b3fbf9e `git diff -M --name-status` over both paths of proposal.md gives R100, but `git diff -M --name-status --diff-filter=A 9b3fbf9e~1 9b3fbf9e -- openspec/changes/archive` lists it as A; so `git mv docs/drafts/foo.md docs/adr/foo.md` is counted without --no-renames and the proposed T4 case would pass either way. / deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source in docs/drafts is outside rename detection; real git: `git -c diff.renames=true diff --name-only --diff-filter=A 9b3fbf9e~1...9b3fbf9e -- openspec/changes/archive/2026-12-04-project-archive-rewrite-links` (no --no-renames) lists all the files moved in from outside (R100 in the whole diff) as added, so the claimed drop does not happen and the proposed test would pass without the flag (scripts/git-fake.mjs changes() also filters by pathspec before detecting renames) / deliver-check.mjs:723 limits the diff to `-- docs/adr docs/decisions`, so a source in docs/drafts is filtered out before rename detection: in a scratch repo (git 2.50.1) after `git mv docs/drafts/foo.md docs/adr/foo.md` (R100 with no pathspec), `git -c diff.renames=true diff --name-only --diff-filter=A main...HEAD -- docs/adr docs/decisions` without --no-renames still lists docs/adr/foo.md, so the claimed unproven ADR cannot happen and the proposed T4 case would not catch removal of the flag (the flag only matters for renames within the records folders, a different case). (3 of 3)

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-head-gate, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |
| architecture-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |
| security-reviewer | approved | 0 | 0 | 0 | 0 | 47b3d44 |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
