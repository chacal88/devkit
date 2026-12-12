<!-- devkit-stage tasks result=passed attempt=2 commit=5a676ada605f4e35cd95276bb34b8d9ffaadf227 -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `suite-slot-outside-a-run` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-6) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a ([proposal.md](proposal.md),
[requirements.md](requirements.md) attempt 1, [release.md](release.md),
[specs/roadmap-conductor/spec.md](specs/roadmap-conductor/spec.md)). Plan base: `5a676ada` on `main`
`96a99218` (train 126). One phase: the code, tests and docs, the checks, the validation and its one
gate, the evidence gate `node scripts/test-suite.mjs --own-files` (1.11).

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `tasks.md` included, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
`tasks.md` when the task is done, the loop reads the ticks there, and a tick does not make the
approval stale, while any other edit of a plan file does. Notes on a task's result go to `evidence.md`
or `proof/`, never onto a task line.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Outside `openspec/changes/suite-slot-outside-a-run/` the files edited are, and
nothing else: `plugins/openspec/hooks/roadmap-loop.mjs` (H-1), `plugins/openspec/hooks/test-slots.mjs`
(header comment only, H-1), `plugins/openspec/hooks/test-slots.test.mjs` (H-3),
`plugins/openspec/hooks/test-suite.test.mjs` (H-3), `CONTRIBUTING.md`, `docs/openspec-flow.md` and
`plugins/openspec/README.md` (H-4). Not edited: `scripts/test-suite.mjs`, `scripts/test-map.json` (no
file is added or moved, H-5), `plugins/openspec/hooks/run-file.mjs`, every skill and agent, `CLAUDE.md`,
`openspec/standing-answers.md`, every ADR, the canonical specs under `openspec/specs/`. No task bumps a
version, edits a `CHANGELOG.md` line or a CI pin, or writes or numbers an ADR: `release.md` carries the
release (ADR 0034).

**How every test run is made (this machine, the Avell).** The tdd-implementer runs no test file: every
task whose check runs a test file (1.3, 1.5, 1.7, 1.11), and the real run (1.6), is the conducting
session's (`Conductor:` or a gate the session runs), and the implementer's brief leaves it out. Every suite run:

- is `env TMPDIR=/var/tmp/ss node scripts/test-suite.mjs ... --concurrency=3`, after
  `mkdir -p /var/tmp/ss` (11 bytes, so the nested run roots of `test-suite.test.mjs` fit and no
  `nested run root:` line is printed);
- runs as a background command of the tool, never with a shell `&` and never as a bare `node --test`;
- runs on the fake git (no `DEVKIT_SUITE_GIT`);
- starts only while no other suite runs on the machine (`pgrep -fa "[s]cripts/test-suite.mjs"` prints
  nothing); the 1-minute load of `uptime` follows the `# <command> at <HEAD>` header line in each
  proof file;
- for the touched test files alone (1.3, 1.5, 1.7), runs the files named and nothing else, and starts
  only while the 1-minute load of `uptime` is under 6;
- for the `--own-files` evidence gate (1.11), starts only after the merge of `origin/main` and the
  coordinator's grant of the slot the session asked for with `WAITING SLOT` (1.10).

A gate's command is written below without the `env TMPDIR=/var/tmp/ss` prefix and `--concurrency=3`;
its `evidence.md` row keeps the literal command and names the prefix and the flag in its result column.
Proof files go under `openspec/changes/suite-slot-outside-a-run/proof/`. Each keeps only the lines its
task names (each test's `✔`/`✖` line, the `ℹ tests`, `ℹ pass` and `ℹ fail` lines, each `selected`
line, the `suite:` line and an `# exit <n>` line), never the raw log, with every home path replaced by
`~`; `grep -rn "/Users/\|/home/" openspec/changes/suite-slot-outside-a-run/proof/` finds nothing before
the first commit that holds the folder.

No test was run while this plan was written: the red and green results named below are read from the
code, and tasks 1.3 and 1.5 are their proof.

## The proof of each variant

