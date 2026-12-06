<!-- devkit-stage tasks result=passed attempt=1 commit=3bb055bbc66ad2c1c59f79882f4eccff58d9c0d7 -->
# Tasks

Change: `board-survives-unreadable-line` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md),
[spec delta](specs/roadmap-coordination/spec.md)). Plan base: the branch at `3bb055bb` on `origin/main`
`c9d1feb2`.

One phase. The read, the placing, the message and their tests are one deliverable, and no part has to
be green before another can start. Every check passes on the uncommitted working tree: it compares
with `git diff origin/main` and `git status`, never with a range ending at `HEAD`. Test files run
through `node scripts/test-suite.mjs`, never a bare `node --test`. On this Mac every suite command
follows three rules. First run `df -h /`. Run no suite file while `/var/tmp/devkit-suite/whole-suite.lock`
exists, and check again after each run. Prefix every suite command with
`env TMPDIR=/var/tmp/devkit-suite`. No whole-suite run on the branch. No task bumps a version, edits a
CHANGELOG line or a CI pin, or numbers an ADR: the delivery writes them from [release.md](release.md)
(ADR 0034).

## The how (devkit-lite has no design stage)

**The read** (`plugins/openspec/hooks/roadmap-loop.mjs#collectRoadmap`, the first loop over
`classifyLines(...)`, today lines 745 to 751).

- The statement `const action = unplacedAction(start, line.id) ?? nextAction(start, line.id, {...})`
  splits into two parts. `unplacedAction` runs first, outside any catch (a `wrong-branch` stand-in stays
  as it is). When it gives null, `nextAction` runs inside a `try` whose `catch` keeps the line only for
  `e instanceof LoopUsageError || e instanceof FlowUsageError`. That is the same test as the `heldBy`
  loop's, and both classes are already imported. A kept failure does
  `unreadable[line.id] = e.message; continue;`, so the line gets no action and is not counted as on
  the previous script. Any other error is thrown again, unchanged.
- `const unreadable = {}` is declared beside `actions`. The returned facts gain
  `...(Object.keys(unreadable).length ? { unreadable } : {})`, the same idiom as `otherOpen` and
  `heldBy`. With no failure the facts are exactly today's.
