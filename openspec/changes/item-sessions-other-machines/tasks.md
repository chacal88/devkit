<!-- devkit-stage tasks result=passed attempt=12 commit=48b2fd14ebf409b917cf97508bb4b4345f845c16 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `item-sessions-other-machines` · Script: `devkit` · Date: 2026-12-21 · Owner: the project
owner · PRD / tech spec: n/a ([proposal.md](proposal.md), [design.md](design.md), the deltas
[specs/roadmap-conductor/spec.md](specs/roadmap-conductor/spec.md) and
[specs/roadmap-coordination/spec.md](specs/roadmap-coordination/spec.md), [release.md](release.md),
[decisions.md](decisions.md), ADR [item-sessions-other-machines], ADR
[item-sessions-other-machines-remote-proof], ADR [item-sessions-other-machines-remote-controls]). Plan base: `da931a55` on `main` `c634d7a0` (train 155);
revised on the branch at `b2771f0f`, with `origin/main` `116aa349` (train 157) merged, for the second
record: no real run inside this change (its decision 1). Revised on 2026-12-28 at `8c1bb365` for review
round 1: sections 7 and 8 are new, and the ticked tasks of sections 1 to 6 stay as they were done. Revised on
2026-12-29 at `dcc7c29d` for two defects: sections 9 and 10 are new, and every ticked task stays as it was done;
where a ticked task says otherwise than design.md D-20 or D-21, those two hold.

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `specs/roadmap-coordination/spec.md`, `design.md`, `tasks.md`,
`release.md`, `decisions.md`, `.openspec.yaml`) are not edited after the plan approval but for ticks.
Each task's box is ticked in this `tasks.md` when the task is done, and the loop reads the ticks here.
A tick does not make the approval stale; any other edit of a plan file does.

Work only in this change's worktree, on its branch. The ADR files
`docs/adr/item-sessions-other-machines.md`, `docs/adr/item-sessions-other-machines-remote-proof.md`,
`docs/adr/item-sessions-other-machines-remote-controls.md`, `docs/adr/item-sessions-other-machines-lost-reply.md`
and `decisions.md` are the adr-author's: no task writes them and none numbers the records; the delivery
gives them their numbers at the merge, in the order `decisions.md` lists them, and rewrites their
citations (ADR 0034 decision 3). Docs cite it `ADR [item-sessions-other-machines]` with the link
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
log. Before the first commit of a `proof/` file, `grep -rn "/Users/\|/home/" proof/` prints nothing. A check below that greps a text names the change's own new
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

