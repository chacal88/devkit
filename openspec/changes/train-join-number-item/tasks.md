<!-- devkit-stage tasks result=passed attempt=1 commit=bec7b9be0d4e4adb79475433ad0068507f2f0211 -->
# Tasks

Change: `train-join-number-item` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), spec deltas
[delivery-train](specs/delivery-train/spec.md) and [reviews-check](specs/reviews-check/spec.md)). Plan
base: the branch at `bec7b9be` on `origin/main` `9d6ed0cc`. devkit-lite has no design stage, so the how
is the section "How" below.

Two phases: the join's write and give-back with their tests (phase 1), then the train check that must
accept what phase 1 writes, the docs and the real run (phase 2, whose gate is the evidence gate). The
implementer never commits, so every check reads the working tree (`git diff origin/main`,
`git status`), never a commit range. No task bumps a version, edits a CHANGELOG line or a CI pin, or
numbers an ADR: the change carries [release.md](release.md) (ADR 0034). No file is added or moved under
the suite's folders, so `scripts/test-map.json` is not edited; if a task ends up adding one, the same
commit edits the map.

## How

### The item helpers (one shared set, in `plugins/openspec/hooks/deliver-check.mjs`)

`deliver-check.mjs` holds them because the train check needs them and is downloaded alone by consumer CI,
never importing `release-merge.mjs` (test `archive-release-pin 10`); `release-merge.mjs` imports them
next to `rewriteCitations`. Exported, each with a comment:

- **The header block and its `Number:` item.** The header block is the run of lines that starts at the
  first line beginning `- ` and ends before the first empty line after it (or at the end of the text),
  provided no line beginning `## ` comes before it. The item is the first line of that block beginning
  `- Number:`, with its continuation lines: the lines after it that begin with two spaces, up to the next
  line beginning `- ` or the block's end. Lines are split on `\n`.
- **`joinNumberLine({ number, id, train })`**: the string
  `- Number: <number>, given by the delivery train at the join of change <id>`, plus ` (train <train>)`
  when `train` is not null.
- **`writeNumberItem(text, { number, id, train })`**: the text with the item replaced by
  `joinNumberLine(...)` when the item's first line matches `^- Number: none(?![A-Za-z0-9])`, else the
  text unchanged. Only the first `- Number:` item counts, so a second item stays as it is.
- **`joinNumberItemOf(text)`**: `{ number, id, train }` when the item is exactly one line of the form
  `joinNumberLine` writes (`train` null without the suffix), else null. A two-line item such as ADR
  0037's (`... the join of change fast-suite,` followed by `  in commit 435e69ed (train 28, ...)`) is
  not the join's and reads null.
- **`withNumberItemOf(text, original)`**: `text` with its item replaced by the item of `original` when
  `original`'s item starts `- Number: none`, else null.

Unterminated input (the project rule on parsers): an empty text, or one with no header block, has no
item, so `writeNumberItem` returns it unchanged and `joinNumberItemOf` returns null; an item that runs
to the end of a text with no final newline is replaced and no newline is added; when the replaced
item's last line ends with `\r`, the written line ends with `\r` too, so a CRLF record keeps its line
endings.

### The write (the join only)

In `numberRelease` of `plugins/openspec/hooks/release-merge.mjs`, step 3's loop over `computed.adrs`
(today `writeStaged(root, touched, a.to, rewriteCitations(...))`) writes
`writeNumberItem(rewriteCitations(...), { number: a.number, id, train })` when `merging` is true, and
what it writes today when it is false. `train` is read once at the start of a join:
`git symbolic-ref --short -q HEAD` through the existing `sh` helper; when it prints `train/<digits>`,
`train` is those digits, else null (a detached HEAD prints nothing). No environment variable is read:
`currentBranch` of `deliver-check.mjs` prefers `DEVKIT_BRANCH` and `GITHUB_HEAD_REF`, which CI and the
suite set, and the join must not depend on them. The departure joins in a detached scratch worktree
(`joinHead`, `git worktree add --detach`) and creates `train/<n>` only after its record commit, so a
departure writes no suffix; the suffix appears where a join runs on a `train/<n>` branch (a join by
hand). Only the records the join numbers (`computed.adrs`) are touched; the citation passes that
follow are unchanged and never rewrite an item.

