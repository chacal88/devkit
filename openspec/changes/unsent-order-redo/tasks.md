<!-- devkit-stage tasks result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
# Tasks

Change: `unsent-order-redo` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6) ·
Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`, `requirements.md`,
`release.md`, ADR 0044, ADR 0054). Plan base: `b2483400` on `main` `9e941496`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `specs/change-coordination/spec.md`,
`tasks.md`, `release.md`, `.openspec.yaml`) are not edited after the plan approval but for ticks:
each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks here, and
a tick does not make the approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/unsent-order-redo/` the
files edited are `plugins/openspec/hooks/run-file.mjs`, `plugins/openspec/hooks/roadmap-loop.mjs`,
`plugins/openspec/hooks/standing-answers.mjs`, `plugins/openspec/skills/ship-change/SKILL.md`,
`plugins/openspec/skills/devkit/SKILL.md`, `docs/openspec-flow.md` and four existing test files
(`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, `roadmap-loop-conductor.test.mjs`,
`standing-answers.test.mjs`, `change-loop-declared-rounds.test.mjs`, all under
`plugins/openspec/hooks/`). No test file is added or moved; `scripts/test-map.json` gains the conductor test under the
`change-loop-fixtures.mjs` and `change-loop-declared-fixtures.mjs` keys, since task 1.9's test imports both.
`plugins/openspec/hooks/guard.mjs`, `openspec/standing-answers.md`, the `tick` verb (`tickCmd`) and its
tests are not edited. No version, `CHANGELOG.md` line, catalog line or CI pin is written and no ADR is
written or numbered (ADR 0034: the delivery reads `release.md`).

Test runs. Every task whose check runs a test (1.2, 1.7, 1.8, 2.1, 2.4) is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/uo`. Every
run is `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs ... --concurrency=3`, a background command
of the tool, never a shell `&`, never bare `node --test`, and only under a suite slot the coordinator
grants (no other suite on the machine). A run's output saved under `proof/` keeps the extracted lines
only (each `selected` line, each failing test's name, the `suite:` line and the exit line), never the
raw log; `grep -rn "/Users/\|/home/" openspec/changes/unsent-order-redo/proof/` finds nothing before
the first commit. No test was run while this plan was written: the "red" and "green at the base"
below are read from the code, and task 1.2's run is their proof.

## How

- **H-1 The order given again (AC-1), in `plugins/openspec/hooks/run-file.mjs`.**
  - A module function `pastRedo(recordedAt, at)` beside `WAKE_REDO_MS` (not exported): true when
    `Date.parse(recordedAt ?? '')` is not finite or `at - Date.parse(recordedAt) >= WAKE_REDO_MS`.
    `wakeDue`'s last test becomes `key !== wake?.key || pastRedo(wake?.at, at)`: its behaviour does
    not change (the `sessions T-43 wake bound:` tests pin it). No second copy of the bound exists.
  - `orderReady`: the `pending` filter becomes a local `counted(id, o)` (the same three conditions:
    `claimedAt === null`, younger than `claimStaleMs()`, no live claim of the id). The test
    `sessionOfItem(run, id) === null || Object.hasOwn(run.orders, id)` becomes: skip an id with no
    session; skip an id with an order unless `order.claimedAt === null`, `order.session` is the
    session `sessionOfItem` gives, and `pastRedo(order.at, at)`. For such an id `own` is 1 when
    `counted(id, order)`, else 0; the place test reads `live + pending - own >= run.places`, and a
    pushed id adds `1 - own` to `pending`. Every other condition (train first, stopping, archived, a
    live claim, a hold not ready, `waiting`, the load or start anyway) applies as to a first order.
  - `conductCmd` (step 5) already writes `cur.orders[id] = { at: now, session, claimedAt: null }` and
    pushes one `order` action per id `orderReady` returns, so the action shape and the message are a
    first order's; step 7 (the held line) also reads `orderReady` and needs no edit. `orderReady` has
    no other caller (`grep -rn "orderReady" plugins scripts --include=*.mjs`: `roadmap-loop.mjs`'s
    three calls in `conductCmd`, the `run-file.mjs` definition, the tests).
- **H-2 The unreadable line (AC-2, AC-3), in `run-file.mjs` and `roadmap-loop.mjs`.**
  - `orderReady` and `wakeDue` take an optional fact `readError(id)` (a string when the line cannot be
    read, else undefined), called last: in `orderReady` after the place test, so an id it skips adds
    nothing to `pending`; in `wakeDue` only for an id it would push. With no `readError` (every
    existing caller in the tests) nothing changes. The comment above each says so.
  - `conductCmd`: a `Map` `unreadable` per call and `readErrorOf(id)` memoized in it, calling
    `readAction(start, id, { env: ctx.env, lang, openspec: ctx.openspec, gh: ctx.gh })` and keeping
    its `error`; `factsOf` returns `readError: (id) => (f.open.has(id) ? readErrorOf(id) : undefined)`
    (`f` is `localFacts`'s result, whose `open` holds the changes open in any checkout of the clone),
    so a change not open yet is never read. Before the last `return finish()`, one line
    `say('roadmap-blocked', { id, why: 'unreadable', error })` per id whose error is a string, in the
    order read: the key and words the tick and the board print (no new message key). Any other error
    of `readAction` is thrown, as in the tick, and `conduct` exits 3 before it records an order.
  - `itemTurnCmd`: after the hold test and before `updateRun`, when `!mine` and
    `localFacts(start, run, ctx.env).open.has(id)`, `readAction` with the same options; an error gives
    `print(run, { wait: 'unreadable', reply: say('roadmap-blocked', { id, why: 'unreadable', error }) })`
    and nothing is written. A session holding its own live claim (`mine`) goes on with it unread
    (decided here: the spec's "A session that already holds the item's live claim SHALL go on with
    that claim"; its drive's `helper-next` meets the same error and the skill's "A drive that cannot
    go on ... runs `helper-release`" frees the place). The skill's "An item's session" already says
    "`wait`: say `reply` and end the turn", so no skill text changes.
  - `tickCmd` and its `readAction` call are not edited.
- **H-3 The dispute delegation (AC-4).** In `plugins/openspec/hooks/standing-answers.mjs`, beside
  `GATE_IDS`: `const DELEGATION_OF_GATE = { dispute: 'review-round' };` and
  `export const delegationOf = (standing, gate) => standing?.delegations?.[DELEGATION_OF_GATE[gate] ?? gate] ?? null;`
  with a comment (the review dispute's gate is answered by the `review-round` delegation; any other
  gate by its own name; `pr-decision` against `decision` is out of scope). `roadmap-loop.mjs` imports
  it; `helperEnd` sets `const delegation = delegationOf(standing, gate);` and `requestCmd`
  `const delegation = delegationOf(readStandingAnswers(mainRoot(start)), gate);`, in place of their
  own lookups. The hold's `params.gate`, the request's gate and `record-delegated`'s `--gate` stay
  `dispute`; `GATE_IDS`, `REQUEST_GATE_IDS`, `declareCmd`/`runDeclare` and `guard.mjs` are unchanged
  (the guard refuses `declare` only to a subagent; the run's session is a main session).
  Found by the first real run of 2.1: a request file of the dispute is an uncommitted change-folder
  file, so the loop hands `push` in place of the deadlock and `declare review-round` is refused
  (`declare-not-at-deadlock`). So `requestCmd`, when the gate is `dispute` and it is delegated, keeps
  the `delegated` hold, releases the claim, writes NO request file and prints `request: null`; the
  hold's `params` then have no `request`, and `record-delegated` writes no answer file. Every other
  gate and the not-delegated dispute write their request as before; `deliver-check` is unchanged.
- **H-4 The skills and the doc.** Each text is written as given in the blocks below, each block one
  run of text in its file (the blocks wrap here only for reading; the row stays one line).
  - `plugins/openspec/skills/ship-change/SKILL.md`, row `stop-review-deadlock`: appended after its
    last sentence ("... or a turn the owner did not type."), before the row's closing ` |`:

    ```text
    The one exception is a conducted roadmap run whose standing answers delegate `review-round`:
    there the round is recorded by the run's session in its sweep, after its `record-delegated`
    action of the gate `dispute`, never in the drive that reached the deadlock, with the same
    `declare` and the `words` `record-delegated` printed (`delegated to <who> in
    openspec/standing-answers.md:<line>: "<quote>"`) in place of the owner's.
    ```

  - `plugins/openspec/skills/devkit/SKILL.md`, `## Owner gates`: inserted after the sentence ending
    "and carry out the action it prints.":

    ```text
    The one exception is a conducted roadmap run whose standing answers delegate `review-round`: its
    run's session records the round in its sweep, after the `record-delegated` action of the gate
    `dispute`, with the same `declare` and the printed `words` as the heredoc body, as the
    `ship-change` row `stop-review-deadlock` says, never in the drive that reached the deadlock.
    ```

    The sweep bullet of "A tick" step 1 already sends a gate other than the approval and the retro
    to what `## Owner gates` names, and step 5 of the run's session sends a `record-delegated`
    action to that bullet: neither is edited.
  - `docs/openspec-flow.md`, "Order of the delivery steps": inserted after "recorded by
    `change-loop.mjs declare <id> review-round`,":

    ```text
     or, at `stop-review-deadlock` of a conducted roadmap run whose standing answers delegate `review-round`, by the run's session in its sweep with the delegated words,
    ```

    and in the bullet that ends "(the code review's, and a conflict resolution's review on its own
    count).", inserted before that full stop:

    ```text
    ; in a conducted roadmap run a `review-round` delegation of the standing answers authorizes one the same way at `stop-review-deadlock`
    ```

    `docs/coordination-design.md` ("one more for each the owner authorizes") and
    `docs/compozy-kit.md` (CompozyOS carries no declared round) stay true and are not edited.
- **H-5 The tests.** New tests only, in the four existing files; each carries a comment naming its
  invariant, its layer and its suite. The pure tests use the sessions file's `runWith`, `factsWith`,
  `READY`, `WOKEN`, `ordRun`, `NOW`, `minutes`, `BOUND`; the conduct tests its `itemsRoot`, `conduct`,
  `conducted`, `fileOf`, `rawOf`, `messageOf`, `ORDER`, `fresh`, `ago`, `addOpen`. Two helper edits,
  no test edited: `conduct` and `itemTurn` of the sessions file take an optional `openspec` passed to
  `cmd`. The sessions file adds `openspecFailingFor` to its `./roadmap-loop-fixtures.mjs` import,
  `FlowUsageError` to its `./guard.mjs` import and `LoopUsageError` to its `./change-loop.mjs`
  import; `standing-answers.test.mjs` reads the helper through `import * as STANDING from
  './standing-answers.mjs'`, so a missing export fails its own test only. `UNREAD` is
  `'injected read failure'`; a red one is red at the base for the behaviour, a green one is green
  at the base.
  - `roadmap-loop-sessions.test.mjs`, after the last `sessions T-43 wake bound:` pure test (pure)
    and after the last `sessions T-43 wake bound:` conduct test (conduct), names starting
    `sessions T-44 order redo:` (T-43 is the file's highest number at the plan base):
    - R1 `sessions T-44 order redo: orderReady gives no order again under 30 minutes`: an unclaimed
      order to `local_a` at `NOW - BOUND + 1000` and at `minutes(-1)` each give `[]`. Green.
    - R2 `sessions T-44 order redo: orderReady gives the unclaimed order to the current session again at 30 minutes and after`:
      at `NOW - BOUND` and `minutes(-90)` each give `['a']`. Red.
    - R3 `sessions T-44 order redo: orderReady counts an order time that does not parse as past the bound`:
      `at` `'not-a-time'` and `''` each give `['a']`. Red.
    - R4 `sessions T-44 order redo: orderReady gives no order again once a session took it up`:
      `claimedAt: minutes(-80)`, `at: minutes(-90)`: `[]`. Green.
    - R5 `sessions T-44 order redo: orderReady gives no order again to an item whose order went to an earlier session, which wakeDue still wakes`:
      order to `local_old` at `minutes(-90)`, `claimedAt` null: `READY` gives `[]` and `WOKEN` gives
      `[{ id: 'a', key: 'local_a|free@null' }]`. Green.
    - R6 `sessions T-44 order redo: the order's own entry takes no place from it, another pending order does`:
      places 1: `a`'s order at `minutes(-40)` alone gives `['a']` (red); with `b` (session `local_b`)
      queued and its unclaimed order at `minutes(-1)`, `[]`; the same with places 2, `['a']`; with
      `a`'s and `b`'s orders both at `minutes(-40)` and places 2, `['a', 'b']` (each entry is left
      out of its own count only). Red.
    - R7 `sessions T-44 order redo: an order given again meets every condition of a first order`:
      `a`'s order at `minutes(-40)`; each variant, its assertion message naming it, gives `[]`: load
      80 of limit 80, `waiting` holds `a`, a `github` hold with `recheckAt: minutes(30)`, a `blocked`
      hold, `stopping: true`, `trainFirst: true`, archived, a live claim of `a`, `a`'s session lost;
      and start anyway (`anyway: ['a']`, load 200) gives `['a']`. Red (the last variant).
    - R8 `sessions T-44 order redo: conduct gives the same order again 30 minutes or more after it, records its time, and a next call gives none`:
      `itemsRoot(['a'], { orders: { a: ORDER({ at: ago(31) }) } })`: `actions` deep-equal
      `[{ kind: 'order', change: 'a', to: 'local_a', message: messageOf('a'), summary: 'devkit: a may go on' }]`,
      `orders.a.at` later than `ago(31)` and within a minute of `Date.now()`, `session` `local_a`,
      `claimedAt` null, and `Object.keys(orders)` is `['a']` (one record for the item: the same order
      again); a second `conduct` gives `actions` `[]` and leaves `orders.a`. Red.
    - R9 `sessions T-44 order redo: conduct gives no order again under 30 minutes and leaves orders.a as it was`:
      `ORDER({ at: ago(29) })`: `actions` `[]`, `orders.a` deep-equal to the record. Green.
    - R10 `sessions T-44 order redo: conduct gives the order again when its recorded time does not parse`:
      `ORDER({ at: 'not-a-time' })`: one `order` action for `a`. Red.
  - Same file, names starting `sessions T-45 unreadable line:`; the pure ones after R7, the conduct
    ones after R10, the item-turn ones after the last `sessions T-16 item-turn:` test:
    - U1 `sessions T-45 unreadable line: orderReady leaves an id its read gives an error for, takes no place for it and orders the next`:
      queue `['x', 'a']`, places 1, both with sessions, `readError: (id) => (id === 'x' ? UNREAD : undefined)`:
      `['a']`; with `readError` giving undefined for both, `['x']`. Red.
    - U2 `sessions T-45 unreadable line: orderReady reads only an id that passed every other check, the place count included`:
      a `readError` that records its ids: the ready `a` is read once; in a call of its own each, an
      archived `a`, `a` with a hold not ready, `a` with no session, `a` ordered a minute ago, `a`
      held by the load (80 of 80) and `a` whose place is full (places 1, a live claim of `b`) is
      not read. Red (the read of `a`).
    - U3 `sessions T-45 unreadable line: wakeDue gives no wake to an id its read gives an error for, and reads only an id whose wake is due`:
      `ordRun()` with an error gives `[]`, with none the free key; with the same key recorded a minute
      ago the reader is not called. Red.
    - U4 `sessions T-45 unreadable line: conduct gives an open line it cannot read no order, says why and orders the next`:
      for `LoopUsageError` and `FlowUsageError`: `itemsRoot(['x', 'a'], { places: 1 })`, `addOpen` of
      both, `openspecFailingFor(root, 'x', new Failure(UNREAD))`: `openspec.calls > 0`, the `order`
      and `wake` actions, as `[kind, change]`, `[['order', 'a']]` (a `rename` action is not compared), `lines` `[render('en', 'roadmap-blocked', { id: 'x', why: 'unreadable', error: UNREAD })]`,
      no `orders.x`. Red.
    - U5 `sessions T-45 unreadable line: conduct gives an open line it cannot read no wake-up and leaves its wakes entry`:
      `x` alone, open, `orders: { x: ORDER({ session: 'local_x', claimedAt: ago(40) }) }`, its read
      failing: no `wake` action, `wakes.x` undefined, the same line. Red.
    - U6 `sessions T-45 unreadable line: conduct orders a line whose change is not open without reading it`:
      `a` not opened and `openspecFailingFor(root, 'a', new LoopUsageError(UNREAD))`: the `order` and
      `wake` actions `[['order', 'a']]`, `lines` `[]`. Green.
    - U7 `sessions T-45 unreadable line: conduct stops with exit 3 and records no order on another error of a line it reads`:
      `x` open, `new TypeError('injected openspec failure')`: `code` 3, `orders` `{}`. Red.
    - U8 `sessions T-45 unreadable line: item-turn of an open line it cannot read waits, says why and writes nothing`:
      for both failures: `ordered()`, `addOpen(root, 'a')`, the read of `a` failing: `wait`
      `'unreadable'`, `reply` the rendered `roadmap-blocked` line, the run file byte-equal. Red.
    - U9 `sessions T-45 unreadable line: item-turn of an open line it can read gives the claim`:
      `addOpen(root, 'a')`, no failure: `claim.change` `'a'`. Green.
    - U10 `sessions T-45 unreadable line: item-turn of a session holding its own live claim goes on without reading the line`:
      `claims: { a: fresh('local_a') }`, open, failing: `claim.change` `'a'`. Green.
    - U11 `sessions T-45 unreadable line: item-turn of a line whose change is not open gives the claim without reading it`:
      not opened, failing for `a`: `claim.change` `'a'`. Green.
  - `standing-answers.test.mjs`, at its end:
    - D1 `dispute-delegation AC-4 delegationOf reads the review-round delegation for the gate dispute, any other gate by its own name, and null when none`:
      a file with `- review-round:` and `- approval:` delegations: `dispute` gives the `review-round`
      entry, `approval` its own, `review-round` its own; a file with only `- approval:`: `dispute`
      gives null; a file with only `- pr-decision:`: `decision` gives null (out of scope, pinned);
      `delegationOf(undefined, 'dispute')` gives null. Red.
  - `roadmap-loop-conductor.test.mjs`, after `owner-line-by-hand AC-4 request: train exits 3 ...`;
    `DISPUTE` is `decided(rowOf('stop-review-deadlock', { reviewers: ['code-quality-reviewer'] }))`
    and the standing file `## Delegations\n- review-round: delegated to Kaue: "one more round at a deadlock"\n`:
    - D2 `dispute-delegation AC-4 helperEnd: a review dispute with a review-round delegation is the delegated hold of gate dispute and no owner line`:
      `endOf(DISPUTE, { standing })` with `delegations: { 'review-round': { line: 2, who: 'Kaue', quote: 'q' } }`:
      hold `{ kind: 'delegated', ..., params: { gate: 'dispute', quote: 'q', line: 2, who: 'Kaue' } }`,
      no `ownerWaits.a`, `printed.delegated.gate` `'dispute'`, claim released. Red.
    - D3 `dispute-delegation AC-4 helperEnd: a review dispute with no review-round delegation is the owner's line of gate dispute, as before`:
      `noStanding`, and again with only an `approval` delegation: `ownerWaits.a.gate` `'dispute'`,
      hold `owner`, `printed.gate` `'dispute'`. Green.
    - D4 `dispute-delegation AC-4 request: a dispute request with a review-round delegation keeps the delegated hold, writes no request file and no owner line`:
      `claimedChange({ files: { 'openspec/standing-answers.md': <the file> } })`, `requestOf(root,
      'dispute', draftOf(REQUEST()))`: JSON `delegated: true`, `request: null`, hold
      `delegated` with `params` `{ gate: 'dispute', quote: 'one more round at a deadlock', line: 2, who: 'Kaue' }`,
      no `requests/` folder, no `ownerWaits.a`, no claim; a second root whose file delegates only `approval` gives
      `delegated: false`, the owner hold, `ownerWaits.a.gate` `'dispute'` and `requests/1-dispute.md`
      written, as before. Red.
    - D5 `dispute-delegation AC-4 record-delegated: the delegated dispute prints the delegated words, writes no answer file, and tick-recorded clears the hold`:
      after D4's call, `record-delegated --change a --gate dispute` exits 0 with `words`
      `delegated to Kaue in openspec/standing-answers.md:2: "one more round at a deadlock"` and
      `request` null, no `requests/` folder exists, and `tick-recorded --change a --gate dispute` prints `cleared: true` and the hold is gone. Red.
  - `change-loop-declared-rounds.test.mjs`, after `coordinator-loop-fixes AC-7 T44 ...`:
    - D6 `dispute-delegation AC-4 the skills: the stop-review-deadlock row and the Owner gates record a delegated review round in a conducted run's sweep, never in the drive that reached it`:
      the row (found as T44 finds it) includes each of the four phrases below, and the `## Owner
      gates` section (T44's `section(skillText(), ...)`) the first, the third and the fifth:

      ```text
      The one exception is a conducted roadmap run whose standing answers delegate `review-round`
      after its `record-delegated` action of the gate `dispute`
      never in the drive that reached the deadlock
      delegated to <who> in openspec/standing-answers.md:<line>: "<quote>"
      after the `record-delegated` action of the gate `dispute`
      ```

      Red.
    - D7 `dispute-delegation AC-4 a delegated dispute request writes no file and declare review-round passes right after` (same file, on `resolutionDeadlock()`, real git): the main checkout's standing answers delegate `review-round`, a run file records `feat`; the spawned `roadmap-loop.mjs request --change feat --gate dispute` prints `delegated: true`, `request: null`, no `requests/` folder exists, and `declare(..., 'review-round', ...)` exits 0 and records a round 3 of scope `resolution`. Red before the fix.
  - Counts after H-5 (`grep -c "^test(" <file>`): sessions 192 (171 at the plan base), conductor 179
    (175), standing-answers 12 (11), declared-rounds 14 (12; 13 before D7, which task 1.10 adds). Red at the base: R2, R3, R6, R7, R8,
    R10, U1, U2, U3, U4, U5, U7, U8, D1, D2, D4, D5, D6 (18); green: R1, R4, R5, R9, U6, U9, U10, U11,
    D3 (9).
- **H-6 Existing tests, test table, decisions, effort.**
  - The tests that pin the replaced rules, found by `grep -rn "orderReady\|wakeDue\|claimedAt: null\|ORDER(\|delegations\|'dispute'\|item-turn\|stop-review-deadlock" --include='*.test.mjs' plugins scripts`
    (the new tests of H-5 match it too and are excluded); none is edited:
    - `sessions T-17 orderReady condition 5: an item ordered already gets no second order`: orders at
      `minutes(-1)`, under the bound; stays green.
    - `sessions T-17 orderReady condition 8: a pending order fills the place, a stale pending order frees it`:
      `b`'s order three hours old is past the bound but `a` takes the one place first and `b`'s own
      entry, older than `claimStaleMs()`, is not counted; still `['a']`. The other three
      `condition 8` tests: orders a minute old, or `b` with a live claim; unchanged.
    - `sessions T-18 wakeDue:` (seven), `hold-since AC-4 wakeDue: ...` and `sessions T-43 wake bound:` (ten): `wakeDue` is unchanged
      but for `pastRedo` and the absent `readError`; they prove the extraction.
    - `sessions T-19 conduct: a ready item is ordered once ... and a second call gives none`: the
      second call is milliseconds after the first, under the bound; green.
    - `sessions T-24 lost: marks the session lost, keeps the order and the wake, ...`: its
      `ORDER({ claimedAt: null })` is at the real now, under the bound, and the item is lost; green.
    - The item-turn tests `sessions T-11` to `T-16` and `hold-since AC-1`/`D-1 item-turn`: no change
      folder, or `aa` that is never opened, so nothing is read; but `sessions T-13 item-turn: a change
      with its own folder prints that checkout` creates `openspec/changes/a/proposal.md` only. If
      task 1.8 finds that line unreadable, its fixture adds `addOpen(root, 'a')` (its invariant, the
      claim prints the change's checkout, is unchanged) and that one-line edit is the only test edit.
    - The rename tests of `conduct` (`session-titles T19 AC-7 conduct:`, `T20`, `T21`, `T22`, `T29`
      and `T33 ... conduct:`): fresh `ORDER()` records, renames compared only; a `lines` entry would
      not change them.
    - `conductor AC-7 helperEnd: an owner gate is one line ...; a delegated gate is ...`: gate
      `approval`, read by its own name; green. `owner-line-by-hand AC-3 request: dispute, stage, ...`:
      its file lists `- dispute:` (no `GATE_IDS` entry, dropped by `readStandingAnswers`) and no
      `- review-round:`, so `dispute` stays the owner's; green. `owner-line-by-hand AC-2` of
      `request-file.test.mjs` pins `GATE_IDS` and `REQUEST_GATE_IDS`, unchanged.
    - `coordinator-loop-fixes AC-7 T44` of `change-loop-declared-rounds.test.mjs` pins substrings of
      the row and of `## Owner gates`; H-4 keeps each. `conductor AC-16 rows` pins other rows.
    - `unreadable-line AC-1` to `AC-5` of `roadmap-loop-conductor.test.mjs`: the tick and the typed
      `run`, not edited and not reached by H-2.
  - Test table, one row per variant:

    | AC | Variant | Proof |
    | --- | --- | --- |
    | AC-1 | 30 minutes or more: the same order again, its time recorded, none on the next call | R8; R2 (asserts both ages) |
    | AC-1 | under 30 minutes: no order, the record unchanged | R9; R1 (asserts both ages) |
    | AC-1 | an order time that does not parse (requirements' assumption) | R10; R3 (asserts `'not-a-time'` and `''`) |
    | AC-1 | only an unclaimed order to the current session (claimed, earlier session) | R4; R5 |
    | AC-1 | the conditions of a first order, its own entry taking no place | R6 (asserts each place variant); R7 (asserts each condition) |
    | AC-2 | no order, why printed, the next ready line ordered, no place taken | U4 (asserts both failures); U1 |
    | AC-2 | no wake-up | U5; U3 |
    | AC-2 | only candidates read, the place count included | U2 |
    | AC-2 | a change not open yet is unaffected | U6 |
    | AC-2 | another error stops the call with nothing recorded | U7 |
    | AC-3 | waits, says why, writes no claim | U8 (asserts both failures) |
    | AC-3 | a readable open line, an own live claim, a change not open | U9; U10; U11 |
    | AC-4 | delegated: the `delegated` hold at `stop-review-deadlock` | D2; D1 |
    | AC-4 | delegated: `request` keeps the hold and writes no file | D4; D5 |
    | AC-4 | delegated: `declare review-round` passes right after the request | D7; real run 2.1 case `delegated` |
    | AC-4 | delegated: `record-delegated` prints the words (and the round is declared in the sweep) | D5; real run 2.1 case `delegated`; D6 |
    | AC-4 | not delegated: the owner's line as before | D3; D4 (second root); `owner-line-by-hand AC-3`; real run 2.1 case `not-delegated` |

  - Decisions. ADR 0044 decision 6: "Every other decision that needs the owner (a review round past
    its ceiling, a pull-request decision) is a `waits-for-owner` line too, unless delegated", and "A
    gate file is written by a conductor session (the typed one, or a tick's sweep), never in a
    helper's drive": H-3 and H-4 follow it; no ADR is written. ADR 0054 decision 4: "The order is
    recorded in the run file before it is sent, and an item is ordered at most once. Every later
    message to an item's session is a wake-up". Confirmed by the coordinator at the plan approval: giving again an order no session ever took up is
    the same order (one `orders.<id>` record, rewritten; the message is `itemMessageOf`'s), as the wake
    redo gives a wake again; it does not reverse decision 4, and the ADR is not amended. ADR 0054
    decision 7 ("Nothing runs on a timer"): the repeat happens only in `conduct`.
  - Overlap: `tick-leftover-code-removal` (open) deletes `tickCmd` and its tests in
    `roadmap-loop.mjs`, `roadmap-loop-conductor.test.mjs` and the "A tick" part of the devkit skill;
    this change edits none of those parts, but the same files. Order, from the coordinator at the plan
    approval: the second to reach its pull request merges the base first.
  - Estimate: optimistic 4 h, likely 6 h, pessimistic 9 h (two suite slots and the real run).
    Effort: H-1 Core 0.5 h low; H-2 Core 1 h medium (the memoized read inside the lock's second
    `orderReady` call; mitigation: one `Map` per call, so the read happens once); H-3 Core 0.5 h low;
    H-4 Documentation 0.5 h low; H-5 Testing 2.5 h medium (`openspecFailingFor` counts every call
    naming the id; mitigation: U4 asserts only `calls > 0`, U6 asserts the outcome, not the count);
    real run 1.5 h medium (a scratch project at a review deadlock; mitigation: built with the
    worktree's own fixtures); gates 0.5 h low.
  - Risks: a run's session that never sends an order sends it every 30 minutes (low × low: the
    message only says "read your files again", and `item-turn` of a claimed order is a no-op claim);
    a `review-round` delegation lets every deadlock of a conducted run get one more round, without
    end (low × medium: the owner writes that delegation; none exists today in this repository's
    `openspec/standing-answers.md`, which delegates only `retro`).
  - Assumptions: `localFacts(...).open` lists every change folder of the clone's checkouts
    (`run-file.mjs` `localFacts`); `readAction` returns `{ error }` only for `LoopUsageError` and
    `FlowUsageError` (`roadmap-loop.mjs` `readNext`); `conduct` reads the real clock, so R8 to R10 use
    `ago` with a one-minute margin.

## 1. Order redo, unreadable line, dispute delegation (phase 1)

- [x] 1.1 Write H-5's 27 tests, the two helper edits and the imports in the four test files, before H-1 to H-4; check: `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 192, `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints 179, `grep -c "^test(" plugins/openspec/hooks/standing-answers.test.mjs` prints 12, `grep -c "^test(" plugins/openspec/hooks/change-loop-declared-rounds.test.mjs` prints 13, and `git diff origin/main --stat -- plugins/openspec/hooks/*.test.mjs` names only those four files (AC-1, AC-2, AC-3, AC-4)
- [x] 1.2 Conductor: run `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/standing-answers.test.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs --test-name-pattern="^(sessions T-4[45] |dispute-delegation AC-4 )" --concurrency=3` before H-1; check (red, expected to fail): it exits non-zero with exactly the 18 tests H-5 marks red failing and the 9 it marks green passing, extracted lines in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1, AC-2, AC-3, AC-4)
- [x] 1.3 Make H-1 and H-2's `run-file.mjs` part in `plugins/openspec/hooks/run-file.mjs` (`pastRedo`, `orderReady`, `wakeDue`, their comments); check: `grep -c "WAKE_REDO_MS" plugins/openspec/hooks/run-file.mjs` prints 2 or more and `grep -n "at - sentAt >= WAKE_REDO_MS" plugins/openspec/hooks/run-file.mjs` prints nothing (one copy of the bound, in `pastRedo`), and `git diff origin/main -- plugins/openspec/hooks/run-file.mjs` touches only `pastRedo`, `orderReady`, `wakeDue` and their comments (AC-1, AC-2)
- [x] 1.4 Make H-2's `roadmap-loop.mjs` part (`conductCmd`, `itemTurnCmd`); check: `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` leaves `tickCmd` untouched and adds no message key, and `grep -c "'roadmap-blocked'" plugins/openspec/hooks/roadmap-loop.mjs` prints 5 (3 at the plan base) (AC-2, AC-3)
- [x] 1.5 Make H-3 in `plugins/openspec/hooks/standing-answers.mjs` (`DELEGATION_OF_GATE`, `delegationOf`) and in `roadmap-loop.mjs` (`helperEnd`, `requestCmd`, the import); check: `grep -n "delegations?.\[gate\]\|delegations\[gate\]" plugins/openspec/hooks/roadmap-loop.mjs` prints nothing, `grep -c "delegationOf(" plugins/openspec/hooks/roadmap-loop.mjs` prints 2, and `GATE_IDS` is unchanged in `git diff origin/main -- plugins/openspec/hooks/standing-answers.mjs` (AC-4)
- [x] 1.6 Make H-4 in `plugins/openspec/skills/ship-change/SKILL.md` (row `stop-review-deadlock`), `plugins/openspec/skills/devkit/SKILL.md` (`## Owner gates`) and `docs/openspec-flow.md` (the two sentences); check: `grep -c "The one exception is a conducted roadmap run whose standing answers delegate" plugins/openspec/skills/ship-change/SKILL.md plugins/openspec/skills/devkit/SKILL.md` prints 1 for each file, `grep -c "delegation of the standing answers authorizes one the same way" docs/openspec-flow.md` prints 1, and `python3 scripts/check.py` exits 0 (AC-4)
- [x] 1.7 Conductor: run the command of 1.2 again; check: it exits 0 with the 27 tests passing, extracted lines in `proof/green.txt` (AC-1, AC-2, AC-3, AC-4)
- [x] 1.8 Gate: `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --direct --concurrency=3` green, run by the session under a suite slot, its `selected` lines, `suite:` line and exit line in `proof/direct.txt` and copied into its own `pass` row of `evidence.md`; and `python3 scripts/check.py` exits 0, its own row; each run again after any later merge of the base that stales it; covers AC-1, AC-2, AC-3, AC-4
- [x] 1.9 After the merge of `origin/main` that brings `approval-words-cut` (approved, lands first): its change makes the `stop-review-deadlock` row also hold for a rejection gone stale after a fix, until `declare review-round`. Make `helperEnd`, `requestCmd` and H-4's row text agree with that row, and add one test of the joined condition to `roadmap-loop-conductor.test.mjs`, named `dispute-delegation AC-4 joined: ...`: with a `review-round` delegation, that stale rejection's deadlock is the `delegated` hold of gate `dispute`, and after the sweep's `declare review-round` the deadlock is left; check: the test passes under a suite slot, its extracted lines in `proof/joined.txt` (AC-4)
- [x] 1.10 The real run's fix (H-3, last paragraph): change D4 and D5 and add D7 as H-5 states, run the three red under a suite slot (extracted lines in `proof/fix-red.txt`), then make `requestCmd` write no request file for a delegated dispute, and run them green (`proof/fix-green.txt`); check: `grep -c "^test(" plugins/openspec/hooks/change-loop-declared-rounds.test.mjs` prints 14 (more once 1.9 lands, if 1.9 adds to this file) and the three pass (AC-4)

## 2. The real run and validation (phase 2, the evidence gate)

- [x] 2.1 Conductor: the real run of the run's session at the resolution review's deadlock, the one `stop-review-deadlock` a run reaches today, two cases, `delegated` and `not-delegated`. Each case is a scratch project outside the repository (`/var/tmp/uo-real/<case>`), built by a script in the session's scratch folder with this worktree's fixtures and real git: a two-prs change `feat` whose conflict resolution's review still rejects after round 2 (as `resolutionDeadlock()` of `change-loop-declared-rounds.test.mjs` builds it from `scenario()`), with a `[ ] feat` roadmap line, an items run recording `feat` with an item session id, and `openspec/standing-answers.md` holding `- review-round: delegated to the coordinator session: "one more round at a deadlock"` (case `delegated`) or no delegation (case `not-delegated`). The script runs, from the project, this worktree's `roadmap-loop.mjs` `item-turn`, `helper-next` (ending `waiting-review-dispute` with `detail.resolution`) and `request --gate dispute` with a drafted request; then, after one short login probe, one `claude -p` run per case (the binary by path, `CLAUDE_CONFIG_DIR=$HOME/.claude-ultra`, this worktree's `plugins/openspec` and `plugins/core` loaded with `--plugin-dir`) whose prompt is a later turn of the run's session (read the devkit skill's `/devkit roadmap` step 5 and do it, from the project folder): a typed `/devkit roadmap` in `claude -p` ends at `roadmap-no-session-tool`, since the host has no session tools there. Check, case `delegated`: `request` printed `request: null` and no `requests/` folder exists; the transcript shows `record-delegated --change feat --gate dispute` and then `change-loop.mjs declare feat review-round --stdin words` with the printed words, `declared.json` of `feat` holds one `review-round` step with those words, and the hold is gone; case `not-delegated`: the run file holds one line for the owner of gate `dispute` naming `1-dispute`, no `declared.json` exists, and the transcript shows no `declare`. The first delegated run, on the code before 1.10, stays in the proof as the recorded failure (`proof/real-delegated-first.txt`). Extracted lines, home paths redacted, in `proof/real-delegated.txt` and `proof/real-not-delegated.txt`; cost about 1.5 h of the session and two Sonnet runs of about 10 minutes (AC-4)
- [x] 2.2 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only the files of the preamble and files under `openspec/changes/unsent-order-redo/`, and `git diff --stat origin/main -- plugins/openspec/hooks/guard.mjs openspec/standing-answers.md` prints nothing
- [x] 2.3 Check the proof folder; check: `grep -rn "/Users/\|/home/" openspec/changes/unsent-order-redo/proof/` prints nothing, and `ls openspec/changes/unsent-order-redo/proof/` lists `red.txt`, `green.txt`, `direct.txt`, `fix-red.txt`, `fix-green.txt`, `real-delegated-first.txt`, `real-delegated.txt` and `real-not-delegated.txt` (and `own-files.txt` after 2.4)
- [x] 2.4 Gate: `env TMPDIR=/var/tmp/uo node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the session under a suite slot the coordinator grants, after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines, `suite:` line and exit line in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; `python3 scripts/check.py` exits 0, its own row; `openspec validate unsent-order-redo --type change --strict` exits 0, its own row; covers AC-1, AC-2, AC-3, AC-4

## Workflow follow-up

- Archive the change after the review bench and the merge, then tick `unsent-order-redo`,
  `item-claim-skips-unreadable-line` and `dispute-end-review-round-delegation` in
  `openspec/roadmaps/coordinator.md`.