- [x] 2.1 Add to `roadmap-loop-remote-items.test.mjs` T-16, T-17, T-23 to T-33 and T-39 of design.md; check: `grep -c "^test('remote-items" plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` prints 44 (the 41 of design.md and the three of `proof/notes-phase-2.md`; task 3.1 adds seven more, 51) (AC-3, AC-5, AC-7).
- [x] 2.2 Conductor: run the filtered command of the preamble before tasks 2.3 to 2.6; check (red, expected to fail): T-16, T-17, T-23 to T-33 and T-39 fail on a missing flag, name or value, every test of phase 1 still passes, extracted lines in `proof/red-2.txt` (AC-3, AC-7).
- [x] 2.3 Add `--remote` to `roadmap-loop.mjs#itemTurnCmd` (no entry or another marker waits, never claims) and `remote` to `#itemMessageOf` (D-8); check: T-16, T-17 pass (AC-3, AC-5).
- [x] 2.4 Add `run-file.mjs#remoteOf` and the rules r1 to r5 of `#orderReady` and w1 to w3 of `#wakeDue` (D-10); check: T-32, T-33 pass (the rules `own` of r3 and the remote wake key alone of D-10 are in the code; each has its own test, `remote-items AC-7 orderReady: r3 counts the item's own order not taken up as free (places 1)` and `remote-items AC-3 wakeDue: a remote id is woken by the far wake key while this clone's order claimedAt is null`, which fails without the rule) and the `sessions T-17` and `sessions T-18` tests of `roadmap-loop-sessions.test.mjs` pass unchanged (AC-3, AC-7).
- [x] 2.5 In `roadmap-loop.mjs#conductCmd` read the remote answers once per turn, give `facts.remote`, write each remote order through `#orderRemote` before its action is printed, remove a failed one, say `roadmap-order-unwritten` and `roadmap-order-machine-silent`, and give the remote titles of `itemMachineOf` (D-9); check: T-23 to T-31 and T-39 pass (an answer with a non-numeric `load` or `taken` is read as silent, D-9 step 1; `remote-items AC-4 conduct: an answer with a non-numeric load or places is a silent machine` fails without it) (AC-3, AC-4, AC-6, AC-7, AC-8, AC-9).
- [x] 2.6 Edit `plugins/openspec/skills/devkit/SKILL.md`, "## Roadmap": steps 2, 3 and 5, "What stays" (the machines bullet) and "An item's session", as design.md D-12 says; check: `roadmap-loop-sessions-nits T2 skill: the conduct command carries the session, the language and the load limit and no --machines`, `sessions T-27 skill typed ...` and `sessions T-27 skill item part ...` pass unchanged (AC-10).
- [x] 2.7 Conductor: run the filtered command and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` again; check: both pass, extracted lines in `proof/green-2.txt` (AC-3, AC-4, AC-5, AC-7).
- [x] 2.8 Conductor: phase 2 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-2.txt` (49 files by the map).
- [x] 2.9 Conductor: phase 2 gate, `python3 scripts/check.py`; check: exit 0.

## 3. Phase 3: the fake-host tests of the real-run cases (ADR [item-sessions-other-machines-remote-proof])

