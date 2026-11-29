<!-- devkit-stage tasks result=passed attempt=1 commit=0a0e155581db762729f5ab7960604b34e588499b -->
# Tasks

Change: `multi-roadmaps` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Plan: [proposal.md](proposal.md),
[design.md](design.md) (D-n below), [specs/](specs/), `ADR [multi-roadmaps]`. Plan base `0a0e1555`.

Rules for every phase. Test first in phases 2 to 6: the phase's test task comes before its code tasks, its
new tests fail on the code as the phase finds it (a test named as a guard of today's behaviour passes there
and says so in its name), and that failing run, printed by
`node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-named.test.mjs`, is saved to
`openspec/changes/multi-roadmaps/proof/red-<phase>.txt`; that run is the task's check, never a gate. A test
lands with one case per condition of the guard it covers, negatives included. An existing test changes only
where design.md's test table says **changed**, the commit naming its invariant, layer and suite. A task that
adds or moves a test or a script edits `scripts/test-map.json` in the same commit. On macOS run every suite
command with `env TMPDIR=/var/tmp/devkit-suite` (the daemon socket path limit). No task bumps a version,
edits a CHANGELOG line or a CI pin, or numbers the record (release.md). End every task with
`git status --short`, leaving no scratch file.

| AC | Tasks |
|---|---|
| AC-1 | 4.1, 4.3, 4.5, 8.1 |
| AC-2 | 2.1, 4.1, 4.5, 8.1 |
| AC-3 | 4.1, 4.3, 8.1 |
| AC-4 | 3.1, 4.1, 4.3, 8.1 |
| AC-5 | 3.1, 3.2, 3.3, 8.1, 8.2 |
| AC-6 | 4.1, 4.6 |
| AC-7 | 5.1, 5.3, 8.1, 8.2 |
| AC-8 | 2.1, 2.3, 4.1, 4.5, 6.1, 6.3 |
| AC-9 | 2.1, 2.2, 4.1, 4.5 |
| AC-10 | 4.1, 4.2, 4.3, 8.1 |
| AC-11 | 2.1, 2.4, 5.1, 5.2, 8.1 |
| AC-12 | 6.1, 6.2, 6.4 |
| AC-13 | 6.1 |
| AC-14 | 2.1, 3.1, 4.1, 5.1, 8.1, 8.3 |

## 1. Setup

- [x] 1.1 Before this task the coordinating session commits the plan files (this folder and
  `docs/adr/multi-roadmaps.md`). When `git merge-base --is-ancestor origin/main HEAD` exits 0 nothing is
  merged; otherwise run `git merge --no-ff origin/main`, resolving nothing by hand (a conflict outside
  `openspec/` stops the phase for the owner). Then re-read the facts design.md's Context names: run
  `git grep -n "runFilePath(" -- 'plugins/**/*.mjs' ':!*.test.mjs'` and `git grep -n "readRoadmap(\|parseRoadmap(" -- 'plugins/**/*.mjs' ':!*.test.mjs'`
  and compare them with D-3 and Context; read the keys D-15 names in `scripts/test-map.json` (the sibling
  `test-map-hub-links`, already merged on `main`, edited that file). A caller or key that is not where the design says stops the phase
  for a plan revision (CLAUDE.md, "When a merge of the base supersedes a decision the plan states").
  Done when `git merge-base --is-ancestor origin/main HEAD` exits 0, both greps match the design, and
  `openspec validate multi-roadmaps --strict` passes.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0 on the
  branch before any code (the base is green); no AC.

## 2. The reader of every roadmap and the run line (`guard.mjs`)

