# Design

Change: `train-join-passes-train-number` · Date: 2026-12-09 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/delivery-train/spec.md](specs/delivery-train/spec.md),
[release.md](release.md)). Plan base: the branch at `a35bfd12` (`main` at `9b2e752c`, train 108). Line numbers
are those of that base.

## Context

`plugins/openspec/hooks/release-merge.mjs`:

- Header comment, lines 2-15; line 12 reads `//   node release-merge.mjs --merge <rev> [--json]`.
- `USAGE` (line 255) and `parseArgs` (lines 257-269): `--base`, `--merge`, `--assign`, `--roadmap-ticks`,
  `--json`; any other argument throws `unknown option <arg> (usage: ...)`; `main` (line 683) prints
  `release-merge: <message>` on stderr and exits 3 for every throw of `parseArgs`.
- `numberRelease(root, { side, target, id, file, merging = false, label })` (line 470), called twice in `main`:
  the step `--assign` (line 725) and the join of a noted head (line 735, `merging: true`).
- Lines 598-601, inside `numberRelease`: the comment "The train the join runs on, for the item it writes
  (train-join-number-item): the digits of `train/<digits>`, the checkout's own branch only. The departure
  joins in a detached worktree, so it writes no suffix; no environment variable is read (CI and the suite set
  DEVKIT_BRANCH and GITHUB_HEAD_REF, which the join must not depend on)." and
  `const train = merging ? (/^train\/(\d+)$/.exec(sh(root, ['symbolic-ref', '--short', '-q', 'HEAD']).out)?.[1] ?? null) : null;`.
  Line 606 hands `train` to `writeNumberItem(text, { number, id, train })` (`deliver-check.mjs` line 2620),
  whose `joinNumberLine` (line 2612) adds ` (train <train>)` when `train` is not null.

`plugins/openspec/hooks/train-head.mjs`:

- `joinHead({ root, env, base, wt, list })` (lines 41-56) adds a detached worktree at `origin/<base>` and runs,
  per entry, `spawnSync(process.execPath, [RELEASE_MERGE, '--merge', entry.head, '--json'], { cwd: wt, ... })`
  (line 49).
- `onHead` (line 225) calls `joinHead({ root, env, base: report.base, wt: report.worktree, list: [entry] })`
  (line 232): the simulated head, no train.

`plugins/openspec/hooks/train-loop.mjs`:

- `build(ctx, scratch, name, list)` (lines 675-685) calls `joinHead({ root: ctx.root, env: ctx.env, base:
  ctx.base, wt: join(scratch, name), list })`.
- `departTrain` (line 691): `const n = nextNumber(ctx)` (line 708), `recordPath(n)` is
  `openspec/trains/<n>.md` (line 563), and `make` (line 714) is
  `(list, label) => build(ctx, scratch, \`train-${n}-${label}-${built += 1}\`, list)`; `make` builds the run
  (line 746), each probe of the bisection (line 758) and the rebuild after a culprit leaves (line 782). The
  base check (line 764) calls `build` with an empty list, which runs no join.

`plugins/openspec/hooks/deliver-check.mjs` (read only): `trainOwnAccepts(root, { record, releaseFile,
changes })` (line 4404) sets `numberItem: { train: /(\d+)\.md$/.exec(record)?.[1] ?? null }`, and
`itemGivenBack` (lines 2813-2820) gives the item back only when it has no suffix or
`Number(item.train) === Number(ctx.numberItem.train)`. `trainCheck` (line 4433) passes
`openspec/trains/<n>.md` as `record` (line 4456). So a departure of train `n` that writes ` (train n)` is accepted, and one
that wrote another number is refused (`train-join-number-item T36`).

