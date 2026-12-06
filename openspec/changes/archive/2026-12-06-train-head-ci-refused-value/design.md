<!-- devkit-stage design result=passed attempt=1 commit=a9db51d8011664ad01d96c5d79d495f04c04a2df -->
# Design

Change: `train-head-ci-refused-value` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `specs/delivery-train/spec.md`, `release.md`). Plan base:
`a9db51d8`.

## Context

See `proposal.md` (Why). The state this design builds on, read at the plan base:

- `plugins/openspec/hooks/guard.mjs`: `trainHeadSetting(block)` gives `{ command, problem }`; a value
  that opens a quote it never closes gives `problem: { kind: 'unknown', setting:
  'delivery-train-head', value }`, a value holding `|` gives `kind: 'pipe'`, and in both cases
  `command` is `null`. `readTrainHeadSetting(root)` and `readTrainSetting(root)` read the checkout's
  `openspec/config.yaml`.
- `plugins/openspec/hooks/deliver-check.mjs`:
  - `trainHeadProblemText({ kind, value })` (module-private) writes `devkit.delivery.train_head:
    "<value>" opens a quote it never closes`, or `... holds a "|", which a cell of the evidence table
    cannot hold` for `pipe`.
  - `trainHeadOf(root, facts, { trainOn })` throws `ShipConfigError(trainHeadProblemText(problem))`
    when the train is on and the value is refused, before it reads the records; `collectState`
    calls it with `trainOn` (the train on and the change on a devkit script), so the local loop
    reports the value as an error (exit 3).
  - `ciTrainHeadApart(root, facts, schema)` starts with `readTrainHeadSetting(root).command !== null`,
    so for a refused value it is `false` without asking `trainHeadOf`, and never throws.
  - `checkOne(root, id, facts, two, { trainParts })` is CI's judge of one change: after the two-prs
    test-branch return (`testBranchPr`), it builds item 1 with `tasksItem(root, id, facts, {
    trainParts, trainHeadApart: ciTrainHeadApart(root, facts, schema) })`. Its callers: the
    single-change path of `--ci` (after the "not a devkit script" early pass), `runSeveral` (each
    touched change on a devkit script with a ticked task) and `judgeBoarded` (each boarded change of
    a train's pull request, in a worktree at its head).
  - `tasksItem(root, id, facts, { trainParts, trainHead, trainHeadApart })` returns `blocked` for a
    missing `tasks.md` or a gate task with no command, else `open` with the `reasons` it collects
    (joined by `; `), else `met`.
- Archived `train-head-gate`, `design.md` D-14 ("A refused value"): CI judges a refused value as
  without the key, record or no record, because the local checker refuses it first; failing CI on
  it was left as a follow-up. **This change reverses that sentence of D-14**: the local checker's
  refusal does not reach a pull request opened by hand or by another tool, and CI is the check that
  does. D-14's other rules (CI asks for no `train head` row; the rows set apart for an accepted value;
  the checkout as the source) stay.
- `openspec/specs/delivery-train/spec.md`, "CI asks for no simulated-head row and keeps it apart":
  its last sentence and its "A refused value in CI" scenario state D-14's reading; the spec delta
  rewrites both.
- `docs/openspec-flow.md`, "The simulated train head." paragraph: says the value "is then refused
  with exit 3" (the local checker) and nothing on CI; no ADR states how CI judges a refused value
  (`decisions.md`).

## Goals / Non-Goals

**Goals:**

- CI and the local checker refuse the same values under the same conditions (the train on, the
  change on a devkit script), with the same words, from one function each (D-1).
- No behaviour changes outside that case: `refusal` defaults to none, and every existing test of
  `tasksItem`, `checkOne` and `--ci` stays green unedited but the one T16 case D-5 replaces.

**Non-Goals:**

- `ciTrainHeadApart`, `trainHeadOf`, `trainHeadProblemText`'s words, `trainCheck`'s own rules, the
  two-prs test-branch judge (`testBranchPr`), `collectState` and the local exit 3.
