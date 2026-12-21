<!-- devkit-stage tasks result=passed attempt=4 commit=7be96c7b58f5f42f79fd98eb16f84c321adcd4ac -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `item-sessions-other-machines` · Script: `devkit` · Date: 2026-12-21 · Owner: the project
owner · PRD / tech spec: n/a ([proposal.md](proposal.md), [design.md](design.md), the delta
[specs/roadmap-conductor/spec.md](specs/roadmap-conductor/spec.md), [release.md](release.md),
[decisions.md](decisions.md), ADR [item-sessions-other-machines]). Plan base: `da931a55` on `main`
`c634d7a0` (train 155).

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `design.md`, `tasks.md`,
`release.md`, `decisions.md`, `.openspec.yaml`) are not edited after the plan approval but for ticks.
Each task's box is ticked in this `tasks.md` when the task is done, and the loop reads the ticks here.
A tick does not make the approval stale; any other edit of a plan file does.

Work only in this change's worktree, on its branch. The ADR file
`docs/adr/item-sessions-other-machines.md` and `decisions.md` are the adr-author's: no task writes them
and none numbers the record; the delivery gives it its number at the merge and rewrites its citations
(ADR 0034 decision 3). Docs cite it `ADR [item-sessions-other-machines]` with the link
`([its record](adr/item-sessions-other-machines.md))`. No task bumps a version or edits a
`CHANGELOG.md` line or a CI pin: `release.md` carries the release. `plugins/openspec/.claude-plugin/plugin.json`
is not edited (design.md, Non-Goals).

The test map: task 1.2 creates `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` and, in the
same commit, adds it to `scripts/test-map.json` (ten entries under the key of every file it reads,
`change-loop.mjs` and `plugin.json` included, design.md "The test map"), because
`node scripts/test-suite.mjs --own-files` refuses a map that misses a test file of the suite.

Test runs. Every task marked `Conductor:` is the conducting session's; the tdd-implementer does the
others and runs no test. A run goes through `scripts/test-suite.mjs`, never a bare `node --test`, as a
background command of the tool (never a shell `&`), with `--concurrency=3` given in the evidence row's
result column, after checking that `/var/tmp/devkit-suite/whole-suite.lock` does not exist (and again
after the run; the run is made again once the lock is gone if it appeared meanwhile). A filtered run is
`node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs --test-name-pattern="^remote-items"`.
A run's output saved under `proof/` keeps only the command, `git rev-parse HEAD`, each `selected` line,
each failing test's name with its assertion line, the `suite:` line and the exit line, never the raw
log. Before the first commit of a `proof/` file, `grep -rn "/Users/\|/home/" proof/` and a grep for the
other machine's real name print nothing. A check below that greps a text names the change's own new
test names (prefix `remote-items`) among its expected hits or excludes them.

## 1. Phase 1: the probe, the remote verbs and the typed run's remote start (devkit-openspec hooks)

