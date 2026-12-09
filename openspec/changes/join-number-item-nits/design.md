# Design

Change: `join-number-item-nits` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base: the
branch at `d11a3186` (`main` at `9b2e752c`, train 108, with `train-join-passes-train-number` merged in at
`64efce55`). Line numbers are those of that base.

## Context

`plugins/openspec/hooks/release-merge.mjs` (read only):

- Inside `numberRelease`, step 2 of the join (lines 523-538): the comment "A record whose item is anything else
  is left as it is." and `itemBack` (lines 526-531), whose line 528 reads
  `if (written === null || written.number !== a.number || written.id !== id) return text;`. `own` (line 509)
  is `ownRecords(reader, side, state.adrs)`, the records the side numbered; `id` is the joined change. When the
  guard returns `text`, the record keeps its item, is renamed back to its unnumbered path and step 3 numbers it
  again; `writeNumberItem` (`deliver-check.mjs` line 2620) rewrites only an item starting `- Number: none`, so
  the item stays. Without `written.id !== id`, an item naming another change with the record's number is
  replaced by the original `- Number: none` item of the newest side commit holding the unnumbered path
  (`withNumberItemOf`), and step 3 then writes the item for the joined change.
- Its tests, `plugins/openspec/hooks/release-merge.test.mjs`: the section "train-join-number-item: the give-back
  in step 2 (T18 to T21)" (lines 1673-1740) with `rejoinFixture()` (line 1679: `feat` joined into main on a
  detached HEAD, the commit `joined`; then `mainReleases(root, 'main')` adds `docs/adr/0002-other.md` on main;
  the root detached at main's new tip), `adrNames` (line 1689), `joinRun` (line 1598), `joinedRecord`,
  `joinItemLine` (lines 1589-1590), `write` (line 190), `commit` (line 196), `read` (line 249). The file ends
  with the section "train-join-passes-train-number: the join's --train (R1 to R4)" (lines 1742-1788).

`plugins/openspec/hooks/deliver-check.mjs`:

- `itemGivenBack(ctx, text, was, path)` (lines 2813-2820), its comment lines 2809-2811; line 2818 reads
  `if (item.train !== null && Number(item.train) !== Number(ctx.numberItem.train)) return text;`. It is called
  by the release-edit predicate (line 2710) and by `joinCitationEdit` (line 2784).
- `trainOwnAccepts(root, { record, releaseFile, changes })` (line 4404); line 4405 sets
  `numberItem: { train: /(\d+)\.md$/.exec(record)?.[1] ?? null }`. A `record` whose file name has no digits
  before `.md` (for example `openspec/trains/train.md`) gives `train: null`, and `Number(null)` is 0, so an
  item ending ` (train 0)` passes line 2818. `trainCheck` (line 4433) passes `openspec/trains/${n}.md`
  (line 4435) as `record` (line 4456), with `n` the digits of the `train/<n>` head, so the pull request check
  never reaches the null case: only a direct call of the exported `trainOwnAccepts` does.
- Other sessions edit `digestPlan` (line 3285) and the refused-commit auto-merge rule (lines 3469-3480); this
  change's one hunk is at lines 2809-2818, far from both.
- Its tests, `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`: the section
  "train-join-number-item: the train's own-commit rule accepts the `- Number:` item the join wrote" (lines
  1032-1135) with `JOIN_ITEM` (line 1036), `itemTrain(item, opts)` (line 1039, a train 1 cut by hand whose
  join leaves `docs/adr/0001-alpha.md`, `FIRST`, holding `item`), T31 to T37, and T38 (lines 1128-1135), the
  file's last test, which calls `deliver.trainOwnAccepts(made.wt, { record: 'openspec/trains/1.md', releaseFile:
  'plugins/a/.claude-plugin/plugin.json', changes: ['alpha'] })` and an item's `accepts(FIRST, before,
  made.ranAt)` with `before = made.boarded[0].head`.

The scope sentence of ADR 0034 decision 1 (`docs/adr/0034-release-at-merge.md`): "With a delivery train, the
join (`release-merge.mjs --merge <rev>`) writes them, reading the change's release from its note instead of
from the branch's manifests." N1 stays on the join's side of it: it pins what the join's step 2 gives back
before the join writes the numbers again, and writes no number itself. N2 stays on the side of ADR 0022
decision 6 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`): "On a train's pull request,
`devkit-reviews` judges each boarded change at its own head [...]": the own-commit rule is part of what
`devkit-reviews` judges on a train's pull request, and the change narrows only an input that judgement never
gives it.