- [x] 2.1 Create `plugins/openspec/hooks/roadmap-named.test.mjs` with the phase's tests and add it to
  `scripts/test-map.json` (under `slow`, and under the keys of `plugins/openspec/hooks/guard.mjs`,
  `run-file.mjs`, `roadmap-loop.mjs`, `change-loop.mjs`, `deliver-check.mjs`, `conduct-check.mjs`,
  `status-line.mjs`, `roadmap-loop-fixtures.mjs` and `plugins/openspec/skills/ship-change/SKILL.md` that
  exist), in the same commit; add the fixture helpers (a project with `openspec/roadmaps/<name>.md`
  files) to `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`. Cases (D-1, D-2, D-5): `isRoadmapName` for
  `alpha`, `a-1`, `18c` (true) and `stop`, `round`, `default`, `12`, `Beta`, `-a`, `a_b` and the empty word (false);
  `roadmapPath` and `isRoadmapFile` for the default file, a valid named file, `openspec/roadmaps/Beta.md`,
  `openspec/roadmaps/x/y.md` and `openspec/roadmaps/a.txt`; `isRoundLabel` for `2`, `18c`, `2.1-b` (true) and `2/3`, `é`, `-a`, the empty word (false);
  `roundLabelOf` for `Round 18c: x`, `round 2: x`, `Round 2.1-b: x`,
  `Round 2` (no colon: null), `Round 2/3: x` (null), `Round é: x` (null) and `Notes` (null); `afterIdOf` and `afterRoadmapOf` for `x`, `default/x`,
  `alpha/x`; `parseRoadmap` keeps `alpha/x` in `after`, drops `Beta/x`, keeps an unclosed `(after: a` as
  text with no dependency; `listRoadmaps` order (`default` first, then by code point), an invalid name,
  an unreadable file, an empty file (no round), no folder, no default file; `listRoadmapsAt` at a rev with
  and without the folder; `readRoadmap(root)` unchanged and `readRoadmap(root, 'alpha')`; `crossProblems`
  for a duplicate (both roadmaps name the other), `after-roadmap`, `after-missing`, a bare id resolved in
  another roadmap (no problem) and a clean set; `roadmapOfId`; `roadmapRunOf` for
  `devkit-roadmap: alpha 2`, `alpha round 2 3`, `round 18c 1`, `round 2.1-b 1`, `alpha stop` (with `roadmap` and `round`),
  the newest command naming the default run after an `alpha` run, `stop 2`, `default 2` and `Beta 2` (no
  run), and `devkit-roadmap: 2` returning exactly `{ command, stopping }` (guard of today, passes on the
  base); `roadmapReport` with a qualified `after:` waiting on the bare id. Done when the run saved to
  `proof/red-2.txt` fails only on the new cases and `node scripts/test-suite.mjs --own-files` refuses no
  map entry.
- [x] 2.2 Implement D-1's exports in `plugins/openspec/hooks/guard.mjs`; done when 2.1's reader cases pass.
- [x] 2.3 Implement D-2 in `parseRoadmap` (`guard.mjs:1754`) and `afterIdOf` in `roadmapReport`
  (`guard.mjs:1792`); done when 2.1's parser cases pass and `guard.test.mjs:325-333,1104-1118` pass unchanged.
- [x] 2.4 Implement D-5's reading in `roadmapRunOf` (`guard.mjs:1426`); done when 2.1's run-line cases
  and `roadmap-loop.test.mjs:1165-1199` pass unchanged.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0; AC-2, AC-8,
  AC-9, AC-11, AC-14 (reader and run-line parts).

## 3. A run file and a lock per roadmap, and every reader of it

