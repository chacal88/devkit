<!-- devkit-stage readiness result=failed attempt=7 commit=bbaadbbd0fdaa15da156c69149e6efe7c2cfc5aa -->
# Readiness review: coordination-panels

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no. Tasks 1.1 to 1.6 are done. Task 1.7 cannot reach its done condition until the plan says how the board gets under the refresh target.

This is the seventh round. The caller suggested no verdict. I judged the whole plan as it stands at `bbaadbbd`. This is attempt 4 of the plan: AC-17 becomes a headless run, `/devkit-panel status` gains an optional screen word, and a refresh target of about 15 s is added. As instructed, I ignored the uncommitted state of `plugins/openspec/hooks/roadmap-loop.mjs` and `roadmap-board.test.mjs`, and I ran no suite file.

Checks run at `bbaadbbd`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `git diff f02aa14b HEAD -- openspec/changes/coordination-panels`: the only edits are the AC-17 rewrite, D-12's command words and target, D-17's headless run, tasks 1.7, 5.1, 5.2, 6.1 and 6.2, the AC table row for AC-17, three new scenarios, the requirements' coordinator decisions, and `proof/`.
- The code the new text relies on:
  - Today the command takes only `status`: `argumentHint: '[status]'` (`plugins/panel/hooks/register.tsx:169`) and `e.args.trim() === 'status'` (`register.tsx:190`). The new words therefore need code (task 5.2) and tests (task 5.1). Both tasks now name them.
  - The command answers with `{ text }` (`register.tsx:190-191`) and fills no prompt. The tool takes no argument (`register.tsx:196`), as D-12 says.
  - D-6 treats a detached `HEAD` as no change (design.md:250). This is what run B relies on (design.md:565-567).
  - `proof/board-timing.txt:7` records `status --board` at 80.82 s on six roadmaps, with load 3.8 to 5.5 on 14 cores.

The new command word is covered as follows:
- Tests: D-15 (design.md:491-493) and task 5.1 (tasks.md:187-189) list each word, no word, an unknown word and no change read. Each case prints from the last read, runs no process and switches nothing.
- Spec scenarios: devkit-panel spec.md:267-277 has "One screen by name", "No change read" and "An unknown word".
- Read-only: the status requirement says the command SHALL run no command and switch nothing (spec.md:258-261). Task 5.2's validator `calls:` line, which must name no `$.prompt.*`, `$.tool.call` or `$.fs.write` (tasks.md:196-198), proves this for the whole mod. The read-only requirement's own scenario (spec.md:193-195) does not list the command. That is a Low item (section 10).

## 2. Scope validation
Classification: correct. The command word serves the headless proof of AC-17 and is justified in proposal.md:92-95. The refresh target is a coordinator decision (requirements.md:97). No findings beyond section 9.

## 3. Proposal review
One finding, part of section 9's blocker. proposal.md:141 makes "a refresh on the six roadmaps takes about 15 s or less" an exit criterion. It is not an acceptance criterion with an id, so the AC table in tasks.md:23-41 does not map it, and no task makes it true.

## 4. Design review
- The section 9 blocker. D-12 (design.md:398-404) sets the target and states "this design does not choose the fix". The only figure the plan has is 80.8 s for the board alone, more than five times the target. D-12's own rule ("a figure above the target with no design change stops the work") therefore already applies before task 1.7 runs.
- Low: the D-4 table (design.md:209) and design.md:33 still give `12.7 s for status` as the board's measured time. The plan's own measurement is 80.8 s.
- Low: D-12 says that with no word the command prints "the screen the pane shows" (design.md:389). When the detail pane `devkit-panel-detail` is open (D-6, design.md:253-254), it does not say whether that means the main panel or the detail. The spec says "the panel the pane shows" (spec.md:258).

## 5. Specs review
No findings beyond the Low items in section 10. The three new scenarios are testable, and task 5.1 tests each of them.

## 6. Tasks review
- The section 9 blocker. No task cuts the time of `status --board`, yet the caller reports that an implementer is editing `roadmap-loop.mjs` for that now. That work follows no task, no design decision and no stated invariant.
- Tasks 1.7, 6.1 and 6.2 are executable as discovery tasks with explicit stops:
  - whether a headless pane counts as open;
  - the settings key that sets `en`;
  - any host refusal.
- AC-17 now maps to 1.7, 5.1, 5.2, 6.1 and 6.2 (tasks.md:41). Every task path is under a real directory.
- With `release.md` present, no task bumps a version or numbers an ADR.

## 7. Omission detection
- Low: no test covers `/devkit-panel status <word>` before any read. D-12 implies the not-read line but does not say so.
- Low: D-16 and task 5.3 (tasks.md:199) do not ask the README or `docs/openspec-flow.md` to name the new words. Today `plugins/panel/README.md:49` and `docs/openspec-flow.md:410` say only `/devkit-panel status`.