The scope sentence of ADR 0034 decision 1 (`docs/adr/0034-release-at-merge.md`): "With a delivery train, the
join (`release-merge.mjs --merge <rev>`) writes them, reading the change's release from its note instead of
from the branch's manifests." This change stays inside the join's side of it: what the join writes in the
item it already writes. ADR 0046 decision 2 (`docs/adr/0046-train-head-gate.md`): "A worktree at
`origin/<base>` with the change's branch joined by `release-merge.mjs --merge`, built by one helper that the
train's `build()` also uses; the join is never written a second time. The ADR is numbered there as the train
would number it." See D-5.

## Decisions

**D-1. The option.** `parseArgs` starts `opts` with `train: null` and reads `--train` as its own branch,
before the final `else`:

- `--train` takes the next argument `v`. When `v` is `undefined` or does not match `/^\d+$/`, it throws
  `ReleaseError` with the message ``--train takes the train's number in digits, not ${v === undefined ?
  'nothing' : JSON.stringify(v)} (usage: ${USAGE})``. Else `opts.train = v` (the digits as a string, as the
  branch read gives them).
- After the existing usage check, `if (opts.train !== null && !opts.merge)` throws
  ``--train goes with --merge only (usage: ${USAGE})``.
- `USAGE` becomes `'release-merge.mjs --base <base> [--roadmap-ticks] [--json] | --assign --base <base> [--json] | --merge <rev> [--train <n>] [--json]'`.

A refusal goes through `main`'s existing catch: `release-merge: <message>` on stderr, exit 3, no stdout,
nothing written (`parseArgs` runs before any git command).

**D-2. The flag wins; the branch read is the fallback.** `numberRelease` takes one more option,
`train: given = null`. Lines 598-601 become:

```
// The train the join runs on, for the item it writes (train-join-number-item, train-join-passes-train-number): the digits --train
// gave, which the departure passes since it joins in a detached worktree, else the digits of `train/<digits>`, the checkout's own
// branch only. The simulated train head passes none and is on no such branch, so it writes no suffix. No environment variable is
// read (CI and the suite set DEVKIT_BRANCH and GITHUB_HEAD_REF, which the join must not depend on).
const train = merging ? (given ?? (/^train\/(\d+)$/.exec(sh(root, ['symbolic-ref', '--short', '-q', 'HEAD']).out)?.[1] ?? null)) : null;
```

