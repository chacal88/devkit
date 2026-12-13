<!-- devkit-stage tasks result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Tasks

Change: `session-titles-show-stage` · Date: 2026-12-12 · Owner: the coordinator, for the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [design.md](design.md), [requirements.md](requirements.md), [decisions.md](decisions.md),
[release.md](release.md)). Plan base: the branch at `24de934c` (`main` at `5728575d`). Script: `devkit-lite`.
D-n, T-n, E-n, R-n and M-n are the ids of `design.md`. Revised after review round 1 at `e0588342`: phase 4
and the rows of the test table it adds; phases 1 to 3 are done and stay ticked.

The plan files, this `tasks.md` included, are not edited after the plan approval but for ticks: each task's
box is ticked in `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make
the approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

## Working rules

- Work only in this change's own worktree, on branch `session-titles-show-stage`, with absolute paths. The
  implementer makes no design choice: every function, key, sentence and expected title is fixed in
  `design.md` and in the deltas under `specs/`; a case they do not settle stops the task and goes to the
  coordinator.
- Edited outside this change's folder: `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`,
  `plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md`, the five records of D-12 (Notes and
  header lines only), and the eight test files `change-loop-remote-state-budget.test.mjs`,
  `delivery-train-boarding.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop-remote-worker.test.mjs`,
  `roadmap-loop-sessions.test.mjs`, `roadmap-loop-upfront-board.test.mjs`, `roadmap-overlaps.test.mjs`,
  `roadmap-loop-followups.test.mjs` (all under `plugins/openspec/hooks/`), and in phase 4 also
  `change-loop-declared-ends.test.mjs` and
  `change-loop-next.test.mjs` (only the folder its two reply tests run from, design.md E-15). No test file is created or moved, so `scripts/test-map.json` is not
  edited. In phase 4, `decide`, `moveFlow`, `runGate`, `nextAction` and the `MESSAGES` table of
  `change-loop.mjs` are not edited (another change edits the first three and the table). The record `docs/adr/0059-session-titles-show-stage.md` is the
  adr-author's, written before the approval; no task edits it.
- No task bumps a version, edits a `CHANGELOG.md` line, a pack manifest or a CI pin, or numbers an ADR:
  `release.md` carries the release (ADR 0034). The `train head` row before the pull request (ADR 0046) is
  the pr-verifier's.
- A task whose check runs a test file starts with `Conductor:`: the conducting session runs it, never the
  implementer, and only once the coordinator gives the machine's slot (while
  `/var/tmp/devkit-suite/whole-suite.lock` exists, nothing runs). It runs the files through
  `node scripts/test-suite.mjs ...`, never bare `node --test`, never the whole suite, with
  `env TMPDIR=/var/tmp/ds` before the command (after `mkdir -p /var/tmp/ds`) and `--concurrency=3` right
  after `scripts/test-suite.mjs`, as a background command of the tool, never with a shell `&`. The commands
  below are written without the prefix and the flag; the `evidence.md` row keeps the command as written
  here and names both in its result column.
- Every new test's name starts `session-titles T<n>` with the `T<n>` of `design.md`'s test table; each
  checks only what its row says. No test, fixture or proof file holds this machine's name or any real
  hostname: tests write `box-a`, `box-b` or compare with `thisMachine()` (D-5); the existing fixture name
  `avel` of `change-loop-remote-worker.test.mjs` is kept as it is.
- A file saved under `openspec/changes/session-titles-show-stage/proof/` keeps the extracted lines only:
  its first line `# <command> at <git rev-parse HEAD>`, then the failing tests' names, the `selected`
  lines and the `suite:` line, as the task says, and its last line `# exit <code>`; never the raw log or a
  transcript, every home path written `$HOME` and this machine's name written `<this-machine>`.

## Test table

One row per variant of each acceptance criterion; `design.md`'s test table says what each test asserts.

