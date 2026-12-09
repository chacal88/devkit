# Design

Change: `refused-commit-auto-merge-budget` · Date: 2026-12-08 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-coordination/spec.md`, `release.md`). Plan base: the
branch at `fea36ea5` (`origin/main` at `3784d582`, train 105). Line numbers are those of that base.

## Context

In `plugins/openspec/hooks/change-loop.mjs`, `decide(facts)` (line 1330) builds every action through
two wrappers. `sessionAction(stage, step, detail, extra)` (line 1429) is `hold(guard({ ...kind: 'session' ... }))`,
and `agent(...)` (line 1406) ends in `hold(guard(action))` (line 1413). The budget's `hold` (lines
1396-1403, change-budget D-4):

```js
const hold = (action) => {
  const b = facts.budget;
  if (!b || b.spent === null || b.spent < b.cap || (action.kind !== 'agent' && action.kind !== 'session')) return action;
  return waiting('waiting-for-owner', 'waiting-budget', action.stage, { spent: b.spent, cap: b.cap, file: b.file },
    { held: { kind: action.kind, stage: action.stage, step: action.step ?? null, agent: action.agent ?? null } });
};
```

So at or above the cap every `agent` or `session` action becomes the end `waiting-budget` (exit 1),
after `guard` (a no-progress or not-delivered end still wins). Ends and the grill are never held.
`facts.budget` is `{ cap, file, spent }`, set by `nextAction` only when its caller passes `budget: true`
(lines 1744-1751: `next`, line 3691, and `declaredStep`, line 3592); the CompozyOS reading
(`compozyState`, line 3309) and `wait` (line 3953) pass none, so they are never held (ADR 0024's
accepted limit "The token budget").

`buildPart` (line 1534) hands the delivery row. `refused-commit-auto-merge-on` D-3 added `refusedOff`
(line 1541): a row `disable-auto-merge` with `why` `refused-commit` skips the test stage, and the row's
normal path returns `sessionAction('delivery', 'disable-auto-merge', detailOf(row.next))` (lines
1587-1592). `detailOf` (line 1160) drops only `actor`, `agent`, `askable` and `blockedState`, so the
action's `detail` carries `number`, `why`, `sha`, `refused` and `reason`. That action then goes through
`hold`: at the cap it is the end `waiting-budget`, and the auto-merge the step exists to turn off stays
on while the run waits. The refused `blocked` row (lines 1538-1539) is an end built by `blocked(...)`,
never a session or agent action, so `hold` does not touch it.

### The ADR scope sentence, and the side this change is on

ADR 0048, decision 2: "while one names a commit that is not yet on a remote and is reachable from the
HEAD of the branch the loop judges, the next step is the existing `blocked`, with a `why` and a message
key of its own, ahead of every other step, `verify` and `review` included." Its Note of
refused-commit-auto-merge-on (2026-12-08), under `## Context`: "decision 2's hold has one step ahead of
it: while the pull request the loop judges (the change's, or the archive's after the merge) is open with
auto-merge on, the next step is the existing `disable-auto-merge`, naming the refused commit; once it is
off, the hold answers `blocked` as before." ADR 0055, decision 3, amendment line: "the hold now lives in
the Note of ADR 0048 dated 2026-12-08, where the disable-auto-merge step comes ahead of it for an open
pull request with auto-merge on."

This change is **inside** that Note: the step the Note puts ahead of the hold is given at the budget cap
too, so the Note holds whether or not a cap applies. It edits no decision of ADR 0048 or ADR 0055: the
hold, its `why`, its place, its message and "only the owner lifts the hold" (decision 4) are unchanged;
no new step name (ADR 0048's rejected alternative "A new step name instead of `blocked`" stays
rejected). The budget hold itself is recorded by no ADR: it is the `change-coordination` requirement
"The loop stops at the budget between hand-offs" (change `change-budget`), which this change's delta
modifies (D-4). ADR 0002's Decision ("disables it as soon as the contract drops below 8/8") is the
reason the step must not wait: a budget stop is not a reason for GitHub to merge.

## Decisions

**D-1 The predicate.** A module-level export in `change-loop.mjs`, placed right after `detailOf`
(after line 1163), whose detail it reads:

```js
// refused-commit-auto-merge-budget D-1: the one action the token budget's hold lets through at the cap: the session step that turns
// off the auto-merge of a pull request while a refused commit is held (refused-commit-auto-merge-on D-3), so GitHub merges nothing while
// the run waits. Every other hand-off and session step is held as before.
export const passesBudgetHold = (action) => action?.kind === 'session' && action.step === 'disable-auto-merge' && action.detail?.why === 'refused-commit';
```

