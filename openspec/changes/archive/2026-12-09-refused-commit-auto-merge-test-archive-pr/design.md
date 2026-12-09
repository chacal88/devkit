# Design

Change: `refused-commit-auto-merge-test-archive-pr` · Date: 2026-12-08 · Owner: the owner · PRD / tech
spec: n/a (`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `release.md`). Plan base:
the branch at `bfcb01ab` (`origin/main` at `68a56f0f`, train 107). Line numbers are those of that base.

## Context

`nextStep(state)` in `plugins/openspec/hooks/deliver-check.mjs` (line 3458) opens with R0 (lines
3469-3481). Its `disable-auto-merge` branch, added by `refused-commit-auto-merge-on` D-1, reads one pull
request:

```js
const open = state.archive ? state.archive.pr : state.pr;
if (open?.state === 'OPEN' && open.autoMerge === true) {
  return step('disable-auto-merge', `auto-merge is on for PR #${open.number} while the commit agent's refused commit ${named} is held; turn it off so GitHub merges nothing until the owner settles that commit`, { number: open.number, ...held });
}
return step('blocked', `the commit agent refused commit ${named}, and no remote holds it; nothing is pushed`, held);
```

The facts it can read after the merge already exist:

- `state.archive` is set in the post-merge phase only (`collectState`, line 3846: `archiveFacts(...)`,
  with `testBranch: two ? testBranch : null`).
- `archiveFacts` (lines 2222-2227) returns the base facts, and in a `two-prs` project (and only when
  `facts.onDefault !== null`) spreads in `testArchiveFacts` (line 2230): `testPr` is `prs.pr` of
  `archivePrFacts(gh, root, id, base, facts, 'chore/archive-<id>-<test branch>')` (line 2242), the same
  function that builds `state.archive.pr` (line 2108). So `testPr` is `null` with no pull request, or
  `{ number, state, autoMerge: autoMergeRequest != null, ... }`, `autoMerge` always read
  (`archivePrList` asks `gh pr list` for `autoMergeRequest`, line 2097). When GitHub cannot be read,
  `testArchiveFacts` returns `testPr: null` with a stop (line 2232). In a project without a test branch,
  or when `onDefault` is `null`, `state.archive` has no `testPr` key at all.
- `archiveNext` already reads the two archive pull requests in this order: `readyBoth` (line 3075)
  lists `[[a.pr, a.base], [a.testPr, a.testBranch]]`, and the `two.testLocal` rows (lines 3091-3102)
  stop on the test-branch one. The test-branch archive pull request is therefore a pull request the
  checker judges; R0 is the one row that does not read it.

Before the merge, a `two-prs` change's own pull request to the test branch is `state.twoPrs.test.pr`
(`twoState` in `delivery-models-fixtures.mjs` shows the shape), read in `pr` mode without
`autoMergeRequest`; the requirements leave it out of this line (`requirements.md`, fourth assumption).

In `plugins/openspec/hooks/change-loop.mjs`, `buildPart` (line 1541) keys `refusedOff` on
`facts.row.next.step === 'disable-auto-merge'` and `facts.row.next.why === 'refused-commit'` only, and
`detailOf` (line 1160) passes the step's `number` through; `deliveryRow` (delivery-row.mjs line 275)
returns a `disable-auto-merge` row before any override. The loop therefore carries a step naming the
test-branch archive pull request exactly as one naming the default branch's.

### The ADR scope sentence, and the side this change is on

ADR 0048, decision 2: "while one names a commit that is not yet on a remote and is reachable from the
HEAD of the branch the loop judges, the next step is the existing `blocked`, with a `why` and a message
key of its own, ahead of every other step, `verify` and `review` included." Its Note of
refused-commit-auto-merge-on (2026-12-08), first paragraph of `## Context`: "decision 2's hold has one
step ahead of it: while the pull request the loop judges (the change's, or the archive's after the
merge) is open with auto-merge on, the next step is the existing `disable-auto-merge`, naming the
refused commit; once it is off, the hold answers `blocked` as before. Decisions 1, 3 and 4 are
unchanged." ADR 0055, decision 3, amendment line: "the hold now lives in the Note of ADR 0048 dated
2026-12-08, where the disable-auto-merge step comes ahead of it for an open pull request with
auto-merge on."

This change is **inside** that Note. "The archive's" pull request after the merge is, in a `two-prs`
project, two pull requests: ADR 0018 decision 2 says devkit "enables auto-merge on neither, nor on
either archive pull request", and `archiveNext` judges both. The change makes R0 read both, in the
order `archiveNext` already uses, so that the Note holds for every archive pull request the loop
judges; once each is off, the hold answers `blocked` as before. It edits no decision of ADR 0048, ADR
0055 or ADR 0018: the hold, its `why`, its place, its message and "only the owner lifts the hold"
(ADR 0048 decision 4) are unchanged; no new step name (ADR 0048's rejected alternative "A new step name
instead of `blocked`" stays rejected); devkit still enables auto-merge on no archive pull request of a
`two-prs` project, it only turns off one the owner enabled, as ADR 0003's Decision has an archive PR's
auto-merge disabled "as soon as one of those stops holding". The Note's words stay true, so no ADR
edit and no new ADR is proposed.

## Decisions

**D-1 The rule, inside R0.** In R0 of `nextStep`, the two lines that pick and test one pull request
become a list read in order; no other line of `nextStep` (nor of `deliver-check.mjs`) moves:

```js
// refused-commit-auto-merge-test-archive-pr D-1: after the merge the archive pull requests are judged in order, the one to the default
// branch first, then, in a two-prs archive, the one to the test branch (absent in a project without a test branch).
const judged = state.archive ? [state.archive.pr, state.archive.testPr] : [state.pr];
const open = judged.find((p) => p?.state === 'OPEN' && p.autoMerge === true);
if (open) {
  return step('disable-auto-merge', /* today's reason, unchanged */, { number: open.number, ...held });
}
return step('blocked', /* today's reason, unchanged */, held);
```

The `disable-auto-merge` reason, its fields and the `blocked` step are today's, byte for byte; only the
`number` may now be the test-branch archive pull request's. `p?.` makes a `null` pull request (none, or
GitHub unread) and an absent `testPr` key (`undefined`) read as not open; `=== true` keeps an unread
auto-merge giving `blocked` (AC-3). Before the merge the list is `[state.pr]`, today's read (AC-4).
`digestPlan`, the train-number read of a record file name and every other function of
`deliver-check.mjs` are not touched (other sessions edit those parts).

**D-2 No loop change, and no chain test.** The step's shape is unchanged (`step`, `reason`, `number`,
`why`, `sha`, `refused`), and every reader past `nextStep` keys on `step` and `why`, never on which pull
request `number` names: `deliveryRow` returns the row as it is (delivery-row.mjs line 275), `refusedOff`
reads `step` and `why` (change-loop.mjs line 1541), `detailOf` keeps `number`, and the `ship-change`
row runs `gh pr merge <next.number> --disable-auto`. The chain `collectState` → `deliveryRow` →
`decide` for this step is already pinned by refused-commit-auto-merge-on L-3 (change-loop-next.test.mjs
line 596) with `number` 12; a chain test with the test-branch archive pull request's number would
exercise no line this change touches. The checker's own collected read of the two archive pull
requests is proven instead by C-1 (`collectState` → `nextStep` on the GitHub simulator).