| Id | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | two typed whole-suite calls with no run file run one after the other | T-1 (asserts the order `a-start`, `a-end`, `b-start`) and the real run of 1.6 | 1.1, 1.5, 1.6 |
| AC-1 | the second prints `devkit-test: waiting for a whole-suite slot (<folder>)`, the worktree's folder name | T-1 (asserts the line with `basename` of the fixture clone, and the ledger's `owner` while the first runs) and 1.6 (the line names `suite-slot-outside-a-run`) | 1.1, 1.5, 1.6 |
| AC-1 | the ledger holds no entry after both end | T-1 (asserts `suite`, `trainWaiting` and `gates` empty) and 1.6 (the ledger file read after both) | 1.1, 1.5, 1.6 |
| AC-2 | two typed gates with no run file run at once | T-2 (asserts both pids in `gates` at the same time) | 1.1, 1.5 |
| AC-2 | a third waits with `devkit-test: waiting for a gate slot (2 of 2 in flight)` | T-2 (asserts the line and that the third's command never ran) | 1.1, 1.5 |
| AC-2 | the form `['--kind', 'gate', '--', <command>]`, which E-1 drops from the AC-22 usage test, now takes a gate slot with no run file | T-2 (asserts its first call, in exactly that form, exits 0 and its pid is in `gates`; T-1 covers the suite kind) | 1.1, 1.5 |
| AC-2 | the call adds no `DEVKIT_TEST_CONCURRENCY`: unset stays unset | T-2 (the first two commands print `unset`) | 1.1, 1.5 |
| AC-2 | the call adds no `DEVKIT_TEST_CONCURRENCY`: the caller's value passes through | T-2 (a call with `DEVKIT_TEST_CONCURRENCY=7` prints `7`) | 1.1, 1.5 |
| AC-3 | a typed gate inside a conducted run waits by the run's `gates` | T-3 (`gates: 1`: the second waits with `(1 of 1 in flight)`) | 1.1, 1.5 |
| AC-3 | the command gets the run's `concurrency`: a typed gate | T-3 (the first gate prints `5`) | 1.1, 1.5 |
| AC-3 | the command gets the run's `concurrency`: a typed whole suite | T-3 (a typed suite call prints `5`) | 1.1, 1.5 |
| AC-4 | `test-run --change a` with no conducted run: no run file, and a run file with no task | T-4 (for each world: no ledger is made; a held ledger's bytes are unchanged and no wait line is printed), and the unchanged test `capacity AC-22 test-run: no run file, or no task in any run file, runs the command at once with no slot` | 1.1, 1.5 |
| AC-4 | `test-run --train` with no conducted run: no run file, and a run file with no task | T-4 (the same assertions for each world) | 1.1, 1.5 |
| AC-4 | a plain `node scripts/test-suite.mjs` runs while another process holds the suite slot and leaves the ledger as it was | T-5 in `test-suite.test.mjs` | 1.1, 1.5 |
| AC-4 | `--change ''` and a `--change` with no value stay usage errors (settled fact) | the edited usage test (H-3 E-1) | 1.1, 1.5 |
| AC-5 | `CONTRIBUTING.md` names the command for a whole-suite run | the grep G-1 of 1.8 | 1.4, 1.8 |
| AC-5 | `CONTRIBUTING.md` says a `test-run` is not nested inside another | the grep G-2 of 1.8 | 1.4, 1.8 |
| AC-5 | `docs/openspec-flow.md` says a typed call takes a slot outside a run | the grep G-3 of 1.8 | 1.4, 1.8 |

## The how

- **H-1 The code.** In `plugins/openspec/hooks/roadmap-loop.mjs`:
  - The import from `./run-file.mjs` (line 40 at the plan base) gains `DEFAULT_GATES`.
  - `USAGE` (line 1282 at the plan base): `'| test-run (--change <id> | --train) --kind suite|gate -- <command> | -- <program> <arg>... '`
    becomes `'| test-run [--change <id> | --train] --kind suite|gate -- <command> | -- <program> <arg>... '`.
  - `testRunCmd` (lines 2766 to 2809 at the plan base):
    - After `const kind = opts.value['--kind'];`, two constants: `const change = opts.value['--change'];`
      and `const typed = !opts.flag['--train'] && change === undefined;`.
    - The usage check refuses, with the message
      `` `test-run takes --change <id>, --train or neither, and --kind suite|gate; ${USAGE}` ``: a kind
      other than `suite` and `gate`, any positional word, `--train` with `--change`, and a `--change`
      whose value is empty (`!typed && !opts.flag['--train'] && !change`). `--change` with no value is
      already refused by `parseOpts` (`--change needs a value`), exit 3.
    - `owner` becomes `opts.flag['--train'] ? '@train' : typed ? basename(rootOf(ctx.cwd)) : changeIdOf('--change', change)`.
      `basename` is already imported from `node:path`; `rootOf` is the folder holding `openspec/changes`,
      so in a worktree it is the worktree's folder.
    - `const slotted = conducted.length > 0;` becomes `const slotted = typed || conducted.length > 0;`.
    - `source` reads `conducted.length > 0 ? ... : null` in place of `slotted ? ... : null`, its inner
      expression unchanged (the run file recording `owner`, else the first conducted run): a typed
      call's owner is a folder name, which `runFileOfChange` looks up as it looks up a change id.
    - `caps` stays `source ? capacityOf(source.run) : null`. The `waitForSlot` call passes
      `gates: caps?.gates ?? DEFAULT_GATES` in place of `gates: caps.gates`. The child's environment
      keeps `...(caps ? { DEVKIT_TEST_CONCURRENCY: String(caps.concurrency) } : {})`, so a typed call
      with no conducted run sets nothing and the caller's own value passes through.
    - `give`, `beat`, the signal handlers, the spawn and the exit code are unchanged.
  - The comment above `testRunCmd` (lines 2763 to 2765 at the plan base) says: the form is
    `test-run [--change <id> | --train] --kind suite|gate -- <command>` (D-25; suite-slot-outside-a-run);
    a call with `--change` or `--train` and no conducted run on the clone runs at once with no slot; a
    typed call, with neither, always takes its slot, owned by its worktree's folder name, at the
    conducted run's caps when there is one, else at `DEFAULT_GATES` gates and no files cap; the rest
    (the slot rules, `sh -c` for one argument, the program for several words,
    `DEVKIT_TEST_CONCURRENCY` from the caps, the slot given back at the end or on SIGINT and SIGTERM)
    as today.
  - In `plugins/openspec/hooks/test-slots.mjs`, the header comment only: line 1-2's "so that a
    conducted roadmap run caps them" says "so that a conducted roadmap run, and a typed `test-run`
    with neither `--change` nor `--train`, cap them"; line 7's "`owner` a change id or `@train`" says
    "`owner` a change id, `@train`, or the folder name of the worktree a typed `test-run` runs in".
    No code line of `test-slots.mjs` changes: `git diff origin/main -- plugins/openspec/hooks/test-slots.mjs`
    shows only lines starting with `//`.
- **H-2 The existing tests that pin what changes.** Found at the plan base by
  `git grep -n "test-run" -- '*.test.mjs'`, `git grep -n "testRunCmd\|test-slots\|DEVKIT_STATE_DIR\|DEVKIT_TEST_CONCURRENCY" -- '*.test.mjs'`,
  `git grep -n "test-run takes\|test-run needs\|test-run (--change\|not capped\|records a task is not" -- '*.test.mjs' '*.py'`,
  and by the readers of the edited documents (`scripts/test-map.json` keys `CONTRIBUTING.md`,
  `docs/openspec-flow.md`, `plugins/openspec/README.md`). No message key is touched: `test-run`'s lines
  are fixed strings of `test-slots.mjs`, rendered by no message table, and no output field is added.
  Every hit, and whether it changes:
  - `test-slots.test.mjs` line 301, `capacity AC-22 test-run: no -- or an empty command exits 3 with
    nothing taken, and so does a missing kind`: its case `['--kind', 'gate', '--', 'true']` pins the
    typed form as a usage error. Edited (E-1): that case, and only that one, leaves its list. The test
    that proves the dropped form now takes a slot is T-2 (typed gates, `--kind gate`, no run file);
    T-1 is the suite kind.
  - Same file, line 225, `capacity AC-22 test-run: no run file, or no task in any run file, runs the
    command at once with no slot` (`--change a`), lines 235 and 245 (`--change a`, no run file), and
    lines 253, 262, 274, 284 and 291 (`--change a` or `--train` with a task): their forms keep their
    behaviour; not edited.
  - Same file, lines 26 to 192 and 310 to 405: the module's exports, called directly; not edited.
  - `roadmap-loop-sessions.test.mjs` line 1476, `sessions T-37 test-run: an items run caps the
    command's files at once, an ended one and one with no item do not` (`--change a`): unchanged
    behaviour; not edited. Line 1142 to 1144 (the skill's "outside `test-run`" lines): the skill is not
    edited.
  - `roadmap-loop-conductor.test.mjs` line 1525 (`conductor AC-22 helper-next: every agent action
    carries the cap sentence ...`, and the lone brief holds no `test-run`), line 1582 (`conductor AC-22
    test-run --train renews the train claim's heartbeat ...`), line 1032 (`writeLedger`, the train's
    work read by `trainAtWorkOf`), lines 2065, 2136 and 2151 (the skill's text): `capSentence`, the
    briefs, the skill and the `--train` form are unchanged; not edited.
  - `train-head-gate.test.mjs` line 865 (the `trainHead` brief with `test-run --change <id> --kind
    gate`): unchanged; not edited.
  - `test-suite.test.mjs`: line 584 `suite-speed AC-7 ...` (every listed document holds
    `node scripts/test-suite.mjs`; the new `CONTRIBUTING.md` paragraph adds one more occurrence),
    line 614 `suite-speed AC-8 CLAUDE.md and CONTRIBUTING.md state the measured time` (reads the
    paragraph right after the first `node scripts/test-suite.mjs` of `CONTRIBUTING.md`, line 64 at the
    plan base; the new paragraph goes after it, H-4, so that paragraph is unchanged), line 1003
    `suite-tmpdir-nested-root AC-3 T-5 ...` (the paragraph holding "so the run root takes at most 71";
    unchanged), line 408 `suite-speed env: ...` (`DEVKIT_STATE_DIR` and `DEVKIT_TEST_CONCURRENCY`
    cleared for the children; `scripts/test-suite.mjs` is not edited) and line 230 `suite-capacity
    AC-22 DEVKIT_TEST_CONCURRENCY=1 ...`: not edited.
  - `forced-failure-recipe.test.mjs` (the `CONTRIBUTING.md` paragraphs holding
    "second top-level `context:` key"; the new paragraph holds no such phrase), `guard.test.mjs` lines
    687, 707, 838 and 849 (links and ADR references of `docs/openspec-flow.md` and `CONTRIBUTING.md`;
    no link is added or removed), `removed-reader-prose.test.mjs` (`docs/openspec-flow.md` holds no
    "the conductor's" or "conductor reads" outside its two allowed forms; the new text holds neither),
    `status-line.test.mjs`, `refused-commit.test.mjs`, `train-head-gate.test.mjs` and
    `plugins/core/skills/review-change/scripts/review-round.test.mjs` (other sections of
    `docs/openspec-flow.md`), `change-loop-compozy*.test.mjs` (other parts of
    `plugins/openspec/README.md`) and `test-map-documents.test.mjs` (no new document read): not edited.
  - After H-3, the same greps also find the change's own five new tests (their names start with
    `suite-slot-outside-a-run AC-`) and their fixtures; those are the only new hits.
- **H-3 The tests.** Every new test name starts with `suite-slot-outside-a-run AC-`, so the pattern
  `^suite-slot-outside-a-run ` selects them. In `plugins/openspec/hooks/test-slots.test.mjs`, after
  the usage test (before the `helper-conductor-nits (AC-1)` banner), a banner
  `// ================================================================ suite-slot-outside-a-run` and the
  comment: "Invariant: a `test-run` that names neither a change nor the train takes its slot of the
  machine's ledger in every clone, conducted or not, owned by its worktree's folder name, at 2 gates
  and no files cap of its own outside a run and at the run's caps inside one; every other form, and a
  test command run without `test-run`, takes no slot outside a run. Layer: roadmap-loop.mjs#testRunCmd,
  driven as a process on a fixture clone, against test-slots.mjs. Suite: test-slots." The file's
  imports gain `basename` from `node:path`. Each holding command waits for its own release file
  (`while [ ! -e <release> ]; do sleep 0.1; done`) under `sh -c`, so no test leans on a duration; the
  waits use the file's `until` helper, and the env of every world here deletes
  `DEVKIT_TEST_CONCURRENCY`.
  - **T-1** `suite-slot-outside-a-run AC-1 T-1 test-run: with no run file two typed whole-suite calls
    run one after the other, the second waits naming the worktree folder, and no slot is left`: on
    `clone({ task: undefined })`, call A `['--kind', 'suite', '--', <append a-start; hold; append a-end>]`;
    once `readSlots` shows `suite.pid === A.child.pid`, assert `suite.owner === basename(world.root)`;
    start call B `['--kind', 'suite', '--', <append b-start>]`; once B's stderr holds
    `` `devkit-test: waiting for a whole-suite slot (${basename(world.root)})` ``, assert the order file
    reads `a-start\n` only, then write A's release file. Both exit 0; the order file reads
    `a-start\na-end\nb-start\n`; B's stderr holds the wait line once; `readSlots` gives `suite` null,
    `trainWaiting` null and `gates` `[]`. B takes the slot on its next round, so the test lasts one
    `SLOT_STEP_MS` (15 s) beyond A. Red at the base (A exits 3, the `until` fails).
  - **T-2** `suite-slot-outside-a-run AC-2 T-2 test-run: with no run file two typed gates run at once,
    a third waits at 2 of 2, and the call sets no DEVKIT_TEST_CONCURRENCY`: on `clone({ task: undefined })`,
    gates A and B, each called as `['--kind', 'gate', '--', <command>]` (the form E-1 drops from the
    usage test, with no `--change` and no `--train`), each write `${DEVKIT_TEST_CONCURRENCY-unset}` to a
    file of their own and hold; the test asserts that A's pid is in `gates` (the dropped form takes a
    slot) and, at its end, that A exits 0 (not the usage error's 3). Once `gates` holds both pids (each
    `owner` the folder name), gate C (its command writes a marker) is
    started; once C's stderr holds `devkit-test: waiting for a gate slot (2 of 2 in flight)`, C gets
    `SIGTERM` and exits 143, and its marker does not exist. A and B are released, exit 0, and each file
    reads `unset`. A fourth call with the world's env plus `DEVKIT_TEST_CONCURRENCY: '7'` prints `7`
    to its file. `readSlots` then gives `gates` `[]` and `suite` null. Red at the base.
  - **T-3** `suite-slot-outside-a-run AC-3 T-3 test-run: inside a conducted run a typed gate waits by
    the run's gates, and a typed gate and a typed suite get its concurrency`: on
    `clone({ capacity: { suites: 1, gates: 1, concurrency: 5, at: NOW.toISOString() } })` (a run file
    with a task), gate A writes `$DEVKIT_TEST_CONCURRENCY` and holds; once `gates` holds A, gate B is
    started; once B's stderr holds `devkit-test: waiting for a gate slot (1 of 1 in flight)`, B gets
    `SIGTERM` (exit 143). A is released, exits 0, its file reads `5`. A typed suite call writing
    `$DEVKIT_TEST_CONCURRENCY` then exits 0 with `5`. `readSlots` gives `gates` `[]` and `suite` null.
    Red at the base.
  - **T-4** `suite-slot-outside-a-run AC-4 T-4 test-run: with no conducted run --change and --train
    run at once, make no ledger and leave a held one as it was`: for each world of
    `clone({ task: undefined })` and `clone({ task: null })`, and each form of
    `['--change', 'a', '--kind', 'suite']` and `['--train', '--kind', 'suite']`: (a) with no ledger file
    the command writes its marker, exits 0, and `test-slots.json` does not exist; (b) with a ledger
    written first whose `suite` is `{ owner: 'x', pid: process.pid, clone: '/clone-x', at: <now> }` (a
    live pid, a fresh time), the command writes its marker, exits 0, its stderr holds no
    `devkit-test:`, and the ledger file's bytes equal those written. Each assertion message names the
    world and the form. Green at the base.
  - **E-1** (the edited usage test, line 301): the case `['--kind', 'gate', '--', 'true']`, the typed
    gate form, is the one case removed from its list (T-2 proves that form now takes a gate slot), and
    three cases are added: `['--change', '', '--kind', 'gate', '--', 'true']`,
    `['--kind', 'gate', '--change', '--', 'true']` (a `--change` with no value) and `['--', 'true']`
    (no kind). The test's name and its other cases stay. Green at the base (each new case already
    exits 3 there).
  - In `plugins/openspec/hooks/test-suite.test.mjs`, at the end of the file, a banner
    `// ---------------------------------------------------------------- suite-slot-outside-a-run` and
    the comment: "Invariant: `scripts/test-suite.mjs` started on its own takes no test slot: it starts
    while another process holds the machine's whole-suite slot and leaves the ledger's bytes as they
    were. Layer: the script, run on a synthetic tree with `DEVKIT_STATE_DIR` set. Suite: test-suite."
    - **T-5** `suite-slot-outside-a-run AC-4 T-5 a plain run starts while another process holds the
      whole-suite slot and leaves the ledger as it was`: a state folder `tmpFolder('devkit-suite-state-')`
      holding `test-slots.json` with the T-4 (b) ledger (`pid: process.pid`); a `tree` with one
      passing `probe` file; `run(root, [], { env: { DEVKIT_STATE_DIR: state } })` exits 0,
      `either(out)` holds no `devkit-test:`, the ledger file's bytes are unchanged, and
      `readdirSync(state)` is `['test-slots.json']`. The test imports no module of `plugins/`. Green at
      the base.
- **H-4 The documents** (each sentence in English; `python3 scripts/check.py` reads them):
  - `CONTRIBUTING.md`: a new paragraph, indented three spaces like its neighbours, between the
    paragraph that starts "`scripts/test-suite.mjs` runs every `*.test.mjs`" (line 64 at the plan base)
    and the one that starts "The tests run on a fake git by default (ADR 0041)." It says: to run the
    whole suite while other sessions may run tests on the same machine, run
    `node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs`;
    it takes the machine's whole-suite slot (the ledger of `plugins/openspec/hooks/test-slots.mjs`) with
    no roadmap run, prints one `devkit-test: waiting for a whole-suite slot (<owner>)` line while
    another whole suite holds it, runs the suite once the slot is free and gives the slot back when the
    suite ends; `--kind gate -- <command>` takes one of the gate slots instead; a plain
    `node scripts/test-suite.mjs` takes no slot. It ends: "Never run a `test-run` inside another
    `test-run`'s command: an inner whole-suite call waits on the slot its outer call holds until that
    slot is two hours old."
  - `docs/openspec-flow.md`, paragraph "The test capacity" (line 329 at the plan base): the command
    `` `roadmap-loop.mjs test-run (--change <id> | --train) --kind suite|gate -- <command>` `` stays;
    the sentence "A project with no run file that records a task is not capped, and the merge of a pull
    request whose files are all under `openspec/` first runs the project's live-document tests
    (`delivery.live`) on its head." becomes two: "Outside a conducted run a call with `--change` or
    `--train` runs its command at once with no slot, and a test command run without `test-run` (a plain
    `node scripts/test-suite.mjs` among them) takes no slot at all; a typed call that names neither,
    `roadmap-loop.mjs test-run --kind suite|gate -- <command>`, takes its slot of the same ledger in
    every project, named by the folder of its worktree, with 2 gate slots and no
    `DEVKIT_TEST_CONCURRENCY` of its own when no run is conducted on the clone and with the run's caps
    when one is (this repository's `CONTRIBUTING.md` names it for a whole-suite run). The merge of a pull
    request whose files are all under `openspec/` first runs the project's live-document tests
    (`delivery.live`) on its head."
  - `plugins/openspec/README.md`, the `hooks/test-slots.mjs` row (line 34 at the plan base, outside the
    generated `catalog:` block): "a clone with no run that records a task is not capped" becomes
    "outside a conducted run only a typed `test-run`, with neither `--change` nor `--train`, takes a
    slot (2 gates, no files cap)".
- **H-5 The test map.** No file is added, moved or deleted. Every touched path is covered at the plan
  base: `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/test-slots.mjs` are exact
  keys of `files` and `direct`; the two touched test files select themselves (S1); `CONTRIBUTING.md`,
  `docs/openspec-flow.md` and `plugins/openspec/README.md` are exact keys of `files`; the change's own
  folder is under `openspec/` (S5). `selectTests` over these own files at the plan base gives `files`
  with 85 test files in the full tier (55 of them on the map's `slow` list) and 31 in the direct tier;
  the evidence gate (1.11) is the full tier, so it is this change's longest run.
- **H-6 Risks and estimate.** Estimate: 2 h optimistic, 3 h likely, 5 h pessimistic, the evidence gate
  included.

  | Component | Hours | Type | Risk |
  |---|---|---|---|
  | `testRunCmd`, `USAGE`, the comments (H-1) | 0.5 | Core | low |
  | T-1 to T-5 and E-1 (H-3) | 1 | Testing | medium |
  | The three documents (H-4) | 0.5 | Documentation | low |
  | The real run, the checks, the greps and the gate (1.6 to 1.11) | 1 | Testing | medium |

  - T-1 lasts one 15-second step beyond its first call (MEDIUM probability × LOW impact): the step is
    the ledger's fixed `SLOT_STEP_MS`, which this change does not touch; mitigation: one test pays it,
    every other wait is ended by `SIGTERM` after its first wait line.
  - A process test that holds a slot leaks when it fails mid-way (LOW × MEDIUM): each world has its
    own `DEVKIT_STATE_DIR`, so no other test reads that ledger, and a dead pid frees its slot.
  - A typed call in a folder named `@train` would read as the train (LOW × LOW): no worktree of this
    flow is named so (`CLAUDE.md`: a worktree is named after its change); left as it is, named here.
  - The evidence gate's 85 files load the machine for long (HIGH × LOW): it runs only on the
    coordinator's slot (1.10) at `--concurrency=3`.
  - Assumptions: `rootOf` is the worktree folder (`guard.mjs#findRoot`, the first folder up holding
    `openspec/changes`); `run-file.mjs#DEFAULT_GATES` is 2; the ledger's rules let a gate start beside a
    change's whole suite (`test-slots.mjs#tryTakeSlot`), which keeps ADR 0037's rejected global lock
    out. Dependencies: none open (requirements.md, the coordinator's answers 1 to 5).

## 1. The typed call, its tests, its documents and the evidence gate (one phase)

- [x] 1.1 Write the tests of H-3 in `plugins/openspec/hooks/test-slots.test.mjs` (T-1 to T-4, E-1, the banner, the comment and the `basename` import) and `plugins/openspec/hooks/test-suite.test.mjs` (T-5, its banner and comment), and nothing else in either file (AC-1, AC-2, AC-3, AC-4). Check: `git diff origin/main --stat -- plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/test-suite.test.mjs` names both files; `git grep -c "^test('suite-slot-outside-a-run AC-" -- plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/test-suite.test.mjs` gives 4 and 1; `git grep -nF "['--kind', 'gate', '--', 'true']" -- plugins/openspec/hooks/test-slots.test.mjs` prints nothing (the leading bracket leaves out the added `['--change', '', ...]` case).
- [x] 1.2 Conductor: run `python3 scripts/check.py` on the tests of 1.1. Check: it prints `all checks passed`.
- [x] 1.3 Conductor: the red half: `env TMPDIR=/var/tmp/ss node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/test-suite.test.mjs --test-name-pattern="^suite-slot-outside-a-run |^capacity AC-22 test-run: no -- or an empty command" --concurrency=3`, before 1.4, its extracted lines in `proof/red.txt`. Check: it exits 1; the `✖` lines are exactly T-1, T-2 and T-3; T-4, T-5 and the edited usage test are `✔`.
- [x] 1.4 Make the edits of H-1 in `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/test-slots.mjs` and of H-4 in `CONTRIBUTING.md`, `docs/openspec-flow.md` and `plugins/openspec/README.md` (AC-1 to AC-5). Check: `git diff origin/main -- plugins/openspec/hooks/test-slots.mjs` adds and removes only lines starting with `//`; `git diff origin/main --name-only` names exactly the seven files of the preamble plus this change's folder; `python3 scripts/gen-catalog.py --check` exits 0.
- [x] 1.5 Conductor: the green half: the 1.3 command again, after 1.4, its extracted lines in `proof/green.txt`. Check: it exits 0, every selected test is `✔`, and `ℹ fail 0`.
- [x] 1.6 Conductor: the real run (AC-1) in this worktree, on a scratch ledger folder `/var/tmp/ss/real` made by `mkdir -p` (outside the repository, nothing to delete in the repository): call A, `env DEVKIT_STATE_DIR=/var/tmp/ss/real node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- sh -c 'date +%s; sleep 5; date +%s'`, as a background command of the tool; once `/var/tmp/ss/real/test-slots.json` shows a `suite` entry, call B, the same with `sh -c 'date +%s'`, as a second background command. After both end, `cat /var/tmp/ss/real/test-slots.json`. Save in `proof/real-run.txt` the two commands, each call's output and exit code, and the ledger. Check: B's stderr holds `devkit-test: waiting for a whole-suite slot (suite-slot-outside-a-run)`; B's time is not before A's second time; both exit 0; the ledger's `suite` is null and `gates` is `[]`.
- [x] 1.7 Conductor: the touched test files alone, a plain check before the gate (not a gate): `env TMPDIR=/var/tmp/ss node scripts/test-suite.mjs plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/test-suite.test.mjs --concurrency=3` (every test of both files), started while the 1-minute load of `uptime` is under 6, its `ℹ tests`, `ℹ pass`, `ℹ fail` lines, its `suite:` line and its exit line saved as `proof/touched-files.txt` (AC-1 to AC-4). Check: it exits 0 with `ℹ fail 0`.
- [x] 1.8 The greps of AC-5 and the scope, saved with their commands and output as `proof/greps.txt` (AC-5). G-1: `grep -c "node plugins/openspec/hooks/roadmap-loop.mjs test-run --kind suite -- node scripts/test-suite.mjs" CONTRIBUTING.md` gives 1. G-2: `grep -c "Never run a .test-run. inside another" CONTRIBUTING.md` gives 1. G-3: `grep -c "a typed call that names neither" docs/openspec-flow.md` gives 1. G-4: `grep -rn "records a task is not capped" CONTRIBUTING.md docs/openspec-flow.md plugins/openspec/README.md` prints nothing. G-5: `git grep -n "suite-slot-outside-a-run AC-" -- plugins scripts` gives exactly the five new test names of H-3 (four in `test-slots.test.mjs`, one in `test-suite.test.mjs`). Scope: `git diff --name-only origin/main` and `git status --short` name only the seven files of the preamble and files under `openspec/changes/suite-slot-outside-a-run/`, and `git diff --stat origin/main -- scripts/test-map.json scripts/test-suite.mjs CLAUDE.md` prints nothing.
- [x] 1.9 Run `openspec validate suite-slot-outside-a-run --type change --strict`, `python3 scripts/gen-catalog.py --check` and `python3 scripts/check.py`. Check: the first prints `Change 'suite-slot-outside-a-run' is valid`, the second exits 0, the third prints `all checks passed`; `grep -rn "/Users/\|/home/" openspec/changes/suite-slot-outside-a-run/proof/` prints nothing.
- [x] 1.10 Conductor: right before the gate, merge `origin/main` (train 127 edits `plugins/openspec/hooks/roadmap-loop.mjs` and `plugins/openspec/hooks/guard.mjs`), then tell the coordinator `WAITING SLOT` and wait for its grant. A merge that moves `testRunCmd`, `test-slots.mjs`, the edited paragraphs or `scripts/test-map.json` redoes H-2 and H-5 and edits this plan and `proposal.md` in the same commit (a plan edit goes to readiness and the owner's approval again), and runs 1.7 and 1.8 again. Check: the slot is granted, and `git status --short` shows no unmerged path.
- [x] 1.11 Gate: `node scripts/test-suite.mjs --own-files` green, the change's one gate, run by the session on the coordinator's slot after the last merge of the base (the evidence gate; run again after any later merge that stales it), with the prefix of the test-run rules (AC-1 to AC-5); its `selected` lines, `suite:` line and exit line saved as `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts.
- The pr-verifier writes `evidence.md` from the proof files of 1.3, 1.5, 1.6, 1.7, 1.8 and 1.11; the
  gate is its own `pass` row.
- At the retro, add a roadmap line to the named roadmap that holds this change (round "follow-ups of
  suite-slot-outside-a-run"): a typed `test-run --kind suite` nested inside a held whole-suite slot
  waits on itself until the slot is two hours old; it is not part of this change.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at
  the merge.
- The delivery reads `release.md` (devkit-openspec, patch): no version, no `CHANGELOG.md` entry, no
  ADR number in this change.