It is exported so that its kind condition has a test of its own (B-4): no path of `decide` builds an
`agent` action with that step (`ROWS['disable-auto-merge']` is `session('delivery')`, line 1210), so
the condition cannot be reached through `decide`.

**D-2 The hold.** In `hold` (line 1400), the return-unchanged condition gains one last term:

```js
if (!b || b.spent === null || b.spent < b.cap || (action.kind !== 'agent' && action.kind !== 'session') || passesBudgetHold(action)) return action;
```

and the comment above `hold` (lines 1396-1397) gains, after its first sentence: "The one exception is
the session step `disable-auto-merge` of a held refused commit (`passesBudgetHold`,
refused-commit-auto-merge-budget D-1)." Nothing else in `decide` changes: `guard` still runs first (a
no-progress end of that step still wins), `buildPart` and `refusedOff` are not edited, and the step's
action at the cap is byte for byte the one given with no cap. The next pass, once the session turned
the auto-merge off, reads the `blocked` row and ends the run blocked with `refused-commit` (lines
1538-1539), at the cap or not.

**D-3 The flow page.** In `docs/openspec-flow.md`, the `**The token budget.**` paragraph (line 258),
right after the sentence ending "where `budget` is raised; the turn can then end.", add:

```text
One session step passes the cap: `disable-auto-merge` with `why` `refused-commit`, which turns off the auto-merge of a pull request while a commit the commit agent refused is held, so that GitHub merges nothing while the run waits; the next call then ends the run blocked on that commit.
```

`plugins/openspec/skills/ship-change/SKILL.md` is not edited: `grep -n -i budget` finds no line there,
and its `disable-auto-merge` row (line 69) already names `why` `refused-commit`. The flow page's other
budget lines (Troubleshooting lines 859-860, the summary bullet line 879) say when a run stops at the
budget and stay true.

**D-4 The spec delta.** `change-coordination` MODIFIES two requirements, each copied whole from
`openspec/specs/change-coordination/spec.md` at the plan base:

- "The auto-merge step of a held refused commit runs before the build part" (line 1962, from
  refused-commit-auto-merge-on): one SHALL clause for the cap, and four scenarios (the step at the cap,
  every other row held, blocked once off, below the cap or no cap).
- "The loop stops at the budget between hand-offs" (line 783, from change-budget): its "in place of a
  stage hand-off or a session step" names the one exception, and one scenario says so. Without this
  edit the two requirements of the same capability would contradict each other at the cap.

**D-5 The places checked, each with what holds it.**

| Place | What happens | Proof |
|---|---|---|
| `hold` at or above the cap, the `disable-auto-merge` row with `why` `refused-commit`, alone or behind a pending test stage (`refusedOff`) | the session step, exit 0, the same action as with no cap | B-1, B-7 |
| `hold` at or above the cap, `disable-auto-merge` with no `why` or another `why` | the end `waiting-budget`, exit 1 (with a pending test stage, the held unit-tests hand-off) | B-2 |
| `hold` at or above the cap, `enable-auto-merge` carrying `why` `refused-commit` | the end `waiting-budget` | B-3 |
| `passesBudgetHold` on an `agent` action with that step and `why` | false | B-4 |
| The refused `blocked` row at the cap | the end blocked `refused-commit`, exit 2 (an end, never held) | B-5 |
| Below the cap, a spend of `null`, no budget | the action given before this change | B-6 |
| `guard` (K1, K2) | unchanged, still before `hold` | change-budget "a no-progress end wins over the budget (kept)" unchanged |
| The stop hook's `stopped` (line 1851) | unchanged: it reads ends only; a session step at the cap is an ordinary session step | read only |
| The CompozyOS reading, `wait` | no budget fact, so no change | read only (lines 3309, 3953) |
| `deliver-check.mjs`, `delivery-row.mjs`, `buildPart` | not edited | `git diff --stat` in task 1.5 |

## Tests

Every new test's name starts `refused-commit-auto-merge-budget <id>`. Layer of B-1 to B-7:
`change-loop.mjs#decide` (and `passesBudgetHold` for B-4), with the helpers of the L-1 to L-3 block
(`rowOf`, `REFUSED_SHA`, `refusedRow`, `heldBy`, `unitRun`, `build`, `shape`, `exitCodeOf`); suite
`change-loop-next` (`plugins/openspec/hooks/change-loop-next.test.mjs`), in a new block right after L-3
and before the merge-refused-commit-in-progress block. Layer of B-8: the flow page text; suite
`refused-commit` (`plugins/openspec/hooks/refused-commit.test.mjs`, which `scripts/test-map.json`
maps to `docs/openspec-flow.md`), right after R-8, read through its `repoFile`.

The block's helpers (new, in `change-loop-next.test.mjs`):