- [x] 3.1 Add to `roadmap-named.test.mjs` (D-3): `runFilePath(cwd)` and `runFilePath(cwd, 'default')` give
  `roadmap-run.json`, `runFilePath(cwd, 'alpha')` gives `roadmap-run-alpha.json`; `runLockPath` of each;
  `updateRun` on the `alpha` file takes `roadmap-run-alpha.lock` and leaves `roadmap-run.json` and
  `roadmap-run.lock` absent (AC-5), and a held `roadmap-run.lock` does not block it; `runFiles` lists
  `default` and the existing valid named files only; `runFileOfChange` for each record field of D-3 (one
  case each), the record winning over the roadmap file, the roadmap fallback, the default fallback, two run
  files naming the id (`default` first); `entryDecision` claims a ticket minted in `roadmap-run-alpha.json`
  and refuses one recorded nowhere; `sessionNext` and `changeSessionStopDecision` of a change on the `alpha`
  run read and write only that file; `wait`, `reply blocked --param id=<id>` and `session-wait` write the
  change's run; `placeFacts` and `placeChange` with a `run` claim read `places` from the change's run;
  `stateEntries` names the changes of two run files with each one's own facts; `status-line.mjs`
  `coordinates` is true for a session recorded by the `alpha` run and false for none; every write of the
  `alpha` run leaves `roadmap-run.json` byte for byte (AC-4, AC-14). Done when `proof/red-3.txt` fails only
  on the new cases.
- [x] 3.2 Implement D-3 in `plugins/openspec/hooks/run-file.mjs` (`runFilePath`, `runLockPath`, `runFiles`,
  `runFileOfChange`), `readRun` and `emptyRun` untouched; done when 3.1's run-file cases pass.
- [x] 3.3 Move `updateRun`'s lock to `runLockPath` (`roadmap-loop.mjs:742-745`) and switch the change-keyed
  callers of `roadmap-loop.mjs` (`sessionNext`, `changeSessionStopDecision`, `entryDecision`, `replyCmd`,
  `waitCmd`, `sessionWaitCmd`) to `runFileOfChange`; done when 3.1's cases for them pass.