## Decisions

**D-1. N1 pins the guard; `release-merge.mjs` is not edited.** The requirement asks for a named test and no
behaviour change. N1 joins a side whose numbered record holds a join item for the change `other` with the
record's number `0002`; the guard keeps it, and the join renumbers the record to `0003` with that item as it
is. The test is green on arrival (it pins today's behaviour), so its red half is the scratch-edit run S1, not
a red-first run.

**D-2. The null-check form.** Line 2818 becomes:

```
  if (item.train !== null && (ctx.numberItem.train === null || Number(item.train) !== Number(ctx.numberItem.train))) return text;
```

An item with no train (`item.train === null`) passes the line whatever the record, as before; an item that
names a train is refused when the record has no number, and otherwise compared as before. The three comment
lines above `itemGivenBack` (2809-2811) become four, the first two unchanged:

```
// The text of a numbered record at `after` with its `- Number:` item given back as the unnumbered form `was` held it (train-join-number-item),
// when `ctx.numberItem` ({ train }) is set, the item is the join's one-line form for the record's own number (from `path`), a change of
// `ctx.changes`, and no train or this one, and `was` held a `- Number: none` item; else `text` as it is. A train record whose file name
// holds no digits gives `ctx.numberItem.train` null, and then an item that names a train is not this one's (join-number-item-nits).
```

No other line of `deliver-check.mjs` changes: `trainOwnAccepts`, `releaseContext` and `joinNumberItemOf`
stay as they are.

**D-3. How N2 reaches the null case.** N2 calls the exported `trainOwnAccepts` with
`record: 'openspec/trains/train.md'` (no digits before `.md`), on the worktree of `itemTrain`, as T38 does with
`openspec/trains/1.md`. `trainCheck` cannot be used: it always builds the record path from the train's digits.
Both the `release-edit` item and the `join-citations` item read `itemGivenBack`, so N2 asserts the ids of
every item that accepts `FIRST`: none for ` (train 0)`, and `['release-edit', 'join-citations']` for the item
with no suffix (both values measured on the plan base with the fix applied in a scratch copy; on the base code
the ` (train 0)` item gives `['release-edit', 'join-citations']`). The second assertion pins the other side
of the joined condition, `item.train !== null`, so a fix that refused every item over a record with no number
is red too (S3).

**D-4. No spec delta.** The proposal lists no capability and `.openspec.yaml` sets `skip_specs: true`.
`delivery-train`'s requirement "A record that holds the join's item is given back before it is numbered
again" (`openspec/specs/delivery-train/spec.md` line 1118) already gives back only the item "the join wrote"
for the joined change, which N1 pins without changing; `reviews-check`'s requirement "The train's own-commit
rule accepts the Number item the join wrote" (`openspec/specs/reviews-check/spec.md` line 663) already
accepts an item "with no suffix or ` (train <n>)` of this train", and a record with no number has no train,
so D-2 makes the code say what the spec says in a case `trainCheck` never reaches. A delta would restate both
requirements unchanged, which the schema's instruction forbids ("Do not invent a requirement just to satisfy
validation"); the precedent is `openspec/changes/archive/2026-12-08-refused-marker-bare-repo-test/`.

## Tests

Every test is added to a file `scripts/test-map.json` already maps, so the map needs no edit: no test file is
added or moved. `release-merge.mjs` maps to `release-merge.test.mjs` (`direct`);
`delivery-train-after-citations.test.mjs` is in the `files` entry of `deliver-check.mjs` (not its `direct`
entry), and, as an own test file, selects itself under rule S1 of `selectTests` in both tiers.

### N1, `plugins/openspec/hooks/release-merge.test.mjs`

Invariant: the give-back in step 2 gives back only the item the join wrote for the joined change; a numbered
record whose item names another change, same number, is left as it is and numbered again with that item.
Layer: `release-merge.mjs --merge` as a process on a real repository, the fixture `rejoinFixture`. Suite: that
file. A new section at the file's end, after R4, exactly:

```
// ---------------------------------------------------------------- join-number-item-nits: the give-back leaves another change's item (N1)
// Invariant: the give-back in step 2 gives back only the item the join wrote for the joined change: a numbered record whose item names
// another change, same number, is left as it is and numbered again with that item; layer: release-merge.mjs --merge, real git, the
// fixture rejoinFixture; suite: this file.

const OTHER_ITEM = '- Number: 0002, given by the delivery train at the join of change other\n';

test('join-number-item-nits N1 join: a record whose join item names another change than the joined one is left as it is by the give-back', () => {
  const { root, joined } = rejoinFixture();
  git(root, 'checkout', '-q', '--detach', joined);
  assert.equal(read(root, 'docs/adr/0002-feat.md'), joinedRecord(joinItemLine('0002')));
  write(root, { 'docs/adr/0002-feat.md': joinedRecord(OTHER_ITEM) });
  const side = commit(root, 'the record names another change in its item');
  git(root, 'checkout', '-q', '--detach', 'main');
  const r = joinRun(root, side);
  assert.equal(r.code, 0, r.stderr + r.stdout);
  assert.equal(read(root, 'docs/adr/0003-feat.md'), joinedRecord(OTHER_ITEM, '0003'));
  assert.deepEqual(adrNames(root).filter((n) => /feat/.test(n)), ['0003-feat.md']);
  assert.equal(git(root, 'status', '--porcelain'), '');
});
```

With the guard dropped, the record reads `joinedRecord(joinItemLine('0003'), '0003')` and the third assertion
fails (measured on a scratch copy of the plan base; T18 to T21 stay green there).

### N2, `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`

Invariant: an item that names a train is the train's own only over a record whose file name gives that
train's number; over a record path with no digits an item ending ` (train 0)` is accepted by no item of
`trainOwnAccepts`, and an item with no suffix is accepted as over a numbered record. Layer: `trainOwnAccepts`
called in process on the train worktree of `itemTrain`, on real git (`realGit(t)`, as T31 to T38). Suite:
that file. A new section at the file's end, after T38, exactly:

```
// ---- join-number-item-nits: a train record with no number has no train (N2)

// Invariant: an item that names a train is the train's own only over a record whose file name gives that train's number: over a record
// path with no digits (`ctx.numberItem.train` null) an item ending ` (train 0)` is accepted by no item of trainOwnAccepts, and an item
// with no suffix is accepted as over a numbered record; layer: trainOwnAccepts in process on the train worktree of itemTrain, real git;
// suite: this file.
const NO_DIGITS_RECORD = 'openspec/trains/train.md';
const acceptingItems = (made, record) => deliver.trainOwnAccepts(made.wt, { record, releaseFile: 'plugins/a/.claude-plugin/plugin.json', changes: ['alpha'] })
  .filter((item) => item.accepts(FIRST, made.boarded[0].head, made.ranAt)).map((item) => item.id);
test('join-number-item-nits N2: over a train record whose file name has no digits, an item ending (train 0) is refused and an item with no train is accepted', (t) => {
  realGit(t);
  assert.deepEqual(acceptingItems(itemTrain(JOIN_ITEM('0001', 'alpha', ' (train 0)')), NO_DIGITS_RECORD), [], 'an item that names a train');
  assert.deepEqual(acceptingItems(itemTrain(JOIN_ITEM('0001', 'alpha')), NO_DIGITS_RECORD), ['release-edit', 'join-citations'], 'an item with no train');
});
```

On the plan base N2 fails on its first assertion (the ` (train 0)` item is accepted by `release-edit` and
`join-citations`), and passes with D-2 (both measured on a scratch copy).

### AC-3: the tests that stay as they are

`train-join-number-item` T10 to T21 (`release-merge.test.mjs`) and T30 to T38
(`delivery-train-after-citations.test.mjs`), and `train-join-passes-train-number` R1 to R4, P1 to P3 and D1,
are not edited and pass at every gate: the selective gates select `release-merge.test.mjs`,
`delivery-train-after-citations.test.mjs` (own test files) and, through `deliver-check.mjs`, its mapped tests.
`train-head.test.mjs` (P1 to P3) runs at the evidence gate through the `files` entry of `deliver-check.mjs`.

### Red first, and the scratch-edit red runs

N2 is written before D-2 and fails on the plan base (task 2.1). N1 pins existing behaviour and is green on
arrival (task 1.1); its red half is S1. Once each phase is green, one scratch edit per seam is applied, its
tests run red, and the file restored (`git diff` of the file back to what the phase left);
`proof/red-seams.txt` holds, per seam, the edit, the command, the failing test names and the `suite:` line:

| Seam | Scratch edit | Red |
|---|---|---|
| S1 the guard | in `itemBack`, ` \|\| written.id !== id` dropped from line 528 | N1 (AC-1) |
| S2 `Number(null)` | line 2818 restored to `if (item.train !== null && Number(item.train) !== Number(ctx.numberItem.train)) return text;` | N2 (AC-2) |
| S3 the other side | `item.train !== null && ` dropped from the D-2 line | N2, T31, T33, T38 |

S3's red set was measured on a scratch copy of the plan base with D-2 applied.

## Alternatives considered

| Option | Why rejected |
|---|---|
| A delta restating the two requirements | No requirement changes (D-4); the schema forbids a delta invented for validation |
| Reach the null case through `trainCheck` (`--ci` on a branch named otherwise) | `trainCheck` runs only for a `train/<n>` head and builds the record path from `n`'s digits: the case is unreachable there |
| `String(item.train) !== String(ctx.numberItem.train)` | Changes the comparison of numbered records too (`07` against `7`), beyond the requirement |
| `Number(ctx.numberItem.train ?? NaN)` | Correct but implicit, which is the nit the review raised |
| Pin the guard in a unit test of `itemBack` | `itemBack` is a closure inside `numberRelease`; T18 to T21 already pin step 2 through the join as a process |

## Implementation plan

Dependency order: the pin of the join's guard (phase 1, test only), then the null check and its test (phase 2),
then validation, the base merge and the evidence gate (phase 3).

- Backend (hooks): `plugins/openspec/hooks/deliver-check.mjs` modified (`itemGivenBack`'s line 2818 and its
  comment, D-2). `plugins/openspec/hooks/release-merge.mjs` not edited.
- Tests: `plugins/openspec/hooks/release-merge.test.mjs` (new section N1 at the end),
  `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (new section N2 at the end).
- Docs: none.
- No file created or deleted outside the change's folder; `scripts/test-map.json` needs no edit.

Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4.5 h (the evidence gate's full `--own-files` selection
through `deliver-check.mjs` is about 21 minutes at concurrency 3 on this machine, as measured by
`refused-marker-bare-repo-test`; a base merge that brings the parallel sessions' edits and gate reruns).

| Component | Hours | Type | Risk |
|---|---|---|---|
| N1 and its seam S1 | 0.5 | Testing | LOW |
| N2 red first, D-2 with its comment, seams S2 and S3 | 0.75 | Core | LOW |
| Scope check, phase gates | 0.5 | Testing | LOW |
| Validation, base merge, evidence gate, proof files | 0.75 | Testing | MEDIUM |

### Risks

- R-1, parallel sessions edit `deliver-check.mjs` (`digestPlan`, the refused-commit auto-merge rule) and
  `train-head.mjs` (`dropHead`, `sweepHeads`) (MEDIUM × LOW). Mitigation: the one hunk in `deliver-check.mjs`
  is at lines 2809-2818, inside `itemGivenBack` and its comment; `train-head.mjs` is not edited; task 2.5
  checks the hunks; a conflict at the base merge keeps both sides.
- R-2, the stack: `train-join-passes-train-number` has not landed on `origin/main` at the plan base, so until it
  does the own files of this branch include its files (`release-merge.mjs`, `train-head.mjs`, `train-loop.mjs`,
  their tests, `docs/openspec-flow.md`) and the gates select their tests too (LOW × LOW). Mitigation: the
  gates run whatever is selected and copy the `selected` lines; task 3.2 merges `origin/main` right before the
  evidence gate, which is clean once that change has landed.
- R-3, a future `itemTrain` change alters which items accept `FIRST` (LOW × LOW). Mitigation: N2 asserts the
  full id list measured here, so a change shows at once and names what moved.

### Assumptions

- `rejoinFixture` leaves `joined` reachable and the root detached at main's new tip (line 1686); N1 checks out
  `joined` and back to `main` itself.
- `itemTrain` builds the same train for both items of N2 (line 1039); measured on the plan base.

### Dependencies

- `train-join-number-item` (archived): `itemBack`, `itemGivenBack`, `trainOwnAccepts`'s train read and the
  fixtures `rejoinFixture` and `itemTrain`, all at the plan base.
- `train-join-passes-train-number` (stacked, lands first): no line of it is edited.

## Rollback

Revert the change's commits: the two tests go, and `itemGivenBack` compares `Number(null)` again, which only a
direct call of `trainOwnAccepts` with a record path holding no digits can reach.