| AC | Variant | Covered by |
|---|---|---|
| AC-1 | the form `<mark> <machine> · <stage> · <id>` | T1, T10 |
| AC-1 | each of the seven stage words, en and pt-BR | T2 (asserts each word in each language) |
| AC-1 | a stage of no group | T2 |
| AC-1 | the call's language through `next` | T11 |
| AC-1 | the start title of an item's session | T16 |
| AC-2 | 🏃 working, checks, merge, silent GitHub | T3 (row M6, asserts each) |
| AC-2 | 💤 place, load, dependency, ready, blocked no-place | T3 (row M3, asserts each), T23 (held), E-3 |
| AC-2 | 🙋 question, approval, budget, pause, red gate, owner merge, draft, hold | T3 (row M4, asserts each), T10 |
| AC-2 | 🚂 boarded and on a train, with `#<n>` | T3 (row M2), T5, T13 |
| AC-2 | 🏁 merged (retro, tag, archive branch) and archived | T3 (rows M1, M5), T6, T10 |
| AC-2 | the order of the marks | T4 |
| AC-2 | no `#` off the train marks | T5 |
| AC-3 | key with its prefixed id, key once | T7, T14 |
| AC-3 | an underscore key | T7 |
| AC-3 | an id that is the prefix alone | T7 |
| AC-3 | an id not starting with the prefix | T7 |
| AC-4 | a long id cut at its end | T8 |
| AC-4 | exactly 59 and 60 code points | T8 |
| AC-4 | with a key and with `#<n>` | T8 |
| AC-4 | a long machine name, no trailing separator | T8 |
| AC-5 | a change claimed here | T12, T10 (no claim: `thisMachine()`) |
| AC-5 | a change placed on another machine (the `machines` name) | T12, E-3 |
| AC-5 | an unreadable claim | T12 |
| AC-6 | the lone `/devkit change` session renames itself, once per title | T25 (S-1), R1 |
| AC-6 | an item session renames itself, known by its claim and order (its UUID) while its record is under its `local_` id | T25 (S-2), T18 (both id forms); real run only at the next roadmap round |
| AC-6 | silent when the tool is absent | T25, R3 |
| AC-6 | silent when refused or erring | T25 (S-1's words); a refusal is not provoked here (it needs a hand-set title and a person's answer) |
| AC-6 | no other session renames itself | T25 (tick, train, CompozyOS, project parts), T18 (a claim with no order, as a tick holds; a session without the claim), E-11 |
| AC-6 | the run's session is never renamed by its own renames | T22 (by construction, D-10) |
| AC-7 | an item with no order and no hold | T19 (`a`) |
| AC-7 | an archived item | T19 (`c`) |
| AC-7 | a skipped item | T19 (`s`) |
| AC-7 | an item held for GitHub | T19 (`g`) |
| AC-7 | a boarded item | T19 (`b`), T13 (the title `next` gives it) |
| AC-7 | recorded before printed, given once | T19, T24, R2 |
| AC-7 | an item a train left red | T19 (`r`) |
| AC-7 | an item whose live check is red | T19 (`l`) |
| AC-7 | no rename for every other item (each hold of D-10 row 4, with and without an order; row 3 already shown) and for task runs | T20 (asserts each of the sixteen hold cases, the shown row-3 case and the four other branches) |
| AC-7 | a turn that records a delegated gate | T22 |
| AC-7 | the end turn | T21 |
| AC-7 | a rename with a `local_` id carried out | R2 |
| AC-7 | idle sessions renamed in a live run (boarded, train merge, archive) | the next roadmap round only |
| AC-2 | 🙋 on each end a `/devkit change` session declares (`waiting-pause`, `waiting-owner-decision`, `waiting-pr-decision`, `blocked` for a red gate and for a hold), en and pt-BR; the stop still allowed; no title for a change with no folder | T34 (asserts each), R4 |
| AC-2 | the end of an item's drive: `owner-wait` 🙋, `request` 🙋, a delegated `request` 💤, `roadmap-loop.mjs reply blocked` 🙋; none with no order, a lost session or the same title | T35 (asserts each) |
| AC-2 | an item's end through `change-loop.mjs reply` (`base-conflict`): 🙋 recorded and printed once; a change that is no item with a session prints it and records nothing | T36 (asserts each) |
| AC-2 | the title of a `helper-next` end (🙋) and of a `helper-next` hold (💤) | T27, T28 |
| AC-2 | `#<n>` through `next` on the train and waiting for it | T30 (asserts each) |
| AC-2 | 🏁 through `next` on the archive branch | T31 |
| AC-3 | the key on an archived item's rename, none without a key | T33 (asserts each) |
| AC-6 | the item's session sets each title printed for it, with no comparison of its own | T25 (S-2 of round 1) |
| AC-6 | the run's, a tick's and the train's sessions and a CompozyOS run never set their own title | T25 (S-1 of round 1) |
| AC-2 | a drive the stopping run ends, on each of `helper-next`'s two stopping branches: 💤 for the item's own session, none for another | T37, T38 (each asserts both sides) |
| AC-7 | an ordered item with no hold and no live claim gets no rename | T29 |
| AC-7 | the same title recorded again for another session | T32 |
| AC-8 | `state.title` unchanged in `next` | T10, E-1, E-2, E-3, T23 |
| AC-8 | the board, the state command, the status line, the panels | their tests, unedited, selected by gate 3.10 (`design.md`, "Existing tests the design alters", last paragraph) |

