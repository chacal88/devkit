<!-- devkit-stage readiness result=failed attempt=27 commit=56baa027d3d29040dc7955fc4a27863130a44714 -->
# Readiness review: coordination-panels

Round 27, on HEAD `56baa027`. Since round 26 (`aeb023a7`), commit `89f29183` built tasks 5.7c to 5.7e.
Merge `a415a994` then stacked the head of `git-seam-tests` (`a948641f`, pull request 204). HEAD revises
the plan to attempt 22. The revision adds the stack to design.md's Context and D-15, adds task 5.9b, ticks
5.7c to 5.8 and 6.1 to 6.2, refreshes the anchors, adds the as-built notes to D-22 and the parser rule to
5.7e, corrects the run counts of D-15's table, and adds a Workflow follow-up line on pull request 204.

What I read:
- `git diff f348e03f HEAD -- openspec/changes/coordination-panels ':!…/proof'`.
- `git show --cc a415a994`: one conflict, in the import block of `roadmap-loop.mjs:47-48`.
- `plugins/openspec/hooks/roadmap-loop.mjs`: `boardPlaces` `:643`, `boardJsonOf` `:692-700`, `boardRows`
  `:728`, `stateRow` `:784`, `collectRoadmap` `:917`, `statusBoard` `:1821`, `statusCmd` `:1839`.
- `plugins/openspec/hooks/change-loop.mjs`: `runFactsOf` `:936`, `stateEntryOf` `:2124`, `stateEntries`
  `:2128-2162`.
- `guard.mjs` `:1684`, `:1714`, `:1771`, and `run-file.mjs:22`.
- `roadmap-board.test.mjs` at every stacked anchor D-15 names (`:20-22`, `:98-101`, `:149`, `:218-222`, `:327`,
  `:342`, `:396`, `:535`, `:551-558`, `:609`, `:787-788`).
- `roadmap-loop-followups.test.mjs:822`, `project-loop-documents.test.mjs:295-298`,
  `project-loop-rounds.test.mjs:118`.
- `plugins/panel/hooks/model.ts:46-98`. The case list of `panel.test.tsx` against `f348e03f`.
- `docs/openspec-flow.md:380` and `:412`. `openspec/config.yaml`, including `rules.readiness`, which I applied.

What I ran:
- `openspec validate coordination-panels --type change --strict --no-interactive`: valid.
- `python3 scripts/check.py`, before finishing.
- No test. The caller reported that a train holds the suite lock.

The caller gave facts and suggested no verdict. Unlike the caller's account of HEAD, the working tree
holds uncommitted edits to ten files:
- the ADR renamed to `docs/adr/0042-coordination-panels.md`;
- `ADR 0042` in `release.md`, `config.yaml`, `register.tsx` and T-21's patterns;
- edits to `design.md`, `proposal.md`, `tasks.md` and `decisions.md`;
- two untracked files under `proof/`.

This review judges HEAD, not those edits. When they are committed, they are a plan revision that needs its
own round: the release-note rule (`config.yaml:45`, `:60`) says that a change with `release.md` numbers no
ADR. A numbered record needs that rule's exception to be written down.

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no, for one narrow reason. The spec delta promises that the board's state entry equals
  the state command's entry without any condition. The design's own as-built note names a case on this
  repository where the two differ. Everything else checks out against the code.

## 2. Scope validation
Classification: correct. The revision follows the stack and records what was built. It adds no behaviour.

## 3. Proposal review
No findings. The proposal names the stack and the merge it still expects (`proposal.md:9-12`).

## 4. Design review
I checked these claims against the code:
- **The stack.** `roadmap-loop.mjs:47` imports `execGit` from `guard.mjs`, and `:48` imports `FlowUsageError`.
  This is the one conflict, resolved as 5.9b says. `roadmap-board.test.mjs:20-22` calls `fakeGitFile()`
  (`scripts/git-fake.mjs:3801`).
- **Stacked anchors.** Every stacked line that D-15 and the Context name holds what the plan says it holds
  (see "What I read").
- **D-22 as built.**
  - `boardJsonOf` builds each row's `state` with `stateEntryOf(f.actions[id], runFactsOf(f, id, { onRoadmap: true }))`
    (`roadmap-loop.mjs:696`), so the facts come from the run of the board's own roadmap.
  - `stateEntries` reads `readRun(runFileOfChange(start, cid))` (`change-loop.mjs:2134`, `:2158`).
  - So the as-built note at `design.md:617-620` is accurate. A change whose line is on a roadmap with no run
    file, while another roadmap's run file names it, gets different facts. This is the cause of finding M-1.
- **5.7e's parser rule** matches `model.ts:64-69`. `inProgressOf` maps an object `state` through the shared
  `stateEntryOf`, and an absent or non-object `state` to null. `stateIdsOf` is gone from `plugins/panel`.
- **D-15's case counts.** 51 + 8 + 54 = 113 cases, which was the count at `f348e03f`. HEAD has 110: the three
  retired cases are removed, and the old "failed state read with no earlier answer" case is now the
  `state: null` row case (`panel.test.tsx:647`). Round 26's first note is closed.