Why the step writes no item: the roadmap line and requirements.md name the join; the step's commit is
judged by the change's own pull request check (`branchReleaseEdit`), which would need the same
acceptance, and its D-20 record (the `Release-adr` trailers) and its give-back by `git merge-file` and
`givenBackBySpan` would need a rule for the item. Nothing in the code forces it, so the step stays as
it is, and a test pins that.

Why the item holds no sha: the older items (ADRs 0036 to 0045) were written by hand after their merge
commit existed, so they could quote it; the join writes the item inside the commit it is making, whose
sha does not exist yet.

### The give-back, exactly where

1. **Step 2 of `numberRelease`, the loop over `own`** (the side's own numbered records, renamed back to
   their unnumbered path before step 3 numbers them again; shared by the join and the step's merge
   path). For each record, after `unassign`, when `joinNumberItemOf(text)` is not null and names the
   record's own number (`a.number`) and the change `id`, the original is read: the commits of
   `git rev-list <side> ^<target>`, newest first, until one holds `a.from` (`show`); its text there
   is the original. The record's text becomes `withNumberItemOf(text, original)`. When no commit holds
   `a.from`, or `withNumberItemOf` returns null, the run refuses through the existing `refuse` with
   `cannot give back the Number item of <a.path>` and the tree as it was (`restore`). A record whose
   item is anything else is left as it is. Step 3 then writes the item again for the new number. The
   step reaches this code only with a side that holds a join's output, which it does not meet today.
   A head whose numbers differ from what its merge base computes is still refused before step 2 as
   edited by hand (`releaseStateAt`), as today: the join writes no step record.
2. **The train check** (`plugins/openspec/hooks/deliver-check.mjs`): `releaseContext` gains a field
   `numberItem` (null by default); `trainOwnAccepts` sets it to `{ train: <n> }`, `<n>` read from its
   `record` path `openspec/trains/<n>.md`. With it set:
   - `releaseOnlyEdit`, in its branch for a record added under its number whose unnumbered form left
     (`left[0]`), compares the record's text at `after` given back with the item of `left[0]` at
     `before`;
   - `joinCitationEdit`, for a renamed record (`renamed`, read at its unnumbered path before the step),
     passes `citationLinesNumbered` the text at `after` given back the same way.
   The give-back applies only when `joinNumberItemOf` of the text at `after` names the record's number
   (from its file name), a change of `ctx.changes`, and a train null or equal to `<n>`, and
   `withNumberItemOf` returns a text; otherwise the text is compared as it is and fails as before.
   `branchReleaseEdit` and every other caller build their context without `numberItem`, so the
   change's own pull request check is unchanged. No item is added to `trainOwnAccepts`: the test
   `delivery-train citations D-1` pins seven items in order.

Not changed, and why: the D-20 give-back (`givenBackBySpan` and the `git merge-file` path, step-only:
it runs with no merge, which a join always makes) and the D-18 masks (`maskCitations`, `maskNumbers`,
`maskRelease`), which work on citation tokens; the item is not a citation. `assignBlocking` skips the
side's own records (`ownPaths`).

### Files, estimate, risks

- Modify: `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/release-merge.mjs`,
  `plugins/openspec/hooks/release-merge.test.mjs`,
  `plugins/openspec/hooks/delivery-train-after-citations.test.mjs`, `docs/openspec-flow.md`.
  Create: files under `openspec/changes/train-join-number-item/proof/` only. Delete: none.