No task of this change runs the real run of the first plan (cases R-A to R-K of design.md): the record's
decision 1 replaces it, on the owner's words `Caminho curto`, typed in another session and relayed, and this
revision removed those tasks. No task starts a session, runs `ssh`, sends a message or makes a scratch
repository. This group adds the tests design.md "The real-run cases and their fake-host proof" found
missing for those cases (the record's decision 5: a gap in the fake-host tests stays a defect), and
T-48, the order of D-1's rules 2 and 3, which no case held with both records (readiness round 8, F3).

- [x] 3.1 Add to `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` T-42 to T-48 of design.md (`remote-items AC-8 run: a refused and a lost remote record typed again ...`, `remote-items AC-8 run: typed again with --live naming a kept remote session while its machine is silent ...`, `remote-items AC-2 run: an unlisted item typed twice ...`, `remote-items AC-1 run: with the host listed, a placed record naming it and a folder here ...`, `remote-items AC-6 board: a remote item whose session is lost ...`, `remote-items AC-3 conduct: an order write refused because a run is typed there ...`, `remote-items AC-1 place: the run's own record wins over a placed record naming another host`, whose assertions fail when rules 2 and 3 of `roadmap-loop.mjs#itemPlaceOf` are swapped), each with its invariant, layer and suite in its comment, and the count of the file's first comment made 51; no other file, so `scripts/test-map.json` is not edited; check: `grep -c "^test('remote-items" plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` prints 51 (AC-1, AC-2, AC-3, AC-6, AC-8).
- [x] 3.2 Conductor: run the filtered command of the preamble and the whole file `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: both pass, extracted lines in `proof/green-3.txt`; a test of task 3.1 that fails is a defect of the code, and the phase stops for a planner revision with one readiness round (design.md, R-10) (AC-1, AC-2, AC-3, AC-6, AC-8).
- [x] 3.3 Conductor: phase 3 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, the `selected` lines and the `suite:` line in `proof/gate-3.txt` (52 files by the map, design.md "The test map").
- [x] 3.4 Conductor: phase 3 gate, `python3 scripts/check.py`; check: exit 0.

## 4. Phase 4: documentation

- [x] 4.1 Edit `docs/openspec-flow.md`, "Other machines", "The run file." and "What it decides and says.", as design.md D-12 says, citing ADR [item-sessions-other-machines]; check: `grep -n "own SSH command" docs/openspec-flow.md` prints a line of "Other machines" and `grep -c "ADR 0054 decision 8), so the split" docs/openspec-flow.md` prints 0 (AC-10).
- [x] 4.2 Check the skill's text of task 2.6; check: `grep -n "own SSH command" plugins/openspec/skills/devkit/SKILL.md` prints a line of "## Roadmap" (AC-10).
- [x] 4.3 Edit `plugins/openspec/README.md`, the `devkit` row and the `hooks/machine-probe.mjs` row, as design.md D-12 says; check: `grep -n "own SSH command" plugins/openspec/README.md` prints the `devkit` row and `grep -c "Node built-ins only; read-only |" plugins/openspec/README.md` prints 0 (AC-10).
- [x] 4.4 Conductor, before the change is delivered (ADR [item-sessions-other-machines-remote-proof] decision 4): in `openspec/roadmaps/coordinator.md`, "## Round 61: follow-ups of roadmap-run-preopens-sessions", add right after the `items-run-live-proof` line the line `- [ ] item-sessions-other-machines-live-proof (after: item-sessions-other-machines) — left open by item-sessions-other-machines (2026-12-24, ADR [item-sessions-other-machines-remote-proof]): the real run R-A to R-K of that change's design.md, which the owner declined inside the change: the host's start of an item's session on a listed machine through its SSH connection, the order written there and sent, a wake reaching that session, the host's session list and renames of such a session, and the cases of an unlisted or unnamed claim, a refused start, a silent machine, another or a missing pack, a refused order write, a closed session started again, a folder here and start anyway over a loaded or a silent machine.`; check: `grep -c "^- \[ \] item-sessions-other-machines-live-proof (after: item-sessions-other-machines)" openspec/roadmaps/coordinator.md` prints 1, and `grep -n -A1 "^- \[ \] items-run-live-proof" openspec/roadmaps/coordinator.md` prints it as the next line.
- [x] 4.5 Conductor: phase 4 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-4.txt` (52 files by the map).
- [x] 4.6 Conductor: phase 4 gate, `python3 scripts/check.py`; check: exit 0.

## 5. Validation: the evidence gate

- [x] 5.1 Conductor: merge `origin/main` into the branch right before this gate if it moved; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 5.2 Conductor: evidence gate, `node scripts/test-suite.mjs --own-files`; check: exit 0, lines in `proof/gate-evidence.txt` (91 files by the map).
- [x] 5.3 Conductor: evidence gate, `python3 scripts/check.py`; check: exit 0.
- [x] 5.4 Conductor: evidence gate, `claude plugin validate .`; check: exit 0.
- [x] 5.5 Conductor: evidence gate, `python3 scripts/gen-catalog.py --check`; check: exit 0.
- [x] 5.6 Conductor: evidence gate, `openspec validate item-sessions-other-machines --type change --strict`; check: exit 0.
- [x] 5.7 Conductor: hand the pr-verifier the proof files (no suite run by it) so `evidence.md` holds one row per gate part above, no real-run row, and one line citing ADR [item-sessions-other-machines-remote-proof] that says the real run was not done and why (its decision 1), before the first review round; check: `node plugins/openspec/hooks/deliver-check.mjs item-sessions-other-machines` finds a row for each literal gate command, and `grep -c "item-sessions-other-machines-remote-proof" openspec/changes/item-sessions-other-machines/evidence.md` prints at least 1 (AC-1 to AC-10).

## 6. Cleanup

Nothing to clean: the first plan's cleanup served only its real run, whose scratch repository, folders
and sessions were never made (ADR [item-sessions-other-machines-remote-proof] decision 1), and this
revision removed it.

## 7. Phase 5: review round 1 (design.md D-13 to D-19)

`proof/green-1.txt`, which task 1.12 names, was never saved; the task is ticked and stays so. Its tests are
in the later saved runs `proof/green-2.txt` and `proof/green-3.txt`, and task 7.11 runs both files whole
again.

- [x] 7.1 In `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` add T-49 to T-70 of design.md, edit T-21's ended case (`isConducted`, `places`), T-22's assertion on `items.e` (`live: false`, `counted: true`), T-35 and T-46 (no `addOpen` for the remote item) and `NEW_KEYS` (four rows), and make the count in its first comment 73; in `roadmap-loop-upfront-fixtures.mjs#localSsh` add the optional `installPath`; in `roadmap-loop-sessions.test.mjs` edit `roadmap-loop-sessions-nits T1` and `T2` as design.md's table of pinned tests says; check: `grep -c "^test('remote-items" plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` prints 73 (AC-1 to AC-4, AC-7 to AC-9, AC-11, AC-12).
- [x] 7.2 Conductor: before tasks 7.3 to 7.10, run `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^remote-items|^roadmap-loop-sessions-nits T[12] "`; check (red, expected to fail): T-21, T-22, T-35, T-36, T-46, T-49 to T-54, T-56 to T-58, T-60 to T-67, T-70 and the two edited nits tests fail on a missing verb, flag, key or value and none on a syntax error, extracted lines in `proof/red-5.txt`. T-55, T-59, T-68 and T-69 cover untested behaviour or behaviour that stays, and may pass; the file says which did.
- [x] 7.3 Add `run-file.mjs#afterEnd` and use it in `roadmap-loop.mjs#itemOrderCmd` and `#itemFactsCmd` (D-13); `item-order` clears `stopping`; check: T-21, T-49 and T-51 pass at task 7.11 (AC-3).
- [x] 7.4 Give `item-facts` `live` and `counted`, read a far fact only under the item's marker in `roadmap-loop.mjs#remoteFactsOf`, count the own share before the cut at zero in `run-file.mjs#orderReady`, and give an item ordered in a call no wake in it (D-14); check: T-22, T-50, T-53 and T-54 pass at task 7.11, and T-29, T-32, T-33 and T-39 unchanged (AC-3, AC-7, AC-8).
- [x] 7.5 Add the four keys of design.md D-19 to `change-loop.mjs#MESSAGES` in `en` and `pt-BR`; check: T-36 passes at task 7.11, and the replies test of `change-loop-next.test.mjs` passes unchanged at task 7.16 (AC-1, AC-11, AC-12).
- [x] 7.6 Read `--machines` in `roadmap-loop.mjs#conductCmd` on every call, reach a machine only by the setting's entry and say `roadmap-machine-left`; pass the flag in the test helper `conductOn` and in the skill's one `conduct` call; mark the closed session of an item `#runCmd` lists without a session `lost` (D-17); check: T-66, T-67 and the two edited nits tests pass at task 7.11 (AC-2, AC-8, AC-9).
- [x] 7.7 Add `item-stop` to `machine-probe.mjs` and `ASK_TIMEOUT_MS`, `roadmap-loop.mjs#itemStopCmd` and `#stopRemote`, called by `#runCmd`'s stop and by `#conductCmd`'s step 3 (D-15); check: T-56 to T-60 pass at task 7.11, and the `sessions T-22 run stop` tests unchanged (AC-11, AC-9).
- [x] 7.8 Mark `resend` in `#runCmd`, after a stop or an end, on the order of each remote item whose session is kept, never of one marked lost; keep the key in `run-file.mjs#readSessions`; write those orders again in `#conductCmd` only for a live session, an item not over and a host in the setting (D-15, its table of the other cases); check: T-61 passes at task 7.11 (AC-11).
- [x] 7.9 Add `item-anyway` to `machine-probe.mjs` and `ASK_TIMEOUT_MS`, `#itemAnywayCmd`, and the remote half of `#recordStartAnyway`, with the lines `next` prints and the id leaving this clone's `anyway` with its order (D-16); check: T-62 to T-65 and T-70 pass at task 7.11, and `sessions T-37 start anyway` unchanged (AC-12, AC-4).
- [x] 7.10 Give `roadmap-loop.mjs#boardPlaces` and `#stateRow` the one helper of the remote words (D-18); check: T-35, T-46 and T-52 pass at task 7.11, and the `lost-names AC-3`, `AC-4` and `AC-5` board tests unchanged (AC-1, AC-6, AC-9).
- [x] 7.11 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: both pass, extracted lines in `proof/green-5.txt` (AC-1 to AC-9, AC-11, AC-12).
- [x] 7.12 Edit `plugins/openspec/skills/devkit/SKILL.md`, "## Roadmap": step 8 passes `--roadmap <name, or default>` after `--start-anyway`, says the plain lines `next` prints, and says that start anyway and the stop reach the listed machines and what an unreached one does (design.md D-19); check: `grep -c -- "--start-anyway --roadmap <name, or default>" plugins/openspec/skills/devkit/SKILL.md` prints 1 (AC-10, AC-11, AC-12).
- [x] 7.13 Edit `docs/openspec-flow.md`, the five paragraphs design.md D-19 names, citing ADR [item-sessions-other-machines-remote-controls] with its link; check: `grep -c "one machine at a time" docs/openspec-flow.md` prints at least 1 and `grep -c "item-sessions-other-machines-remote-controls.md" docs/openspec-flow.md` prints at least 1 (AC-10).
- [x] 7.14 Edit the `hooks/machine-probe.mjs` row of `plugins/openspec/README.md` to name the three writes; check: `grep -c "but for the one order it writes" plugins/openspec/README.md` prints 0 (AC-10).
- [x] 7.15 Conductor: in `openspec/roadmaps/coordinator.md`, extend the line `item-sessions-other-machines-live-proof` with the cases R-L to R-N (a stop and a start anyway that reach a drive on a listed machine, and a stop with that machine silent), citing ADR [item-sessions-other-machines-remote-controls]; leave `remote-item-gates-relay` as it is, since it holds only the question 3 limit; check: `grep -c "^- \[ \] item-sessions-other-machines-live-proof .*remote-controls.*with that machine silent" openspec/roadmaps/coordinator.md` prints 1, and `grep "^- \[ \] remote-item-gates-relay" openspec/roadmaps/coordinator.md | grep -c "stop flag\|start anyway"` prints 0.
- [x] 7.16 Conductor: phase 5 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-5.txt` (52 files by the map).
- [x] 7.17 Conductor: phase 5 gate, `python3 scripts/check.py`; check: exit 0.

## 8. Validation again: the evidence gate and the train head after phase 5

- [x] 8.1 Conductor: merge `origin/main` into the branch right before this gate if it moved; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 8.2 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` on the two deltas; check: it passes, extracted lines over the old ones in `proof/specs-strict.txt`.
- [x] 8.3 Conductor: evidence gate, `node scripts/test-suite.mjs --own-files`; check: exit 0, lines over the old ones in `proof/gate-evidence.txt` (91 files by the map).
- [x] 8.4 Conductor: evidence gate, `python3 scripts/check.py`; check: exit 0.
- [x] 8.5 Conductor: evidence gate, `claude plugin validate .`; check: exit 0.
- [x] 8.6 Conductor: evidence gate, `python3 scripts/gen-catalog.py --check`; check: exit 0.
- [x] 8.7 Conductor: evidence gate, `openspec validate item-sessions-other-machines --type change --strict`; check: exit 0.
- [x] 8.8 Conductor: train head on the committed head, `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/item-sessions-other-machines/proof/train-head.txt`; check: exit 0 and the file's `branchHead` is the head it ran on.
- [x] 8.9 Conductor: hand the pr-verifier the proof files (no suite run by it) so `evidence.md` holds a row per gate part of sections 7 and 8, the new train head row, the line on the missing `proof/green-1.txt`, and one line saying the two new writes had no real run, citing ADR [item-sessions-other-machines-remote-controls]; check: `node plugins/openspec/hooks/deliver-check.mjs item-sessions-other-machines` finds a row for each literal gate command (AC-1 to AC-12).

## 9. Phase 6: a lost answer and the real error (design.md D-20, D-21)

The owner authorized these two fixes and a third review round after them on 2026-12-29 (`Autorizo corrigir D1 e
D2 neste PR e a terceira rodada depois disso`). The phase starts once the owner approved this revision and
accepted the record of task 9.1. No test is added: the test file still holds 73.

- [x] 9.1 Conductor, before the plan approval: the adr-reviewer checked the proposed `docs/adr/item-sessions-other-machines-lost-reply.md` and its findings are answered in the record by the adr-author; check: `decisions.md` lists four records, and `python3 scripts/check.py` exits 0 (AC-3, AC-11, AC-12).
- [x] 9.2 In `plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` write every case of design.md "The tests of phase 6" inside the tests it names, rename T-24, T-40 and T-69 as the tables say, and give the three new keys and the three changed texts to `NEW_KEYS`; the lost answer (the verb runs there, then the `ssh` fails) is one helper, in that file or in `roadmap-loop-upfront-fixtures.mjs`; check: `grep -c "^test('remote-items" plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs` prints 73 (AC-2 to AC-4, AC-11, AC-12).
- [x] 9.3 Conductor: before tasks 9.4 to 9.8, run `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs`; check (red, expected to fail): T-9, T-19, T-23, T-24, T-27, T-32, T-36, T-40, T-47, T-56, T-58, T-61 to T-65, T-69 and T-70 fail on a missing mark, key, code or text, none on a syntax error, and the others pass, extracted lines in `proof/red-6.txt`.
- [x] 9.4 In `plugins/openspec/hooks/machine-probe.mjs#itemVerb` and `#packFor` give the code `failed` with the real error, cut before the usage text, and check the folder before the loop runs (D-21, P1 to P3); check: T-40 and T-70 pass at task 9.9 (AC-4).
- [x] 9.5 In `roadmap-loop.mjs#packVerdictOf` and `NO_SESSION_KEY` add `machine-failed`, with `pack-version` only for a named version (P4, P5), and in `change-loop.mjs#MESSAGES` add the three keys of D-21's table and change the three texts (`roadmap-stop-unsent`, `roadmap-anyway-unsent`, `roadmap-order-machine-silent`), in `en` and `pt-BR`; check: T-9, T-19, T-27 and T-36 pass at task 9.9, and `grep -c "'another version'" plugins/openspec/hooks/roadmap-loop.mjs` prints 0 (AC-3, AC-4, AC-11, AC-12).
- [x] 9.6 Keep `unconfirmed` in `run-file.mjs#readSessions` when it is a time, add the 60 s bound of U7 there, and read a marked first order of a remote id as none in `#orderReady` when the marker there is not the item's (U5); check: T-32 and T-69 pass at task 9.9, and T-29 and T-53 unchanged (AC-3, AC-7).
- [x] 9.7 In `roadmap-loop.mjs#orderRemote` and `#conductCmd` tell a refusal from an unknown answer, stamp the mark before each write, confirm it under the lock, confirm a first order found there with no write, and send the stop again when it came meanwhile (U1 to U5), for a `resend` order too; there and in `#runCmd`'s stop, record no end while an order may still be on its way (U7); check: T-23, T-24, T-47, T-56, T-58, T-61, T-63 and T-69 pass at task 9.9 (AC-3, AC-11).
- [x] 9.8 In `roadmap-loop.mjs#recordStartAnyway` name an item whose first order is unconfirmed in both lists, and in `#itemAnywayCmd` name an id of both once (U6); check: T-62 to T-65 pass at task 9.9 (AC-12).
- [x] 9.9 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-remote-items.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs`; check: all pass, extracted lines in `proof/green-6.txt` (AC-1 to AC-9, AC-11, AC-12).
- [x] 9.10 Conductor: for each rule U1 to U7 and P1, P2, P4 and P5, take the rule out of the code in a copy outside the repository and run the tests design.md names for it there; check: each run is red, one line per rule in `proof/mutations-6.txt`, with no home path (AC-3, AC-4, AC-11, AC-12).
- [x] 9.11 Edit `docs/openspec-flow.md`, the five paragraphs design.md D-21 names, and step 8 of `plugins/openspec/skills/devkit/SKILL.md`; check: `grep -c "machine-failed" docs/openspec-flow.md` and `grep -c "unconfirmed" docs/openspec-flow.md` each print at least 1, and `grep -c "names a machine it did not reach" plugins/openspec/skills/devkit/SKILL.md` prints 0 (AC-10).
- [x] 9.12 Conductor: in `openspec/roadmaps/coordinator.md`, extend the line `item-sessions-other-machines-live-proof` with the cases R-O and R-P (an order, a stop and a start anyway whose answer is lost after the other machine wrote them, and a machine that answers with an error: a folder missing or with no project, a run file it cannot write), citing ADR [item-sessions-other-machines-lost-reply]; the pull request body names both as not proved on a real machine; check: `grep -c "^- \[ \] item-sessions-other-machines-live-proof .*lost-reply.*R-O and R-P" openspec/roadmaps/coordinator.md` prints 1 (AC-3, AC-4, AC-11, AC-12).
- [ ] 9.13 Conductor: phase 6 gate, `node scripts/test-suite.mjs --own-files --direct`; check: exit 0, lines in `proof/gate-6.txt` (52 files by the map).
- [ ] 9.14 Conductor: phase 6 gate, `python3 scripts/check.py`; check: exit 0.

## 10. Validation again: the evidence gate and the train head after phase 6

- [ ] 10.1 Conductor: merge `origin/main` into the branch right before this gate if it moved; check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [ ] 10.2 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` on the two deltas; check: it passes, extracted lines over the old ones in `proof/specs-strict.txt`.
- [ ] 10.3 Conductor: evidence gate, `node scripts/test-suite.mjs --own-files`; check: exit 0, lines over the old ones in `proof/gate-evidence.txt` (92 files by the map).
- [ ] 10.4 Conductor: evidence gate, `python3 scripts/check.py`; check: exit 0.
- [ ] 10.5 Conductor: evidence gate, `claude plugin validate .`; check: exit 0.
- [ ] 10.6 Conductor: evidence gate, `python3 scripts/gen-catalog.py --check`; check: exit 0.
- [ ] 10.7 Conductor: evidence gate, `openspec validate item-sessions-other-machines --type change --strict`; check: exit 0.
- [ ] 10.8 Conductor: train head on the committed head, `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/item-sessions-other-machines/proof/train-head.txt`; check: exit 0 and the file's `branchHead` is the head it ran on.
- [ ] 10.9 Conductor: hand the pr-verifier the proof files (no suite run by it) so `evidence.md` holds a row per gate part of sections 9 and 10 and the new train head row, before the third review round; check: `node plugins/openspec/hooks/deliver-check.mjs item-sessions-other-machines` finds a row for each literal gate command (AC-1 to AC-12).

## Workflow follow-up

- The delivery numbers ADR [item-sessions-other-machines], ADR
  [item-sessions-other-machines-remote-proof], ADR [item-sessions-other-machines-remote-controls] and
  ADR [item-sessions-other-machines-lost-reply], in the order `decisions.md` lists them, and rewrites their
  citations outside `openspec/changes/` at the merge, the line of task 4.4 included.
- The real run R-A to R-K is the roadmap line `item-sessions-other-machines-live-proof` of
  `openspec/roadmaps/coordinator.md` (task 4.4, required before delivery by the record's decision 4; a
  missing line at delivery is one of its review triggers).
- The pull request body says that no real run was done (the record's decision 1) and names the five
  host and system calls that ship unproven, H-1 to H-5, quoting its decision 2 alone. It also says that the
  stop and the start anyway written on a listed machine had no real run (R-L to R-N), nor did a lost answer
  and an error of the other machine (R-O and R-P, task 9.12).
- E-1 and E-2 of design.md are the roadmap lines `remote-item-gates-relay` and
  `remote-item-placement-at-run`, already in `openspec/roadmaps/coordinator.md`.
- The owner accepted the third record on 2026-12-29. The record of task 9.1 is numbered with the others at the
  merge.