- [x] 3.4 Switch `change-loop.mjs` `placeFacts` (`:1717`), `placeChange` (`:2593`) and `stateEntries`
  (`:2120-2151`, with `afterIdOf` at `:2147`) and `status-line.mjs` `coordinates` (`:137-140`) as D-3 says; then run
  `git grep -n "runFilePath(" -- 'plugins/**/*.mjs' ':!*.test.mjs'` and check that every caller is one D-3
  lists with the form D-3 gives it (the callers that take the run's roadmap are switched in phases 4 and 5). Done when 3.1
  passes and the grep shows no other caller.
- [x] 3.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0; AC-4, AC-5,
  AC-14 (run-file parts).

## 4. The command, the round run, the blocked lines and the shared pool (`roadmap-loop.mjs`)

- [x] 4.1 Add to `roadmap-named.test.mjs`: `parseRoadmapArgs` (D-4) for every row of its rules with
  `named` empty and with `{ alpha }` (`many`, `roadmap roadmap`, `2 3`, `stop`, `Roadmap 3`, `default 2`,
  `alpha`, `alpha round 2 3`, `round 18C`, `alpha round`, `alpha round 2/3`, `alpha stop`, `Alpha`, `nosuch`); `run`
  replies: `nosuch` lists `default` and `alpha` and writes no file (AC-10), `alpha round 9` lists `alpha`'s
  labels and not a `## Round 2/3: x` round of it, `alpha round 2/3` gives `roadmap-invalid` and writes no file, a roadmap with no label gives `roadmap-round-none`, `roadmap many` in a project with no named
  roadmap gives today's `roadmap-invalid` (AC-14); a default run's run line, JSON and run file are byte
  for byte those of the same project before this change, held as constants (AC-14); `run` of `alpha` starts
  only `alpha`'s ready line and a default run only the default's (AC-1); `alpha round 2 3` starts three of
  four ready lines of round 2 and `alpha 2` two lines of the whole roadmap (AC-3); `alpha stop` with both runs
  under way leaves `roadmap-run.json` byte for byte (AC-4); the run lines of D-5; `next`, `check` and `hold`
  with `--roadmap`/`--round`, a usage error for an unknown roadmap or label, the refusal of D-6 when the
  session's record names `alpha` and the flag is absent, and no refusal when it names the default run or
  none; `checkPrompt` with and without the flags; the round run of D-7 (another round never started, a
  dependency outside the round waits then starts, the round done ends the run, a round of the default
  roadmap) (AC-2); the `unresolved` class of D-8 for `after: default/x` waiting then starting, `beta/x`
  with no `beta`, `beta/x` not listed, a duplicate on both runs, an open change of a duplicate id kept open,
  its event line once and its `stuck` reply (AC-8, AC-9); the pool of D-9: both runs held by a load above
  the limit, a listed machine with 2 places filled by at most 2 changes of two roadmaps through
  `placeChange`, the fewest-open choice counting the other roadmap's claims, the wake counting every run,
  and each `<n>` capping its own run (AC-6). Done when `proof/red-4.txt` fails only on the new cases.
- [x] 4.2 Add D-11's keys to `MESSAGES` in `plugins/openspec/hooks/change-loop.mjs` (both languages) and
  `done` to `SAMPLE` in `plugins/openspec/hooks/change-loop-next.test.mjs` (where the base's split moved
  `change-loop.test.mjs`'s table test; the table's **changed** row: invariant "every key renders whole in
  both languages", layer the message table, suite change-loop-next); done when that table test passes with
  the new keys.
- [x] 4.3 Implement D-4 (`parseRoadmapArgs`, `runCmd`'s reply order, `runFilePath(start, roadmap)` in
  `runCmd` and `decide`); `parseRunInput` and `compozyStartCmd` untouched; done when 4.1's command cases pass
  and `roadmap-loop.test.mjs:756-772` and `roadmap-loop-followups.test.mjs:379-405` pass unchanged.
- [x] 4.4 Implement D-5's printing in `decisionText` and D-6 in `nextCmd`, `recordFlags`, `checkCmd`,
  `holdCmd` and `checkPrompt`; done when 4.1's flag and prompt cases pass and the default `checkPrompt`
  tests pass unchanged.
- [x] 4.5 Implement D-7 and D-8 in `collectRoadmap`, `classifyLines` (`afterIdOf` at `:203-206`), the
  `waitsFor` of `:907-908`, `sessionFacts` (`:1177-1182`) and `decideRoadmap`'s events and `stuck` reply; done
  when 4.1's round and unresolved cases pass.
- [x] 4.6 Implement D-9 in `collectRoadmap` (claims of every roadmap's ids, `otherOpen`) and
  `decideRoadmap`'s `counts`; done when 4.1's pool cases pass.
- [x] 4.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0; AC-1, AC-2,
  AC-3, AC-4, AC-6, AC-8, AC-9, AC-10, AC-14.

## 5. The locks and the status board

- [x] 5.1 Add to `roadmap-named.test.mjs`: through `guard.mjs stop` with a transcript holding
  `/devkit roadmap alpha` and its line, the stop is refused once for an `alpha` change with a ready stage
  and the reason names `--roadmap alpha`; a session of the default run is let through while only `alpha`
  has work ready; an `alpha round 2` session is let through while only round 3 could start; a hand-off of the
  `alpha` session for a change of the default roadmap is refused as not open, and one for an `alpha` change
  is recorded in flight in `roadmap-run-alpha.json`; the subagent stop clears it there (AC-11, D-10).
  `/devkit status` (D-12): with the default roadmap (12 of 40 done) and `alpha` (0 of 3) the first lines are
  the header, `default`, `alpha`, then today's board; `Beta.md` listed invalid after them; no default file
  lists `alpha` and then today's no-roadmap board; with no named file the output equals today's, held as a
  constant (AC-7, AC-14). Done when `proof/red-5.txt` fails only on the new cases.
- [x] 5.2 Implement D-10 in `roadmapStopDecision`, `roadmapAgentDecision`, `roadmapSubagentStopDecision`,
  `strictRunFile` and `openOnRoadmap`; done when 5.1's lock cases pass.
- [x] 5.3 Implement D-12 in `statusCmd` and `boardOf`; done when 5.1's status cases and
  the status tests of `roadmap-loop-upfront-board.test.mjs` and `roadmap-loop-upfront-check.test.mjs` (split from `roadmap-loop-upfront.test.mjs:435-561`) pass unchanged.
- [x] 5.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0; AC-7, AC-11,
  AC-14.

## 6. The readers that tick or count an item done

- [x] 6.1 Add to `roadmap-named.test.mjs`: `deliver-check.mjs <id>` answers `tick-roadmap` with
  `next.file` `openspec/roadmaps/alpha.md` and the line, with `next.file` `openspec/roadmap.md` for a default
  line, nothing for a ticked line or an unlisted change (AC-12); `unnamedFiles` lets
  `openspec/roadmaps/alpha.md` pass and names `openspec/roadmaps/Beta.md`; the train check passes a join
  resolution in `openspec/roadmaps/alpha.md` and fails one in `openspec/roadmaps/Beta.md`, naming it
  (through the fixtures of `delivery-train-fixtures.mjs`); `conduct-check`'s ticks read a tick in a named
  roadmap at a rev, and `dependencyStep` waits on `default/x` until `x` is ticked (AC-8); a `/devkit project`
  slice's `rounds --write` in a project holding `openspec/roadmaps/alpha.md` appends to
  `openspec/roadmap.md` only, leaving `alpha.md` byte for byte (AC-13, passes on the base as a guard; this
  case lives in `plugins/openspec/hooks/project-loop-rounds.test.mjs`, beside the other `rounds --write`
  tests, where the base's split moved them from `project-loop.test.mjs`). Done
  when `proof/red-6.txt` fails only on the new cases.
- [x] 6.2 Implement D-13 in `plugins/openspec/hooks/deliver-check.mjs` (`roadmapFacts`, the `tick-roadmap`
  step, `isArchiveRecord`, the train's `allowed` and its message); done when 6.1's delivery cases and
  the `tick-roadmap` tests of `deliver-check-archive-phase.test.mjs` (split from `deliver-check-archive.test.mjs:580-598,880`) pass.
- [x] 6.3 Implement D-13 in `plugins/openspec/hooks/conduct-check.mjs` (`tickedAt`, the round mode's
  `ticked`, `afterIdOf` in `dependencyStep` and the audit); done when 6.1's conduct cases and
  `conduct-check-release.test.mjs`, `conduct-check-rows.test.mjs` and `conduct-check-sessions.test.mjs` (split from `conduct-check.test.mjs`) pass.
- [x] 6.4 Edit the `tick-roadmap` and `open-archive-pr` rows of `plugins/openspec/skills/ship-change/SKILL.md`
  and the archive guidance line of `openspec/config.yaml:75` and
  `plugins/openspec/skills/devkit/templates/config.yaml:69` as D-13 says, after grepping
  `deliver-check-cli.test.mjs:608`, `guard.test.mjs:1573`, `setup-block.test.mjs` and
  `github-setup.test.mjs:345` for an assertion on that line (none is expected; one found is a row of the
  test table and stops the task for a plan revision); add to `guard.test.mjs` a pin of both rows and of both
  guidance lines. Done when those tests pass and `change-loop-compozy.test.mjs:1649-1652` still finds both rows.
- [x] 6.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exit 0; AC-8, AC-12,
  AC-13.

## 7. Documentation, the skill and the record's line

- [x] 7.1 Edit `plugins/openspec/skills/devkit/SKILL.md` as D-14 says (description, `argument-hint`, the
  Roadmap section with the order of the words, the flags of every call after `run`, the three new replies,
  the run-line sentence kept word for word plus the new one, the Status section); edit the hint pin at
  `guard.test.mjs:2034` (the table's **changed** row: invariant "the hint lists each verb's arguments",
  layer skill text, suite guard) and add pins of the Roadmap section's flags and replies there. Done when
  `guard.test.mjs` and `roadmap-loop-followups.test.mjs:90` pass.
- [x] 7.2 Edit `docs/openspec-flow.md` (the roadmap section, `P11`, `P13`, the file check, the step table)
  and `plugins/openspec/README.md:31` as D-14 says, keeping every heading and paragraph opening a test finds;
  add a pin of the named-roadmap paragraph to `guard.test.mjs`. Done when `guard.test.mjs`,
  `roadmap-loop-followups.test.mjs` and `python3 scripts/check.py` pass.
- [x] 7.3 Append `ADR [multi-roadmaps]`'s entry (D-14's text) before the closing `)` of the `ADRs:` line of
  `openspec/config.yaml`, after grepping the tests of design.md's table for that line; add a pin of the entry
  to `guard.test.mjs`. Done when `release-note.test.mjs` and every `ADRs:` test of the table pass.
- [x] 7.4 Run `python3 scripts/gen-catalog.py` and commit `docs/catalog.md`; done when
  `python3 scripts/gen-catalog.py --check` exits 0.
- [x] 7.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check`
  exit 0; AC-7, AC-11, AC-12 (documented parts).

## 8. Validation

- [x] 8.1 Conductor: real-run proof in a scratch repository under `$TMPDIR` (a clone with `origin`, the
  default roadmap and `openspec/roadmaps/alpha.md` with two rounds, `openspec/roadmaps/Beta.md`), with the
  worktree's `node plugins/openspec/hooks/roadmap-loop.mjs` and `guard.mjs`. Cases, each printed with its
  command: `run` of `roadmap 2` in a copy without `openspec/roadmaps/` (the run line, the JSON, the file,
  compared with the base's output on the same copy run with the base's script: AC-14); `run` of `roadmap
  alpha`, `roadmap alpha round 2 3`, `roadmap nosuch`, `roadmap alpha round 9`; `roadmap alpha stop` while a
  default run is under way, with `shasum` of `roadmap-run.json` before and after (AC-4); `ls` of
  `<git-common-dir>/devkit/` and `git status --short` (AC-5); `status` (AC-7); `guard.mjs stop` with a
  transcript of an `alpha` session and of a default session (AC-11), timed (R-7). Save to
  `openspec/changes/multi-roadmaps/proof/real-run.txt`. Done when every case's output is in the file and
  matches the spec scenario it names.
- [x] 8.2 Conductor: one live host run. Probe the `claude -p` login with one short run; then, in a fresh
  scratch project set up for devkit, run `claude -p --plugin-dir <worktree>/plugins/core --plugin-dir
  <worktree>/plugins/openspec` with `/devkit roadmap alpha`, then with `/devkit status`; save both replies,
  the `devkit-roadmap: alpha 1` line found in the session's transcript and `ls` of the run folder to
  `openspec/changes/multi-roadmaps/proof/live-session.txt` (AC-5, AC-7). Done when the file holds them.
- [x] 8.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate . && openspec validate multi-roadmaps --strict`
  exit 0; every AC.

## Workflow follow-up

- After the merge: propose, in the retro, a roadmap item for the train's tick resolution of named roadmap
  files (proposal, Non-goals; design R-4).
- After the merge: propose, in the retro, a roadmap item for the status board to name the roadmap that
  holds an open change (the live run of 8.2 listed `a1`, started by the `alpha` run, under "Outside the
  roadmap"; `proof/live-session.txt`).
- After the merge: propose, in the retro, a roadmap item to decide whether `roadmap-named.test.mjs` joins
  the `direct` tier of `scripts/test-map.json` (ADR 0037 decision 5); the base's map pins that tier's
  contents, so this change left it as the base has it.
- Archive the change after the review bench and the delivery; the tick of `multi-roadmaps` lands in
  `openspec/roadmap.md`.