The `symbolic-ref` read runs only when no number was given. The step `--assign` (line 725) passes nothing and
`merging` is false there, so it writes no item, as before. The join call at line 735 adds `train: opts.train`.
The JSON the join prints is unchanged (no new field). Header comment: line 12 becomes
`//   node release-merge.mjs --merge <rev> [--train <n>] [--json]`, and after the sentence ending
"(delivery-train D-6)." on line 5 the sentence "`--train <n>` gives the join the train's number for the
`- Number:` item it writes; without it the join reads the checkout's own `train/<n>` branch." is added
(rewrapped at the file's width).

**D-3. `joinHead` passes the number it is given.** The signature becomes
`joinHead({ root, env, base, wt, list, train = null })`, and line 49's argument list becomes
`[RELEASE_MERGE, '--merge', entry.head, ...(train === null ? [] : ['--train', String(train)]), '--json']`.
`undefined` (the property absent) takes the default, so `onHead`'s call (line 232) is unchanged and runs the
join with no `--train`. Its comment (lines 41-42) gains: "With `train` (a train's number) each join gets
`--train <train>`, so the item it writes ends ` (train <train>)`; the simulated head passes none."

**D-4. The departure passes `n`.** `build(ctx, scratch, name, list, train = null)` passes `train` to `joinHead`;
`make` becomes `(list, label) => build(ctx, scratch, \`train-${n}-${label}-${built += 1}\`, list, n)`, so the run,
every probe and every rebuild join with `--train <n>`, `n` being the number of the record
`openspec/trains/<n>.md` the departure writes and the branch `train/<n>` it creates. The base check's `build`
(line 764) keeps its four arguments: its list is empty, so it runs no join. `build`'s comment (lines 675-676)
gains ", each with `--train <train>` when `train` is given". `n` is a `Number`; `String(n)` is digits, so the
join never refuses it.

**D-5. The simulated head stays unnumbered.** ADR 0046 decision 2 asks that "the ADR is numbered there as the
train would number it": the record's number and file name on the simulated head are the train's, as before;
only the suffix of the item differs, which no reader of the simulated head reads (`train-head.mjs` reports
`numbered` from the file names, `numberedAt`). The requirement settles that the simulated head belongs to no
train. No ADR is amended.

**D-6. The train's own-commit rule is unchanged.** `trainOwnAccepts` already reads the number from
`openspec/trains/<n>.md`, and `reviews-check`'s requirement "The train's own-commit rule accepts the Number item
the join wrote" already accepts ` (train <n>)` of this train (its scenario "A join that numbers an ADR and
writes its item"). This change adds no requirement there; the agreement is pinned by D1 and T30 below.
`deliver-check.mjs` is not edited, and its `Number(null)` read and `release-merge.mjs`'s `written.id !== id`
guard are the next change's (`join-number-item-nits`).

**D-7. The flow page.** In `docs/openspec-flow.md` line 297 (the `--merge <rev>` bullet):

- "`node <plugin>/hooks/release-merge.mjs --merge <rev> [--json]`" becomes
  "`node <plugin>/hooks/release-merge.mjs --merge <rev> [--train <n>] [--json]`".
- "(with ` (train <n>)` added where the join runs on a `train/<n>` branch; a departure joins detached and writes
  none)" becomes "(with ` (train <n>)` added from `--train <n>`, which a departure passes with the number of the
  train it builds though it joins detached, or, with no `--train`, where the join runs on a `train/<n>` branch;
  the simulated train head passes none and writes no suffix; a `--train` that is not digits, or given without
  `--merge`, is a usage error)".

`grep -rn "joins detached\|writes none\|--merge <rev> \[--json\]" --include=*.test.mjs plugins scripts` finds no
pin of the replaced words. `delivery-train-after.test.mjs` line 522 pins `` `release-merge\.mjs --merge <rev>` ``
in the delivery-train section (line 710 of the page), which this change does not touch.

## Tests

Every test is added to a file `scripts/test-map.json` already maps, so the map needs no edit: no test file is
added or moved, `release-merge.mjs` maps to `release-merge.test.mjs` (`direct`), `train-head.mjs` to
`train-head.test.mjs` (`direct`), and `train-loop.mjs` to `train-head.test.mjs` and
`delivery-train-after-citations.test.mjs` (`direct`). `deliver-check.mjs` is not an own file.

### The join's option (R1 to R4), `plugins/openspec/hooks/release-merge.test.mjs`

Invariant: the join's item takes its suffix from `--train` when given, else from the checkout's `train/<n>`
branch, and a `--train` that is not digits or comes without `--merge` is a usage error that writes nothing.
Layer: `release-merge.mjs` as a process on real repositories (the fixtures `joinFixture`, `featRecord`,
`joinedRecord`, `joinItemLine` of the `train-join-number-item` sections). Suite: that file. A new section at
the file's end, after T21, titled
`// ---------------------------------------------------------------- train-join-passes-train-number: the join's --train (R1 to R4)`,
with the invariant above as its comment and one helper:
`const trainRun = (root, ...args) => { const r = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', env: { ...ENV, ...BRANCH_VARS } }); let out = null; try { out = JSON.parse(r.stdout); } catch { /* human output */ } return { code: r.status, out, stdout: r.stdout, stderr: r.stderr }; };`