- Estimate: optimistic 6 h, likely 9 h, pessimistic 14 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| Item helpers and their tests (phase 1) | 2 | Core | LOW |
| The write in the join, the branch read, their tests | 2 | Core | LOW |
| The give-back in step 2 and its tests | 2 | Core | MEDIUM |
| The train check's give-back and its tests (phase 2) | 2 | Integration | MEDIUM |
| Docs and the real run | 1 | Documentation | LOW |

| Risk | Probability x impact | Mitigation |
|---|---|---|
| The train check refuses a departure that writes the item | MEDIUM x HIGH | Task 2.1's real departure runs `--ci` on the train, as the existing test J1 does. |
| The history read in step 2 finds the wrong original | LOW x MEDIUM | The range `<side> ^<target>` excludes the train; tests 1.10 and 1.11 cover the original found and not found. |
| A header shape the block rule misreads (an item written after a paragraph) | LOW x LOW | The rule touches only an item starting `- Number: none`; the five records on `main` are the shape the tests hold as constants. |
| The fake git lacks a form the join now runs | LOW x MEDIUM | `release-merge.test.mjs` runs real git; the after-citations tests that join call `realGit(t)`. |

Assumptions: the five records on `main` show the shape the adr-author writes (header list, items
continued by two spaces; `docs/adr/0049-coordination-cleanup.md`, lines 7 and 8); the departure always
joins in a detached worktree (`joinHead` in `plugins/openspec/hooks/train-head.mjs`, line 45).

### Tests that pin what this change touches (the search)

Searched every file under `plugins/` and `scripts/` for `Number:`, `- Number:`, `Number: none`,
`numberRelease`, `'--merge'`, `joinHead`, `trainOwnAccepts`, `citationLinesNumbered`,
`releaseOnlyEdit`, `rewriteCitations`, `maskCitations`, `givenBackBySpan`, and for byte-for-byte
assertions on ADR files after a numbering. Findings:

- No test or fixture writes a `- Number:` item; the only `Number:` hits are `prNumber:` in
  `delivery-models-rows.test.mjs` and `deliver-check-merge-mode.test.mjs`.
- Tests that compare a numbered record or the file list after a numbering, each with a record that holds
  no `Number:` item, so their result is unchanged: `release-merge.test.mjs` (the `release-note AC-4
  assign` tests, the step: `docs/adr/0002-feat.md`, `0003-feat.md`, `changedBy`);
  `delivery-train-after-citations.test.mjs` (`numberingTrain`, `quotingTrain`, `either-rewrite J1` on
  `docs/adr/0003-alpha.md`, `D-1` with its seven items, `D-2 selection`);
  `delivery-train-after-real-run.test.mjs`, `delivery-train-next.test.mjs`,
  `delivery-train-boarding.test.mjs` (joins through the departure); `train-head.test.mjs` (`joinHead`,
  numbered names only); `release-note.test.mjs` (`maskCitations`, `givenBackBySpan`, and the flow-page
  markers `**A noted change on the train.**` and `--assign --base <base>`, which stay);
  `unnumbered-adr-citations.test.mjs` and `refused-commit.test.mjs` (`rewriteCitations`).
- This change alters none of these tests. Task 1.12 runs the search again on the finished tree.

### Test table (each variant of each criterion)

