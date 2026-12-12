<!-- devkit-stage tasks result=passed attempt=1 commit=8c351e8491742c36d2bf72b7fa6c07bfdd660f20 -->
# Tasks

Change: `unsent-wake-redo` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5) ·
Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`, `requirements.md`,
`release.md`, ADR 0054). Plan base: `8c351e84` on `main` `5d51b1f9`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/unsent-wake-redo/` the
files edited are `plugins/openspec/hooks/run-file.mjs` (one constant, the `wakeDue` condition and its
comment) and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (ten tests and two helpers
added, no existing test edited). `plugins/openspec/hooks/roadmap-loop.mjs` is not edited. No test file
is added or moved, so `scripts/test-map.json` is not edited and its `DIRECT_ENTRIES` and
`test-map-named-roadmaps AC-3` pins are untouched. No version, `CHANGELOG.md` line, catalog line or CI
pin is written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).

Test runs. Every task whose check runs a test (1.2, 1.4, 1.5, 2.3) is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/uw`. Every
run is `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs ... --concurrency=3`, a background command
of the tool, never a shell `&`, never bare `node --test`, and none runs while a train's whole suite
runs on the machine. Phase 1 runs only the touched test file alone; the `--own-files` run of task 2.3
runs only under a suite slot the coordinator grants. A run's output saved under `proof/` keeps the
extracted lines only (each `selected` line, each failing test's name, the `suite:` line and the exit
line), never the raw log; `grep -rn "/Users/\|/home/" openspec/changes/unsent-wake-redo/proof/` finds
nothing before the first commit.

No test was run while this plan was written: the "red at the base" and "green at the base" below are
read from the code, and task 1.2's run is their proof.

## How

- **H-1 The bound in `wakeDue`.** In `plugins/openspec/hooks/run-file.mjs`:
  - After `export const TRAIN_LOCK_STALE_MS = 6 * 60 * 60 * 1000;` (line 40 at the plan base) and
    before `export const DEFAULT_LIMIT = 80;`, a comment and
    `export const WAKE_REDO_MS = 30 * 60 * 1000;`. The comment says that a wake-up recorded for a state
    is given again once its record is this old or its time does not parse, by the run session's next
    `conduct`, and that nothing runs on a timer. No environment variable replaces it (out of scope).
  - In `wakeDue` (lines 475 to 490 at the plan base), the last test of the loop,
    `if (key !== run.wakes[id]?.key) out.push({ id, key });`, becomes: the id is pushed when `key`
    differs from `run.wakes[id]?.key`, or `Date.parse(run.wakes[id].at)` is not finite, or
    `at - Date.parse(run.wakes[id].at) >= WAKE_REDO_MS` (`at` is the function's own `timeOf(now)`).
    A record whose `at` lies in the future gives a negative age, so it is not repeated until it is 30
    minutes old. The comment above `wakeDue` gains the repeat rule. Every earlier `continue` (no order,
    no session or a lost one, archived, a live claim, a hold not ready, the order's own message) and
    the key's form are unchanged, so an id they skip is never repeated (AC-4).
  - Not edited: `readRun` (it keeps a `wakes` entry whose `at` and `key` are strings, line 257),
    `orderReady`, `holdReady`, `sessionOfItem`, `liveClaim`, `emptyRun`.
  - `conductCmd` in `plugins/openspec/hooks/roadmap-loop.mjs` (step 6, lines 1918 to 1928 at the plan
    base) calls `wakeDue` before and inside `updateRun`, writes `cur.wakes[id] = { at: now, key }` for
    every id returned and pushes one `wake` action per id: a repeat therefore rewrites `at` (AC-1) and
    prints the same action shape as today, so no output field, message key or skill step changes.
    `conduct` reads the real clock (`new Date().toISOString()`), which the conduct tests of H-3 follow.
- **H-2 The existing tests that pin what changes.** Found by
  `grep -rn "wakeDue\|wakes\|WAKE_REDO_MS" --include='*.test.mjs' plugins scripts` and by
  `grep -rn "'wake'\|\.wakes\b\|ORDER(" --include='*.test.mjs' plugins scripts`. The only module that
  calls `wakeDue` outside its tests is `roadmap-loop.mjs` (`conductCmd`); `roadmap-loop.mjs run`
  (`doRun`) never calls it. Every hit, and whether it changes:
  - `roadmap-loop-sessions.test.mjs` line 700, `sessions T-18 wakeDue: the same key twice wakes once,
    a new key wakes again`: records at `minutes(-10)` against the fixed `NOW` that `wakeDue` gets, so
    under the bound; stays green, not edited.
  - Same file, lines 681 to 715, the other `sessions T-18 wakeDue:` tests: no `wakes` record; not
    edited.
  - Same file, line 43 (`sessions T-1 run file:`, `wakes` fixture line 62, assertion line 72) and line
    82 (`sessions T-1 OUTLIVES:`): `readRun` and `OUTLIVES`, not edited by this change; not edited.
  - Same file, line 315 (`sessions T-8 run again after the run's end:`, `wakes` fixture line 321,
    assertion line 329): `doRun` drops the entries of an id no longer queued; it calls
    no `wakeDue`; not edited.
  - Same file, line 878 (`sessions T-24 lost: ... a typed run starts a new session that conduct
    wakes`): its record `{ at: minutes(-1), key: 'k' }` is six days old on the real clock `conduct`
    reads, but `k` is no real key, the first `conduct` skips the lost item before the key test, and the
    second wakes `local_new|free@null` because the key differs, as today; not edited.
  - Same file, lines 472 to 578, the `ORDER()` fixtures of the item's turn: no `wakes` record and no
    `conduct`; not edited.
  - `roadmap-loop-conductor.test.mjs` line 237 (`conductor AC-5 run: typed again from another
    session...`): `wakes` kept by `doRun`; not edited. Line 1035 (`conductor AC-18 train claim:
    TRAIN_IDLE_MS ...`) reads a neighbouring constant only; not edited.
  - `roadmap-overlaps.test.mjs` line 267 (`RUN_FIELDS`) and `roadmap-loop-followups.test.mjs` line 412
    (`UPFRONT`): the run file's field lists; no field is added; not edited.
  - No test asserts the export list of `run-file.mjs`, so the new export changes no pinned list.
  - Hits of the word only, which pin no wake-up record: `change-loop-declared-ends.test.mjs` line 820
    (`HOST_MONITOR`, "a pull-request monitor that wakes the session"), `roadmap-loop-sessions.test.mjs`
    line 1043 (the `roadmap-session-paused` message text) and `roadmap-loop-conductor.test.mjs` line 793
    (`conductor AC-7 owner-watch: a line another session was shown still wakes this one`); not edited.
  - After H-3, the same greps also find the change's own ten `sessions T-43 wake bound:` tests and
    their `wakes` fixtures, and `WAKE_REDO_MS` in W6; those are the only new hits.
  No other test pins `wakeDue`, `wakes`, its `at` or its `key`.
