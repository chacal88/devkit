<!-- devkit-stage readiness result=passed attempt=3 commit=9e83114eef40ee754282b8e985dfe999642f27d8 -->
# Readiness review: panel-readable-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: high for the plan against the code; the gates were not run on the base
- Ready to implement: yes, after the owner's plan approval

Reviewed at `9e83114e` plus the uncommitted plan files (stage headers attempt=3). `openspec validate panel-readable-roadmap --type change --strict --no-interactive`: valid. `python3 scripts/check.py`: all checks passed. No test file was run, on the caller's instruction, so the phase gate commands were not run on the base and the pack's "500 tests" claim (`design.md`, "Assumptions") is not verified. The caller gave no verdict to follow.

All 7 blockers of round 2 are closed.

| Round 2 blocker | Now | Checked against |
| --- | --- | --- |
| 1 text board with only named roadmaps | closed: the move is scoped to a project with `openspec/roadmap.md` (D-5 table and text, spec "Only named roadmaps", R-16, C-12) | `plugins/openspec/hooks/roadmap-loop.mjs:785` returns before the claim read at `:794` |
| 2 first of two leads | closed: real-run case C-1 | `design.md`, "The real runs" |
| 3 held place against a claim | closed: C-3 holds both | the same table |
| 4 state words | closed: C-5 and C-7; the pairs no run holds are listed for the owner | section 4 |
| 5 selection | closed: C-9 (session over most open); the press pair is listed for the owner | section 4 |
| 6 banner | closed: C-8 has a change both in progress and waiting | `plugins/panel/hooks/model.ts:152-162` |
| 7 `arquivamento em andamento` and the banner of 0 and 1 | closed: spec scenarios "The archive is under way" and "One in progress and none waiting" | `specs/devkit-panel/spec.md` |

## 2. Scope validation
Classification: correct. No findings. The one exception to "the text is out of scope" is stated in `proposal.md` for the owner.

## 3. Proposal review
No findings. AC-1 to AC-11 each have a task and a way to be verified.

## 4. Design review
The statement "what the runs cannot show" (`design.md`, "The real runs") is true of the code for the form the plan's runs take. It is the owner's to accept at the plan approval.

| Pair | Judgement | Checked against |
| --- | --- | --- |
| a picked roadmap over the session's change | true for the headless runs: the text form takes words, not presses | `plugins/panel/hooks/register.tsx:372`. A person pressing in a desktop session could show it (section 10, item 4) |
| a line on another machine waiting for the owner | true: the pane's board command passes no `--machines`, and the script reads machines from that option alone, so such a row carries `state` null; the pane also keeps no state for a row with a machine | `plugins/panel/hooks/reads.ts:72`, `roadmap-loop.mjs:1353`, `register.tsx:111-116` |
| archived, unticked and in progress | true: the class is decided by the archive first, and only open, blocked and elsewhere lines get an entry that can be drawn in progress | `roadmap-loop.mjs:177`, `:214` |
| an unfolded row | true of the text form; it is no ordering rule | the same as row 1 |

Other claims the plan depends on hold: the board's reads in `collectRoadmap` (`roadmap-loop.mjs:758`); `outsideJsonOf` (`:573`); the script runs through the scratch project's linked folder, since its entry check resolves real paths (`:3287`); the fake git prints a commit for `cat-file -p` (`scripts/git-fake.mjs`); `plugins/panel/` has no `direct` entry in `scripts/test-map.json`; the unticked counts 1, 0, 9, 3, 0, 0; the sibling branch's hunks in `roadmap-loop.mjs` touch none of the six functions.

## 5. Specs review
No blocking finding. Low points in section 10 (items 2 and 3).

## 6. Tasks review
No findings. Order, paths and gates agree with `openspec/config.yaml`.

## 7. Omission detection
No findings. Hostile values, rollback, migration, read-only behaviour and test strategy are written.

## 8. Execution risks (top 5 failures)
1. Cause: the scratch project resolves the installed pack. Impact: run 2 proves nothing. Prevention: the design's check for a `Faltam` count.
2. Cause: the away rule reaches a run. Impact: a run stops driving a change it holds. Prevention: the option off by default, R-16, R-17 and the mutation.
3. Cause: the desktop host draws no outline on a `Button`. Impact: the glyph is the only press mark. Prevention: task 4.3 records it.
4. Cause: `item-sessions-other-machines` is archived before run 1. Impact: N-7 has no subject. Prevention: C-4 is the proof, as the design says.
5. Cause: a phase gate is already red on the base, not run in this round. Impact: a phase stops for a defect that is not its own. Prevention: run the gate's commands before the first edit.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, nice to have: `design.md`, "What the runs cannot show". "Previous script and in progress" (spec "Two states at once", S-4) cannot be produced by a run either, for the reason of the archived pair, and is not named. C-6 does not hold two rows of the state table: the last row already excludes a line with an `outsideLines` row. S-4 alone proves this pair too.
- [ ] Low, fix during implementation: `specs/devkit-panel/spec.md` says "A row of a change with no checkout in this clone SHALL carry no press", while by D-8 a row with `machine` null and `lastCommit` null is a press. A row with no checkout gets both null only if its claim names no machine and the local read of the commit fails, so it needs a git failure; the press there only unfolds to the id.
- [ ] Low, nice to have: the outside row's `arquivada` / `archived`, the date with a year and the 120 and 400 character cuts are written in D-2 and D-8 and tested (S-9, B-1), but no spec scenario states them.
- [ ] Low, nice to have: if task 4.3 has a desktop session, a press on another choice there shows the picked-over-session pair on a real pane.

## 11. Explicitly out of scope
- [ ] Deleting the old branches the outside block lists, and removing other worktrees.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: the counts against the files, and AC-1 to AC-11.
3. Are error behaviors defined? Yes (D-3 table, older pack, unreadable commit, unknown name).
4. Are edge cases covered? Yes, but for the corner of section 10, item 2.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes: board keys, data file, claim sources.
7. Can two developers interpret this differently? Not on anything a run of the code can reach.
8. Are any decisions implicit instead of written? No material one.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? A base gate already red, if any: not checked here.

## 13. Final conclusion
- Can we start? Yes, once the owner approves the plan, including the list under "What the owner accepts with the plan".
- What must be fixed? Nothing. Section 10 is optional; an edit of a plan file before the approval makes this report stale.
- Main risk if ignored? Section 10 changes nothing that is built in a case a normal run reaches.