| Id and name (`train-join-passes-train-number ` + ...) | Assertion | AC |
|---|---|---|
| R1 `R1 join: --train 12 on a detached HEAD ends the item with (train 12)` | `joinFixture()`; `trainRun(root, '--merge', head, '--train', '12', '--json')` exits 0; `docs/adr/0002-feat.md` equals `joinedRecord(joinItemLine('0002', ' (train 12)'))`; `git status --porcelain` is empty | AC-2 |
| R2 `R2 join: --train 12 on the branch train/7 wins over the branch` | `joinFixture({ branch: 'train/7' })`; the same call exits 0; the record equals `joinedRecord(joinItemLine('0002', ' (train 12)'))` | AC-2 |
| R3 `R3 join: --train that is not digits is a usage error that writes nothing` | for each of `abc`, `7a`, `-1`, `1.5`, `''` and `--json` as the value, and for `--train` as the last argument: `joinFixture()`, `before = sha(root)`; the call exits 3, stdout is empty, stderr matches `/^release-merge: --train takes the train's number in digits, not /`; `asItWas(root, before)` | AC-2 |
| R4 `R4 --train without --merge is a usage error` | `const { root } = notedRepo()`: `trainRun(root, '--base', 'main', '--train', '7')` and `trainRun(root, '--assign', '--base', 'main', '--train', '7')` each exit 3 with stderr matching `/--train goes with --merge only/`, stdout empty, HEAD unchanged | AC-2 |

The two conditions with no `--train` are the existing, unchanged tests of the file, green before and after:
`train-join-number-item T10` (detached HEAD, no suffix), `T11` (branch `train/7`, ` (train 7)`), `T12`
(other branch names, no suffix) and `T13` (detached HEAD with `DEVKIT_BRANCH` and `GITHUB_HEAD_REF` naming
`train/9`, no suffix: no environment variable is read).

### `joinHead` and the simulated head (P1 to P3), `plugins/openspec/hooks/train-head.test.mjs`