- A refused value of any other setting (`train`, `live`).

## Decisions

### D-1 `trainHeadRefusal(root, schema)` (`deliver-check.mjs`)

A new exported function, right after `ciTrainHeadApart`:

```js
// train-head-ci-refused-value D-1: the words CI fails item 1 with when the local checker refuses the devkit.delivery.train_head
// value (trainHeadOf): the train on, the change on a devkit script and a refused value; null otherwise. Read from the checkout.
export function trainHeadRefusal(root, schema) {
  if (readTrainSetting(root).suite === null || !isDevkitScript(schema)) return null;
  const { problem } = readTrainHeadSetting(root);
  return problem ? trainHeadProblemText(problem) : null;
}
```

Its condition is `trainHeadOf`'s `trainOn` as `collectState` and `ciTrainHeadApart` compute it, and
its words are `trainHeadProblemText`'s, the function `trainHeadOf` throws with; the records are not
read, as `trainHeadOf` throws before reading them, so a branch with no added record fails too
(requirements, Questions asked 1). It never throws. `trainHeadProblemText` stays module-private: the
new function is beside it.

Alternative rejected: making `ciTrainHeadApart` throw or return a third value. It is also read as a
boolean by `tasksItem`'s `trainHeadApart`, and the requirements keep it unchanged (AC-2).
Alternative rejected: catching the `ShipConfigError` of `trainHeadOf` in `checkOne`. `trainHeadOf`
needs `facts` and would read the records only to throw first; a `try`/`catch` would also hide any
other error of that path.

### D-2 Item 1 carries the refusal (`tasksItem`, `checkOne`)

- `tasksItem` gains one option, `refusal = null`, beside `trainParts`, `trainHead` and
  `trainHeadApart`. In its `reasons` array, `refusal ?? ''` is the first entry, so a refused value
  makes item 1 `open`, its reason the refusal alone when nothing else is open, else the refusal,
  `; `, and the other reasons in their order today. `details` is not changed. The two `blocked`
  returns (no `tasks.md`; a gate task with no command) come before `reasons` and keep their reason:
  the check fails on a blocked item either way, and the refusal shows once the block is cleared.
- `checkOne`: `tasksItem(root, id, facts, { trainParts, trainHeadApart: ciTrainHeadApart(root,
  facts, schema), refusal: trainHeadRefusal(root, schema) })`. Nothing else in `checkOne` changes.
  Item 1 open, `pass` is false, `failed` lists `item 1`, the text line reads `  1 open     tasks and gates:
  devkit.delivery.train_head: "<value>" ...` and the last line `fail: item 1` (with any other failed
  item), and `--ci` exits 1.
- `collectState`'s call of `tasksItem` is not edited: locally `trainHeadOf` throws before any item
  is built.
- The refusal follows the local checker (`trainHeadOf` throws before it reads added records), so it
  covers every change on a devkit script with the train on, whether or not the branch adds an ADR.
  ADR 0046 decision 1's "no new refusal" for a change that adds no ADR does not contradict this:
  decision 1 speaks of the simulated-head row, not of a refused configuration.