```js
const CAP_FILE = '/w/feat/openspec/changes/feat/.openspec.yaml';
const budgetAt = (spent, cap = 2000000) => ({ budget: { cap, file: CAP_FILE, spent } });
const offRow = (extra = {}) => rowOf('disable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA, ...extra });
const atBudget = (a, label) => assert.deepEqual(shape(a), ['end', 'waiting-for-owner', 'waiting-budget', 1], label);
const handed = (a) => [a.kind, a.step, a.stage, a.detail?.number, exitCodeOf(a)];
```

B-7 reuses L-3's collected setup: the setup lines of L-3 (from `shipRepo` to the inner `pass`) move into
a helper `refusedShip()` above L-3 that returns `pass(autoMergeRequest, facts = {})` (the row built by
`deliveryRow`, then `unitRun(row, facts)`); L-3's two assertions are unchanged and call it with no
`facts`. L-3's invariant (the collected row carries `why`, so the loop hands the step ahead of a
unit-tests stage, then ends blocked), layer and suite are unchanged.

| Id | AC | Condition (guard side) | Expected | Red at the base | Mutation that turns it red |
|---|---|---|---|---|---|
| B-1 | AC-1 | `build(offRow(), budgetAt(s))` and `unitRun(offRow(), budgetAt(s))` for `s` 2000000 (at) and 2100000 (above) | `handed` is `['session', 'disable-auto-merge', 'delivery', 12, 0]`; `build(offRow(), budgetAt(s))` deep-equals `build(offRow())` | yes (`waiting-budget`) | M1 |
| B-2 | AC-2 | at 2000000: `build(rowOf('disable-auto-merge', { number: 12 }), …)`, `build(offRow({ why: 'contract' }), …)`; `unitRun(rowOf('disable-auto-merge', { number: 12 }), …)` | `atBudget`; for the two `build` cases `detail.held` is `{ kind: 'session', stage: 'delivery', step: 'disable-auto-merge', agent: null }`; for `unitRun` `detail.held.kind` is `agent` | no | M2 |
| B-3 | AC-2 | at 2000000: `build(rowOf('enable-auto-merge', { number: 12, why: 'refused-commit', sha: REFUSED_SHA }), …)` | `atBudget`, `detail.held.step` `enable-auto-merge` | no | M3 |
| B-4 | AC-1, AC-2 | `changeLoopModule.passesBudgetHold` on `{ kind: 'session', step: 'disable-auto-merge', detail: { why: 'refused-commit' } }`; the same with `kind: 'agent'`; with no `detail`; with `why: 'contract'`; with `step: 'enable-auto-merge'` | `true`, then `false` four times | yes (not a function) | M2, M3, M4 |
| B-5 | AC-3 | at 2100000: `build(refusedRow(), …)`, `unitRun(refusedRow(), …)` | `heldBy` (blocked `refused-commit`, exit 2) | no | none: a pin of an end this change does not reach |
| B-6 | AC-4 | for each row of B-1 to B-3 and `refusedRow()`, facts `budgetAt(1999999)`, `budgetAt(null)`, `{ budget: null }` | `build(row, f)` deep-equals `build(row)` | no | none: a pin of the paths `hold` returns early on, unchanged |
| B-7 | AC-1, AC-3 | `refusedShip()`: `pass({ enabledAt: … }, budgetAt(2100000))`, then `pass(null, budgetAt(2100000))` | `handed` `['session', 'disable-auto-merge', 'delivery', 12, 0]`; then `heldBy` | yes (first case) | M1 |
| B-8 | D-3 | the `**The token budget.**` paragraph of `docs/openspec-flow.md` (from that marker to the next blank line) | it includes the D-3 sentence verbatim | yes | revert the sentence |

Mutations, each applied alone to `change-loop.mjs`, run with `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs`, then restored:

- M1: delete `|| passesBudgetHold(action)` from `hold`.
- M2: in `passesBudgetHold`, replace `action.detail?.why === 'refused-commit'` with `true`.
- M3: in `passesBudgetHold`, replace `action.step === 'disable-auto-merge'` with `true`.
- M4: in `passesBudgetHold`, replace `action?.kind === 'session'` with `true`.

### Tests that pin the old behaviour

