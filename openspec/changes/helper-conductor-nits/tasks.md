<!-- devkit-stage tasks result=passed attempt=1 commit=d091094036273ddc570d301932e0eed026bda3c0 -->
# Tasks

Change: `helper-conductor-nits` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/roadmap-conductor/spec.md`,
`specs/change-coordination/spec.md`, `release.md`). Plan base: `d0910940` on `0c9f6b57`;
`origin/main` at `a2dc26d0`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-9).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Edited files, and nothing else: `plugins/openspec/hooks/test-slots.mjs`,
`plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/test-slots.test.mjs`,
`plugins/openspec/hooks/change-loop-next.test.mjs`, `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
`plugins/openspec/hooks/test-suite.test.mjs`, `plugins/core/skills/review-change/scripts/review-round.test.mjs`,
and this change's folder. Not edited: any `SKILL.md`, agent or doc; `run-file.mjs`; `roadmap-loop.mjs`;
`deliver-check.mjs`; `scripts/test-suite.mjs`; `scripts/test-map.json` (no file is added or moved,
H-2); `CLAUDE.md`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an ADR:
`release.md` carries the release (ADR 0034).

**How every test run is made (this Mac).** Run every test file through `node scripts/test-suite.mjs`,
never bare `node --test`, always as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 ...` (the gates put
`--concurrency=3` after `--own-files --direct` or `--own-files`); `mkdir -p /var/tmp/devkit-suite`
first. Before each run: `df -h /` shows free space; `/var/tmp/devkit-suite/whole-suite.lock` does not
exist (while it exists, run no suite file at all and wait); `uptime` shows a 1-minute load under 8
(else wait). Check the lock again after each run. Run each command as a background command of the
tool, never with a shell `&`, with no other suite of this session running, and save its output, as
printed, under `openspec/changes/helper-conductor-nits/proof/`. No whole-suite run. Every scratch copy
goes to the session's scratchpad, never into the tree; end every task with `git status --short`.
Every brief handed for this change carries this paragraph.

| Id | Tasks |
|---|---|
| AC-1 | 1.2, 1.3, 1.6, 1.7, 2.5, 2.8 |
| AC-2 | 1.4, 1.5, 1.6, 1.7, 2.5, 2.8 |
| AC-3 | 2.1, 2.2, 2.5, 2.6, 2.8 |
| AC-4 | 2.3, 2.4, 2.5, 2.6, 2.8 |
| AC-5 | 1.3, 1.5, 1.6, 2.6, 2.8 (H-2 lists what stays unedited and green) |

## The how

**H-1 The base.** The plan reads `d0910940` (the open commit) on `0c9f6b57`. `origin/main` is at
`a2dc26d0` (train 65: `merge-setup-at-base`, `request-file-write-race`), which changes
`deliver-check.mjs` outside `parseTasks` and no other file this plan names (checked with
`git diff --stat HEAD...origin/main`). No sibling change in flight names `test-slots.mjs`,
`readsAsGate`, the conductor skill tests, the review round text tests or the ceiling test at plan
time. Task 1.1 merges `origin/main`; when an anchor of H-3 to H-8 moved, the same commit corrects this
plan and `proposal.md` (CLAUDE.md, the base-merge rules).

**H-2 What the plan searched, and what stays green unedited.** Searched by name over every file of
the repository but the archive: `test-slots`, `readSlots`, `liveOnly`, `tryTakeSlot`, `waitForSlot`,
`releaseSlots`, `trainWaiting`, `trainAtWorkOf`, `trainAtWork`, `readsAsGate`, `gate-form`,
`handedOutcome`, `parseTasks`, `PROBE_WAIT_MS`, `DEVKIT_TEST_CONCURRENCY`, and each sentence the
reworded tests pin. Callers of the ledger: `run-file.mjs#trainAtWorkOf` (`readSlots({ env })`, the
real clock) and `roadmap-loop.mjs` (`waitForSlot`, `releaseSlots`); `scripts/test-suite.mjs` reads
no ledger (only `DEVKIT_TEST_CONCURRENCY`, line 351); no panel, CompozyOS or Python file reads it.
`readsAsGate` has one caller, `handedOutcome`; `facts.handed` (`change-loop.mjs`, near line 1736)
leaves out every task `parseTasks` reads as a gate. No file is added or moved, so
`scripts/test-map.json` is not edited: `test-slots.mjs` maps to `git-seam.test.mjs`,
`roadmap-loop-conductor.test.mjs` and `test-slots.test.mjs` (direct: `test-slots.test.mjs`);
`change-loop.mjs` maps to its own tests; each edited test file selects itself and the map's
`scanners` (`git-seam`, `guard`, `test-suite`, `test-tmp`).

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `capacity AC-22 suite: a second whole suite waits ...`, `capacity AC-22 train: a train suite waiting keeps ...`, `capacity AC-22 train: while the train suite runs or waits ...`, `capacity AC-22 train: the train waits for the gates in flight ...`, `capacity AC-22 dead pid: its slot is taken, the injected alive deciding`, `capacity AC-22 release: ...` (`test-slots.test.mjs`) | entries taken at the file's `NOW` (2026-11-28) and read back through the `ledger()` helper's `read`, which passes no clock | would read those entries as more than two hours old and fail: the helper passes `now: NOW` (H-4) |
| `capacity AC-22 clones: two clone roots on one state folder share the whole-suite slot` (`test-slots.test.mjs`) | `readSlots({ env, alive: always })` of an entry taken at `NOW` | the same: the call passes `now: NOW` (H-4) |
| `capacity AC-22 wait: waitForSlot logs its first wait line once, nothing on later rounds, and sleeps the step between rounds` (`test-slots.test.mjs`) | an entry taken at `NOW`, then `waitForSlot`, which reads the real clock | the entry would be free at once: it is taken with `{ now: new Date() }` (H-4) |
| the other `capacity AC-22 ...` tests of `test-slots.test.mjs` (constants, paths, an empty ledger, the gates' cap, a dead pid with the default `alive` (its `at` is `'a'`), a free slot at once, the shape on disk, every `test-run` process test) | entries taken and read at one clock, entries with an `at` that is no date, or entries written by a `test-run` process at the real time | unchanged, not edited |
| `conductor AC-18 train claim: an idle-old heartbeat with the train lock live, a live @train suite or trainWaiting in the ledger, or a fresh heartbeat, keeps the claim busy` (`roadmap-loop-conductor.test.mjs`) | ledger entries at `ago(1)` (a minute before the real clock) | within two hours: unchanged |
| the `trainAtWork` facts of `tick-gate.test.mjs`, the `busy(...)` calls of `conductor AC-18 train claim: TRAIN_IDLE_MS ...` | a given `trainAtWork` boolean, no ledger | unchanged |
| the K1 tests of `change-loop-next.test.mjs` (`... starts with Gate but not Gate: ends blocked gate-form ...` with `Gate (no test command is declared): ...`; the commit and plain-task re-hands) | `Gate (`, a commit range, plain work | `Gate (` still reads as a gate; the others read no `gate` prefix: unchanged |
| the blocked reasons render test of `roadmap-loop.test.mjs` (`blocked-why.gate-form`'s `task`) | the message table | no message changes: unchanged |
| the `parseTasks` tests of `deliver-check-items.test.mjs`, `deliver-check-records.test.mjs`, `deliver-check-archive-summary.test.mjs` | the checker's `Gate:` | `deliver-check.mjs` is not edited: unchanged |
| `suite-speed AC-1 files run at the same time up to --concurrency`, and the ignored-value and above-the-ceiling cases of `suite-capacity AC-22` (`test-suite.test.mjs`) | `PROBE_WAIT_MS` probes | not edited (AC-4 names the ceiling-1 case only) |

**H-3 The slot's age** (AC-1). Exact code of `plugins/openspec/hooks/test-slots.mjs`; nothing else
changes.

Right after `export const SLOT_STEP_MS = 15_000;` add:

```js
// A slot taken more than this long ago holds no slot, whatever its pid says: the system may give a dead run's pid to another process (helper-conductor-nits).
export const SLOT_MAX_AGE_MS = 2 * 60 * 60 * 1000;
```

Replace `liveOnly` and `readSlots` with:

```js
// An entry holds its slot while its pid is alive and its `at`, when it reads as a date, is at most SLOT_MAX_AGE_MS before `now`; an empty or
// unreadable `at` leaves the judgement to the pid (helper-conductor-nits AC-1).
function liveOnly(ledger, alive, now) {
  const clock = now.getTime();
  const holds = (entry) => {
    if (!alive(entry.pid)) return false;
    const taken = Date.parse(entry.at);
    return !Number.isFinite(taken) || clock - taken <= SLOT_MAX_AGE_MS;
  };
  return {
    version: 1,
    suite: ledger.suite && holds(ledger.suite) ? ledger.suite : null,
    trainWaiting: ledger.trainWaiting && holds(ledger.trainWaiting) ? ledger.trainWaiting : null,
    gates: ledger.gates.filter(holds),
  };
}

// The ledger with the dead pids and the slots older than SLOT_MAX_AGE_MS dropped, judged at `now` (the real clock by default). No lock, no write.
export function readSlots({ env = process.env, alive = pidAlive, now = new Date() } = {}) {
  return liveOnly(rawLedger(env), alive, now);
}
```

In `tryTakeSlot`, `const ledger = readSlots({ env, alive });` becomes
`const ledger = readSlots({ env, alive, now });`. The header comment's last sentence,
`` Every read drops an entry whose pid is not alive. ``, becomes
`` Every read drops an entry whose pid is not alive, or whose `at` reads as a date more than two hours old (`SLOT_MAX_AGE_MS`). ``
`waitForSlot` and `releaseSlots` are not edited: `waitForSlot` calls `tryTakeSlot` with no `now`,
so each round reads the real clock, and a waiting train rewrites its own `trainWaiting`, with a new
`at`, on every round (`if (!waiting) writeLedger(...)`, its own pid), so a long wait is never aged
out. `releaseSlots` reads `rawLedger` and drops nothing by age, as today. The parser's edge input
(config.yaml, "Parsers"): an `at` of `''` or of text that is no date gives `Date.parse` `NaN` and is
judged by its pid; an `at` in the future is younger than two hours and holds; a ledger file that does
not parse is the empty ledger, as today.

**H-4 The tests of the slot's age** (`plugins/openspec/hooks/test-slots.test.mjs`, suite
`test-slots`). First the three edits of H-2, which pass on the base too:

- the `ledger()` helper: `read: () => readSlots({ env, alive: always })` becomes
  `read: () => readSlots({ env, alive: always, now: NOW })`;
- in `capacity AC-22 clones: ...`, `readSlots({ env, alive: always }).suite.clone` becomes
  `readSlots({ env, alive: always, now: NOW }).suite.clone`;
- in `capacity AC-22 wait: waitForSlot logs its first wait line once, ...`, `take('a', 'suite', 101);`
  becomes `take('a', 'suite', 101, { now: new Date() });`.

Invariants of those three tests (kept): a held slot makes the next run wait and the release frees it
(the helper's tests); two clones share one ledger; `waitForSlot` logs once and sleeps the step.
Layer: `test-slots.mjs`. Suite: `test-slots`. Then the import
`import * as SLOTS from './test-slots.mjs';` after the file's other imports, and a new section at the
end of the file:

```js
// ================================================================ helper-conductor-nits (AC-1)
// Invariant: an entry of the ledger (`suite`, `trainWaiting`, each of `gates`) holds its slot while its pid is alive and its `at`, when it
// reads as a date, is at most two hours before the clock; an empty or unreadable `at` is judged by the pid alone; a reader and a taker judge
// alike. Layer: test-slots.mjs#liveOnly, through readSlots, tryTakeSlot and waitForSlot. Suite: test-slots.
const TWO_HOURS = 2 * 60 * 60 * 1000;
const atAgo = (ms) => new Date(NOW.getTime() - ms).toISOString();
const KINDS = ['suite', 'trainWaiting', 'gates'];
// A ledger whose file holds one entry of `kind`, pid 101, taken at `at`.
function aged(kind, at) {
  const l = ledger();
  const entry = { pid: 101, clone: '/c', at };
  writeFileSync(l.file, JSON.stringify({ version: 1, suite: kind === 'suite' ? { owner: 'x', ...entry } : null, trainWaiting: kind === 'trainWaiting' ? entry : null, gates: kind === 'gates' ? [{ owner: 'g', ...entry }] : [] }));
  return l;
}
const heldIn = (read, kind) => (kind === 'gates' ? read.gates.length === 1 : read[kind] !== null);
// What a second run asks against each kind, and the wait it gets while the entry holds.
const ASK = {
  suite: { args: ['b', 'suite', 102], wait: 'devkit-test: waiting for a whole-suite slot (x)' },
  trainWaiting: { args: ['b', 'suite', 102], wait: "devkit-test: waiting for the train's suite" },
  gates: { args: ['c', 'gate', 303, { gates: 1 }], wait: 'devkit-test: waiting for a gate slot (1 of 1 in flight)' },
};
```

Every name starts `helper-conductor-nits AC-1 `. In each test that loops over `KINDS`, every
assertion message names the kind.

| T | Name (after `helper-conductor-nits AC-1 `) | What it asserts |
|---|---|---|
| S0 | `S0 SLOT_MAX_AGE_MS is two hours` | `SLOTS.SLOT_MAX_AGE_MS` equals `TWO_HOURS` |
| S1 | `S1 readSlots drops a suite, trainWaiting or gate entry of a live pid taken more than two hours ago` | for each kind, `aged(kind, atAgo(TWO_HOURS + 1))`: `heldIn(readSlots({ env, alive: always, now: NOW }), kind)` is false |
| S2 | `S2 readSlots keeps each kind taken exactly two hours ago` | the same with `atAgo(TWO_HOURS)`: true |
| S3 | `S3 readSlots keeps each kind with an empty at, its pid deciding` | the same with `''`: true with `alive: always`, false with `alive: () => false` |
| S4 | `S4 readSlots keeps each kind with an at that is no date, its pid deciding` | the same with `'not a date'`: true with `alive: always`, false with `alive: () => false` |
| S5 | `S5 tryTakeSlot takes the slot past each kind taken more than two hours ago and writes the ledger without it` | for each kind, `l = aged(kind, atAgo(TWO_HOURS + 1))`, `l.take(...ASK[kind].args)` is `{ taken: true }`; the file then holds, for `suite`, `suite.pid` 102; for `trainWaiting`, `trainWaiting` null and `suite.pid` 102; for `gates`, gate pids `[303]` (read with `JSON.parse(readFileSync(l.file, 'utf8'))`) |
| S6 | `S6 tryTakeSlot waits for each kind taken exactly two hours ago` | the same with `atAgo(TWO_HOURS)`: `{ taken: false, wait: ASK[kind].wait }` |
| S7 | `S7 tryTakeSlot waits for each kind with an empty at` | the same with `''` |
| S8 | `S8 tryTakeSlot waits for each kind with an at that is no date` | the same with `'not a date'` |
| S9 | `S9 readSlots with no clock judges at the real time` | a `suite` entry taken at `new Date(Date.now() - TWO_HOURS - 60_000).toISOString()` reads `suite: null` through `readSlots({ env, alive: always })`; one at `new Date(Date.now() - 60_000).toISOString()` reads pid 101 |
| S10 | `S10 waitForSlot takes on its first round the slot past a whole suite taken more than two hours ago, logging and sleeping nothing` | a `suite` entry at `new Date(Date.now() - 3 * TWO_HOURS / 2).toISOString()`; `waitForSlot({ owner: 'b', kind: 'suite', clone: '/c', pid: 102, gates: 2, env, alive: always, sleep, log })` with a `log` that records its lines and a `sleep` that records its argument and then calls `releaseSlots({ pid: 101, env })` (so the base's code ends after one round instead of waiting for ever): both lists empty, and `readSlots({ env, alive: always }).suite.pid` is 102 |

**H-5 The train at work** (AC-1; `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, suite
`roadmap-loop-conductor`). Right after the test `conductor AC-18 train claim: an idle-old heartbeat
with the train lock live, ...` add, with the file's helpers (`conducted`, `stateEnv`,
`boardedWithTrain`, `idleClaim`, `writeLedger`, `ago`, `tick`, `ticked`, `RUN_FILE`):

```js
// Invariant: a train suite or a train's wait the ledger recorded more than two hours ago is no departure at work, even with its pid alive, so
// an idle train claim is claimed again; one of a minute is work. Layer: run-file.mjs#trainAtWorkOf through test-slots.mjs#readSlots. Suite: roadmap-loop-conductor.
test('helper-conductor-nits AC-1 T1 a @train suite or a trainWaiting taken more than two hours ago by a live pid is no work, and the next tick claims the idle train again', () => {
  for (const entry of [{ suite: { owner: '@train', pid: process.pid, clone: '/c', at: ago(180) } }, { trainWaiting: { pid: process.pid, clone: '/c', at: ago(180) } }]) {
    const { root } = conducted(['[ ] a', '[ ] b'], '2');
    const { dir, env } = stateEnv();
    boardedWithTrain(root, { claim: idleClaim(), hold: null });
    writeLedger(dir, entry);
    assert.equal(RUN_FILE.trainAtWorkOf(root, env), false, JSON.stringify(entry));
    const t = ticked(tick(root, 'T2', [], { env }));
    assert.equal(t.claim?.train, true, JSON.stringify(t));
  }
  const { root } = conducted(['[ ] a']);
  const { dir, env } = stateEnv();
  writeLedger(dir, { suite: { owner: '@train', pid: process.pid, clone: '/c', at: ago(1) } });
  assert.equal(RUN_FILE.trainAtWorkOf(root, env), true, 'a minute old is work');
});
```

**H-6 The reworded skill tests** (AC-3). The rule that picks them: an assertion, or a line locator,
on the text of a `SKILL.md` pins a sentence when its literal or regular expression holds five or more
plain words in a row, or eight or more in all; a plain word is one outside backticks that is not a
command, flag, key, action kind or file name. Such an assertion is replaced by assertions on marks
(commands, flags, action kinds, file names, keys, printed lines) and, where the invariant is a rule
with no mark of its own, on single key words of the line or sentence the test locates, one
`includes` each, plus an order check where the invariant has an order. A test keeps its name, its
place and every other assertion; assertions on `docs/openspec-flow.md` and on agent files are not
edited (no `SKILL.md`); absence checks (`!s.includes(...)`, `doesNotMatch`) are kept. Each new
assertion is written as a loop, `for (const m of [<marks>]) assert.ok(<text>.includes(m), m);`,
and each order as `assert.ok(<text>.indexOf(a) < <text>.indexOf(b), \`${a} before ${b}\`)` for each
neighbouring pair, after the loop has shown each is present. Each reworded test gets, right above it,
the comment `// Invariant: <the invariant below>. Layer: <layer>. Suite: <suite>. (helper-conductor-nits AC-3: marks, not sentences)`.
Every mark and key word below was checked present, and every order true, on the plan base.

The conductor skill tests (`plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, lines 2050 to
2138; layer: the devkit skill's `## Roadmap` part, `plugins/openspec/skills/devkit/SKILL.md`; suite:
`roadmap-loop-conductor`; `part`, `typedPart()` and `tickPart()` as today):

| # | Test (name kept) | Invariant | What it pins today | New assertions (marks it reads) |
|---|---|---|---|---|
| C1 | `conductor skill typed: a listed task with the taskId or the taskId followed by -<n> is the run's task, and a taskId the app gives as taken is created once with the id it offers and reported as given` | a listed task whose id is `input.taskId`, or it followed by `-<n>`, is the run's task; an id the app reports taken is created once with the id it offers, that one field changed, and reported installed with the given id; any other id or a refusal is reported refused | two sentences (`because the id is taken and offers ...`, `once with that id as ...`); three mark assertions | the three mark assertions kept; the two sentences replaced: `line` is the line of `part` that includes `--after task=installed:<the id the app gave>` (asserted found); the mark `` `-<n>` `` (backticks included) occurs exactly twice in `line` (a listed task and an offered id may carry the suffix); `line` includes `` `input.taskId` ``, `` `taskId` ``, `taken`, `offers`, `once`; order `--after task=installed:<id>` < `taken` < `offers` < `once` < `--after task=installed:<the id the app gave>` < `--after task=refused` |
| C2 | `conductor skill typed: the typed command loads the scheduled-task tools, installs the one task, watches the owner list and says the @run line once` | the typed command's calls, flags and replies | marks only (tool ids, commands, flags, reply keys) | not edited |
| C3 | `conductor skill tick: the tick part runs tick, carries out its output and drives one claimed change with helper-next, in the background, ending the turn after each hand-off` | the tick's calls and actions, and that no gate file or request answer is written outside the sweep | marks, and one sentence (`never write a gate file ... outside the sweep`) | the sentence replaced: `sweep` is the line of `part` that includes `record-delegated --change <id> --gate <g>`; `rule` is its sentence (`sweep.split('. ')`) that includes `` `approval.md` `` (asserted found); `rule` includes `never`, `gate file`, `answer`, `outside`, `sweep`; every other assertion kept |
| C4 | `conductor skill tick: step 3 maps every train-loop end to its train-end kind` | each end of `train-loop.mjs` maps to its `train-end --kind`; every blocked end, the train setting's refusal included, gives `--kind blocked` with the end's reply | four clause regexes of marks, one clause regex with a sentence (`or the train setting's own refusal`) | the sentence regex replaced: `clause` is the part of `step` (`step.split('; ')`) that includes `` `train-blocked` `` (asserted found); `clause` includes `` `blocked` ``, `` `unreadable` ``, `` `train-loop.mjs` ``, `setting`, `refusal`, `--kind blocked --question "<the end's reply>"`; the other assertions and the `step` locator kept |
| C5 | `conductor skill tick: the retro's retro.md is written with the Write tool, proposals only` | a tick writes the retro's `retro.md` with the Write tool, never the shell, proposals only (no `- Answer:` line, header `result=pending`), answers only after `record-delegated` | three sentences | all three replaced: `line` is the line of `part` that includes `` `retro.md` `` (asserted found); it includes `never`, `only`; order `` `retro.md` `` < `Write tool` < `shell` < `proposals` < `` `- Answer:` `` < `result=pending` < `` `record-delegated` `` |
| C6 | `conductor skill tick: an action is reported with --after only after its last tool call returned` | an action is reported with `--after` only after its last tool call has returned, never in the message of that call | one sentence | replaced: `line` is the one line of `part` that includes both `helper-next --change <id> --session <session> --after <progressKey>` and `` `--after` `` (asserted found); it includes `only`, `never`; order `` `--after` `` < `reported` < `last` < `tool call` < `returned` < `same message` |
| C7 | `conductor skill tick: a precheck that answers name-invalid ends the drive, with nothing more run` | a precheck answer `name-invalid` releases the claim, writes the owner's line and ends the drive with nothing more run | the item locator (kept: `run` + a command) and one sentence | the sentence replaced: `clause = item.slice(item.indexOf(<n>), item.indexOf(<b>))` with `<n>` `` `{ blocked: 'name-invalid' }` `` and `<b>` `` `{ blocked: 'branch-taken' }` ``; `item` includes `<n>` and `clause.length > 0`; `clause` includes `released`, `line`, `drive`, `nothing` |
| C8 | `conductor skill tick: a record-delegated action the session does not record runs no record-delegated and no tick-recorded, and the tick runs once more` | a delegation the session does not record gets no `record-delegated` and no `tick-recorded` call, the tick runs once more, and the same action again ends the turn | the item locator (kept: marks) and one sentence | the sentence replaced: `sentence` is the part of `item` (`item.split('. ')`) that includes both `` no `record-delegated` `` and `` no `tick-recorded` `` (asserted found); it includes `delegation`, `once`, `queue`, `again`, `turn` |

The review round tests that read a `SKILL.md` (`plugins/core/skills/review-change/scripts/review-round.test.mjs`;
layer: the review-change skill's text, `plugins/core/skills/review-change/SKILL.md`, and the
`ship-change` rows, `plugins/openspec/skills/ship-change/SKILL.md`; suite: `review-round`):

| # | Test (name kept) | Invariant | What it pins today | New assertions (marks it reads) |
|---|---|---|---|---|
| R1 | `review round: text review-change names the script, the two paths and check-file` | the skill names the Workflow script, the two paths, the agent type, the stage messages, `check-file` and every `review-round.mjs` command, and its description stays short | marks and phrases of four words or less | not edited |
| R2 | `review round: text review-change holds the result-check row and runs the whole round on the agents path` | an invalid Workflow result runs the whole round on the `agents` path | a printed note and a two-word term with a mark | not edited |
| R3 | `review round: text review-change holds the lost-round row and drops the busy mark` | a lost round drops the busy mark | a printed note and two terms | not edited |
| R4 | `review round: text the ship-change review row and the devkit skill review sentence name the Workflow tool, the agents path and the lost round` | the delivery rows name the Workflow tool, the `agents` path and the lost round | row locators by name and phrases of four words or less | not edited |
| R5 | `review-writer-prompt AC-4 text the review skill and the ship-change review row fill args.head from git rev-parse HEAD` | `args.head` comes from `git rev-parse HEAD` | marks, a printed message, a two-word locator | not edited |
| R6 | `review-writer-prompt AC-1 text the review skill agents path sends the jobs of the outcomes command` | the `agents` path sends the jobs `outcomes` returns and never builds a writer prompt by hand; the file check refuses a `Verdict:` or `Commit:` line after line 2 | the JSON shape (a mark), one sentence (`never build a writer prompt by hand`), a locator sentence (`- After the round, check every written file`) | the sentence replaced: `step` includes `never`, `writer`, `prompt`, `hand`; the locator replaced: `check` is the one line of `s` that includes `review-round.mjs check-file --input <json>` (asserted found); its assertion and the `docs/openspec-flow.md` ones kept |
| R7 | `jira-entry-followups docs: the review skill and the ship-change review row fill args.dirty from review-round.mjs tree` (its name says `docs`; it reads `SKILL.md` text) | `args.head` and `args.dirty` come from `review-round.mjs tree`, `dirty` being the uncommitted paths outside `openspec/` that mark each verdict's `Commit:` line, and the review row passes both as it prints them | the args keys and the `tree` command (marks), two sentences | the two sentences replaced: `argsLine` order `review-round.mjs tree --input <json>` < `` `dirty` `` < `uncommitted` < `` `openspec/` `` < `` `Commit:` ``; `row` includes `prints`, order `` `args.dirty` `` < `` `review-round.mjs tree` ``; the flow-page assertions kept |
| R8 | `loop-place-and-evidence-followups AC-7 text SKILL.md names answerDir, answerFile and stage1Files and says stage 1 writes only its answer file` | stage 1 writes no file but its stage-1 answer file on the `agents` path | three names (marks) and one sentence of `SKILL.md` | the sentence replaced: `stage1` is the line of `s` that starts with `1. **review**:` (asserted found); it includes `no file`, `except`, `stage-1 answer file`, `` `agents` path ``; the absence check and the flow-page assertions kept |
| R9 | `review-owner-rounds AC-1 text the review skill, the ship-change rows and the flow page name review-round.mjs owner` | a round above 2 gets `owner` from `review-round.mjs owner` with `{ changeDir, scope, round }`, put in `args` unchanged; the section quotes the owner's words itself on its own line and the notes never copy them; both review rows pass `args.owner` with their scope | five sentences and a locator sentence (`- No convergence after the round limit`) | `argsLine` (locator kept) includes `` `owner` ``, `review-round.mjs owner --input <json>`, `` `{ changeDir, scope, round }` ``, `above 2`, with order `above 2` < `` `owner` `` < `review-round.mjs owner --input <json>` < `` `{ changeDir, scope, round }` ``, and order `review-round.mjs owner --input <json>` < `unchanged` < `never` < `hand`; the regex `the scope \`review\`, or \`resolution\` in a resolution call` kept; `bullet` is the one line of `skill` that includes `` Owner's words for round N: `` (asserted found) and it includes `` `args.owner` ``, `` Owner's words for round N: "`<words>`" ``, `` `'` ``, `notes`, `never`, `copy`; the absence check kept; `review` includes `` `args.owner` ``, `` `review-round.mjs owner` ``, `` scope `review` ``, `above 2`; `resolution` includes `` `args.owner` ``, `` `review-round.mjs owner` ``, `` scope `resolution` ``, `above 2`; the flow-page assertions kept |
| R10 | `review-round conductor text: Which path runs counts the scheduled prompt of a conducted roadmap run, and Never keeps the Workflow tool for this round only` | the `workflow` path also runs on the scheduled prompt of a conducted `/devkit roadmap` run in its tick session, besides the owner's typed message, and the Never list keeps the Workflow tool for this round only and the `workflow` path off untyped turns except that tick session | three sentences of the paragraph, the tick line (a mark), two whole Never lines | `para` (locator kept) includes `` `/devkit roadmap` ``, `scheduled prompt`, `conducted`, `tick session`, `typed`; the `` `devkit-roadmap-tick: <root>` `` regex kept; `rules` is the lines of `never` that start with `- `; exactly one of them includes both `Workflow tool` and `this round`; exactly one includes `` `workflow` path ``, `except`, `tick session` and `conducted` |

No test is dropped: C2 and R1 to R5 are listed and not edited; the conductor tests from line 2144 on
(`... reads whole as a file at the note's path ...`, `conductor AC-6 skill: ...`,
`conductor AC-22 skill: ...`, `conductor skill never: ...`) are outside the named range and not edited.

**H-7 The gate's near-misses** (AC-2). Exact code of `plugins/openspec/hooks/change-loop.mjs`:
replace the comment and the line

```js
// A task that reads as a gate but does not start with `Gate:` (the checker hands it as work).
const readsAsGate = (text) => /^Gate\b(?!:)/.test(String(text));
```

with

```js
// A task that reads as a gate but does not start with `Gate:` (the checker hands it as work): its text starts with the word `gate` in any case
// (`gate:`, `Gate :`, `GATE (x)`), not a longer word (`Gatehouse`); the checker's own gate, `Gate:` (deliver-check.mjs#parseTasks), is not one (helper-conductor-nits AC-2).
const readsAsGate = (text) => /^gate\b/i.test(String(text)) && !String(text).startsWith('Gate:');
```

The tests (`plugins/openspec/hooks/change-loop-next.test.mjs`, suite `change-loop-next`): add
`parseTasks` to the file's import from `./deliver-check.mjs`, and right after the test
`change-loop decide: K1 an implement re-hand whose open task starts with Gate but not Gate: ends blocked gate-form, naming the task`
add, under the comment
`// Invariant: a no-progress implement re-hand of a task that starts with the word gate in any case, not with Gate:, ends gate-form naming it; Gate: and a longer word do not; the checker reads only Gate: as a gate. Layer: change-loop.mjs#readsAsGate through handedOutcome, deliver-check.mjs#parseTasks. Suite: change-loop-next.`,
five tests. Each re-hand is `build(rowOf('implement', { phase: 1 }), { after: IMPLEMENT_AGAIN, handed: { tasks: [{ id: '1.9', text }], dirty: ['src/a.js'] } })`.
Every name starts `helper-conductor-nits AC-2 `.

| T | Name (after `helper-conductor-nits AC-2 `) | What it asserts |
|---|---|---|
| G1 | `G1 a re-hand whose open task starts gate: or GATE: ends blocked gate-form, naming the task` | for `gate: run the checks` and `GATE: run the checks`: `shape(a)` is `['end', 'blocked', 'gate-form', 2]` and `a.reply` equals `says('blocked', { why: 'gate-form', stage: 'Implementation', task: '1.9' })` |
| G2 | `G2 a re-hand whose open task starts Gate : ends blocked gate-form, as before this change` | the same for `Gate : run the checks` |
| G3 | `G3 a re-hand whose open task starts Gate: ends no-progress, not gate-form` | for `` Gate: `node -e 0` green ``: `shape(a)` is `['end', 'blocked', 'no-progress', 2]` |
| G4 | `G4 a re-hand whose open task starts Gatehouse ends no-progress, as before this change` | the same for `Gatehouse rules are written` |
| G5 | `G5 the checker reads neither near-miss as a gate` | `parseTasks('## 1. x\n\n- [ ] 1.7 gate: run the checks\n- [ ] 1.8 Gate : run the checks\n- [ ] 1.9 Gate: \`node -e 0\` green\n').map((t) => [t.id, t.isGate, t.done])` is `[['1.7', false, false], ['1.8', false, false], ['1.9', true, false]]` |

**H-8 The ceiling-1 case** (AC-4; `plugins/openspec/hooks/test-suite.test.mjs`, test
`suite-capacity AC-22 DEVKIT_TEST_CONCURRENCY=1 with --concurrency=2 runs one file at a time and the suite line reads concurrency 1; 0, x and empty are ignored`,
name kept). Invariant: `DEVKIT_TEST_CONCURRENCY`, a whole number from 1, is a ceiling on the run's
files at once, the smaller of it and `--concurrency`; any other value is ignored. Layer:
`scripts/test-suite.mjs#parseArgs`. Suite: `test-suite`. The `waiting` probes, `files` and the
ignored and above cases are not edited. Replace the three lines from `const capped = ...` to the
`'the second file starts only after the first has ended'` assertion with:

```js
  // The ceiling-1 case reads order, not time (helper-conductor-nits AC-4): each probe appends `start <me>` and `end <me>` to one marks file and holds
  // between the two until the other's start is in the file or PROBE_HOLD_MS has passed; two files at once show `start b` before `end a`, and the
  // hold running out fails nothing.
  const ordered = (me, other) => probe({
    name: `suite-capacity probe ${me} in order`,
    body: [
      "const log = join(process.env.PROBE_MARKS, 'order');",
      `writeFileSync(log, ${JSON.stringify(`start ${me}\n`)}, { flag: 'a' });`,
      'const until = Date.now() + Number(process.env.PROBE_HOLD_MS);',
      `while (Date.now() < until && !readFileSync(log, 'utf8').split('\\n').includes(${JSON.stringify(`start ${other}`)})) {`,
      '  await new Promise((resolve) => setTimeout(resolve, 25));',
      '}',
      `writeFileSync(log, ${JSON.stringify(`end ${me}\n`)}, { flag: 'a' });`,
    ].join('\n'),
  });
  const order = tmpFolder('devkit-suite-marks-');
  const inOrder = { [`${HOOKS}/a${TEST_EXT}`]: ordered('a', 'b'), [`${HOOKS}/b${TEST_EXT}`]: ordered('b', 'a') };
  const capped = await run(tree(inOrder), ['--concurrency=2'], { env: { PROBE_MARKS: order, PROBE_HOLD_MS: '2000', DEVKIT_TEST_CONCURRENCY: '1' } });
  assert.equal(capped.code, 0, either(capped));
  assert.deepEqual(readFileSync(join(order, 'order'), 'utf8').split('\n').filter(Boolean), ['start a', 'end a', 'start b', 'end b'], 'the first file ends before the second starts');
```

The `suite: .*concurrency 1` assertion that follows is kept. One after the other, `a` holds the
2 seconds (no `start b` comes), ends, and `b` finds `start a` at once and ends: the order is the same
whatever the load. Two at once, each finds the other's start within the hold and the file reads
`start a`, `start b` before an `end`: the test fails on its order. The `PROBE_WAIT_MS` deadline is
gone from this case. The parser's edge input: a missing marks file (no probe ran) throws `ENOENT` in
`readFileSync` and fails the test; the last line's newline gives an empty item, which `filter(Boolean)`
drops.

**H-9 The mutation runs** (AC-1 to AC-4). For each row: copy the file to the session's scratchpad
and record its `shasum -a 256`, make the one edit, run the row's command, copy the file back and
check the `shasum` matches. Save every run's output under a line naming the row in
`proof/mutations.txt`. A mutation row must fail its named tests and pass the others its command
selects; a control row must pass all it selects. Every command is
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <the row's arguments>`,
under the run rules above. The argument sets:
`K` = `--test-name-pattern="^conductor skill " plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`;
`V` = `--test-name-pattern="^(review-writer-prompt AC-1 text|jira-entry-followups docs|loop-place-and-evidence-followups AC-7 text SKILL|review-owner-rounds AC-1 text|review-round conductor text)" plugins/core/skills/review-change/scripts/review-round.test.mjs`;
`A1` = `--test-name-pattern="^helper-conductor-nits AC-1 " plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`;
`A2` = `--test-name-pattern="^helper-conductor-nits AC-2 " plugins/openspec/hooks/change-loop-next.test.mjs`;
`A4` = `--test-name-pattern="^suite-capacity AC-22 " plugins/openspec/hooks/test-suite.test.mjs`.
`D` is `plugins/openspec/skills/devkit/SKILL.md`, `RC` is `plugins/core/skills/review-change/SKILL.md`.

| Row | File: the edit | Args | Expected |
|---|---|---|---|
| M-C1 | `D`: `because the id is taken and offers` becomes `because the id is in use and gives` | `K` | C1 fails |
| M-C3 | `D`, in the line holding `record-delegated --change <id> --gate <g>`: `outside the sweep` becomes `in the sweep` | `K` | C3 fails |
| M-C4 | `D`: `` (`train-blocked`, `unreadable` or the train setting's own refusal) `` becomes `` (`train-blocked` or `unreadable`) `` | `K` | C4 fails |
| M-C5 | `D`, in the line holding `` `retro.md` ``: `result=pending` becomes `result=passed` | `K` | C5 fails |
| M-C6 | `D`: delete `` An action is reported with `--after` only after its last tool call has returned, never in the same message as that call. `` | `K` | C6 fails |
| M-C7 | `D`: `the claim is released and the owner's line written; end the drive, running nothing more` becomes `the claim is released; go on` | `K` | C7 fails |
| M-C8 | `D`: `if that tick hands the same action again, end the turn` becomes `if that tick hands the same action again, run it` | `K` | C8 fails |
| K-ctl (control) | `D`: `call it once with that id as` becomes `call it once, with that id as` | `K` | all pass (the old C1 would fail) |
| M-R6 | `RC`: delete ` and never build a writer prompt by hand` | `V` | R6 fails |
| M-R7 | `RC`: `` that mark every verdict's `Commit:` line `` becomes `that mark every verdict` | `V` | R7 fails |
| M-R8 | `RC`: `` It writes no file except its stage-1 answer file on the `agents` path. `` becomes `It writes no file.` | `V` | R8 fails |
| M-R9 | `RC`: `unchanged, never written by hand` becomes `as it is` | `V` | R9 fails |
| M-R10 | `RC`: `in that run's tick session` becomes `in any session` | `V` | R10 fails |
| V-ctl (control) | `RC`: `and the notes never copy them.` becomes `and the notes never copy those words.` | `V` | all pass (the old R9 would fail) |
| M-AC1a | `test-slots.mjs`: in `liveOnly`, `return !Number.isFinite(taken) \|\| clock - taken <= SLOT_MAX_AGE_MS;` becomes `return true;` | `A1` | S1, S5, S9, S10 and T1 fail; S0, S2 to S4, S6 to S8 pass |
| M-AC1b | `test-slots.mjs`: in that line, `<=` becomes `<` | `A1` | S2 and S6 fail; the others pass |
| M-AC1c | `test-slots.mjs`: in that line, delete `!Number.isFinite(taken) \|\| ` | `A1` | S3, S4, S7 and S8 fail; the others pass |
| M-AC1d | `test-slots.mjs`: in `tryTakeSlot`, `readSlots({ env, alive, now })` becomes `readSlots({ env, alive })` | `A1` | S6 fails (the real clock ages its entry); the others pass |
| M-AC2a | `change-loop.mjs`: `readsAsGate`'s body becomes `/^Gate\b(?!:)/.test(String(text))` (the base's) | `A2` | G1 fails; G2 to G5 pass |
| M-AC2b | `change-loop.mjs`: delete ` && !String(text).startsWith('Gate:')` | `A2` | G3 fails; the others pass |
| M-AC2c | `change-loop.mjs`: `/^gate\b/i` becomes `/^gate/i` | `A2` | G4 fails; the others pass |
| M-AC4 | `scripts/test-suite.mjs` line 352: `Math.min(options.concurrency, Number(ceiling))` becomes `Math.max(options.concurrency, Number(ceiling))` | `A4` | the AC-22 test fails on its order assertion (`start b` before an `end`) |

Estimate: 3 h optimistic, 5 h likely, 8 h pessimistic (the evidence gate selects most of the suite
through `change-loop.mjs`, about 5 minutes on the fake git, CLAUDE.md; the load rule may make runs
wait).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-3 the slot's age, H-4 S0 to S10 and the three edits, H-5 T1 | 1.25 | Core | MEDIUM |
| H-7 the near-misses, G1 to G5 | 0.5 | Core | LOW |
| H-6 the twelve reworded tests | 1.25 | Testing | MEDIUM |
| H-8 the ceiling-1 case | 0.5 | Testing | MEDIUM |
| H-9 twenty-two mutation and control runs | 0.75 | Testing | LOW |
| the alone runs, validations and the two gates | 0.75 | Testing | MEDIUM |

Risks: a test of another file reads ledger entries dated by a fixed clock through a reader with the
real clock (MEDIUM × MEDIUM; searched, H-2: only the three edits of H-4; the evidence gate runs every
file the map selects); the train's own wait aged out during a long wait (LOW × HIGH; the train
rewrites its `trainWaiting` on every round, H-3, and S10 drives `waitForSlot` with the real clock); a
reworded assertion that passes for nothing because a mark sits in another line (MEDIUM × LOW; every
locator asserts it found its line, and every row of H-9 shows the test red when its invariant
breaks); the ordered probe holds 2 seconds on a machine so loaded that the second file starts later,
so a broken ceiling would pass by luck (LOW × LOW; the pass verdict never depends on time, and M-AC4
shows the red on this machine under the load rule); a mutation left in a file (LOW × HIGH; the
`shasum` check of every row and the `git diff --stat` comparison of task 2.4); a sibling merge moves
an anchor (LOW × MEDIUM; task 1.1 merges and corrects the plan in the same commit).

Assumptions (each is where the plan breaks if reality differs): `trainAtWorkOf` and `tryTakeSlot` are
the only readers of the ledger's liveness (H-2 search); `waitForSlot`'s train rewrites `trainWaiting`
each round (`test-slots.mjs`, `tryTakeSlot`, the `@train` branch, read at the plan base);
`facts.handed` never holds a task `parseTasks` reads as a gate (`change-loop.mjs`, the `handed`
builder, read at the plan base), so G3 drives the predicate, not a path a real run takes; the probe
helper of `test-suite.test.mjs` imports `writeFileSync` and `readFileSync` (read at the plan base);
`scripts/test-suite.mjs` passes the caller's env to the probes (the `PROBE_WAIT_MS` cases rely on it).

## 1. The slot's age and the gate's near-misses

- [x] 1.1 Conductor: merge `origin/main` (at `a2dc26d0` or later, H-1) and commit the merge with the
  plan corrections it calls for. Check: `git status --short` is empty after the commit, and
  `git merge-base --is-ancestor origin/main HEAD` exits 0. Files: the merge; `proposal.md`, `tasks.md`
  when an anchor moved (AC-5).
- [x] 1.2 Make the three edits of H-4, add the `SLOTS` import and S0 to S10 (H-4), and add T1 (H-5);
  run them on the code as it is:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^helper-conductor-nits AC-1 " plugins/openspec/hooks/test-slots.test.mjs plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`,
  saved as `proof/red-ac1.txt`. Check: S0, S1, S5, S9, S10 and T1 fail; S2 to S4 and S6 to S8 pass.
  This run is the task's check, never a gate. Then
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/test-slots.test.mjs`
  passes every test but S0, S1, S5, S9 and S10 (the three edits pass on the base), saved as
  `proof/red-ac1-file.txt`. Files: `plugins/openspec/hooks/test-slots.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (AC-1).
- [x] 1.3 Make the slot's age (H-3). Check: the first command of 1.2 passes S0 to S10 and T1, saved as
  `proof/green-ac1.txt`; `git diff --stat -- plugins/openspec/hooks/run-file.mjs plugins/openspec/hooks/roadmap-loop.mjs`
  is empty. Files: `plugins/openspec/hooks/test-slots.mjs` (AC-1, AC-5).
- [x] 1.4 Add the `parseTasks` import and G1 to G5 (H-7); run them on the code as it is:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^helper-conductor-nits AC-2 " plugins/openspec/hooks/change-loop-next.test.mjs`,
  saved as `proof/red-ac2.txt`. Check: G1 fails (`no-progress` where `gate-form` is expected); G2 to
  G5 pass. This run is the task's check, never a gate. Files:
  `plugins/openspec/hooks/change-loop-next.test.mjs` (AC-2).
- [x] 1.5 Make the near-miss rule (H-7). Check: the command of 1.4 passes G1 to G5, saved as
  `proof/green-ac2.txt`; `git diff --stat -- plugins/openspec/hooks/deliver-check.mjs` is empty.
  Files: `plugins/openspec/hooks/change-loop.mjs` (AC-2, AC-5).
- [x] 1.6 Run each file this phase touched alone, one command each:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <file>` for
  `plugins/openspec/hooks/test-slots.test.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`
  and `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, saved as `proof/alone-1-<stem>.txt`.
  Check: each passes (AC-1, AC-2, AC-5).
- [x] 1.7 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --direct --concurrency=3 && python3 scripts/check.py`
  green, under the run rules above, output saved as `proof/gate-1.txt`; each part is its own `pass`
  row in `evidence.md`, the selective one with the run's `tier:`, `selected` and `suite:` lines
  (AC-1, AC-2).

## 2. The skill tests, the ceiling case and the evidence gate

- [ ] 2.1 Reword C1 and C3 to C8 and add their comments (H-6). Check:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^conductor skill " plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes on today's text, saved as `proof/reworded-conductor.txt`; `git diff -- plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  shows no deleted `test(` line. Files: `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (AC-3).
- [ ] 2.2 Reword R6 to R10 and add their comments (H-6). Check: the command of row `V` of H-9 passes
  on today's text, saved as `proof/reworded-review-round.txt`; `git diff -- plugins/core/skills/review-change/scripts/review-round.test.mjs`
  shows no deleted `test(` line. Files: `plugins/core/skills/review-change/scripts/review-round.test.mjs` (AC-3).
- [ ] 2.3 Replace the ceiling-1 case (H-8). Check: the command of row `A4` of H-9 passes, saved as
  `proof/ceiling.txt`; `grep -c "PROBE_HOLD_MS" plugins/openspec/hooks/test-suite.test.mjs` prints 3 (the comment, the
  probe body and the env).
  Files: `plugins/openspec/hooks/test-suite.test.mjs` (AC-4).
- [ ] 2.4 Run the twenty-two rows of H-9 and save `proof/mutations.txt`. Check: each mutation row
  fails exactly its named tests among those its command selects; K-ctl and V-ctl pass all; every
  `shasum` matches after the restore; `git diff --stat` after the last restore equals the one taken
  before the first row (saved in the same file). These runs are in `evidence.md` before the first
  review round (AC-1, AC-2, AC-3, AC-4).
- [ ] 2.5 Run each file this change touches alone, one command each:
  `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <file>` for
  `plugins/openspec/hooks/test-slots.test.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`
  and `plugins/core/skills/review-change/scripts/review-round.test.mjs`, saved as
  `proof/alone-2-<stem>.txt`. Check: each passes, and each `suite:` line is in its own `pass` row of
  `evidence.md` (AC-1, AC-2, AC-3, AC-4).
- [ ] 2.6 Run `git diff --stat origin/main -- plugins scripts docs` and compare it with the edited
  files of the header. Check: it lists exactly the seven edited files, no `SKILL.md`, no `.md` under
  `plugins/` and no file under `docs/` or `scripts/`; output saved as `proof/diff-scope.txt` (AC-5).
- [ ] 2.7 Run `openspec validate helper-conductor-nits --type change --strict` and `claude plugin validate .`.
  Check: both exit 0, outputs saved as `proof/validate.txt` (AC-1, AC-2).
- [ ] 2.8 Gate: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --own-files --concurrency=3 && python3 scripts/check.py`
  green, under the run rules above, output saved as `proof/gate-own-files.txt`; no
  `selected the whole suite` line. Each part is its own `pass` row in `evidence.md`, the own-files
  row with the run's `selected` lines and `suite:` line (AC-1, AC-2, AC-3, AC-4, AC-5).

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/roadmap-conductor/spec.md` and `specs/change-coordination/spec.md` into `openspec/specs/`
  and ticks the line in `openspec/roadmaps/coordinator.md`.
- At the retro: the docs' "a dead process is dropped" (`plugins/openspec/README.md`,
  `docs/openspec-flow.md`) could name the two-hour bound; a roadmap line is proposed only if the
  owner wants it.