Every test name starts `train-join-number-item`; T-ids are in the name. Phase 1 tests live in
`plugins/openspec/hooks/release-merge.test.mjs` (layer named per row), phase 2 tests in
`plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (layer: `trainOwnAccepts`, and
`trainCheck` behind `--ci`).

| AC | Variant | Proof |
|---|---|---|
| AC-1 | one-line `- Number: none` item rewritten | T1 (helper), T10 (the join, real git) |
| AC-1 | continuation lines, a `  - ` sub-line among them, rewritten; the next item kept | T2 (helper), T10 (the join, holds the three-line shape of ADR 0051 as a constant) |
| AC-1 | branch `train/<n>`: suffix | T3 (helper, `train: 7`), T11 (the join on `train/7`) |
| AC-1 | other branch name: no suffix | T12 asserts each: `train-7`, `feature/train/7`, `train/x` |
| AC-1 | detached HEAD, CI variables naming `train/9`: no suffix | T13 (both `DEVKIT_BRANCH` and `GITHUB_HEAD_REF` set) |
| AC-1 | the real departure (detached) writes the item, no suffix | T30 (phase 2), real run R1 |
| AC-1 | parser edges: empty text, no final newline, CRLF | T7 asserts each |
| AC-1 | only the first `- Number: none` item | T6 |
| AC-2 | another `Number:` form | T4 (helper: the drafted form and ADR 0037's two-line form, each), T14 (the join) |
| AC-2 | no `Number:` item | T5 (helper), T15 (the join: the output equals the numbering's output before this change) |
| AC-2 | `- Number: none` only in the body | T5 asserts it beside the no-item case |
| AC-2 | `none` followed by a letter (`- Number: nonetheless`) | T4 asserts it |
| AC-2 | a record the join does not number (as the five records) | T16 (byte for byte) |
| AC-2 | the step `--assign` writes no item | T17 |
| AC-3 | the written form is recognised, with and without suffix; other shapes are not | T8 asserts each |
| AC-3 | the original item comes back byte for byte; an original with no `none` item gives null | T9 asserts each |
| AC-3 | a later merge of a head holding the join's output: no conflict, renumbered, item rewritten for the new number | T18 (re-join over a train that took the number), real run R2 |
| AC-3 | a side numbered by the step (item still `none`) joins as before | T19 |
| AC-3 | no commit of the side holds the unnumbered record: refusal, tree as it was | T20 |
| AC-3 | the commit holds it without a `none` item: refusal, tree as it was | T21 |
| AC-3 | the train check reads the item given back: rename and item only (`release-edit`) | T31 (no suffix), T32 (` (train <n>)` of this train) |
| AC-3 | the same with a rewritten earlier citation in the record (`join-citations`) | T33 |
| AC-3 | an item for another number, an unboarded change, another train, or an unnumbered form with no `none` item: refused | T34, T35, T36, T37 (one guard each) |
| AC-3 | the branch's own check is unchanged | T38 (`releaseOnlyEdit` with the default context refuses the same commit) |
| AC-4 | AC-1 to AC-3 pinned in `release-merge.test.mjs` | T1 to T21 |
| scope | no other behaviour changes | the existing tests named above pass unchanged in both gates |

## 1. The join writes and gives back the item (phase 1)

- [x] 1.1 Add the helpers of "How" to `plugins/openspec/hooks/deliver-check.mjs` (`joinNumberLine`,
  `writeNumberItem`, `joinNumberItemOf`, `withNumberItemOf`, with the header block rule as one internal
  reader) and import them in `plugins/openspec/hooks/release-merge.mjs`; verify with
  `node -e "import('./plugins/openspec/hooks/deliver-check.mjs').then(m => console.log(['joinNumberLine','writeNumberItem','joinNumberItemOf','withNumberItemOf'].every(k => typeof m[k] === 'function')))"`
  printing `true`.
- [x] 1.2 Tests T1 to T9 in `plugins/openspec/hooks/release-merge.test.mjs` (invariant: the item
  helpers rewrite only a header item starting `- Number: none`, read back only the join's one-line form
  and restore the original item byte for byte; layer: the item helpers of `deliver-check.mjs`):
  T1 one-line item; T2 three-line item with a `  - ` sub-line, next item and body byte-equal; T3 the
  suffix with `train: 7` and none with `train: null`; T4 the drafted form, ADR 0037's two-line form and
  `- Number: nonetheless` unchanged; T5 no item, and `- Number: none` under `## Context` only,
  unchanged; T6 a second `- Number: none` item stays; T7 empty text unchanged, no final newline kept,
  CRLF kept; T8 `joinNumberItemOf` with and without suffix, null for the two-line form and a trailing
  comma; T9 `withNumberItemOf` gives the original back byte for byte, null when the original has no
  `none` item. Verify: `node scripts/test-suite.mjs --test-name-pattern="^train-join-number-item T[1-9] "`
  passes.