The two comments that state D-14's reading are rewritten: above `trainHeadOf`, `// With the train on,
a refused value is a ShipConfigError.` becomes `// With the train on, a refused value is a
ShipConfigError; CI fails item 1 on it instead (trainHeadRefusal).`; above `ciTrainHeadApart`, `A
refused value is judged as no value.` becomes `A refused value is false here; trainHeadRefusal fails
item 1 on it.`

### D-3 Who gets it

Read at the plan base, every CI path that judges a change on a devkit script goes through
`checkOne`, so all get the refusal with no other edit:

- the single change of a pull request: `--ci` calls `checkOne` after its "not a devkit script" pass,
  so a change on another script still passes unjudged (AC-2);
- each change of a several-changes pull request: `runSeveral` calls `checkOne` for each touched
  change on a devkit script with a ticked task; the failing change is named in `fail: <id>: item 1`;
- each boarded change of a train's pull request: `judgeBoarded` calls `checkOne` in a worktree at
  the entry's head, which reads that head's `openspec/config.yaml`; a change whose own pull request
  failed on the value would not have boarded, so this only holds the train to the same rule as the
  change's own check (train-head-gate D-14: `checkOne` is the one judge of all three). `trainCheck`
  itself is not edited.

Not reached, unchanged: a pull request to the test branch of a two-prs project (`checkOne` returns
`testBranchPr`'s judgement before item 1 is built), the local checker (`collectState`), and a project
with no train or no key (`trainHeadRefusal` gives `null`).

### D-4 The flow page (`docs/openspec-flow.md`)

In "The simulated train head." paragraph, the sentence that ends ``a value that opens a quote it
never closes, or holds a `|` (no cell of the evidence table can hold one), is then refused with exit
3.`` ends instead with this clause (the literal of the T14 pattern, D-5):

> is then refused with exit 3, and \`devkit-reviews\` fails on it, its item 1 naming the setting and the value.

No other
sentence changes; the sentence ``devkit-reviews` asks for no `train head` row; ...`` that T14 pins
stays byte for byte. ADR 0046 is not edited: it states no CI reading of a refused value (`decisions.md`).

### D-5 Tests