- **H-3 The new tests.** In `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, every name starts
  with `sessions T-43 wake bound:` (T-42 is the file's highest number at the plan base), so one name
  pattern selects them all. Each test carries a comment naming its invariant (a wake-up is repeated
  only at or past the 30-minute bound with the same key, at once on a new key, never when no longer
  due), its layer (`wakeDue`, or `conductCmd` through `cmd`) and its suite (this file). One helper
  each: `const BOUND = 30 * 60_000;` above W1 (a literal, so the tests stay red for the right reason
  while `WAKE_REDO_MS` is undefined at the base) and `const ago = (m) => new Date(Date.now() - m *
  60_000).toISOString();` above C1 (the real clock `conduct` reads).
  - Pure tests, after the last `sessions T-18 wakeDue:` test (before the "conduct, lost and the
    shared sweep" banner), on `WOKEN`, `ordRun`, `runWith`, `factsWith` and the fixed `NOW`; `key`
    is `` `local_a|free@${minutes(-20)}` ``, the free key of `ordRun`:
    - **W1** `sessions T-43 wake bound: wakeDue gives nothing for the same key under 30 minutes old`:
      records at `NOW - BOUND + 1000` and at `minutes(-1)` each give `[]`. Green at the base.
    - **W2** `sessions T-43 wake bound: wakeDue gives the same key again at 30 minutes old and after`:
      records at `NOW - BOUND` and at `minutes(-90)` each give `[{ id: 'a', key }]`. Red at the base.
    - **W3** `sessions T-43 wake bound: wakeDue counts a recorded time that does not parse as past the bound`:
      records at `'not-a-time'` and at `''` each give `[{ id: 'a', key }]`. Red at the base.
    - **W4** `sessions T-43 wake bound: wakeDue gives a new key at once, from a fresh record or an old one`:
      key `'other'` at `minutes(-1)` and at `minutes(-90)` each give `[{ id: 'a', key }]`. Green at
      the base.
    - **W5** `sessions T-43 wake bound: wakeDue gives no wake to an item no longer due, however old or unreadable its record`:
      for each variant, with a record of the key the item would have at `minutes(-90)` and again at
      `'not-a-time'`, `WOKEN` gives `[]`, each assertion's message naming its variant: a live claim
      (`claims.a` with a heartbeat a minute before `NOW`); a hold that is not ready (`github` with
      `recheckAt: minutes(30)`, and `blocked`); no order (`runWith()`); no open session (`lost` set,
      and `session: null`); archived (`factsWith({ archived: new Set(['a']) })`); and, beyond AC-4, no
      longer queued (`queue: []`). Green at the base.
    - **W6** `sessions T-43 wake bound: WAKE_REDO_MS is thirty minutes`:
      `assert.equal(RUN_FILE.WAKE_REDO_MS, 30 * 60_000)`. Red at the base (undefined).
  - Conduct tests, after the last `sessions T-24 lost:` test (before `sessions T-25`), on `itemsRoot`,
    `conduct`, `conducted`, `fileOf`, `messageOf`, `ORDER`, `fresh`, `hold`, `archive` and `ITEM`.
    Each root is `itemsRoot(['a'], { orders: { a: ORDER({ claimedAt }) }, wakes: { a: record } })`
    with `claimedAt = ago(40)` and `key = ` `` `local_a|free@${claimedAt}` `` unless the variant says
    otherwise:
    - **C1** `sessions T-43 wake bound: conduct prints no wake for the same key recorded under 30 minutes ago and leaves wakes.a as it was`:
      record `{ at: ago(29), key }`; asserts `actions` `[]` and `fileOf(root).wakes.a` deep-equal to
      the record. Green at the base.
    - **C2** `sessions T-43 wake bound: conduct prints the wake again for the same key recorded 30 minutes ago or more, rewrites wakes.a.at, and a next call prints none`:
      record `{ at: ago(31), key }`; asserts `actions` deep-equal to
      `[{ kind: 'wake', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]`,
      `wakes.a.key` equal to `key`, `Date.parse(wakes.a.at)` greater than the record's and within a
      minute of `Date.now()`; then a second `conduct` gives `actions` `[]` and leaves `wakes.a` as the
      first call wrote it. Red at the base.
    - **C3** `sessions T-43 wake bound: conduct wakes a new key at once, from a record a minute old or ninety minutes old`:
      two roots, records `{ at: ago(1), key: 'k' }` and `{ at: ago(90), key: 'k' }`; each call's
      `actions` map to `[['wake', 'a', 'local_a']]` and `wakes.a.key` becomes `key`. Green at the
      base.
    - **C4** `sessions T-43 wake bound: conduct prints no wake for an item with a live claim, a hold not ready, no order, a lost session or an archived change, however old its record`:
      one root per variant, each with a record of its key at `ago(90)`; asserts, per variant, with a
      message naming it, that no action is a `wake` for `a` and that `wakes.a` is unchanged: a live
      claim (`claims: { a: fresh('local_a') }`); a hold not ready (`holds: { a: hold('blocked') }`,
      key `` `local_a|blocked@${hold.at}` ``, and `fileOf(root).holds.a.kind` is still `blocked` after
      the call, so the sweep kept the variant); no order (`orders: {}`: the call prints an `order` for
      `a` and no `wake`); a lost session (`items: { a: ITEM({ session: 'local_a', lost: ago(5) }) }`:
      `actions` `[]`); archived (`itemsRoot(['a', 'b'], ...)` with `archive(root, 'a')`: no action for
      `a`, `b` ordered). Green at the base.
  After H-3, `grep -c "^test('sessions T-43 wake bound:" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`
  prints 10 (W1 to W6, C1 to C4) and `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`
  prints 144 (134 at the plan base).
- **H-4 The test table** (one row per variant of each criterion):

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | exactly 30 minutes old, same key | W2 (asserts both ages, `NOW - BOUND` and 90 minutes) |
  | AC-1 | more than 30 minutes old, same key: the `wake` action printed and `wakes.a.at` rewritten | C2 (asserts the action, the rewrite and the next call's silence); W2 |
  | AC-1 | a recorded time that does not parse (requirements' assumption) | W3 (asserts `'not-a-time'` and `''`) |
  | AC-1 | the bound's value | W6 |
  | AC-2 | under 30 minutes, same key: no wake, `wakes.a` unchanged | C1; W1 (asserts 29:59 and one minute) |
  | AC-3 | a new key with a fresh record | C3 and W4 (each asserts both ages) |
  | AC-3 | a new key with an old record | C3 and W4 (each asserts both ages) |
  | AC-4 | a live claim | C4 and W5 (each asserts every AC-4 variant) |
  | AC-4 | a hold that is not ready | C4 (`blocked`) and W5 (`github` not due, `blocked`) |
  | AC-4 | no order | C4 and W5 |
  | AC-4 | no open session | C4 (lost) and W5 (lost, no session) |
  | AC-4 | already archived | C4 and W5 |
  | — | the existing behaviour under the bound and on a new key | H-2's `sessions T-18` and `sessions T-24` tests, unchanged, in gate 1.5 |

- **H-5 Decisions, scope and effort.**
  - ADR 0054 decision 4, its scope sentence: "The order is recorded in the run file before it is
    sent, and an item is ordered at most once. Every later message to an item's session is a wake-up:
    it carries no decision, only that the session reads its files again." Its "at most once" is on the
    order's side; this change is on the wake-up's side and leaves the order alone. Decision 7: "Nothing
    runs on a timer": the repeat happens only inside the run session's own `conduct`. ADR 0054's
    rejected alternative "A session cron in the run's session to give orders on time" is not taken:
    no cron, task or background wait is added. No ADR is written or amended.
  - The spec delta (`specs/roadmap-conductor/spec.md`) keeps the requirement's three scenarios under
    their names and adds four; `openspec validate --strict` refuses a renamed or dropped scenario.
  - Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (the `--own-files` run waits for the
    coordinator's slot; about 8 minutes on real git for a change on a run-file module, 69 mapped
    files). Effort: H-1 Core 0.5 h, low risk; H-3 Testing 1.5 h, medium risk (C4's sweep may reshape
    a variant; mitigation: C4 asserts the variant still holds after the call, and the conductor
    picks another not-ready hold kind if `blocked` is swept); gates and proof 0.5 h, low risk.
  - Risk: a run's session that never sends a wake-up gets one every 30 minutes for as long as the
    state stays; probability low, impact low (the message only says "read your files again"); the
    requirements accept it (no count field).
  - Assumption: `conduct` reads the real clock and the tests' records follow it (`ago`); a slow
    machine has one minute of margin on C1 (29 minutes against 30) and C2 (31).

## 1. The wake-up bound (phase 1)

- [x] 1.1 Write H-3's ten tests and its two helpers in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, before H-1 is made; check: `grep -c "^test('sessions T-43 wake bound:" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 10, `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 144, and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` removes no line (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 Conductor: run `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions T-43 wake bound:" --concurrency=3` before H-1; check (red, expected to fail): it exits non-zero with exactly W2, W3, W6 and C2 failing and W1, W4, W5, C1, C3 and C4 passing, extracted lines in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1, AC-2, AC-3, AC-4)
- [ ] 1.3 Make H-1 in `plugins/openspec/hooks/run-file.mjs`; check: `grep -c "^export const WAKE_REDO_MS = 30 \* 60 \* 1000;$" plugins/openspec/hooks/run-file.mjs` prints 1, `grep -c "WAKE_REDO_MS" plugins/openspec/hooks/run-file.mjs` prints 2 or more (the definition and its use in `wakeDue`; the comments may name it too), `git diff origin/main -- plugins/openspec/hooks/run-file.mjs` touches only the lines between `TRAIN_LOCK_STALE_MS` and `DEFAULT_LIMIT` and the body and comment of `wakeDue`, and `git diff --stat origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` prints nothing (AC-1, AC-2, AC-3, AC-4)
- [ ] 1.4 Conductor: run `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions T-43 wake bound:" --concurrency=3`; check: it exits 0 with the ten `sessions T-43 wake bound:` tests passing, extracted lines in `proof/green.txt` (AC-1, AC-2, AC-3, AC-4)
- [ ] 1.5 Gate: `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3` green (the touched test file alone, H-2's unchanged tests included), run by the session, extracted lines in `proof/sessions-file.txt`, and `python3 scripts/check.py` exits 0; each command its own `pass` row of `evidence.md`, run again after any later merge of the base; covers AC-1, AC-2, AC-3, AC-4

## 2. Validation (phase 2, the evidence gate)

- [ ] 2.1 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` and files under `openspec/changes/unsent-wake-redo/`, and `git diff --stat origin/main -- scripts/test-map.json` prints nothing
- [ ] 2.2 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/unsent-wake-redo/proof/` prints nothing, and `ls openspec/changes/unsent-wake-redo/proof/` lists `red.txt`, `green.txt` and `sessions-file.txt` (and `own-files.txt` after 2.3)
- [ ] 2.3 Gate: `env TMPDIR=/var/tmp/uw node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session under a suite slot the coordinator grants, after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; `python3 scripts/check.py` exits 0, its own row; `openspec validate unsent-wake-redo --type change --strict` exits 0, its own row; covers AC-1, AC-2, AC-3, AC-4

## Workflow follow-up

- At the retro, add a line to `openspec/roadmaps/coordinator.md` (round "follow-ups of
  unsent-wake-redo"): an order recorded in `orders.<id>` and never sent is not redone; it is not part
  of this change.
- Archive the change after the review bench and the merge, then tick `unsent-wake-redo` in
  `openspec/roadmaps/coordinator.md`.