Searched in every suite folder (`plugins/openspec/hooks/`, `plugins/openspec/skills/devkit/scripts/`,
`plugins/core/skills/review-change/scripts/`, `plugins/compozy/kit/scripts/`) for `waiting-budget`,
`budget:`, `withBudget`, `disable-auto-merge`, `refused-commit`, `The token budget` and the flow page
sentence D-3 edits around.

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `change-loop-remote-state-budget.test.mjs` "change-budget AC-1 at the cap an agent hand-off becomes the budget end", "above the cap a session step becomes the budget end" (`switch-script`), "AC-3 under the cap", "AC-9 a spend of null", "the grill and the ends are not held", "a no-progress end wins over the budget" | the hold; `decide`; suite `change-loop-remote-state-budget` | unchanged: none is the excepted step |
| `change-loop-remote-state-budget.test.mjs` "change-budget AC-10 docs/openspec-flow.md describes the budget" | the paragraph's facts; docs text | unchanged: it matches fragments D-3 keeps |
| `change-loop-declared-ends.test.mjs` "coordinator-loop-fixes AC-19 T139" | the paragraph names the `x-devkit:` block; docs text | unchanged |
| `stage-models-spend.test.mjs` line 235 | the paragraph order on the flow page | unchanged |
| `change-loop-next.test.mjs` refused-commit-auto-merge-on L-1, L-2, L-3; push-after-refused-commit T16, T17, T18; "B6"; the `NAMES_ITS_FILE` table (line 79) | the step ahead of a test stage; the refused end; the row kinds; the one reply naming a file | L-3's setup moves into `refusedShip()` (assertions unchanged); the rest unchanged; no message key is added |
| `stage-models-retry.test.mjs`, `change-loop-remote-jira.test.mjs`, `roadmap-loop.test.mjs`, `roadmap-loop-followups.test.mjs` (`waiting-budget`) | the budget end read by the retry, the write-back and the roadmap | unchanged: no `disable-auto-merge` row in their states |

No test file is added, so `scripts/test-map.json` is not edited: `change-loop-next.test.mjs` is in the
`direct` entry of `change-loop.mjs`, and `refused-commit.test.mjs` in the `files` entry of
`docs/openspec-flow.md`.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| Let every `disable-auto-merge` step pass the cap | The requirements keep a `disable-auto-merge` row with no `why` or another `why` held (`requirements.md`, third assumption); widening it is a change nobody asked for |
| Key the exception in `buildPart` (return the session action without `hold`) | `sessionAction` always wraps in `hold(guard(...))`; a second constructor that skips `hold` splits the one place where the budget is read, and skips `guard` too unless it repeats it |
| Read the step from `facts.row` inside `hold` | `hold` judges the action it is given; the row is not the action (an override or a test stage can stand in front of it), so the predicate reads the action's own `step` and `detail` |
| No export; leave the kind condition untested or drop it | Dropping it makes the rule depend on `ROWS` never giving an agent that step; an untested condition is a seam no test guards |

## Implementation plan

Order: tests (red first) → predicate and hold → flow page → mutations → roadmap tick → gates.

- **Per surface.** `plugins/openspec/hooks/change-loop.mjs` (D-1, D-2); `docs/openspec-flow.md` (D-3);
  `openspec/roadmaps/train.md` (one tick). No worker, panel, CompozyOS kit or core pack file.
- **Files.** Modify: `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`,
  `plugins/openspec/hooks/refused-commit.test.mjs`, `docs/openspec-flow.md`, `openspec/roadmaps/train.md`.
  Create: none (the `proof/` files only). Delete: none.
- **Estimate.** Optimistic 1.5 h, likely 3 h, pessimistic 5 h (a base merge that brings
  `change-loop.mjs` and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| B-1 to B-8, red run | 1 | Testing | LOW |
| `passesBudgetHold` and `hold` | 0.25 | Core | LOW |
| Flow page sentence | 0.25 | Documentation | LOW |
| Mutations M1-M4 | 0.5 | Testing | LOW |
| Roadmap tick, validate, gates | 1 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling merged into `origin/main` edits `hold` or the L-3 block before this change lands | LOW × MEDIUM | The loop's merge of the base before the evidence gate; a moved line is corrected in `proposal.md` and `tasks.md` in the merge commit (CLAUDE.md) |
| Once the session turned the auto-merge off, GitHub still reports it on, so the next pass at the cap gives the same step and `guard` ends the run `no-progress` | LOW × LOW | The same as without a cap (refused-commit-auto-merge-on, Risks); the stop is not a merge |
| The roadmap tick conflicts with a sibling's edit of `openspec/roadmaps/train.md` | MEDIUM × LOW | The tick changes one character of this change's own line; a conflict keeps both sides |
| A sibling takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery numbers it at the merge against `origin/main` then |

**Assumptions.** `hold` is the only place `facts.budget` turns an action into an end (`grep -n budget`
in `change-loop.mjs`, lines 1396-1403); `detailOf` keeps `why` (line 1161); the refused `blocked` row is
an end built before `hold` (lines 1538-1539). If one differs, D-2 is wrong and the task stops.

**Dependencies.** `refused-commit-auto-merge-on` and `change-budget` (both archived, on `origin/main`).

## Rollback

Revert the predicate, the `hold` term and the flow page sentence: at the cap the step is the budget end
again. No data, marker or GitHub state is written by the change.