Tests first: phase 1 writes the T16 cases and runs them red against the plan base's code (task
1.1), then the code makes them green. Each test pins one condition. Invariant, layer and suite as
`CLAUDE.md` asks: every test below is in `plugins/openspec/hooks/train-head-gate.test.mjs` (suite
`train-head-gate`), the layer being `deliver-check.mjs --ci` through `runCi` of
`deliver-check-fixtures.mjs` (the CLI in a child process on the fixture's repository) unless said.

Two literal constants, beside `CI_GATE` in section T16 (the words of `trainHeadProblemText`, copied,
not imported, so a change of the words fails here):

- `REFUSED_QUOTE` = `devkit.delivery.train_head: "node -e 0" opens a quote it never closes`
  (config key `"node -e 0`)
- `REFUSED_PIPE` = `devkit.delivery.train_head: "node -e 0 | cat" holds a "|", which a cell of the evidence table cannot hold`
  (config key `"node -e 0 | cat"`)

| Test | Invariant · layer | Old text it pins | Fate | Task |
|---|---|---|---|---|
| `train-head-gate T16 CI judges a refused value as without the key, with and without an added record, and names it nowhere` | a refused value read as no key in CI · `--ci` | exit 0 and no `devkit.delivery.train_head` | removed, replaced by the four tests below (AC-3) | 1.1 |
| new `train-head-ci-refused-value AC-1 T1 CI fails on a refused value with the train on, with and without an added record, item 1 naming the setting and the value` | a refused value fails item 1 with the local words · `--ci` (`checkOne`, `tasksItem`) | none | added: for each key (`"node -e 0`, `"node -e 0 \| cat"`) times each branch (`docs/adr/x.md` added; `src/a.ts` only), `pullRequest({ config: ciConfig({ key }), files, rows: WITH_OWN })` then `ci(root)`: `code` 1, item 1 `status` `open`, `reason` equal to `REFUSED_QUOTE` or `REFUSED_PIPE`; for the first case also `runCi(root, [], { GITHUB_BASE_REF: 'main' })`, whose output has the line `  1 open     tasks and gates: ${REFUSED_QUOTE}` and the last line `fail: item 1` | 1.1 |
| new `train-head-ci-refused-value AC-1 T2 CI puts the refusal first, joined with item 1's other reasons` | the second side of D-2's join: the refusal with another open reason · `--ci` | none | added: `ciConfig({ key: '"node -e 0' })`, the added record, `rows: ''` (no gate row): `code` 1, `reason` equal to `` `${REFUSED_QUOTE}; ${NO_OWN_ROW}` `` | 1.1 |
| new `train-head-ci-refused-value AC-2 T3 CI judges a refused value as before with the train off` | no train, no refusal · `--ci` | none | added: for each key (`"node -e 0`, `"node -e 0 \| cat"`), `ciConfig({ train: null, key })`, the added record, `rows: WITH_OWN`: `code` 0 and the output does not match `/devkit\.delivery\.train_head/` | 1.1 |
| new `train-head-ci-refused-value AC-1 AC-2 T4 trainHeadRefusal gives the refusal only with the train on, for a devkit script and a refused value` | D-1's condition, one assert per side · `trainHeadRefusal` called in-process on a `branched()` repository whose `openspec/config.yaml` is rewritten per assert, as the `ciTrainHeadApart` test does | none | added: `REFUSED_QUOTE` for `ciConfig({ key: '"node -e 0' })`, `REFUSED_PIPE` for `ciConfig({ key: '"node -e 0 \| cat"' })`; `null` for `ciConfig()` (accepted), `ciConfig({ key: null })`, `ciConfig({ train: null, key: '"node -e 0' })`, and `ciConfig({ key: '"node -e 0' })` with schema `spec-driven`; `trainHeadRefusal` joins the file's `deliver-check.mjs` import | 1.1 |
| `train-head-gate T16 ciTrainHeadApart is true only with the train on ...` | `ciTrainHeadApart`, its `a refused value` assert `false` included · in-process | the refused-value assert | holds, unedited (AC-2) | — |
| `train-head-gate T16 CI judges as before with no key, no train or no added record`, `... CI: for a change that needs the row ...`, `... CI asks for no train head row`, `... CI reads the settings the branch declares ...` | D-14's accepted-value rules · `--ci` | accepted values only | hold, unedited: `trainHeadRefusal` is `null` for them | — |
| `train-head-gate T14 the flow page's delivery train section states the simulated train head` | the flow page states the step · the doc | its pattern list | edited: one entry added to its list, labelled `what CI does with a refused value`, whose regex matches D-4's clause literally (the dots and backticks escaped), so the section names it | 2.1 |
| `train-head-gate T6`, `T8` and the other `trainHeadOf` tests; `train-head-gate T2` (`trainHeadSetting`); `train-head.test.mjs` (the step's own exit 3 words) | the local refusal | `opens a quote it never closes` | hold: neither `trainHeadOf` nor the words change | — |
| every other caller of `tasksItem` (`deliver-check-items.test.mjs`, `delivery-train-archives.test.mjs`, `deliver-check-own-files.test.mjs` and the rest the grep finds) | item 1 | their reasons | hold: `refusal` defaults to `null` | — |
| `delivery-train P11: --ci on a train pull request loads and judges from a folder holding only the three downloaded files` | the consumer CI's download set | the imports | holds: no new import (`readTrainSetting` and `readTrainHeadSetting` are already imported from `guard.mjs`) | — |

The grep behind the table (`rg` over `*.test.mjs` and `*fixtures*.mjs` for `train_head`,
`refused value`, `names it nowhere`, `ciTrainHeadApart`, `trainHeadOf`, `opens a quote it never
closes`, `holds a "|"`, `tasksItem(`, `is then refused with exit 3`): `train_head` is in
`train-head-gate.test.mjs` and `train-head.test.mjs` only; no other test asserts that CI passes a
refused value, and no test pins the flow page's refused-value sentence. The docs and records grep
(`refused value`, `judged as without`, `judged as no`): the delivery-train spec (rewritten by the
delta), the two `deliver-check.mjs` comments (D-2), and history that stays (`CHANGELOG.md`, the
archived `train-head-gate`).

T1 to T4 are named after this change, not `train-head-gate T16`, so a `--test-name-pattern` on
either finds what it means; they sit in section T16, in place of the removed case.

### D-6 The test map

`scripts/test-map.json` is not edited, and no file is added or moved under the suite's folders. Read
at the plan base: `plugins/openspec/hooks/deliver-check.mjs` is a `files` key (61 tests) with a
`direct` entry (16 tests, `train-head-gate.test.mjs` among them); `train-head-gate.test.mjs` is a
suite test, so it selects itself and, being a test file under `plugins/`, the map's `scanners`;
`docs/openspec-flow.md` is a `files` key (5 tests, `train-head-gate.test.mjs` among them); the files
under `openspec/` select nothing. So the direct tier selects about 22 test files and the full tier
about 63, by this reading; the gate's `selected` lines are the record.

### D-7 No real run

No agent, skill, brief or row text changes, so `CLAUDE.md`'s real-run rule does not apply
(`requirements.md`, Answered by triage 2). The behaviour is a CLI exit and its JSON, proven by T1 to
T3 on the CLI in a child process.

## Risks / Trade-offs

- [A project whose checkout already holds a refused `train_head` with the train on starts failing
  `devkit-reviews` on every pull request of a devkit change, including ones that do not touch the
  setting.] → Intended: the local loop already refuses every delivery of that project, and the
  reason names the setting and the value to fix. `release.md` says it in the changelog. Probability
  LOW, impact MEDIUM.
- [A boarded change whose head holds a refused value fails a train's check through `judgeBoarded`.]
  → It could only board after its own pull request passed, which now fails on the same rule; a
  value refused only on the train's base is not read there (each head's own config is). Probability
  LOW, impact LOW.
- [A blocked item 1 hides the refusal behind its blocked reason.] → The check fails either way, and
  the refusal shows once the block is cleared (D-2). Probability LOW, impact LOW.
- [A sibling change edits `tasksItem`'s reasons or `checkOne`'s call.] → Every edit is anchored to a
  function and a sentence; after a base merge that touches them, T1 to T4 and the gate run again
  before the next review round (`CLAUDE.md`). Probability MEDIUM, impact LOW.

## Migration Plan

None: code, tests and one doc sentence. Rollback is a revert of the change's commits; the reverted
check reads a refused value as no key again, and no data, setting or record depends on the new
reason.

## Implementation plan

Order: tests first (red), then `trainHeadRefusal`, the `tasksItem` option and `checkOne`'s call, the
phase gate; then the flow page and its T14 pattern, and the evidence gate. Two phases: the doc's
clause states the behaviour phase 1 proves green.

- **Per surface.** `devkit-openspec`: `deliver-check.mjs` (D-1, D-2), `train-head-gate.test.mjs`
  (D-5), `docs/openspec-flow.md` (D-4, shipped with the repository, not a pack file).
- **Files.** Modify: `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/train-head-gate.test.mjs`, `docs/openspec-flow.md`. Create: none outside
  this change's folder (`proof/` gate outputs). Delete: none.
- **Estimate.** Optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (a base merge that touches
  `deliver-check.mjs` and re-runs both gates).

| Component | Hours | Type | Risk |
|---|---|---|---|
| T1 to T4 (red), the removed T16 case | 0.5 | Testing | LOW |
| `trainHeadRefusal`, the `refusal` option, `checkOne`, the two comments | 0.25 | Core | LOW |
| Phase 1 gate (direct tier, about 3 to 4 min on the Avell) | 0.25 | Testing | LOW |
| Flow page sentence and its T14 pattern | 0.25 | Documentation | LOW |
| Evidence gate (full tier, about 5 to 8 min on the Avell), `check.py`, `gen-catalog.py --check` | 0.5 | Testing | LOW |
| Verifier's evidence rows | 0.25 | Testing | LOW |

- **Assumptions.** `checkOne` is the only CI judge of a change on a devkit script but the two-prs
  test-branch one (read at the plan base, D-3); `readTrainHeadSetting` gives a `problem` with
  `command: null` for both refused forms (`guard.mjs`, `trainHeadSetting`; `train-head-gate T2`);
  this repository's own `train_head` value is accepted (`openspec/config.yaml`). If one breaks, the
  task stops and goes to the coordinator.
- **Dependencies.** `train-head-gate` (the key, `trainHeadOf`, `ciTrainHeadApart`, T16), archived on
  `origin/main`; ADR 0046 and the delivery-train spec.