- The line's class stays `open`: `classifyLines`, `crossProblems` and `problemParams` are not touched.
  The line stays in `openLines`, `wheres` and `phaseTotals`, as any open line does (`whereFor` already
  turns `whereOf`'s failure into an empty text, and `phaseTotals` already catches).
- The comment above `collectRoadmap` gains one sentence: an open line whose `nextAction` throws one of
  the two usage errors is recorded in `unreadable` with the error's message.

**The entry** (`entriesOf`). In the open-line part, after the `inflight` and `declared` checks and
before `if (!action) throw ...`, a line with no action whose id is in `f.unreadable` pushes
`{ id, state: 'blocked', why: 'unreadable', params: { id, why: 'unreadable', error: f.unreadable[id] }, unreadable: true, line }`
and continues. Consequences, with no other edit:

- The line fills a place: `decideRoadmap`'s `placed` and `open`, `boardContext`'s `placed` and the
  count line count it.
- `decideRoadmap` hands it no action, announces it once with the existing `roadmap-blocked` or
  `roadmap-blocked-others` line (reason `blocked-why.unreadable`, "the change cannot be read
  ({error})"), and a stuck end lists it through `need.blocked`.
- The text `status`'s spend block lists it as an open change (`spendBlock` already catches).
- A line in flight keeps the `inflight` rule first: on the board it stays under way with state null,
  as T-24 already shows for a flying line with no action.
- A line with no action that is not in `f.unreadable` still throws `the open change <id> has no action
  and nothing in flight`.

**The placing** (`boardPlaces`). In the `else if (e)` branch, an entry with `unreadable` takes this
branch before `stateRow`: `const text = say('line.unreadable', { id: l.id, error: e.params.error })`,
then `place(l.id, 'blocked', 'stuck', tagged(e, text), { reason: text })`. This is the blocked
branch's shape: the row is tagged with this machine when machines show, the reason never is. The JSON
board (`boardJsonOf`) needs no edit: the stuck row stays `{ id, reason }`.

**The message** (`plugins/openspec/hooks/change-loop.mjs`, `MESSAGES`, after `line.after-missing` in
both tables, today lines 314 and 637):

- en: `'line.unreadable': '{id} cannot be read here ({error}): it stays blocked until it can be read'`
- pt-BR: `'line.unreadable': '{id} não pode ser lida aqui ({error}): fica bloqueada até poder ser lida'`

**What does not change.** The `heldBy` loop and its catch (AC-18). `unplacedAction` and the
`wrong-branch` rule. The conducted run: `runCmd` builds the queue with `queueOf` (classes only), and
`tickCmd` claims from `readyIds` and `classifyLines`. Neither reads a line's next action through
`collectRoadmap` (the tick's `waiting` reads one only for a due GitHub hold, and already catches every
error). `status --json` already catches every error. The stop lock (`roadmapStopDecision`) is not edited:
it now gets facts and decides over the other lines, where the read used to throw and the lock let the
stop through with `error`.

**Alternatives rejected.**

- (a) Classing the line `unresolved` through a new `classifyLines` input. The line would leave
  `openLines` and free its place, so a run could start another line in its place, and its waits would
  look stale at a stop. That changes more than the line. Rejected for AC-5.
- (b) A blocked stand-in action, as `unplacedAction` builds, with `why: 'unreadable'`. Every path would
  then go through `stateRow`. The board's reason would be `blocked-why.unreadable`, not the confirmed
  `line.unreadable` (requirements.md, assumption 2). A real change's own loop also ends `blocked` with
  `why: 'unreadable'` (`change-loop.mjs`, the delivery row's error), so the board could not tell the
  two apart. Rejected.

**The shared test helper** (`plugins/openspec/hooks/roadmap-loop-fixtures.mjs`). One export,
`openspecFailingFor(root, id, error)`, used by the three test files. It returns an `openspec` runner
that counts and throws `error` for every call whose arguments include `id`. It hands every other call
to `makeOpenspec(root, cleanEnv)` from `./flow-check.mjs` (the delegating pattern of
`roadmap-loop.test.mjs`'s `wait` test). Its `calls` property is the count, and each test asserts it
above 0.

**AC-2's fixture.** The requirement's example, "a change open in a worktree whose branch is not its id",
never reaches `nextAction` in a roadmap's own read: `unplacedAction` already turns it into the
`wrong-branch` stand-in (spec "A roadmap line the loop cannot place is shown blocked"). The fixture that
throws `FlowUsageError` in the own read is a change whose `.openspec.yaml` says
`schema: no-such-schema`. That is `collectFlow`'s
`schema no-such-schema has no flow.json and is not a devkit schema`
(`plugins/openspec/hooks/flow-check.mjs`, line 307). T2 asserts this as its precondition. If the
precondition fails, the implementer stops and reports; it does not pick another fixture.

**Pinned text, field lists and the map** (searched on the plan base; the edits each needs):

- `change-loop-next.test.mjs`, "change-loop replies: no internal term in either language". It renders
  every key of `MESSAGES` with `SAMPLE`, which has `id` and `error`, so the new key renders. It also
  checks the same keys in both languages, no backtick, no file name, no option, no internal id, and a
  different text per language. The new key passes all of these as written. No edit. `BLOCKED_WHY_KEYS`
  does not list it (it has no `{why}`).
- `project-loop-rounds.test.mjs` line 367 (the same keys in both languages): no edit.
- `roadmap-board.test.mjs`: `GOLDEN` (the three worlds' text boards), T-1 to T-8 (each group), T-7
  (`ROADMAP_KEYS`, `GROUP_KEYS`), T-18b and T-19 (whole-facts equality), T-20 (`shapeOf` and the
  key paths of `plugins/panel/hooks/fixtures/board.ts`), T-24, and the AC-18 tests with their
  `groupedIds` and `rest` helpers. No world or repository there has a failing line. No JSON field is
  added, and the facts field is absent when empty. No edit.
- `roadmap-named.test.mjs` (the `line.*` texts of unresolved lines, `classifyLines` with
  `unresolved`): untouched code. No edit.
- `roadmap-loop.test.mjs`. The stop-lock tests RS1 to RS5 have no failing line (RS5's errors are of
  the run file). The `wait` test that throws `boom` goes through `waitCmd`, not `collectRoadmap`. No
  edit.
- `stage-models-table.test.mjs` line 381 and `roadmap-loop-upfront-check.test.mjs` (`classesOf`) read
  `collectRoadmap` with no failing line: no edit.
- `scripts/test-map.json` is not edited. No test file is added or moved. The `files` entry of
  `roadmap-loop.mjs` lists the three touched test files and `change-loop-next.test.mjs`. `roadmap-loop-fixtures.mjs`
  already has its entry, which lists `roadmap-loop.test.mjs`. It does not list `roadmap-board.test.mjs`
  or `roadmap-loop-conductor.test.mjs`, although both already import it. That gap predates this change,
  and both files are selected here through `roadmap-loop.mjs`.
- No docs edit: `docs/openspec-flow.md` already says that `/devkit status` prints "what is blocked and
  why", which now covers this line.

**Estimate**: 4 h optimistic, 6 h likely, 9 h pessimistic (the repository tests and the real run are the
slow part).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| The read and the facts field (`collectRoadmap`) | 1 | Core | LOW |
| The entry and the placing (`entriesOf`, `boardPlaces`) | 1 | Core | LOW |
| The message, en and pt-BR | 0.5 | Core | LOW |
| The shared helper and the board tests (T1 to T12) | 2 | Testing | MEDIUM |
| The run and stop-lock tests (T13 to T17) | 1 | Testing | LOW |
| The conducted run and tick test (T18) | 0.5 | Testing | MEDIUM |
| Gates, real run and proof | 1 | Integration | LOW |

**Risks.**

- (1) The `schema: no-such-schema` fixture does not reach `nextAction`, because an earlier read throws
  or does not list the change (LOW × MEDIUM). Mitigation: T2's precondition; the implementer stops and
  reports instead of swapping fixtures.
- (2) `LoopRefusal`, `ClaimRace` and `RunFileBusy` extend `LoopUsageError`, so such a refusal from
  `nextAction` would show as an unreadable line (LOW × MEDIUM). Mitigation: the roadmap reads with
  `strictModels` off, and the `heldBy` catch has had the same reach since AC-18. The design states it;
  no test pins a refusal.
- (3) Siblings of the panels roadmap (`panels-board-extras`, `status-waiting-row-text`) may edit
  `boardPlaces` or `entriesOf` (MEDIUM × MEDIUM). Mitigation: the coordinator orders them before plan
  approval, and the session merges `origin/main` before the last verify and review.
- (4) The stop lock of a run that records no task now refuses stops it let through
  (LOW × LOW). Mitigation: intended (spec scenario "The stop lock of a run with such a line"), pinned
  by T16 and T17.
- (5) The injected `openspec` arguments do not carry the change id (LOW × LOW). Mitigation: every test
  asserts the helper's `calls` above 0.

**Assumptions.**

- The tick and the typed conducted run read no line's next action through `collectRoadmap`
  (`roadmap-loop.mjs`, `tickCmd` and `runCmd`; `collectRoadmap`'s callers are `roadmapStopDecision`,
  `legacyStop`, `nextCmd`, `statusBoard` and `statusCmd`).
- The test repositories run the pinned `openspec` CLI, as the existing `status --board` tests do.

**Dependencies.** coordination-panels (archived 2026-11-29): the JSON board, `boardPlaces` and the
`heldBy` catch.

## Tests

Every new test's name starts with `unreadable-line `. "x" is the failing open line; `LoopUsageError`
failures are injected with `openspecFailingFor`; `FlowUsageError` failures use the
`schema: no-such-schema` fixture.

| # | Test | Asserts | Layer, file | AC |
|---|---|---|---|---|
| T1 | `unreadable-line AC-1 status --board survives a LoopUsageError of an own line, in en and pt-BR` | default holds `a` (open, readable), `x` (open) and `r` (ready); `alpha` holds `a1`. Exit 0; the boards of `default` and `alpha`; `x` in `stuck` with `render(lang, 'line.unreadable', { id: 'x', error: 'injected loop failure' })` for en and pt-BR, in no other group | `collectRoadmap` through `main`, `roadmap-board.test.mjs` | AC-1 |
| T2 | `unreadable-line AC-2 status --board survives a FlowUsageError of an own line whose script cannot be read here` | precondition: `CL.nextAction(root, 'x', ...)` throws a `FlowUsageError` (from `./guard.mjs`) with message `M`, and `x`'s class in `collectRoadmap` is `open`. Then exit 0, every board, `x` in `stuck` with `render('en', 'line.unreadable', { id: 'x', error: M })` | same | AC-2 |
| T3 | `unreadable-line AC-3 status lists a line with a LoopUsageError in the blocked block, in en and pt-BR` | exit 0; a row `x` under "Blocked" / "Travadas" with the T1 reason in that language; the count line counts `x` as open | `statusCmd` through `main`, same file | AC-3 |
| T4 | `unreadable-line AC-3 status lists a line with a FlowUsageError in the blocked block` | exit 0, en, the T2 reason under "Blocked" | same | AC-3 |
| T5 | `unreadable-line AC-4 status --board stops with another error of an own line's next action` | `TypeError('injected openspec failure')` for `x`: exit 3, the JSON `error` is that message | same | AC-4 |
| T6 | `unreadable-line AC-4 status stops with another error of an own line's next action` | the same with the text `status`: exit 3, same error | same | AC-4 |
| T7 | `unreadable-line AC-6 status --board prints every other board and line as with the line readable` | the T1 repository read with and without the injection: `alpha` deep-equal; `default` deep-equal once `x` is taken out of `inProgress` and `stuck`; `x` in `inProgress` without and in `stuck` with | same | AC-6 |
| T8 | `unreadable-line AC-1 boardPlaces files a recorded unreadable line in blocked and stuck, its row tagged when machines show and its reason not` | pure facts (`x` open, no action, `unreadable: { x: 'boom' }`): block `blocked`, group `stuck`, reason `line.unreadable`; with `machinesWorld`'s setting the row ends with `· mac` and the reason does not | `boardPlaces`, same | AC-1, AC-3 |
| T9 | `unreadable-line AC-5 decideRoadmap gives a recorded unreadable line its place, no action and one blocked line` | pure, one place, `x` unreadable and `r` ready: `actions` empty, `open` is `['x']`, `lines` holds the `roadmap-blocked` text with `why: 'unreadable'`; a second decision over the returned `announced` says nothing of `x` | `decideRoadmap`, same | AC-5 |
| T10 | `unreadable-line guard: an open line with no action that the read did not record still throws` | pure, `x` open, no action, no `unreadable`: `boardPlaces` and `decideRoadmap` throw `LoopUsageError` matching `has no action` | `entriesOf`, same | AC-4 |
| T11 | `unreadable-line guard: a line in flight that the board could not read stays under way` | pure, `x` in flight and in `unreadable`: `inProgress` `{ id: 'x', machine: null, phases: null, state: null }`, not in `stuck` | `entriesOf`, same | AC-6 |
| T12 | `unreadable-line guard: collectRoadmap adds unreadable only when an own line failed` | the readable repository: no `unreadable` key; with the injection: `unreadable` deep-equals `{ x: 'injected loop failure' }`, `actions` has no `x`, and the facts' keys differ by `unreadable` alone | `collectRoadmap`, same | AC-1, AC-6 |
| T13 | `unreadable-line AC-5 next with one place keeps the unreadable line's place and starts nothing` | run file with no task, 1 place, `x` failing, `b` ready: exit 0, `actions` empty, `open` `['x']`, the `roadmap-blocked` line of `x`; the run file is the same but for `announced` and `updatedAt` | `nextCmd` through `main`, `roadmap-loop.test.mjs` | AC-5 |
| T14 | `unreadable-line AC-5 next with two places starts the ready line and nothing on the unreadable one` | 2 places: `actions` is one `start` of `b`; no action names `x`; the `roadmap-blocked-others` line of `x` | same | AC-5 |
| T15 | `unreadable-line AC-4 next stops with another error of an own line's next action` | `TypeError` for `x`: exit 3, that error | same | AC-4 |
| T16 | `unreadable-line AC-5 stop lock: an unreadable line and another ready refuses once naming the ready one` | `lkProject` with `x` and `b` open, 2 places, `lkOpts({ openspec })` failing for `x`: `refuse`, `stage-ready`, change `b` | `roadmapStopDecision`, same | AC-5 |
| T17 | `unreadable-line guard: the stop lock lets the stop through when an own line fails with another error` | the T16 project with a `TypeError`: `allow`, `error`, nothing recorded | same | AC-4 |
| T18 | `unreadable-line AC-5 a conducted run and its tick with an unreadable line work as with it readable` | two `conducted` projects with `a` and `x` open, queue `a` then `x`, one place. The typed `run` with the injection exits 0 and its queue holds `x`. The tick with the injection and the tick of the twin without it both claim `a` with the same reply line. Neither run file holds a claim or a hold of `x` | `runCmd`, `tickCmd` through `main`, `roadmap-loop-conductor.test.mjs` | AC-5 |

| AC | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.5, 1.9, 1.10 |
| AC-2 | 1.2, 1.5, 1.9, 1.10 |
| AC-3 | 1.1, 1.3, 1.5, 1.9, 1.10 |
| AC-4 | 1.2, 1.5, 1.6, 1.9 |
| AC-5 | 1.3, 1.6, 1.7, 1.9 |
| AC-6 | 1.2, 1.5, 1.9, 1.10 |

## 1. The read, the placing, the message and their tests (phase 1)

- [ ] 1.1 The message (AC-3): `line.unreadable` in en and pt-BR in `plugins/openspec/hooks/change-loop.mjs`, after `line.after-missing` in both tables, with the texts of "The message". Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs` exit 0 ("no internal term" renders the new key in both languages); `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` shows two added lines only.
- [ ] 1.2 The read (AC-1, AC-2, AC-4, AC-6): in `collectRoadmap` of `plugins/openspec/hooks/roadmap-loop.mjs`, the split call, the catch of the two errors only, the `unreadable` facts field and the comment sentence, as "The read" says. Check: T1, T2, T5, T7 and T12 pass (task 1.5's run).
- [ ] 1.3 The entry and the placing (AC-1, AC-3, AC-5): the `unreadable` branch of `entriesOf` and of `boardPlaces` in `plugins/openspec/hooks/roadmap-loop.mjs`, as "The entry" and "The placing" say. Check: T8 to T11 pass (task 1.5's run); `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` touches only `collectRoadmap`, `entriesOf` and `boardPlaces`.
- [ ] 1.4 The shared helper: `openspecFailingFor(root, id, error)` in `plugins/openspec/hooks/roadmap-loop-fixtures.mjs`, as "The shared test helper" says, imported by the three test files and defined nowhere else. Check: `grep -n "openspecFailingFor" plugins/openspec/hooks/*.mjs` shows one definition, in `roadmap-loop-fixtures.mjs`.
- [ ] 1.5 The board tests (AC-1, AC-2, AC-3, AC-4, AC-6): T1 to T12 in `plugins/openspec/hooks/roadmap-board.test.mjs`, in a new section after the AC-18 tests, the file's header invariant gaining one sentence on an own line the read cannot read. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-board.test.mjs` exit 0 with the twelve `unreadable-line` tests passing and every existing test unchanged in the diff.
- [ ] 1.6 The run and stop-lock tests (AC-4, AC-5): T13 to T17 in `plugins/openspec/hooks/roadmap-loop.test.mjs`, beside the stop-lock section. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs` exit 0 with the five tests passing.
- [ ] 1.7 The conducted run and tick test (AC-5): T18 in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, after the `conductor AC-4 tick` tests. Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` exit 0 with T18 passing.
- [ ] 1.8 Conductor: each touched test file alone (`roadmap-board.test.mjs`, `roadmap-loop.test.mjs`, `roadmap-loop-conductor.test.mjs`, `change-loop-next.test.mjs`) through `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs <file>`, one at a time with the lock checked before each, and `openspec validate board-survives-unreadable-line --type change --strict`, all exit 0, their outputs saved under `openspec/changes/board-survives-unreadable-line/proof/`.
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under `env TMPDIR=/var/tmp/devkit-suite` after `df -h /` and with no whole-suite lock, its `selected` lines and its `suite:` line saved under `openspec/changes/board-survives-unreadable-line/proof/`; covers AC-1 to AC-6.
- [ ] 1.10 Conductor: the real run (AC-1, AC-2, AC-3, AC-6). Make a scratch git project under `/var/tmp`. Its `openspec/config.yaml` says `schema: devkit-lite`. `openspec/roadmap.md` holds `a`, `x` and `r`, and `openspec/roadmaps/alpha.md` holds `a1`. Change `a` says `schema: devkit-lite` and change `x` says `schema: no-such-schema`, all committed. Run the worktree's `node plugins/openspec/hooks/roadmap-loop.mjs status --board` and `status`, each with `--lang en` and `--lang pt-BR`: exit 0, every board, `x` under `stuck` and "Blocked" / "Travadas" with the reason. Run the same `status --board` with the main checkout's `roadmap-loop.mjs`: exit 3, the defect. Run it once more with `x` set to `schema: devkit-lite`, to compare the other boards. Save every command, exit code and output under `openspec/changes/board-survives-unreadable-line/proof/`. Hand the proof to `devkit-core:pr-verifier`, which writes `evidence.md` with one row per gate part (the `--own-files` run, `check.py`, each file alone, the validate run), one per acceptance criterion and the real run's row, committed before the first review round.

## Workflow follow-up

- No whole-suite run on the branch: the delivery train runs `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py` at the merge.
- For the coordinator to decide, outside this change: whether a tick should leave unclaimed an open change whose next step this checkout cannot read (today it may claim it; spec scenario "A tick with such a line" keeps today's claim).
- For the coordinator to decide, outside this change: the test-map entry of `roadmap-loop-fixtures.mjs` does not list two of its importers (`roadmap-board.test.mjs`, `roadmap-loop-conductor.test.mjs`).
- Archive the change after the review bench approves it and the train delivers it.
