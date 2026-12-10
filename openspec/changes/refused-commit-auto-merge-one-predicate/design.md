# Design

Change: `refused-commit-auto-merge-one-predicate` · Date: 2026-12-10 · Owner: the owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md)).
Plan base: the branch at `c6e21a64` (`origin/main` at `fa134c42`). Line numbers are those of that base.

## Context

`plugins/openspec/hooks/change-loop.mjs` reads the rule "the row is a refused-commit
`disable-auto-merge`" in two places, each with its own two string literals:

- line 1167, after `detailOf` (lines 1160-1163) and its comment (lines 1164-1166), from
  refused-commit-auto-merge-budget D-1:
  `export const passesBudgetHold = (action) => action?.kind === 'session' && action.step === 'disable-auto-merge' && action.detail?.why === 'refused-commit';`
  It is called once, in `hold` (line 1405).
- line 1546, in `buildPart` under the comment of line 1545, from refused-commit-auto-merge-on D-3:
  `const refusedOff = facts.row?.next?.step === 'disable-auto-merge' && facts.row.next.why === 'refused-commit';`
  It is read once, on line 1547 (`facts.row?.next?.forced || refusedOff ? null : testStageStep()`).

These are the only two lines of the file that hold both quoted literals `'disable-auto-merge'` and
`'refused-commit'` (`grep -n "'disable-auto-merge'" plugins/openspec/hooks/change-loop.mjs | grep "'refused-commit'"`
prints lines 1167 and 1546). The other places that name either value are out of this change: `ROWS`
(line 1214, `'disable-auto-merge': session('delivery')`), the message keys `'blocked-why.refused-commit'`
(lines 454 and 790), the refused `blocked` row's `refusedStep` (lines 1543-1544, step `blocked`), and
comments, which write the values in backticks.

The rule itself is ADR 0048's Note of refused-commit-auto-merge-on (2026-12-08): while a refused commit
is held and the pull request the loop judges has auto-merge on, the next step is `disable-auto-merge`
ahead of the hold. Neither its meaning nor any caller's answer changes here (requirements, AC-3).

## Decisions

**D-1 The predicate.** A module-level export in `change-loop.mjs`, inserted between line 1163 (the end of
`detailOf`) and line 1164 (the first comment line of `passesBudgetHold`), exactly these four lines:

```js
// refused-commit-auto-merge-one-predicate D-1: whether a delivery step is the session step that turns off the auto-merge of a pull request
// while a refused commit is held (refused-commit-auto-merge-on D-3). The one home of that rule, read by both of its callers: `buildPart`'s
// `refusedOff` (the step goes ahead of a test stage) and `passesBudgetHold` (the step passes the token budget's cap).
export const isRefusedCommitOff = (step, why) => step === 'disable-auto-merge' && why === 'refused-commit';
```

It takes the step and the `why` as two plain values, not a row or an action: the two callers hold the
fact in different shapes (`row.next` with `why` at its top, an action with `why` under `detail`), and each
caller keeps the reading of its own shape. The definition is one line, so the source pin of P-2 reads it
as one line.

**D-2 `passesBudgetHold`.** Line 1167 becomes:

```js
export const passesBudgetHold = (action) => action?.kind === 'session' && isRefusedCommitOff(action.step, action.detail?.why);
```

Its comment (lines 1164-1166) is not edited, nor is `hold`. Same answer on every input: the `kind`
condition still short-circuits first, so `action.step` is read only on an object, as before.

**D-3 `refusedOff`.** Line 1546 becomes:

```js
    const refusedOff = isRefusedCommitOff(facts.row?.next?.step, facts.row?.next?.why);
```

Its comment (line 1545) and line 1547 are not edited. Same answer on every input: the base line reads
`facts.row.next.why` only after the step matched, which implies `facts.row.next` exists; the new line
reads `facts.row?.next?.why`, which is the same value there and never throws elsewhere.