**D-3 No documentation edit.** `grep -n "refused" docs/openspec-flow.md plugins/openspec/skills/ship-change/SKILL.md`
finds four sentences of the rule; none names which archive pull request is read:

- `docs/openspec-flow.md` line 238 (`**Attribution.**`): "while the pull request it judges is open with
  auto-merge on, it first answers `disable-auto-merge`"; true of either archive pull request.
- line 464 (merge-mode `**Steps**`): "or a refused commit is held (`why` `refused-commit`)"; names no
  pull request.
- line 836 (Troubleshooting): "`/devkit change` turned auto-merge off on a pull request"; names none.
- `ship-change/SKILL.md` line 69 (`disable-auto-merge` row): "After the merge `next.number` is the archive
  PR. With `next.why` `refused-commit` ..."; the test-branch one is an archive PR too.

So no sentence is edited, and refused-commit-auto-merge-on R-8 and push-after-refused-commit T14
(which pin them) are unchanged.

**D-4 The spec delta.** `change-delivery` MODIFIES "A commit the commit agent refused holds the
delivery checker", copied whole from `openspec/specs/change-delivery/spec.md` at the plan base (line
1297, synced there by the archive of `refused-commit-auto-merge-on`). Its exception clause names the
pull requests judged and their order (the change's alone before the merge; the archive's to the default
branch, then the archive's to the test branch in `two-prs`, after it), and a pull request that does not
exist joins "not open" and "auto-merge not read". Four scenarios are added after "The archive pull
request with auto-merge on" (kept, it is AC-4's project without a test branch): the test-branch one with
auto-merge on (AC-1), both on (AC-2), the test-branch one not open, off, unread or absent (AC-3), and
before the merge (AC-4). Every other scenario is kept as it is.

**D-5 The places checked, each with what holds it.**

| Place | What happens | Proof |
|---|---|---|
| R0 after the merge, `two-prs`, default-branch archive PR merged, open with auto-merge off, or absent; test-branch one open with auto-merge on | `disable-auto-merge` with the test-branch PR's `number` | Q-1, C-1 |
| R0 after the merge, both open with auto-merge on | the default branch's first; then the test branch's; then `blocked` | Q-2, C-1 |
| R0 after the merge, test-branch PR merged, closed, open with auto-merge off or unread, `null`, or no key | `blocked` | Q-3 |
| R0 before the merge, `two-prs`, the change's own test PR open | `state.pr` alone | Q-4 |
| R0 after the merge, no test branch (no `testPr` key) | unchanged | refused-commit-auto-merge-on R-5 unchanged |
| `archiveNext`, `testArchiveFacts`, `archivePrFacts`, `collectState` | not edited | `git diff` in task 1.3 |
| `deliveryRow`, `buildPart`, `ROWS`, CompozyOS driver | not edited; carry the step by `step` and `why` | D-2; L-1 to L-3 unchanged |

## Tests

Every new test's name starts `refused-commit-auto-merge-test-archive-pr <id>`. Layer of Q-1 to Q-4:
`deliver-check.mjs#nextStep` (pure). Layer of C-1: `deliver-check.mjs#collectState` and `nextStep` on
the GitHub simulator of `test-fixtures.mjs` (`archiving()`), real git (`realGit(t)`, as
`delivery-models-archive.test.mjs` runs `archiving()`). Suite: `refused-commit`
(`plugins/openspec/hooks/refused-commit.test.mjs`), in a new block right after
refused-commit-auto-merge-on R-5 and before R-6, reusing `REFUSED`, `OFF`, `offOf`, `isHeld`,
`OFF_REASON`, `LINES`, `commit`, `mark`, `pushed`, `onArchiveBranch` (already imported) and `twoState`,
`TEST_PR` (`TEST_PR` added to the existing import line of `delivery-models-fixtures.mjs`), and
`archiving` (added to the existing import line of `test-fixtures.mjs`).

The block's helpers (new):

```js
// refused-commit-auto-merge-test-archive-pr (design D-1): after the merge the archive pull requests are judged in order, the one to the
// default branch first, then the one to the test branch. Layer: nextStep (pure). Suite: this file.
const DEFAULT_ON = { number: 13, state: 'OPEN', autoMerge: true };
const DEFAULT_OFF = { number: 13, state: 'OPEN', autoMerge: false };
const TEST_ON = { number: 14, state: 'OPEN', autoMerge: true };
const twoArchiveOf = (s) => (pr, testPr) => ({
  ...s, pr: { ...s.pr, number: 12, state: 'MERGED', autoMerge: true }, archive: { ...s.archive, pr, testBranch: 'develop', testPr }, refused: REFUSED,
});
```

Each Q test builds `const two = twoArchiveOf(onArchiveBranch().state());` once.

| Id | AC | Condition (guard side) | Expected | Red at the base | Mutation that turns it red |
|---|---|---|---|---|---|
| Q-1 | AC-1 | `two(pr, TEST_ON)` for `pr` each of `{ number: 13, state: 'MERGED', autoMerge: true }`, `DEFAULT_OFF`, `null` | `offOf(n)` deep-equals `{ step: 'disable-auto-merge', number: 14, ...OFF }`; `n.reason` is `OFF_REASON(14)` | yes (`blocked`) | M1; M5 (the `DEFAULT_OFF` case) |
| Q-2 | AC-2 | `two(DEFAULT_ON, TEST_ON)`; then `two(DEFAULT_OFF, TEST_ON)`; then `two(DEFAULT_OFF, { ...TEST_ON, autoMerge: false })` | `number` 13 with `OFF_REASON(13)`; then `number` 14 with `OFF_REASON(14)`; then `isHeld` | yes (second case) | M1, M2, M5 |
| Q-3 | AC-3 | `two(DEFAULT_OFF, t)` for `t` each of `{ ...TEST_ON, state: 'MERGED' }`, `{ ...TEST_ON, state: 'CLOSED' }`, `{ ...TEST_ON, autoMerge: false }`, `{ number: 14, state: 'OPEN' }` (no `autoMerge` key), `null`; and `two(DEFAULT_OFF, undefined)` with the `testPr` key deleted from `archive` | `isHeld` for each, labelled | no | M3 (the `MERGED` and `CLOSED` cases), M4 (the no-key case) |
| Q-4 | AC-4 | with `const t = twoState().twoPrs.test`: `twoState({ refused: REFUSED }, { test: { ...t, pr: { ...TEST_PR, autoMerge: true } } })` (no `archive`; the change's own pull request has no `autoMerge` key, its test PR has auto-merge on); then the same with `pr: { number: 12, url: 'u', state: 'OPEN', autoMerge: true }` | `isHeld`; then `offOf(n)` `{ step: 'disable-auto-merge', number: 12, ...OFF }` | no | none: a pin of the before-merge read this change keeps |
| C-1 | AC-1, AC-2 | `realGit(t)`; `s = archiving()`; `s.cutTest()`; `test = s.testPr()`; `pushed(s.wt, 'chore/archive-feat')`; `sha = commit(s.wt, 'work')`; `mark(s.wt, sha)`; then `s.sim.setAutoMerge(test, 'merge')`; then also `s.sim.setAutoMerge(s.basePr, 'merge')`; then both set to `null` | `s.state().refused` deep-equals `[{ sha, lines: LINES }]`; `s.next()`: `[step, number, why, sha]` `['disable-auto-merge', test, 'refused-commit', sha]`; then `number` `s.basePr`; then `['blocked', undefined, 'refused-commit', sha]`; the marker file holds the same bytes after the three reads | yes (first case) | M1, M2 |

Mutations, each applied alone to R0 of `plugins/openspec/hooks/deliver-check.mjs` after D-1, run with
`node scripts/test-suite.mjs plugins/openspec/hooks/refused-commit.test.mjs`, then restored:

- M1: `const judged = state.archive ? [state.archive.pr] : [state.pr];` (the test-branch one dropped).
  Red: Q-1, Q-2, C-1.
- M2: `const judged = state.archive ? [state.archive.testPr, state.archive.pr] : [state.pr];` (order
  swapped). Red: Q-2, C-1.
- M3: `const open = judged.find((p) => p?.autoMerge === true);` (the `OPEN` term dropped). Red: Q-3 (and
  refused-commit-auto-merge-on R-3).
- M4: `const open = judged.find((p) => p?.state === 'OPEN' && p.autoMerge !== false);`. Red: Q-3 (and R-3).
- M5: `const first = judged.find((p) => p?.state === 'OPEN'); const open = first?.autoMerge === true ? first : undefined;`
  (the first open pull request decides, its auto-merge off hiding the next). Red: Q-1, Q-2.

### Tests that pin the old behaviour

Searched in every suite folder (`plugins/openspec/hooks/`, `plugins/openspec/skills/devkit/scripts/`,
`plugins/core/skills/review-change/scripts/`, `plugins/compozy/kit/scripts/`) for `refused:`,
`refused-commit`, `devkit-refused`, `disable-auto-merge`, `testPr` and `archiving(`. No field or key is
added to an output or a message table, so no test that compares by field lists is affected.

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `refused-commit.test.mjs` refused-commit-auto-merge-on R-1 to R-4, R-6; push-after-refused-commit T6 | the change pull request with auto-merge on is turned off first; `nextStep` (and `collectState` for R-6); suite `refused-commit` | unchanged: no `state.archive`, so the list is `[state.pr]` |
| `refused-commit.test.mjs` refused-commit-auto-merge-on R-5; push-after-refused-commit T7; refused-marker-unwritable T6 | the archive pull request of a project without a test branch; `nextStep`; suite `refused-commit` | unchanged: `archive` has no `testPr` key, read as not open |
| `refused-commit.test.mjs` refused-commit-auto-merge-on R-8, push-after-refused-commit T14 | the doc sentences of the rule; Markdown | unchanged (D-3) |
| `delivery-models-archive.test.mjs` "AC-9 archive" tests (`archiving()`, lines 270-370) | the test-branch archive rows; `collectState`/`nextStep`; suite `delivery-models-archive` | unchanged: no marker, so R0 is not reached |
| `deliver-check-archive-phase.test.mjs` lines 366-486 (`disable-auto-merge` 13) | P3a, the archive PR's own auto-merge rows; suite `deliver-check-archive-phase` | unchanged: no `refused` in their states |
| `change-loop-next.test.mjs` refused-commit-auto-merge-on L-1 to L-3, refused-commit-auto-merge-budget's tests once merged | the loop carries the step | unchanged (D-2) |

No test file is added, so `scripts/test-map.json` is not edited: `refused-commit.test.mjs` is in the
`direct` entry of `plugins/openspec/hooks/deliver-check.mjs`.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| Read the test-branch archive pull request first | `archiveNext`'s `readyBoth` and the owner's reading ("#5 to main, #6 to develop") put the default branch first; the requirements fix that order (`requirements.md`, third assumption) |
| Return one step listing both pull requests | `disable-auto-merge` carries one `number`, which the `ship-change` row and every reader use; a list is a new contract. One per pass, the next pass naming the other, costs one more pass and no new field |
| Also read the change's own test-branch pull request before the merge | Out of the line (`requirements.md`, fourth assumption); in `pr` mode its `autoMergeRequest` is not read at all, which is the next roadmap line's subject |
| A new helper function outside `nextStep` | Two lines of a list and a `find` are clearer in place; a helper would be one more name for the review to check against `archiveNext` |

## Implementation plan

Order: tests (red first) → R0 list → mutations → roadmap tick → gates.

- **Per surface.** `plugins/openspec/hooks/deliver-check.mjs` (D-1, R0 only);
  `openspec/roadmaps/train.md` (one tick). No loop, worker, panel, CompozyOS kit, core pack or doc file.
- **Files.** Modify: `plugins/openspec/hooks/deliver-check.mjs`,
  `plugins/openspec/hooks/refused-commit.test.mjs`, `openspec/roadmaps/train.md`. Create: none (the
  `proof/` files only). Delete: none.
- **Estimate.** Optimistic 1 h, likely 2 h, pessimistic 4 h (a base merge that brings
  `deliver-check.mjs` R0, from the `refused-commit-auto-merge-pr-mode` line, and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Q-1 to Q-4, C-1, red run | 0.75 | Testing | LOW |
| R0 list (D-1) | 0.25 | Core | LOW |
| Mutations M1-M5 | 0.5 | Testing | LOW |
| Roadmap tick, validate, gates | 0.5 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| The `refused-commit-auto-merge-pr-mode` line, or another session, edits R0 or the same requirement before this change lands | MEDIUM × MEDIUM | The loop's merge of the base before the evidence gate; a moved line is corrected in `proposal.md` and `tasks.md` in the merge commit (CLAUDE.md); the archive syncs the delta that merged last, so the later change's delta starts from this one's text |
| Other sessions edit `digestPlan` or the train-number read in `deliver-check.mjs` at the same time | MEDIUM × LOW | D-1 touches R0's two lines only; a textual conflict elsewhere in the file keeps both sides |
| In C-1 the new commit is not above a remote-tracking ref of `chore/archive-feat`, so no marker holds | LOW × LOW | C-1 sets `refs/remotes/origin/chore/archive-feat` at the head before the commit (`pushed`) and asserts `s.state().refused` first, as T7 and R-6 do |
| The GitHub simulator lists the test archive pull request without `autoMergeRequest` | LOW × LOW | `view()` of `test-fixtures.mjs` (line 533) maps `autoMerge` to `autoMergeRequest` for `pr list`; if C-1 still reads `autoMerge: false`, the task stops and goes to the coordinator |
| The roadmap tick conflicts with a sibling's tick of its line in Round 97 | MEDIUM × LOW | The tick changes one character of this change's own line; a conflict keeps both sides |
| A sibling takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery numbers it at the merge against `origin/main` then |

**Assumptions.** `state.archive` exists exactly after the merge (line 3846); `state.archive.testPr` is
built by `archivePrFacts` with `autoMerge` always a boolean, or is `null`, or is absent (lines
2222-2242); R0 is the only row that reads a pull request for the refused hold (lines 3469-3481);
`refusedOff` reads no `number` (change-loop.mjs line 1541). If one differs, D-1 or D-2 is wrong and the
task stops.

**Dependencies.** `refused-commit-auto-merge-on` and `delivery-models` (both archived, on `origin/main`).

## Rollback

Revert the R0 list: after the merge only the default-branch archive pull request is read again. No
data, marker or GitHub state is written by the change; an auto-merge it turned off stays off until the
owner turns it on.