## 5. Specs review
- M-1, below. It is the only finding.

## 6. Tasks review
- 5.9b is done by the merge, and its claims match the merge diff. Its count of 1029 tests in both modes is a
  claim of the resolving agent, and no file under `proof/` holds that run. The evidence row is the place for
  it, so this is a note, not a finding.
- The Workflow follow-up line (pull request 204 first) is correctly kept out of the acceptance criteria.
- Open: 6.9. Its commands exist on the base.

## 7. Omission detection
Validation, error handling, idempotency, compatibility and test strategy are covered as in round 26. There is
one omission, M-1: the spec does not state when the two entries can differ.

## 8. Execution risks (top 5 failures)
1. Cause: the spec scenario at `specs/roadmap-coordination/spec.md:27` is read as unconditional. Impact: a
   reviewer, or a later change, compares the board with `state --change` on this repository, finds
   `reason: null` against `ready` for `coordination-panels`, and calls it a defect. Prevention: M-1.
2. Cause: the uncommitted ADR-number edits are committed without their own readiness round. Impact: the
   review bench reads plan files that no readiness round has checked. Prevention: a readiness round after
   that commit.
3. Cause: the expected merge of main after pull request 204 lands brings more than that change's ADR number
   and release lines. Impact: stale evidence. Prevention: already in the Workflow follow-up line.
4. Cause: the gate times in `proof/gate-1*.txt` to `gate-5*.txt` were measured on real git, before the stack.
   Impact: someone compares them with later fake-git runs. Prevention: already stated in the Context and in
   5.9b.
5. Cause: the 15 s bound misses in a later run. Prevention: already in D-12. The runs at `a415a994` read
   10.1 to 12.1 s.

## 9. Mandatory fixes before implementation
- [ ] **M-1**: Medium, Mandatory before implementation.
  - Where: `specs/roadmap-coordination/spec.md:27`.
  - The problem: the THEN says that `a`'s row carries "the same object as the state command's entry for
    `a`", for any change under way on this clone. `design.md:614-620` says this equality holds only when the
    change is recorded in its own roadmap's run file. The design also names a real counterexample on this
    repository: `coordination-panels` reads `reason: null` on the board and `ready` from the state command.
    That follows from `roadmap-loop.mjs:696` (the roadmap's own run) and `change-loop.mjs:2134` (the run that
    records the change).
  - Why it matters: the delta becomes the canonical spec at the archive. The review bench reads it as a claim
    about the code, and here the claim is false.
  - Smallest correction: write the design's precondition into the scenario's WHEN, so it holds where `a` is
    recorded in its own roadmap's run file or in no other roadmap's. Alternatively, add a scenario for the
    other case that says which fields can differ. Say the same in the `release.md:22-23` parenthesis, or
    drop "the same object" there in favour of "built by the same function".
  - Why this needs the owner: this edits a spec delta, not a line that follows the stack, so the owner's
    pre-approval for stack edits does not cover it.
  - The other option is to change the code so the board reads `runFileOfChange` for each row. That is a
    behaviour change, so it would also need the owner's approval.

## 10. Optional improvements (within scope)
- [ ] Low: `docs/openspec-flow.md:380`. The `status --board` sentence lists the in-progress rows as
  "`inProgress` with each change's `machine` and `phases`". `:412` says the rows carry the state entry, but
  this sentence does not name `state`. Adding it does not touch T-21's pinned prefix (`roadmap-board.test.mjs:787-788`).
- [ ] Low: task 5.9b. Save the stack run (nine files, 1029 tests in each mode) under `proof/`, or cite it from
  `evidence.md`, so that the count is not only a claim.

## 11. Explicitly out of scope
- [ ] Making the board read the run that records each change (the alternative to M-1's spec fix). It needs
  the owner.
- [ ] A full recapture of `fixtures/board.ts`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes. The 15 s bound, measured at 10.1 to 12.1 s at `a415a994`.
3. Are error behaviors defined? Yes.
4. Are edge cases covered? All but one. The spec omits the case of a change that another roadmap's run
   records (M-1).
5. Are dependencies clear? Yes. 6.9, then the evidence, the bench, pull request 204 on main, a merge of main,
   and the pull request.
6. Are contracts defined? Yes, except that the spec's equality clause is wider than the code.
7. Can two developers interpret this differently? On M-1, yes: a verifier can read the scenario as a
   repository-wide equality.
8. Are any decisions implicit instead of written? No. The divergence is written in the design, but not in
   the spec.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? That the bench, or a later change, finds
    the spec's equality false on this repository.

## 13. Final conclusion
- Can we start? Not until M-1 is fixed. After that, the remaining stages can go ahead.
- What must be fixed? M-1: put the run-file condition into `specs/roadmap-coordination/spec.md:27` (and
  `release.md:22-23`). The owner approves this, because it is a spec edit.
- Main risk if ignored: the canonical spec promises an equality that the code, by design, does not keep on
  this repository.