- [x] 1.1 Conductor, before the plan approval: merge `origin/main` into the branch if it moved, read `scripts/test-map.json` again for the files design.md names, and run `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` through the runner; check: it passes on the delta, extracted lines in `proof/specs-strict.txt` (CONTRIBUTING.md, a delta that modifies a canonical requirement).
- [x] 1.2 Create `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` with T-1 to T-15, T-18 to T-22, T-34 to T-38, T-40 and T-41 of design.md; in `plugins/openspec/hooks/roadmap-loop-upfront-fixtures.mjs#localSsh` add the optional `{ version, installed }` (its nine calls in `roadmap-loop-upfront-check.test.mjs` keep the default); in the same commit add the test file to `scripts/test-map.json` (`files` of `roadmap-loop.mjs`, `machine-probe.mjs`, `run-file.mjs`, `change-loop.mjs`, `roadmap-loop-upfront-fixtures.mjs`, `.claude-plugin/plugin.json`; `direct` of the first four); check: `python3 -c` over the map prints the file in those ten lists (AC-1, AC-2, AC-4, AC-5, AC-6, AC-8, AC-9).
- [x] 1.3 Edit `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: `sessions T-6 run: an item placed on another machine, and one origin shows another machine claims, get no action and one elsewhere line each` (renamed `... one unlisted line each`, `why` `machine-unlisted`, the `roadmap-no-session-unlisted` lines), `lost-names AC-2 run: a round run records its round on each item of its queue, started and kept` (`why` `machine-unlisted`), and `sessions T-26 the nine keys: ...` (the `roadmap-no-session-elsewhere` row removed, eight keys); check: `grep -n "no-session-elsewhere\|why: 'elsewhere'" plugins/openspec/hooks/*.test.mjs` prints nothing (AC-2).
- [x] 1.4 Conductor: right after the map edit, run the new test file alone, `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs`, before tasks 1.5 to 1.11 (`docs/conventions.md`, Tests: a pinned map key is found here, not at the gate); check (red, expected to fail): the map is accepted, every test of 1.2 fails on a missing verb, name or value and none on a syntax error or a refused map, extracted lines in `proof/red-1.txt` (AC-1, AC-2).
- [x] 1.5 Move the machine entry check out of `plugins/openspec/hooks/roadmap-loop.mjs#parseMachines` into `plugins/openspec/hooks/run-file.mjs#machineEntryProblem`, called by `#parseMachines`; add `run-file.mjs#itemMachineOf` and the `remote` key of `run-file.mjs#readSessions` (kept when whole, the item dropped when not); check: T-34 passes at task 1.12, and the base's `parseMachines` tests in `roadmap-loop-upfront-check.test.mjs` pass unchanged (AC-2).
- [x] 1.6 In `plugins/openspec/hooks/machine-probe.mjs` add `#packFor` and the verbs `item-facts` and `item-order` (D-6: the inner timeout, the unknown-verb answer read as `pack-version`); in `roadmap-loop.mjs#askMachine` pass `code` and `installed` through and add the two verbs to `ASK_TIMEOUT_MS`; check: T-19 and T-37 pass (T-18 needs task 1.7), and the `probeState` tests of `roadmap-loop-upfront-check.test.mjs` pass unchanged (AC-4, AC-5).
- [x] 1.7 Add `roadmap-loop.mjs#itemFactsCmd` and `#itemOrderCmd` (D-7, with their argument checks and the error text of a run typed there) to the verbs of `main` and to `USAGE`; check: T-18, T-20 to T-22, T-40 and T-41 pass (AC-3, AC-4, AC-7).
- [x] 1.8 Add the keys of design.md D-5 to `plugins/openspec/hooks/change-loop.mjs#MESSAGES` in `en` and `pt-BR` and remove `roadmap-no-session-elsewhere` from both; check: T-36 passes and `grep -rn "no-session-elsewhere" plugins/` prints nothing (AC-2, AC-4).
- [x] 1.9 Add `roadmap-loop.mjs#itemPlaceOf` (D-1) and reduce `#sessionNeed` to its `keep`/`start` rule; in `#runCmd` read the place of each queued item, build `noSession` with its reasons, drop the entries of an item classified `none`, drop `orders` and `wakes` of a remote item started again (D-1, the restart), and say one line per item; check: T-1 to T-5, T-8 and T-14 pass (T-38 needs task 1.10), and `sessions T-8 run again: an ordered item whose session is replaced keeps its order` passes unchanged (AC-2, AC-8, AC-9).
- [x] 1.10 Add `roadmap-loop.mjs#remoteAnswersOf` (asked only for items that need a start) and `#packVerdictOf` (D-2), and the `place` of `#startInputOf`, `#itemPromptOf`'s `remote`, `#waitingTitleOf`'s machine (D-3, D-8); `#runCmd` records `items.<id>.remote` and `#startedCmd` gives the title of `itemMachineOf`; check: T-6, T-7, T-9 to T-13, T-15 and T-38 pass, and `sessions T-3 run: two pending items give two start-session actions with exactly D-3's fields, distinct markers and no task` passes unchanged (AC-1, AC-4, AC-5, AC-6, AC-8, AC-9).
- [x] 1.11 In `roadmap-loop.mjs#stateRow` give a ready item whose record holds `remote` the rows `running.item-session-on` and `running.item-no-session-on` (D-11); check: T-35 passes and the `lost-names AC-3`, `AC-4` and `AC-5` board tests of `roadmap-loop-sessions.test.mjs` pass unchanged (AC-1, AC-6, AC-9).
- [x] 1.12 Conductor: run the new test file again (T-1 to T-15, T-18 to T-22, T-34 to T-38, T-40, T-41) and the whole file `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: both pass, extracted lines in `proof/green-1.txt` (AC-1, AC-2, AC-4, AC-5, AC-6, AC-8, AC-9).
- [x] 1.13 Conductor: phase 1 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, the `selected` lines and the `suite:` line in `proof/gate-1.txt` (47 files by the map, design.md).
- [x] 1.14 Conductor: phase 1 gate, `python3 scripts/check.py`; check: exit 0.

## 2. Phase 2: the order and the wake reach the remote session (item-turn, conduct, skill)

- [x] 2.1 Add to `roadmap-loop-remote-items.test.mjs` T-16, T-17, T-23 to T-33 and T-39 of design.md; check: `grep -c "^test('remote-items" plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` prints 44 (the 41 of design.md and the three of `proof/notes-phase-2.md`) (AC-3, AC-5, AC-7).
- [x] 2.2 Conductor: run the filtered command of the preamble before tasks 2.3 to 2.6; check (red, expected to fail): T-16, T-17, T-23 to T-33 and T-39 fail on a missing flag, name or value, every test of phase 1 still passes, extracted lines in `proof/red-2.txt` (AC-3, AC-7).
- [x] 2.3 Add `--remote` to `roadmap-loop.mjs#itemTurnCmd` (no entry or another marker waits, never claims) and `remote` to `#itemMessageOf` (D-8); check: T-16, T-17 pass (AC-3, AC-5).
- [x] 2.4 Add `run-file.mjs#remoteOf` and the rules r1 to r5 of `#orderReady` and w1 to w3 of `#wakeDue` (D-10); check: T-32, T-33 pass (the rules `own` of r3 and the remote wake key alone of D-10 are in the code; each has its own test, `remote-items AC-7 orderReady: r3 counts the item's own order not taken up as free (places 1)` and `remote-items AC-3 wakeDue: a remote id is woken by the far wake key while this clone's order claimedAt is null`, which fails without the rule) and the `sessions T-17` and `sessions T-18` tests of `roadmap-loop-sessions.test.mjs` pass unchanged (AC-3, AC-7).
- [x] 2.5 In `roadmap-loop.mjs#conductCmd` read the remote answers once per turn, give `facts.remote`, write each remote order through `#orderRemote` before its action is printed, remove a failed one, say `roadmap-order-unwritten` and `roadmap-order-machine-silent`, and give the remote titles of `itemMachineOf` (D-9); check: T-23 to T-31 and T-39 pass (an answer with a non-numeric `load` or `taken` is read as silent, D-9 step 1; `remote-items AC-4 conduct: an answer with a non-numeric load or places is a silent machine` fails without it) (AC-3, AC-4, AC-6, AC-7, AC-8, AC-9).
- [x] 2.6 Edit `plugins/openspec/skills/devkit/SKILL.md`, "## Roadmap": steps 2, 3 and 5, "What stays" (the machines bullet) and "An item's session", as design.md D-12 says; check: `roadmap-loop-sessions-nits T2 skill: the conduct command carries the session, the language and the load limit and no --machines`, `sessions T-27 skill typed ...` and `sessions T-27 skill item part ...` pass unchanged (AC-10).
- [x] 2.7 Conductor: run the filtered command and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` again; check: both pass, extracted lines in `proof/green-2.txt` (AC-3, AC-4, AC-5, AC-7).
- [x] 2.8 Conductor: phase 2 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-2.txt` (49 files by the map).
- [x] 2.9 Conductor: phase 2 gate, `python3 scripts/check.py`; check: exit 0.

## 3. Phase 3: the real run (open question 2; Conductor)

- [ ] 3.1 Conductor: prepare the scratch repository with an `origin` both machines reach (after checking the session can delete it), the branch's head installed as the pack on this machine and on `H`, and the `machines` setting naming `H`; check: `item-facts` through the probe answers with the pack's version, its redacted answer in `proof/real-run.md` (AC-1, AC-5).
- [ ] 3.2 Conductor: cases R-A to R-K of design.md, each with its call kinds (`run`, `started`, `item-turn` on `H`, `order`, `wake`, `rename`, board, typed again), the owner typing each run; check: every cell of the case table is a line of `proof/real-run.md` or is recorded as not proven with its roadmap line (`remote-item-renames-live`, `remote-item-board-live` for those columns) (AC-1 to AC-9).
- [ ] 3.3 Conductor: restore what the cases changed on `H` (its installation entries, the stopped run there); check: `cmp` of each saved file against its restored copy exits 0.
- [ ] 3.4 Conductor: a defect the run finds goes to the planner as one revision with one readiness round; check: `proof/real-run.md` ends with its defect table (none, or each defect with its revision).
- [ ] 3.5 Conductor: phase 3 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-3.txt`.
- [ ] 3.6 Conductor: phase 3 gate, `python3 scripts/check.py`; check: exit 0.

## 4. Phase 4: documentation

- [ ] 4.1 Edit `docs/openspec-flow.md`, "Other machines", "The run file." and "What it decides and says.", as design.md D-12 says, citing ADR [item-sessions-other-machines]; check: `grep -n "own SSH command" docs/openspec-flow.md` prints a line of "Other machines" and `grep -c "ADR 0054 decision 8), so the split" docs/openspec-flow.md` prints 0 (AC-10).
- [ ] 4.2 Check the skill's text of task 2.6; check: `grep -n "own SSH command" plugins/openspec/skills/devkit/SKILL.md` prints a line of "## Roadmap" (AC-10).
- [ ] 4.3 Edit `plugins/openspec/README.md`, the `devkit` row and the `hooks/machine-probe.mjs` row, as design.md D-12 says; check: `grep -n "own SSH command" plugins/openspec/README.md` prints the `devkit` row and `grep -c "Node built-ins only; read-only |" plugins/openspec/README.md` prints 0 (AC-10).
- [ ] 4.4 Conductor: phase 4 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-4.txt` (about 52 files by the map).
- [ ] 4.5 Conductor: phase 4 gate, `python3 scripts/check.py`; check: exit 0.

## 5. Validation: the evidence gate

- [ ] 5.1 Conductor: merge `origin/main` into the branch right before this gate if it moved, and run the real-run cases a merged change reaches again, or say in the pull request body they were not run again; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 5.2 Conductor: evidence gate, `node scripts/test-suite.mjs --own-files`; check: exit 0, lines in `proof/gate-evidence.txt` (about 91 files by the map).
- [ ] 5.3 Conductor: evidence gate, `python3 scripts/check.py`; check: exit 0.
- [ ] 5.4 Conductor: evidence gate, `claude plugin validate .`; check: exit 0.
- [ ] 5.5 Conductor: evidence gate, `python3 scripts/gen-catalog.py --check`; check: exit 0.
- [ ] 5.6 Conductor: evidence gate, `openspec validate item-sessions-other-machines --type change --strict`; check: exit 0.
- [ ] 5.7 Conductor: hand the pr-verifier the proof files (no suite run by it) so `evidence.md` holds one row per gate part above and the real run's rows, before the first review round; check: `node plugins/openspec/hooks/deliver-check.mjs item-sessions-other-machines` finds a row for each literal gate command (AC-1 to AC-10).

## 6. Cleanup

- [ ] 6.1 Conductor: delete the scratch repository and its folders on both machines, and close the scratch sessions in the app; check: `gh repo view` of it fails and `git worktree list` of the change's clone lists no scratch worktree.

## Workflow follow-up

- The delivery numbers ADR [item-sessions-other-machines] and rewrites its citations at the merge.
- The escalations E-1 and E-2 of design.md become roadmap lines or a revision, as the owner decides.