**D-4 No other edit.** The diff of `change-loop.mjs` is 6 lines added and 2 deleted (`git diff --numstat`:
D-1's four lines, and the two lines D-2 and D-3 replace). No spec delta (`skip_specs: true`, proposal),
no doc, no ADR, no message key, no `ROWS` entry. `scripts/test-map.json` is not edited: no test file is
added, and `plugins/openspec/hooks/change-loop-next.test.mjs` is already listed under
`plugins/openspec/hooks/change-loop.mjs` in both its `files` entry (line 710) and its `direct` entry
(line 2035), so both gates select it.

## Tests

Every new test's name starts `refused-commit-auto-merge-one-predicate <id>`. Layer: `isRefusedCommitOff`
(P-1); `passesBudgetHold`, `decide` through `unitRun`, and the source text of `change-loop.mjs` (P-2).
Suite: `change-loop-next` (`plugins/openspec/hooks/change-loop-next.test.mjs`), in a new block placed right
after refused-commit-auto-merge-budget B-7 (line 722) and before the merge-refused-commit-in-progress block
comment (line 724). The block reuses what the file already has in scope: `changeLoopModule`, `LOOP` (the
path of `change-loop.mjs`, imported from `./change-loop-fixtures.mjs`), `readFileSync`, `rowOf`,
`REFUSED_SHA` and `unitRun` (the helper of L-1 and L-2). No import is added. The block, exactly:

```js
// refused-commit-auto-merge-one-predicate D-1 to D-3. Invariant: the rule "the row is a refused-commit disable-auto-merge" has one home,
// `isRefusedCommitOff(step, why)`, and both of its readers, `passesBudgetHold` and `buildPart`'s `refusedOff`, answer through it and keep
// no literal of their own. Layer: `isRefusedCommitOff`, `passesBudgetHold`, `decide`, and the source text of change-loop.mjs. Suite: this file.
const OFF_CASES = [
  ['the refused-commit disable-auto-merge step', 'disable-auto-merge', 'refused-commit', true],
  ['another step', 'enable-auto-merge', 'refused-commit', false],
  ['another why', 'disable-auto-merge', 'contract', false],
  ['a missing why', 'disable-auto-merge', undefined, false],
  ['a missing step', undefined, 'refused-commit', false],
];

test('refused-commit-auto-merge-one-predicate P-1 isRefusedCommitOff is true only for step disable-auto-merge with why refused-commit', () => {
  const { isRefusedCommitOff } = changeLoopModule;
  for (const [label, step, why, expected] of OFF_CASES) assert.equal(isRefusedCommitOff(step, why), expected, label);
  assert.equal(isRefusedCommitOff(), false, 'no argument');
});

test('refused-commit-auto-merge-one-predicate P-2 passesBudgetHold and refusedOff answer through isRefusedCommitOff and keep no literal of their own', () => {
  const { passesBudgetHold } = changeLoopModule;
  // The source half. A line holds the rule when it holds both quoted literals; message keys and comments do not quote them alone.
  const lines = readFileSync(LOOP, 'utf8').split('\n');
  const only = (re, label) => {
    const found = lines.filter((l) => re.test(l));
    assert.equal(found.length, 1, `one line of change-loop.mjs is ${label}`);
    return found[0];
  };
  const quotesRule = (l) => l.includes("'disable-auto-merge'") && l.includes("'refused-commit'");
  const definition = only(/^export const isRefusedCommitOff = /, 'the predicate');
  assert.deepEqual(lines.filter(quotesRule), [definition], 'the predicate is the one line that holds both literals');
  for (const [label, re] of [['passesBudgetHold', /^export const passesBudgetHold = /], ['refusedOff', /^\s+const refusedOff = /]]) {
    const site = only(re, label);
    assert.ok(site.includes('isRefusedCommitOff('), `${label} calls the predicate`);
    assert.ok(!site.includes("'disable-auto-merge'") && !site.includes("'refused-commit'"), `${label} keeps no literal of its own`);
  }
  // The behaviour half. On the same inputs, each site answers as the predicate's table says.
  for (const [label, step, why, expected] of OFF_CASES) {
    const action = { kind: 'session', ...(step ? { step } : {}), detail: why ? { why } : {} };
    assert.equal(passesBudgetHold(action), expected, `passesBudgetHold: ${label}`);
    if (!step) continue; // a delivery row always names its step
    const a = unitRun(rowOf(step, { number: 12, sha: REFUSED_SHA, ...(why ? { why } : {}) }));
    const ahead = [a.kind, a.step, a.stage];
    assert.deepEqual(ahead, expected ? ['session', step, 'delivery'] : ['agent', 'unit-tests', 'unit-tests'], `refusedOff: ${label}`);
  }
});
```

The source half's scope is line-level and quote-exact, so it is not brittle to the file's other uses of the
two values: `ROWS` quotes `'disable-auto-merge'` alone, the message keys hold `'blocked-why.refused-commit'`
(no quote right before `refused-commit`), `refusedStep` quotes `'refused-commit'` alone, and comments use
backticks. A future line that quotes both values is a second reader of the rule, which is what the pin
refuses. Each site is found by its own declaration (`export const passesBudgetHold = `, `const refusedOff = `,
each exactly one line at the base), so a moved line still matches.

### Test table (each AC variant and what proves it)

| AC | Variant | Proof | Red at the base |
|---|---|---|---|
| AC-1 | true for `disable-auto-merge` with `refused-commit` | P-1, row 1 | yes (not a function) |
| AC-1 | false for another step | P-1, row 2 | yes (P-1 fails as a whole) |
| AC-1 | false for another why | P-1, row 3 | yes |
| AC-1 | false for a missing why | P-1, row 4 | yes |
| AC-1 | false for a missing step | P-1, row 5, and the no-argument assertion | yes |
| AC-2 | `passesBudgetHold` goes through the predicate (source) | P-2, source half, the `passesBudgetHold` site | yes (no `isRefusedCommitOff` line) |
| AC-2 | `refusedOff` goes through the predicate (source) | P-2, source half, the `refusedOff` site | yes |
| AC-2 | a predicate that always answers false flips `passesBudgetHold` | M1: P-2 (behaviour half), B-1, B-4, B-7 red | n/a (mutation, task 1.5) |
| AC-2 | a predicate that always answers false flips `refusedOff` | M1: P-2 (behaviour half), L-1, L-3, L-4 red | n/a (mutation, task 1.5) |
| AC-2 | red when `passesBudgetHold` keeps its own literal | M2: P-2 red | n/a (mutation, task 1.5) |
| AC-2 | red when `refusedOff` keeps its own literal | M3: P-2 red | n/a (mutation, task 1.5) |
| AC-3 | every existing test of `passesBudgetHold` passes unchanged | B-1 to B-7, green in task 1.4 and at both gates | no |
| AC-3 | every existing test of `refusedOff` passes unchanged | L-1, L-2, L-3, L-4, push-after-refused-commit T16 to T18, green in task 1.4 and at both gates | no |

P-1 asserts each of its five rows and the no-argument case separately (one `assert.equal` per row, each
labelled). P-2's source half asserts each of its two sites, and its behaviour half asserts each
`OFF_CASES` row at `passesBudgetHold` (five assertions) and each row that names a step at `refusedOff`
(four assertions).

### Mutations

Each is applied alone to `plugins/openspec/hooks/change-loop.mjs` after task 1.2, run with
`node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs`, then restored (the file's
`git diff --numstat` against the base reads `6 2` again):

- M1, the predicate always answers false, its literals kept so that the source half still passes and the
  red comes from behaviour: D-1's line becomes
  `export const isRefusedCommitOff = (step, why) => step === 'disable-auto-merge' && why === 'refused-commit' && false;`.
  Expected failing tests, exactly: P-1, P-2, L-1, L-3, L-4, B-1, B-4, B-7. B-2, B-3, B-5, B-6 and L-2 pass
  (their rows are false under the rule either way; B-6 compares two actions that change together).
- M2, `passesBudgetHold` keeps its own literals: D-2's line goes back to line 1167 of the base. Expected
  failing tests, exactly: P-2.
- M3, `refusedOff` keeps its own literals: D-3's line goes back to line 1546 of the base. Expected failing
  tests, exactly: P-2.

### Tests that pin the replaced literals

Searched with `grep -rln "disable-auto-merge" plugins scripts` and
`grep -rn "passesBudgetHold\|refusedOff\|isRefusedCommitOff" plugins scripts docs openspec/specs`, then
`grep -rn "readFileSync(LOOP\|change-loop.mjs'), 'utf8')" plugins scripts` for tests that read
`change-loop.mjs` as text (none).

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `change-loop-next.test.mjs` refused-commit-auto-merge-budget B-4 | `passesBudgetHold`'s truth table; `passesBudgetHold`; `change-loop-next` | unchanged; passes (D-2 keeps every answer) |
| `change-loop-next.test.mjs` refused-commit-auto-merge-budget B-1, B-2, B-3, B-5, B-6, B-7 | the budget hold of the step; `decide`; `change-loop-next` | unchanged; pass |
| `change-loop-next.test.mjs` refused-commit-auto-merge-on L-1, L-2, L-3; refused-commit-auto-merge-pr-mode L-4 | the step ahead of a test stage; `decide` (L-3, L-4 collected); `change-loop-next` | unchanged; pass (D-3 keeps every answer) |
| `change-loop-next.test.mjs` push-after-refused-commit T16, T17, T18 | the refused `blocked` end; `decide`; `change-loop-next` | unchanged: `refusedStep` is not edited |
| `refused-commit.test.mjs` (R-1 to R-8, Q-1 to Q-4, C-1, P-1 to P-7 of refused-commit-auto-merge-pr-mode, B-8, T6) | the row `deliver-check.mjs` builds, the docs text; `deliver-check`; `refused-commit` | unchanged: it imports `deliver-check.mjs`, not `change-loop.mjs` |
| `change-loop-post-merge.test.mjs`, `delivery-row.test.mjs`, `delivery-models-rows.test.mjs`, `deliver-check-*.test.mjs`, `delivery-train-*.test.mjs`, `flow-check.test.mjs` (`disable-auto-merge` with no `refused-commit` on the same line) | rows and placement of the plain `disable-auto-merge` step; their own layers and suites | unchanged: none holds a refused-commit `disable-auto-merge` row going through `refusedOff` or `passesBudgetHold` |

No test reads the source text of `change-loop.mjs` today, so no existing pin of the two literals exists to
edit. The test ids P-1 and P-2 also exist under refused-commit-auto-merge-pr-mode in
`refused-commit.test.mjs`; the change-id prefix of every test name keeps them apart.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| A predicate over a row (`isRefusedCommitOff(row.next)`) | `passesBudgetHold` holds an action, whose `why` sits under `detail`; it would have to build a fake row, a second shape of the same fact |
| Have `passesBudgetHold` call a predicate over the action and `buildPart` build an action | `buildPart` reads the row before any action exists; building one to ask the question inverts the order of `decide` |
| A test that swaps the export at run time to prove AC-2 | An ES module's exports are read-only bindings, and `buildPart` and `passesBudgetHold` call the module's own binding, which a test cannot replace; the swap is proven by the source mutation M1 instead |
| A source pin that counts every `'refused-commit'` in the file | The message keys, `refusedStep` and `blocked('refused-commit', ...)` hold it for other rules; a file-wide count breaks on unrelated edits |

## Implementation plan

Order: tests (red first) → predicate and its two callers → mutations → roadmap tick → validation and gates.

- **Per surface.** `plugins/openspec/hooks/change-loop.mjs` (D-1 to D-3);
  `plugins/openspec/hooks/change-loop-next.test.mjs` (the P block); `openspec/roadmaps/train.md` (one tick).
  No worker, panel, CompozyOS kit, core pack, doc or spec file.
- **Files.** Modify: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `openspec/roadmaps/train.md`. Create: the `proof/` files only. Delete: none.
- **Estimate.** Optimistic 1 h, likely 2 h, pessimistic 3.5 h (a base merge that brings `change-loop.mjs`
  and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| P block, red run | 0.5 | Testing | LOW |
| `isRefusedCommitOff` and its two callers | 0.25 | Core | LOW |
| Mutations M1 to M3 | 0.5 | Testing | LOW |
| Roadmap tick, validation, both gates | 0.75 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling merged into `origin/main` edits `passesBudgetHold`, `refusedOff` or the B/L block before this change lands | LOW × MEDIUM | The loop's merge of the base before the evidence gate (task 2.3); a moved line is corrected in `proposal.md` and `tasks.md` in the merge commit, and a second line quoting both literals turns P-2 red, which shows it |
| A later edit wraps one call site over two lines, so its declaration line no longer holds `isRefusedCommitOff(` | LOW × LOW | P-2 goes red and names the site; the fix is to keep the call on the declaration line, as D-2 and D-3 write it |
| M1's expected failing set differs from the eight tests named | LOW × LOW | The task stops and goes to the coordinator with the failing names; the set is read from the base's tests listed above |
| The roadmap tick conflicts with a sibling's edit of `openspec/roadmaps/train.md` | MEDIUM × LOW | The tick changes one character of this change's own line; a conflict keeps both sides |
| A sibling takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery numbers it at the merge against `origin/main` then (ADR 0034) |

**Assumptions.** Lines 1167 and 1546 are the only two lines of `change-loop.mjs` that quote both values
(the grep in Context); `passesBudgetHold` is called only from `hold` and `refusedOff` is read only on line
1547 (`grep -n "passesBudgetHold\|refusedOff" plugins/openspec/hooks/change-loop.mjs`); `LOOP`,
`readFileSync`, `rowOf`, `REFUSED_SHA` and `unitRun` are in scope at line 722 of the test file (lines 6,
12, 22, 542 and 576). If one differs, the task stops.

**Dependencies.** `refused-commit-auto-merge-on`, `refused-commit-auto-merge-budget` and
`refused-commit-auto-merge-pr-mode` (all archived, on `origin/main`).

## Rollback

Revert the two call-site lines and remove the predicate and the P block: both sites hold their literals
again. No data, marker or GitHub state is written by the change.