Invariant: `joinHead` hands the train's number to each join it runs and hands none when it is given none, and
the simulated head gives none. Layer: `joinHead` called in process, and the step as a process (`step()`), on
real git (`realGit(t)`), with the `noted()` fixture. Suite: that file. A new section at the file's end, after
S1, titled
`// ---------------------------------------------------------------- P1 to P3: the train's number reaches the join (train-join-passes-train-number)`,
with the invariant as its comment and one constant
`const NONE_ADR = { 'docs/adr/foo.md': '# ADR [foo]: foo\n\n- Status: proposed\n- Number: none\n' };`
(given to `noted({ files: NONE_ADR })`, which replaces `ADR_FILES`'s record). The joined record is
`docs/adr/0001-foo.md` and its item is `- Number: 0001, given by the delivery train at the join of change alpha`.

| Id and name (`train-head-gate ` + ...) | Assertion | AC |
|---|---|---|
| P1 `P1 joinHead with a train number joins with --train, so the item ends with (train 7)` | `joinHead({ root: p.t.main, env: depEnv(p), base: 'main', wt, list: [entryOf(p, 'alpha')], train: 7 })`; `joined` holds the entry, `conflicted` is empty; the line of `<wt>/docs/adr/0001-foo.md` starting `- Number:` is the item followed by ` (train 7)`; `dropHead` leaves nothing | AC-3 |
| P2 `P2 joinHead with no train joins without --train, so the item has no suffix` | the same with no `train` property, then again with `train: null` in a second worktree: the item line has no suffix in both | AC-3 |
| P3 `P3 the simulated head passes no train number: its item has no suffix` | `noted({ command: 'cat docs/adr/0001-foo.md', files: NONE_ADR })`; `step(p)` answers `[0, 'passed']`; `out.tail` holds the item line with no suffix and no line containing ` (train `; `nothingLeft(p)` | AC-3 |

### The departure (T30 rewritten, D1 new), `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`

Invariant: a real departure writes the item with the number of the train it builds, and the train's own-commit
rule (`trainOwnAccepts`, reading the number from `openspec/trains/<n>.md`) accepts it. Layer: `train.depart`
(`departIn`) on a sample project on real git, then `devkit-reviews --ci` (`ciIn`) on the train's worktree,
which runs `trainCheck` and so `trainOwnAccepts`. Suite: that file.

| Test | Before | After | AC |
|---|---|---|---|
| `train-join-number-item T30` (line 1047) | name "the real departure writes the item for its number, without a suffix, and devkit-reviews passes"; its comment says "(the join runs on a detached HEAD, so no train suffix)"; asserts `JOIN_ITEM(number, 'alpha')` | name `train-join-number-item T30: the real departure writes the item for its number with the suffix of its train, and devkit-reviews passes`; comment "(the join runs on a detached HEAD and is given the train's number, so the item ends with it)"; asserts `out.out.n === 1` and `JOIN_ITEM(number, 'alpha', ' (train 1)')`; `ciIn(wt, { head: 'train/1' })` exits 0 as before | AC-1, AC-4, AC-5 |
| `train-join-passes-train-number D1: a departure numbered 5 writes (train 5), and devkit-reviews on train/5 accepts it` (new, right after T30) | none | the same project as T30, plus `git(p.t.main, 'branch', 'train/4', 'origin/main')` before `departIn(p)` (a local train branch with no record: `nextNumber` gives 5, `underWay` sees no train under way); `out.out.n === 5`, `out.out.branch === 'train/5'`; the record reads `JOIN_ITEM(number, 'alpha', ' (train 5)')`; `ciIn(wt, { head: 'train/5' })` exits 0 | AC-1, AC-4, AC-5 |

D1 proves the agreement with a number other than 1, so a departure that passed a constant, or a check that
read another number than the record's, would show. T36 (an item ending ` (train 5)` on train 1 is refused)
stays as it is and is the other side.

### Red first, and the scratch-edit red runs

The tests are written before the code of their phase and fail for the missing behaviour (tasks 1.1, 2.1). Once
each phase is green, one scratch edit per seam is applied, its tests run red, and the code restored
(`git diff` of the file back to what the phase left); `proof/red-seams.txt` holds, per seam, the edit, the
command, the failing test names and the `suite:` line:

| Seam | Scratch edit | Red |
|---|---|---|
| S1 the flag's value | in `numberRelease`, `given ??` dropped (the branch read alone) | R1, R2 |
| S2 the order | `(branchRead ?? given)` in place of `(given ?? branchRead)` | R2 |
| S3 the digits | in `parseArgs`, the `/^\d+$/` test dropped (`v === undefined` kept) | R3 |
| S4 `--merge` only | the `opts.train !== null && !opts.merge` check dropped | R4 |
| S5 `joinHead` | the `--train` spread dropped from the argument list | P1, T30, D1 |
| S6 the departure | `make` passes no `n` to `build` | T30, D1 (AC-5) |
| S7 the simulated head | `onHead`'s call given `train: 1` | P3 |

## Alternatives considered

| Option | Why rejected |
|---|---|
| Read `DEVKIT_BRANCH` or `GITHUB_HEAD_REF` for the number | CI and the suite set them; the requirement forbids reading the environment (T13 pins it) |
| Create the `train/<n>` branch before the joins and join on it | The departure creates `train/<n>` only once the run passed (line 797); a red run or a bisection would leave or move a train branch |
| Drop the branch read and accept only the flag | A join run by hand on `train/<n>` would lose its suffix; the requirement keeps the branch as the fallback |
| Let the flag lose to the branch | The departure is the authority on its number; the requirement settles that the flag wins |
| Accept any `--train` text | The item's reader (`joinNumberItemOf`) reads `\d+`; a non-digit suffix would write an item no reader accepts |

## Implementation plan

Dependency order: the join's option (phase 1), then the callers that pass it (phase 2), then validation and the
evidence gate (phase 3).

- Backend (hooks): `plugins/openspec/hooks/release-merge.mjs` modified (header, `USAGE`, `parseArgs`,
  `numberRelease`'s option and its `train` read with the comment, the join's call in `main`);
  `plugins/openspec/hooks/train-head.mjs` modified (`joinHead` and its comment);
  `plugins/openspec/hooks/train-loop.mjs` modified (`build`, its comment, `make`).
- Tests: `plugins/openspec/hooks/release-merge.test.mjs` (new section R1-R4),
  `plugins/openspec/hooks/train-head.test.mjs` (new section P1-P3; `depEnv`, `entryOf`, `noted`, `step`,
  `dropHead` are already in scope), `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (T30
  rewritten, D1 added).
- Docs: `docs/openspec-flow.md` (line 297).
- No file created or deleted outside the change's folder; `scripts/test-map.json` needs no edit.

Estimate: optimistic 3 h, likely 5 h, pessimistic 8 h (a base merge that brings the parallel session's edits to
`train-head.mjs`, and gate reruns).

| Component | Hours | Type | Risk |
|---|---|---|---|
| `--train` in `parseArgs`, `numberRelease`, `main`, header and `USAGE` (D-1, D-2) | 0.75 | Core | LOW |
| R1-R4 (red first) | 0.75 | Testing | LOW |
| `joinHead`, `build`, `make` and comments (D-3, D-4) | 0.5 | Core | LOW |
| P1-P3, T30 rewrite, D1 (red first) | 1 | Testing | MEDIUM |
| Flow page (D-7) | 0.25 | Documentation | LOW |
| Scratch-edit red runs S1-S7 | 0.75 | Testing | LOW |
| Phase gates, base merge, evidence gate, proof files | 1 | Testing | MEDIUM |

### Risks

- R-1, a parallel session edits `deliver-check.mjs` (`digestPlan`, the refused-commit auto-merge rule) and
  `train-head.mjs` (`dropHead`, `sweepHeads`) (MEDIUM × LOW). Mitigation: this change does not edit
  `deliver-check.mjs`; in `train-head.mjs` its hunks are inside `joinHead` and its comment only, and in
  `train-head.test.mjs` a new section at the file's end; task 3.3 checks the hunks; a conflict at the base merge
  keeps both sides.
- R-2, D1's local `train/4` branch makes the departure refuse or number otherwise (LOW × LOW). Mitigation:
  `underWay` (line 576) takes a local train as under way only when its branch holds `openspec/trains/<n>.md`,
  and `nextNumber` (line 567) reads local `train/*` branches; should the departure still refuse, the task stops
  and goes to the coordinator, with T30 alone as AC-4's proof meanwhile.
- R-3, a reader of the departure's item expects no suffix (LOW × MEDIUM). Mitigation: `grep -rn "given by the
  delivery train"` over `plugins/` finds only `deliver-check.mjs` (`joinNumberLine`, `joinNumberItemOf`,
  which read the suffix) and the two test files; `itemGivenBack` accepts the suffix of the record's own train.
- R-4, the join-number-item-nits change edits the same `train` read (LOW × LOW). Mitigation: that change is
  ordered after this one in the roadmap (`after: train-join-passes-train-number`).

### Assumptions

- `nextNumber`'s `n` is the number of the record the departure writes and of the branch it creates (lines 708,
  793, 797 at the plan base); if they ever differed, D1 would show it.
- The `noted()` fixture of `train-head.test.mjs` (line 167) numbers `docs/adr/foo.md` to `0001` at the join, as
  H4 shows with `NUMBERED`.

### Dependencies

- `train-join-number-item` (archived): `writeNumberItem`, `joinNumberLine`, `joinNumberItemOf` and the
  train check of `itemGivenBack`, all on `main` at the plan base.

## Rollback

Revert the change's commits: departures write the item without a suffix again, which the train's own-commit
rule accepts as before; no record already written needs an edit (an item with ` (train <n>)` of its own train
is accepted either way).