## 8. Execution risks (top 5 failures)
1. Task 1.7 measures a refresh near 80 s and stops. This is near-certain on the plan's own numbers. Prevention: the section 9 fix.
2. A speed-up of `collectRoadmap` changes the board's text or JSON. Prevention: name the invariant in the new task (T-9's golden text, T-20's fixture, the five board test files unchanged).
3. The headless pane never counts as open, so no read starts. Task 1.7 finds this and stops (design.md:559).
4. Polling `/devkit-panel status` one turn at a time adds model-turn latency to the measured time. Prevention: take the time from the stream events' timestamps and say so in D-12 (Low).
5. `en` cannot be set headless. Task 1.7 stops and goes back to the coordinator (design.md:568-572).

## 9. Mandatory fixes before implementation
- [ ] High, Mandatory before implementation. The places to fix are design.md:398-404 (D-12, "the refresh target"), tasks.md phase 1 (no task before 1.7) and proposal.md:141.
  - The problem: the plan sets a refresh target of "about 15 s or less" but contains no task that reaches it. It also says it "does not choose the fix", while its own measurement is 80.8 s for the board alone (`proof/board-timing.txt:7`). D-12's stop rule therefore already applies, so task 1.7 cannot be completed without asking the coordinator. The speed-up the implementer is now making in `roadmap-loop.mjs` follows no planned task.
  - "About 15 s" is not a pass/fail figure. Two verifiers could judge 17 s differently.
  - Smallest correction:
    - In D-12 (or a new D-18), state what is cut in `status --board`: the reads that `collectRoadmap` repeats per roadmap, or whatever the measured cause is.
    - State the invariant: T-9's golden text, the T-20 fixture and the existing board test files stay unchanged and passing.
    - Give a numeric bound with its load condition, for example `at most 15 s from /devkit-panel to the landed read, load average below the core count`.
    - Add a phase 1 task before 1.7. It makes the cut, adds a test of what it shares (one test per guard), edits `scripts/test-map.json` if a file moves, and re-runs `proof/board-timing.txt`.
    - Either give the target an AC id mapped in the tasks.md table, or keep it as an exit criterion that names the task and the proof file.
    - Update design.md:33 and :209 to the measured figure.

## 10. Optional improvements (within scope)
- [ ] Low, Fix during implementation. spec.md:193-195 ("The pane is read-only"): add `/devkit-panel status` with each word to the scenario's triggers, so the sweep of task 5.1 runs them too.
- [ ] Low, Fix during implementation. design.md:389: say which screen the bare `status` prints when the detail pane is open.
- [ ] Low, Fix during implementation. D-15 / task 5.1: add one case for a screen word before any read, which should print the not-read line.
- [ ] Low, Fix during implementation. D-16 / task 5.3: name `[roadmap|change|stage|help]` in the README and in the panel section of `docs/openspec-flow.md`.
- [ ] Low, Nice to have. D-17 (design.md:555-559): take the refresh time from the stream events' timestamps, not from the turn count.
- [ ] Low, Nice to have (carried). design.md:101: `invalid` printed as path strings, while `listRoadmaps` gives `{ file, why }` objects.
- [ ] Low (carried). The ADR's decision 3 permits a stage-header read that no task does (design.md, D-16 notes).

## 11. Explicitly out of scope
- [ ] The `devkit-panel` manifest description (`coordination-cleanup`).
- [ ] The owner's one look at the pane on the desktop surface (Workflow follow-up, tasks.md:242-243).
- [ ] The Board A extras and the other follow-up lines (Workflow follow-up).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Mostly. The refresh target ("about 15 s") is not a pass/fail figure (section 9).
3. Are error behaviors defined? Yes: D-4, the usage line and the no-change line of D-12, and the stops of tasks 1.7 and 6.1.
4. Are edge cases covered? Mostly. A screen word before any read and the bare word with the detail pane open are not covered (section 10).
5. Are dependencies clear? Yes, except that the speed-up has no task to depend on.
6. Are contracts defined? Yes for the command words, `argumentHint` and the board JSON. No for what the speed-up may change.
7. Can two developers interpret this differently? Yes, in how to cut the board's time and in whether 17 s passes.
8. Are any decisions implicit instead of written? Yes. The fix for the refresh time is explicitly left undecided, even though the plan's own number already triggers it.
9. Do the tasks fully deliver the intended outcome? No. No task delivers the refresh target.
10. What will be discovered too late if implementation starts now? That task 1.7 stops on its time, and that a speed-up made outside the plan has no stated invariant for the reviewers to check.

## 13. Final conclusion
- Can we start? Not on task 1.7. Tasks 1.1 to 1.6 stand.
- What must be fixed? Section 9's one finding: a planned, bounded speed-up of `status --board` with its invariant, its task and a numeric target.
- Main risk if ignored? The phase stops at task 1.7, or the speed-up lands unreviewed against the plan and changes the board's output.