## 1. The title helpers and the change loop (phase 1)

- [x] 1.1 Tests first: T1 to T12 and T14 into `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, after the test `change-state AC-7 next: every action carries its state and its sessionTitle is the state's title`, and T13 into `plugins/openspec/hooks/delivery-train-boarding.test.mjs`, after the test `delivery-train AC-2: a change approved at its head is boarded ...`, reading `sessionTitleOf`, `stageWordOf`, `titleMarkOf`, `withMark`, `changeSessionTitle`, `TITLE_MARK` and `thisMachine` through the namespace import `changeLoopModule` (a new line `import * as changeLoopModule from './change-loop.mjs';` in `delivery-train-boarding.test.mjs`), never a named import, so that the red run fails only the new tests. Check: `grep -c "^test('session-titles T" plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` prints 13 and the same on `delivery-train-boarding.test.mjs` prints 1 (AC-1 to AC-5, AC-8).
- [x] 1.2 Conductor: the red run of 1.1, under the slot: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs`. Check: it exits 1 and its failing tests are exactly the 14 `session-titles T` tests. Saved as `proof/red-phase-1.txt` (the first line, the failing test or file names, the `suite:` line, `# exit 1`).
- [x] 1.3 The helpers of D-1 and D-4 in `plugins/openspec/hooks/change-loop.mjs#sessionTitleOf`, `#stageWordOf`, `#titleMarkOf`, `#withMark`, `#changeSessionTitle`, `#claimMachineOf`, with `TITLE_MARK`, `TITLE_SEPARATOR` and `TITLE_MAX`, right after `#sessionTitle`, which is not edited. Check: `node -e "import('./plugins/openspec/hooks/change-loop.mjs').then(m=>console.log(m.sessionTitleOf({mark:m.TITLE_MARK.working,machine:'box-a',stage:'proposal',id:'feat',lang:'en'})))"` prints `🏃 box-a · plan · feat` (AC-1).
- [x] 1.4 The seven keys of D-3 in `plugins/openspec/hooks/change-loop.mjs#MESSAGES`, en and pt-BR, after the `what.*` keys of each table: `title-stage.request`, `title-stage.plan`, `title-stage.build`, `title-stage.tests`, `title-stage.review`, `title-stage.delivery`, `title-stage.archiving`; no other key edited. Check: `git diff -U0 -- plugins/openspec/hooks/change-loop.mjs | grep -c "^+ *'title-stage\."` prints 14 and `git diff -U0 -- plugins/openspec/hooks/change-loop.mjs | grep -c "^- *'"` prints 0 (AC-1).
- [x] 1.5 D-2 in `plugins/openspec/hooks/change-loop.mjs#nextAction`: the task read moved above the title, `sessionTitle` from `#changeSessionTitle`; and `'titles'` added to `#OUTLIVES` after `'wakes'` (D-6). Check: `grep -n "action.sessionTitle = action.state.title" plugins/openspec/hooks/change-loop.mjs` prints nothing (AC-1, AC-5, AC-8).
- [x] 1.6 E-1 in `plugins/openspec/hooks/change-loop-compozy.test.mjs`, E-2 in `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs`, E-3 in `plugins/openspec/hooks/change-loop-remote-worker.test.mjs`, each as D's table says. Check: `grep -c "assert.equal(action.sessionTitle, action.state.title" plugins/openspec/hooks/change-loop-compozy.test.mjs` prints 0, `grep -c "sessionTitle is the state's title" plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` prints 0 and `grep -c "a.sessionTitle, '⏳ mine'" plugins/openspec/hooks/change-loop-remote-worker.test.mjs` prints 0; none of the three texts is in a `session-titles T` test (AC-8).
- [x] 1.7 Gate: `node scripts/test-suite.mjs --own-files --direct` green, under the slot as the working rules say: the phase 1 gate. Saved as `proof/gate-phase-1.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md`.
- [x] 1.8 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0; its own `pass` row in `evidence.md`.