- [x] 1.3 Write the item in step 3 of `numberRelease` when `merging`, with `train` from
  `git symbolic-ref --short -q HEAD` as "How" states; verify with tests 1.4 to 1.6.
- [x] 1.4 Tests T10 to T13 (invariant: the join writes the item for the record it numbers, with the
  suffix only on a `train/<n>` branch; layer: `release-merge.mjs --merge`, real git, the fixtures
  `notedMain` and `notedChange` with `docs/adr/feat.md` holding the item): T10 detached HEAD, the
  three-line item of ADR 0051's shape becomes `- Number: 0002, given by the delivery train at the join
  of change feat` and `- Relies on:` and below are unchanged; T11 on `train/7` the item ends
  ` (train 7)`; T12 on `train-7`, `feature/train/7` and `train/x`, no suffix, each asserted; T13
  detached HEAD with `DEVKIT_BRANCH=train/9` and `GITHUB_HEAD_REF=train/9`, no suffix. Verify: the
  pattern `^train-join-number-item T1[0-3] ` passes.
- [x] 1.5 Tests T14 to T17 (invariant: no other record, no other form and no step changes; layer: as
  1.4): T14 the drafted form joins with the item unchanged; T15 a record with no item joins to the
  same text the numbering wrote before this change (the rename and the citations, held as a constant);
  T16 the base's `docs/adr/0001-old.md` with a `- Number: none; ...` item, cited `ADR 0001` by the
  change, is byte for byte the same after the join; T17 `--assign` leaves `- Number: none; ...` in the
  numbered record. Verify: the pattern `^train-join-number-item T1[4-7] ` passes.
- [x] 1.6 Give the item back in step 2's `own` loop as "How" states (the history read and the refusal
  `cannot give back the Number item of <path>`); verify with 1.7.
- [x] 1.7 Tests T18 to T21 (invariant: a head that holds the join's item is given its original item
  before it is numbered again, and a head with no original is refused with the tree as it was; layer:
  `release-merge.mjs --merge`, real git): T18 `feat` joined on a branch cut from main, that branch's
  tip then joined into a train whose tip holds `docs/adr/0002-other.md`: exit 0, no conflict,
  `docs/adr/0003-feat.md` holds `- Number: 0003, given by the delivery train at the join of change
  feat`, no `0002` names `feat`; T19 a side whose record the step numbered (item still `none`) joins
  with the item written for the new number; T20 a side made of one commit on main holding the tree of
  a first join (so no commit of the side holds `docs/adr/feat.md`), joined into that train: exit 2,
  error `cannot give back the Number item of docs/adr/0002-feat.md`, HEAD and
  `git status --porcelain` as before; T21 the same with a commit before it that holds
  `docs/adr/feat.md` with the drafted form and no `- Number: none` item. Verify:
  the pattern `^train-join-number-item T(18|19|2[01]) ` passes.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green;
  covers AC-1, AC-2, AC-3 (the join's part) and AC-4; the `--direct` part is its own `pass` row of
  `evidence.md` with its `selected` lines and its `suite:` line.

## 2. The train check, the docs and the real run (phase 2)

- [ ] 2.1 The train check's give-back of "How" (`numberItem` in `releaseContext`, set by
  `trainOwnAccepts`, read by `releaseOnlyEdit` and `joinCitationEdit`) in
  `plugins/openspec/hooks/deliver-check.mjs`; verify with 2.2 and 2.3.
- [ ] 2.2 Tests in `plugins/openspec/hooks/delivery-train-after-citations.test.mjs` (invariant: the
  train's own-commit rule accepts the item the join wrote in a record it numbered and nothing else;
  layer: `trainCheck` behind `--ci` and the `trainOwnAccepts` items): T30 a real departure (`departIn`,
  `realGit(t)`) of `alpha` whose record holds the three-line `- Number: none; ...` item: the numbered
  record `docs/adr/<NNNN>-alpha.md` holds `- Number: <NNNN>, given by the delivery train at the join of
  change alpha` with no suffix, and
  `ciIn(wt, { head: 'train/1' })` exits 0; T31 a hand join (`numberingTrain` with `writes`) writing the
  item: `ciOf` exits 0; T32 the same with ` (train 1)`: exits 0; T33 the item beside an earlier
  record's rewritten citation in the record: exits 0. Verify: the pattern
  `^train-join-number-item T3[0-3] ` passes.
- [ ] 2.3 Tests T34 to T38 (invariant: every other item text fails as before, and the branch check is
  unchanged; layer: as 2.2): T34 `- Number: 0002, ...` in `0001-alpha.md`; T35 an unboarded change's
  id; T36 ` (train 5)` on train 1; T37 the unnumbered form held the drafted form; each refused naming
  the join commit and `docs/adr/0001-alpha.md`; T38 `deliver.releaseOnlyEdit(root, before, after, path)`
  with its default context returns false for the commit T31 accepts. Verify: the pattern
  `^train-join-number-item T3[4-8] ` passes, and `delivery-train citations D-1` still lists seven items.
- [ ] 2.4 Document in `docs/openspec-flow.md`: in the `--merge <rev>` bullet, one sentence that the
  join of a noted change also rewrites the numbered record's `- Number: none` item to
  `- Number: <NNNN>, given by the delivery train at the join of change <id>` (with ` (train <n>)` on a
  `train/<n>` branch; a departure writes none) and gives it back before numbering such a record again;
  in "A noted change on the train", that `devkit-reviews` accepts that item in the renamed record.
  Verify: `grep -c "given by the delivery train at the join of change" docs/openspec-flow.md` prints 2
  and `python3 scripts/check.py` passes.
- [ ] 2.5 Real run on a scratch repository under the system temporary folder (not a test), with the
  worktree's own `plugins/openspec/hooks/release-merge.mjs`: R1 a project naming
  `devkit.release_tag`, a noted change whose `docs/adr/feat.md` holds a three-line
  `- Number: none; ...` item, joined with `--merge <head> --json` on a detached HEAD and again, from the
  same start, on a branch `train/7`: the item reads without and with ` (train 7)`; R2 the head of a
  branch that holds R1's detached join output, joined into a fresh train whose tip holds
  `docs/adr/0002-other.md`: exit 0, `docs/adr/0003-feat.md` with the item for 0003, and the text of
  `docs/adr/feat.md` at the side's own commit equals the original item (the give-back's source). Save
  extracted lines only (the commands, exit codes, the `- Number:` lines via `grep -n`, the JSON
  `adrs`) to `openspec/changes/train-join-number-item/proof/real-run.txt`, home paths replaced by `~`
  and no host name; verify with
  `grep -c "given by the delivery train at the join of change feat" openspec/changes/train-join-number-item/proof/real-run.txt`
  printing at least 3 and `grep -n "/Users/\|/home/" openspec/changes/train-join-number-item/proof/real-run.txt`
  printing nothing.
- [ ] 2.6 Run the search of "Tests that pin what this change touches" again on the finished tree:
  `git diff --stat origin/main -- plugins scripts` names only `deliver-check.mjs`, `release-merge.mjs`,
  `release-merge.test.mjs` and `delivery-train-after-citations.test.mjs`, and
  `grep -rln -e "- Number:" plugins scripts` names no file outside those four.
- [ ] 2.7 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-join-number-item --type change --strict`
  green after any base merge; covers AC-1 to AC-4 and the scope line; the `--own-files` part is its
  own `pass` row of `evidence.md` with its `selected` lines and its `suite:` line.

## Workflow follow-up

- The owner decides the separate data fix of ADRs 0049, 0051, 0053, 0054 and 0055.
- If the coordinator wants the train suffix on departures, a follow-up line hands the train number to
  the join through `joinHead` (proposal.md, Open question 1).
- Archive the change after its train merges.