## 2. The run file and the roadmap loop (phase 2)

- [x] 2.1 Tests first: T15 to T24 into `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, after its last `sessions T-` test of the `conduct` command, with the fixtures it has (`itemsRoot`, `conduct`, `conducted`, `cmd`), reading `giveTitle` and `renamesDue` through its namespace import `RUN_FILE` and the helpers of 1.3 through a new line `import * as changeLoopModule from './change-loop.mjs';`, never a named import; and the edits E-4 (same file), E-5 (`roadmap-loop-upfront-board.test.mjs`), E-6 (`roadmap-overlaps.test.mjs`), E-7, E-8 and E-9 (`roadmap-loop-followups.test.mjs`). Check: `grep -c "^test('session-titles T" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 10 and `grep -c "'titles'" plugins/openspec/hooks/roadmap-overlaps.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs` prints at least 1 for each file (AC-6, AC-7).
- [x] 2.2 Conductor: the red run of 2.1, under the slot: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs plugins/openspec/hooks/roadmap-overlaps.test.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs`. Check: it exits 1, and every failing test is one of the 10 `session-titles T` tests or one of the tests E-4, E-5, E-6, E-7, E-8 and E-9 edit (E-9's fails until the ADR 0013 Note of 2.7 lands, and is expected to). Saved as `proof/red-phase-2.txt` (the first line, the failing test or file names, the `suite:` line, `# exit 1`).
- [x] 2.3 D-6 in `plugins/openspec/hooks/run-file.mjs#emptyRun`, `#readSessions`, `#giveTitle`, `#renamesDue`. Check: `node -e "import('./plugins/openspec/hooks/run-file.mjs').then(m=>console.log(JSON.stringify(m.emptyRun().titles)))"` prints `{}` (AC-7).
- [x] 2.4 D-7 and D-8 in `plugins/openspec/hooks/roadmap-loop.mjs#waitingTitleOf`, `#startInputOf`, `#startedCmd`, `#sessionDecide`. Check: `grep -c 'devkit: \${id}' plugins/openspec/hooks/roadmap-loop.mjs` prints 2 (the `summary` of the order and wake messages, no session title) and `grep -c "sessionTitle: state.title" plugins/openspec/hooks/roadmap-loop.mjs` prints 0 (AC-1, AC-2, AC-7).
- [x] 2.5 D-9 in `plugins/openspec/hooks/roadmap-loop.mjs#helperNext` and `#titledForItem`: the item's own session known by its live claim and its order, read before any branch releases the claim, the record kept under `run.items[id].session`; `#helperEnd` is not edited. Check: `git diff -U0 -- plugins/openspec/hooks/roadmap-loop.mjs | grep -c "^[-+].*function helperEnd"` prints 0, and `git diff -U0 -- plugins/openspec/hooks/roadmap-loop.mjs | grep "run.claims\[id\]?.session === session" | grep -c "liveClaim(run.claims\[id\]"` prints at least 1 (AC-6, AC-7).
- [x] 2.6 D-10 in `plugins/openspec/hooks/roadmap-loop.mjs#conductCmd`: the memoized `actionOf` shared with the sweep's `waiting`, `titleOf` by hold first and order second (its six rows, row 3 the two holds written outside the item's drive), the recorded `rename` actions right after `sweepAndDelegate` and before the delegated action and the end; no comparison with `--session`. Check: `grep -c "kind: 'rename'" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 (AC-7).
- [x] 2.7 D-12's Note and `- Amended by` line in `docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md`, word for word, the Note right after the line that begins `Note (roadmap-run-preopens-sessions,` with a blank line between: the run-file field test (E-9) reads it. Check: `grep -c "^Note (session-titles-show-stage, 2026-12-12): .*adds the field \`titles\` to each roadmap's run file, and removes none\.$" docs/adr/0013-the-roadmap-coordinator-is-the-owners-session.md` prints 1 and `git diff -- docs/adr | grep -c "^-[^-]"` prints 0 (AC-7).
- [x] 2.8 Gate: `node scripts/test-suite.mjs --own-files --direct` green, under the slot as the working rules say: the phase 2 gate. Saved as `proof/gate-phase-2.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md`.
- [x] 2.9 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0; its own `pass` row in `evidence.md`.

## 3. The skill, the documents, the real runs and the evidence gate (phase 3)

- [x] 3.1 Tests first: T25 and T26 into `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, after T24, reading the skill's parts as its T-27 tests do. Check: `grep -c "^test('session-titles T2[56]" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 2 (AC-6, AC-7, AC-8).
- [x] 3.2 Conductor: the red run of 3.1, under the slot: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`. Check: it exits 1 and its failing tests are exactly T25 and T26. Saved as `proof/red-phase-3.txt` (the first line, the two names, the `suite:` line, `# exit 1`).
- [x] 3.3 D-11 in `plugins/openspec/skills/devkit/SKILL.md`: S-1, S-2 and S-3 word for word, no heading added. Check: `grep -o "set_session_title" plugins/openspec/skills/devkit/SKILL.md | wc -l` prints 4 (S-1 twice, S-2 none, S-3 twice) and `grep -c "nor names them" plugins/openspec/skills/devkit/SKILL.md` prints 0 (AC-6).
- [x] 3.4 D-12 in `docs/openspec-flow.md` (the two paragraphs) and in `docs/adr/0014-each-roadmap-change-runs-in-a-session-of-its-own.md`, `docs/adr/0017-a-change-state-is-derived-in-one-place.md`, `docs/adr/0020-a-change-can-run-on-another-machine.md`, `docs/adr/0054-roadmap-run-preopens-sessions.md` (one Note and one `- Amended by` line each, word for word; ADR 0013's landed in 2.7). Check: `grep -l "Note (session-titles-show-stage, 2026-12-12)" docs/adr/*.md | wc -l` prints 5 and `git diff -- docs/adr | grep -c "^-[^-]"` prints 0 (no line of an accepted record removed) (AC-6, AC-7, AC-8).
- [x] 3.5 Conductor: R0, the scratch project of `design.md`, outside the repository under `/var/tmp`, with the change `feat` at its proposal. Check: `node <worktree>/plugins/openspec/hooks/change-loop.mjs next --change feat --lang en` run there prints an action whose `sessionTitle` starts `🏃 ` and holds `· plan · feat`. No proof file (R1 to R3 record it).
- [x] 3.6 Conductor: R1 in the conducting session in the app, as `design.md` says: one `set_session_title` with `self` for the first `sessionTitle`, none for the same title on the second `next`, then the title set back. Check: the host's answer to the first call is a success and the session's title in the app's list (`mcp__ccd_session_mgmt__list_sessions` or `get_session`) equals the `sessionTitle` until it is set back. Saved as `proof/r1-self-rename.txt` (each `sessionTitle`, each call's input and the host's answer, `# exit 0`) (AC-6).
- [x] 3.7 Conductor: R2 in the conducting session, as `design.md` says: `roadmap-loop.mjs conduct` on the scratch items run (item `x` with no order and no hold) prints one `rename` to the session's own `local_` id; the call with it; a second `conduct` prints no `rename`; the title set back. Check: the first output's actions hold exactly one `rename`, the run file's `titles.x` holds its title before the call, the host's answer is a success, and the second output's action kinds hold no `rename`. Saved as `proof/r2-conduct-rename.txt` (the two outputs' action kinds and the `rename` action, the call and its answer, `# exit 0`). If the session's own id cannot be read, the file says so and AC-7's real proof is named for the next round in `evidence.md` (AC-7).
- [x] 3.8 Conductor: R3, `claude -p` in the scratch project (the binary by path under the Node bin folder, `CLAUDE_CONFIG_DIR=$HOME/.claude-ultra`, this worktree's packs with `--plugin-dir`, `--output-format stream-json --verbose`), one short probe run first, then `/devkit change feat` at its grill. Check: the stream's tool calls hold no `mcp__ccd_session_mgmt__set_session_title`, and the last assistant message holds no word `title` nor `título`. Saved as `proof/r3-tool-absent.txt` (the tool-call names, the count of `set_session_title` calls `0`, the last message's first 200 characters, `# exit 0`); the scratch project removed after it (AC-6).
- [x] 3.9 Conductor: right before the evidence gate, merge `origin/main` when it moved since the plan base, correcting `proposal.md`, `design.md` and `tasks.md` in the same commit when the merge supersedes a claim they make (a moved function, a renamed key, the sibling `board-next-tick-wording`'s edits of the message table); then run 1.7 and 2.8 again only when the merge touched one of the three hooks. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 3.10 Gate: `node scripts/test-suite.mjs --own-files` green, under the slot as the working rules say, after 3.9: the evidence gate. Saved as `proof/gate-own-files.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md`, made again after any later merge of the base (AC-1 to AC-8).
- [x] 3.11 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 3.9; its own `pass` row in `evidence.md`.
- [x] 3.12 Gate: `claude plugin validate .` exits 0, after 3.9; its own `pass` row in `evidence.md`.
- [x] 3.13 Conductor: the public-repo check, after 3.12. Check: `grep -rlF "$HOME" openspec/changes/session-titles-show-stage/proof/` prints nothing, `grep -rliF "$(hostname -s)" openspec/changes/session-titles-show-stage/proof/` prints nothing, and `git diff origin/main -- plugins docs | grep -ciF "$(hostname -s)"` prints 0.

## 4. Review round 1: the ends' titles, the archived key, the skill's scope (phase 4)

The fixes of `review.md` round 1 (`design.md` D-11 round 1, D-13 to D-16, T27 to T38, E-13 to E-17, the
mutations M-n, R4). Each fix's condition has a test on each side and a named mutation (`design.md`,
"Mutations").

- [x] 4.1 Tests first: T27, T28, T29, T32, T33 and T35 to T38 into `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` after T26; T30 into `plugins/openspec/hooks/delivery-train-boarding.test.mjs` after T13; T31 into `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` after T14; T34 into `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` after the test `blocked-why-held AC-4 ...`; each reading the modules through the namespace imports its file has (`RUN_FILE`, `changeLoopModule`, `CL`), never a named import; and E-13, the constants `TITLE_LOOP` and `TITLE_ITEM` of T25 set to round 1's S-1 and S-2 of `design.md` D-11 word for word. Check: `grep -c "^test('session-titles T" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 21, the same on `delivery-train-boarding.test.mjs` prints 2, on `change-loop-remote-state-budget.test.mjs` prints 14 and on `change-loop-declared-ends.test.mjs` prints 1; `grep -c "never set their own, whatever an action they read carries" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 1 (AC-2, AC-3, AC-6, AC-7).
- [x] 4.2 Conductor: the red run of 4.1, under the slot, before any product edit of this phase: `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs plugins/openspec/hooks/change-loop-declared-ends.test.mjs`. Check: it exits 1, its failing tests are exactly T25, T33 to T38 (the mutations M-25, M-33, M-34, M-35, M-36, M-37 and M-38 are the code as it is), and T27 to T32 pass (they pin code already there; their red proof is 4.8). Saved as `proof/red-phase-4.txt` (the first line, the failing test names, the `suite:` line, `# exit 1`).
- [x] 4.3 D-15 in `plugins/openspec/hooks/run-file.mjs`: `#RUN_LOCK`, `#writeRun` (the body of `updateRun` moved unchanged) and `#itemSessionOf` after `#sessionOfItem`; and in `plugins/openspec/hooks/roadmap-loop.mjs` `#LOCK` set to `RUN_LOCK` and `#updateRun` a wrapper of `writeRun` with `RunFileBusy`, its name and its callers unchanged. Check: `grep -cF "writeFileSync(temporary" plugins/openspec/hooks/roadmap-loop.mjs` prints 0, `grep -c "^export function writeRun" plugins/openspec/hooks/run-file.mjs` prints 1 and `node -e "import('./plugins/openspec/hooks/roadmap-loop.mjs').then(m=>console.log(JSON.stringify(m.LOCK),typeof m.updateRun,typeof m.RunFileBusy))"` prints `{"stepMs":100,"waitMs":3000,"staleMs":60000} function function` (AC-2, AC-6).
- [x] 4.4 D-13, D-14 and D-15 in `plugins/openspec/hooks/change-loop.mjs`: `#markedTitle` after `#withMark`, `#declaredOf` after `#DECLARED`, `#titleLine` after `#loopOutput`, `#declaredTitle` before `#declaredStep` and `#declaredTitleLine` after it, the reply branch of `#declaredStep`, and `export` on `#readRequirements`; `#decide`, `#moveFlow`, `#runGate`, `#nextAction` and `#MESSAGES` not edited. Check: `node -e "import('./plugins/openspec/hooks/change-loop.mjs').then(m=>console.log(m.markedTitle('🏃 box-a · plan · feat',{state:'waiting-for-owner',reason:{code:'waiting-pause'}}),JSON.stringify(m.titleLine(null)),typeof m.readRequirements))"` prints `🙋 box-a · plan · feat "" function`, and `git diff -U0 -- plugins/openspec/hooks/change-loop.mjs | grep -c "^[-+] *'"` prints 0 (no message line edited) (AC-2, AC-3).
- [x] 4.5 D-13 and D-16 in `plugins/openspec/hooks/roadmap-loop.mjs`: `#ownItemSession` before `#helperNext` (D-9's `mine`, moved unchanged) and the two stopping branches of `#helperNext` with the waiting title; `#endTitleForItem` after `#titledForItem`, its condition `itemSessionOf` of `run-file.mjs`, and `#replyCmd` (its record from `declaredOf`, its title line), `#ownerWaitCmd` and `#requestCmd` (their `sessionTitle`). Check: `grep -cF "= endTitleForItem(run, id, " plugins/openspec/hooks/roadmap-loop.mjs` prints 3, `grep -cF "declaredOf(key, params, at)" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 and `grep -cF "params: { ...rest, gate: row.gate }" plugins/openspec/hooks/roadmap-loop.mjs` prints 0, and `grep -cF "= ownItemSession(run, id, session, now)" plugins/openspec/hooks/roadmap-loop.mjs` prints 2 (AC-2, AC-6).
- [x] 4.6 D-14 in `plugins/openspec/hooks/roadmap-loop.mjs#conductCmd`: `keyOf` and row 1 of `titlesOf` with `key: keyOf(id)`, `recordedTask` imported from `./jira-task.mjs` and `readRequirements` from `./change-loop.mjs`. Check: `grep -c "key: keyOf(id)" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 (AC-3, AC-7).
- [x] 4.7 D-11 round 1 in `plugins/openspec/skills/devkit/SKILL.md`: S-1 in place of the round-0 paragraph and S-2 in place of the round-0 last sentence of the `claim` bullet, word for word; nothing else edited. Check: `grep -o "set_session_title" plugins/openspec/skills/devkit/SKILL.md | wc -l` prints 4, `grep -c "The session's title: when an action carries" plugins/openspec/skills/devkit/SKILL.md` prints 0, `grep -c "and only when the title changed\." plugins/openspec/skills/devkit/SKILL.md` prints 0 and `grep -c "never set their own, whatever an action they read carries" plugins/openspec/skills/devkit/SKILL.md` prints 1 (AC-6).
- [x] 4.8 Conductor: the mutation runs of `design.md` "Mutations" whose last column is 4.8 (M-27, M-28, M-29, M-30, M-31, M-32, M-34b, M-35b, M-36b, M-37b, M-37c), under the slot, after 4.3 to 4.7 are committed, one at a time: the one product line edited as the row says, its test file run alone with `node scripts/test-suite.mjs <that test file>`, the edit reverted. Check: each run exits 1 with the row's test among its failing tests, and after the last revert `git status --porcelain -- plugins/openspec/hooks/change-loop.mjs plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/run-file.mjs` prints nothing. Saved as `proof/mutations-phase-4.txt` (per mutation: a line `# M-<n> <the product file> <the test file>`, the failing test names, the `suite:` line, `# exit 1`; then the `git status` line, `# exit 0`). A mutation that leaves its test green stops the task and goes to the coordinator.
- [x] 4.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green, under the slot as the working rules say, after 4.8: the phase 4 gate. Saved as `proof/gate-phase-4.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md`.
- [x] 4.10 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0; its own `pass` row in `evidence.md`.
- [x] 4.11 Conductor: R4 in the conducting session in the app, as `design.md` says, in the scratch project of R0 made again (outside the repository under `/var/tmp`, the change `feat` at its proposal): the reply's last line, one `set_session_title` with `self` and that title, then the title set back; the scratch project removed after it. Check: the reply's first line is `devkit-end: feat waiting-for-owner`, its last line starts `devkit-title: 🙋 ` and ends ` · plan · feat`, and the host's answer to the call is a success. Saved as `proof/r4-reply-title.txt` (the two lines, the call's input and the host's answer, `# exit 0`) (AC-6).
- [x] 4.12 Conductor: right before the evidence gate, merge `origin/main` when it moved since `e0588342`, correcting `proposal.md`, `design.md` and `tasks.md` in the same commit when the merge supersedes a claim they make; then run 4.9 again only when the merge touched `change-loop.mjs`, `roadmap-loop.mjs`, `run-file.mjs` or `SKILL.md`. Check: `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 4.13 Gate: `node scripts/test-suite.mjs --own-files` green, under the slot as the working rules say, after 4.12: the evidence gate of round 1, in place of 3.10's. Saved as `proof/gate-own-files-phase-4.txt` (the first line, the `selected` lines, the `suite:` line, `# exit 0`); its own `pass` row in `evidence.md`, made again after any later merge of the base (AC-1 to AC-8).
- [x] 4.14 Gate: `python3 scripts/check.py` prints `all checks passed` and exits 0, after 4.12; its own `pass` row in `evidence.md`.
- [x] 4.15 Gate: `claude plugin validate .` exits 0, after 4.12; its own `pass` row in `evidence.md`.
- [x] 4.16 Conductor: the public-repo check, after 4.15. Check: `grep -rlF "$HOME" openspec/changes/session-titles-show-stage/proof/` prints nothing, `grep -rliF "$(hostname -s)" openspec/changes/session-titles-show-stage/proof/` prints nothing, and `git diff origin/main -- plugins docs | grep -ciF "$(hostname -s)"` prints 0.

## Workflow follow-up

- The next roadmap round, after this change ships: an item's session renames itself through `helper-next`
  (AC-6, item variant), and the run's session renames an item's session that sat idle while its change was
  boarded, merged by a train and archived (AC-7, live variant); the coordinator records both in that round's
  notes. The same round shows an item's session setting the title an `owner-wait` or a `request` of its drive
  prints (D-13, item variant), and the run's session leaving its own title as it is after step 6's
  `change-loop.mjs next` (S-1, the run's session).
- A shorter label for this machine would need a setting; not in this change (`requirements.md` answer 9).
