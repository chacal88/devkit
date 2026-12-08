# Design

Change: `refused-commit-auto-merge-on` · Date: 2026-12-07 · Owner: the owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `specs/change-coordination/spec.md`,
`release.md`). Plan base: the branch at `2b166980` (`origin/main` at `9d6ed0cc`, train 88). Line
numbers are those of that base.

## Context

`nextStep(state)` in `plugins/openspec/hooks/deliver-check.mjs` (line 3292) opens with R0
(lines 3296-3301): when `state.refused?.length`, it returns
`step('blocked', 'the commit agent refused commit <named>, and no remote holds it; nothing is pushed', { why: 'refused-commit', sha, refused })`.
Only after it come T1 (line 3307: a train project, the change's pull request open with auto-merge on:
`disable-auto-merge`), the merge-mode row (line 3311: auto-merge on and the contract below 8/8:
`disable-auto-merge`), and, for a merged change, `archiveNext(state)` (line 3326), whose P3a rows
(lines 3050-3052) disable the archive pull request's auto-merge. A held refused commit therefore never
reaches any of those rows, which is ADR 0048's second known limit.

The facts the new rule reads already exist:

- `state.refused`: `refusedCommits(root, refs)` (line 377), called once in `collectState` (line 3627),
  reads both marker folders (ADR 0055 decision 3). Nothing else reads a marker.
- The change's pull request, `state.pr` (`prFacts`, line 3657): `state`, `number`, and `autoMerge`
  (`autoMergeRequest != null`) only when `merge || trainOn`; in `pr` mode without a train the key is
  absent, because `gh` is not asked for `autoMergeRequest` there (`mergeFields: merge || trainOn`,
  line 3614 in `collectState`).
- The archive pull request, `state.archive.pr` (`archivePrFacts`, line 2097): always read with
  `autoMergeRequest`; `null` when there is none; the archive facts carry an error instead when
  `gh pr list` fails, so `state.archive.pr` is then not an object.

In `plugins/openspec/hooks/change-loop.mjs` the delivery step `disable-auto-merge` is a session row
(`ROWS`, line 1208: `session('delivery')`), not in `CHECK_BEFORE` (lines 1243-1247), so the check of
the plan after a merge of the base never runs before it (pinned by `change-loop-post-merge.test.mjs`,
line 300). `buildPart` (line 1532) reads, in order: the stage checker's blocked end; the refused
`blocked` row (lines 1534-1537, `[facts.row?.next, facts.row?.delivered?.next]`, only `step === 'blocked'`);
the test stage (`testStageStep`, line 1538); then the row: the place (line 1547, implementation rows
only), the red gate, the merge check (line 1561, `CHECK_BEFORE` only), and the session action
(`detailOf(row.next)`, line 1579; `sessionAction(spec.stage, step, detail)`, line 1584). So a
`disable-auto-merge` row today waits behind a `unit-tests` stage. `deliveryRow` in
`plugins/openspec/hooks/delivery-row.mjs` (line 275) returns a `disable-auto-merge` row as it is,
before any override (`adrClash`, `assignConflict`, `releaseConflict`, `trainRejoin`), so `row.next` is
the checker's own step there.

### The ADR scope sentence, and the side this change is on

ADR 0048, decision 2: "while one names a commit that is not yet on a remote and is reachable from the
HEAD of the branch the loop judges, the next step is the existing `blocked`, with a `why` and a message
key of its own, ahead of every other step, `verify` and `review` included." Its consequences add: "the
hold stops only what the loop hands. An auto-merge already enabled on the change's pull request stays
on, ahead of `disable-auto-merge`" (Accepted, a roadmap line at the retro: this line).

This change sits **outside** the sentence's "ahead of every other step" for exactly one step: while the
pull request is open with auto-merge on, `disable-auto-merge` comes first, and the `blocked` hold comes
right after it. It sits **inside** every other part of decisions 2 to 4: the hold still comes ahead of
every other step, `push`, `verify`, `review` and every archive row included; the step is an existing
one (ADR 0048's rejected alternative "A new step name instead of `blocked`" stays rejected); the loop
still never amends, resets, pushes or deletes the commit or its marker (decision 4); and turning off
an auto-merge moves no commit, so only the owner lifts the hold. Because the change departs from the
literal sentence, ADR 0048 gets a dated Note on decision 2 and its second known limit becomes
mitigated (D-6), on the owner's own word; the requirements settle that no new ADR is written
(`requirements.md`, Assumptions, fifth bullet).

The step itself follows ADR 0002 (Decision: `ship-change` "disables it as soon as the contract drops
below 8/8"), ADR 0003 (Decision: the archive PR's auto-merge is disabled "as soon as one of those stops
holding") and ADR 0022 decision 10 ("Auto-merge is never enabled on a boarded change's own pull
request"): a refused commit held is one more condition under which no pull request of the change may
merge by itself.

## Decisions

**D-1 The rule, inside R0.** R0 of `nextStep` becomes, with no other line of `nextStep` moved:

```js
if (state.refused?.length) {
  const named = /* as today */;
  const held = { why: 'refused-commit', sha: state.refused[0].sha, refused: state.refused };
  const open = state.archive ? state.archive.pr : state.pr;
  if (open?.state === 'OPEN' && open.autoMerge === true) {
    return step('disable-auto-merge', `auto-merge is on for PR #${open.number} while the commit agent's refused commit ${named} is held; turn it off so GitHub merges nothing until the owner settles that commit`, { number: open.number, ...held });
  }
  return step('blocked', /* today's reason, unchanged */, held);
}
```

The reason text is the one written above; the `blocked` reason and its fields are today's, byte for
byte. The comment above R0 names this change's rule. `state.archive` decides which pull request is
read: before the merge it is absent and `state.pr` is the change's; after it, `state.pr` is the merged
change pull request and `state.archive.pr` is the archive's (`archiveNext` reads `a.pr` the same way).
`=== true` makes an unread auto-merge (`undefined`) and an unreadable archive listing give `blocked`
(AC-4). No `ship` or train condition is added: the rule applies wherever the checker read the fact,
so a train project's change pull request (T1's case) gives this step with the refused reason, and an
archive pull request in `pr` mode whose auto-merge the owner enabled by hand is turned off too.

**D-2 The fields.** `disable-auto-merge` keeps its only field the session reads, `number`. It also
carries `why: 'refused-commit'`, `sha` and `refused`, the hold's fields: `rejoin-train` already
carries a `why` on a step that is not `blocked`, so no reader treats `why` as `blocked`-only. The text
report's line for the step (line 3856, `PR #<number>: <reason>`) names the commit through the reason.

**D-3 The loop carries it ahead of the build part.** In `buildPart`, right after the refused `blocked`
check (lines 1534-1537, unchanged):

```js
const refusedOff = facts.row?.next?.step === 'disable-auto-merge' && facts.row.next.why === 'refused-commit';
const testStage = facts.row?.next?.forced || refusedOff ? null : testStageStep();
```

Nothing else changes: the row's normal path then gives `sessionAction('delivery', 'disable-auto-merge', detail)`
(the stage is `delivery`, so no place is taken; the step is not in `CHECK_BEFORE`, so no merge check
runs; `detailOf` keeps `number`, `why`, `sha`, `refused`, `reason`). The session runs the
`ship-change` row (`gh pr merge <next.number> --disable-auto`) and the next pass reads `blocked` and
ends the run with `refused-commit` through lines 1534-1537. Only `row.next` is read, because
`deliveryRow` returns a `disable-auto-merge` row before any override (delivery-row.mjs line 275).
A `disable-auto-merge` row without that `why` keeps its place behind a test stage.

**D-4 The places checked, each with what holds it.**

| Place | What happens to the new step | Proof |
|---|---|---|
| `nextStep` R0, change phase, `merge` mode | `disable-auto-merge`, then `blocked` | new tests R-1, R-2, T6 edited |
| `nextStep` R0, a train project (T1, line 3307) | the new rule answers first, with the refused reason | R-4 |
| `nextStep` R0 after the merge, `archiveNext` (P3a, lines 3050-3052) | the archive pull request's auto-merge is turned off first; P3a is never reached while held | R-5 |
| `nextStep` R0, `two-prs` support branch | unchanged: `ship` is `pr`, no auto-merge is read on the change's pull request | push-after-refused-commit T8 unchanged |
| `deliveryRow` (delivery-row.mjs line 275) | passes the step through, no override | read only; L-1 builds the row as `deliveryRow` gives it |
| `buildPart`: stage checker blocked end, test stage, place, red gate, merge check | D-3 | L-1, L-2 |
| `ROWS['disable-auto-merge']` → `session('delivery')` | unchanged | `change-loop decide: B6` unchanged |
| The CompozyOS driver (`.compozy/loops/devkit-change/loop.yaml`, `run_step`/`by_kind`; the coordinator seat's step 3) | reads the same `change-loop next` action and runs the `ship-change` row of that name | L-1 is the action the driver reads; no kit file changes |
| The stop: `blocked-why.refused-commit` message keys (change-loop.mjs lines 454, 789) | unchanged; used on the next pass | push-after-refused-commit T16 unchanged |

**D-5 The readers that must mention it.** The state and panel text and the `reply` table need no new
key: the step is a session action that every reader already shows by its name, and the end that
follows is today's `blocked`/`refused-commit` with its message (D-4). Three texts change:

- `plugins/openspec/skills/ship-change/SKILL.md`, the `disable-auto-merge` row: after "After the merge
  `next.number` is the archive PR." add the sentence "With `next.why` `refused-commit` it was on while
  a commit `devkit-core:commit-and-pr` refused (`next.sha`) is held: turn it off, then continue; the
  next pass stops blocked on that commit." The `## Stops` bullet on `refused-commit` is not edited
  (push-after-refused-commit T14 pins it).
- `docs/openspec-flow.md`, `**Attribution.**` paragraph: in "`deliver-check` answers `blocked` with
  `why` `refused-commit` ahead of every other step and", the words "ahead of every other step" become
  "ahead of every other step but one: while the pull request it judges is open with auto-merge on, it
  first answers `disable-auto-merge`,". The fallback sentence of ADR 0055 still closes the line.
- `docs/openspec-flow.md`, merge-mode `**Steps**` bullet: "`disable-auto-merge` (auto-merge is on and
  an item is no longer met; ahead of every stop and of `push`)" becomes "`disable-auto-merge` (auto-merge
  is on and an item is no longer met, or a refused commit is held (`why` `refused-commit`); ahead of
  every stop and of `push`)"; and one Troubleshooting row: Symptom "`/devkit change` turned auto-merge
  off on a pull request, then ended blocked on a refused commit"; Cause "The commit agent refused a
  commit that no remote holds, and the pull request had auto-merge on (ADR 0048)"; Fix "Rewrite the
  commit, push it by hand or delete its marker; in `merge` mode the loop enables auto-merge again at
  8/8, otherwise enable it again yourself, except a delivery train's change pull request, whose
  auto-merge stays off".

**D-6 The ADR 0048 edit (provisional: pending the owner's own word).** In
`docs/adr/0048-push-after-refused-commit.md`:

1. Header: a new line right after the `- Amended by ADR 0055 (0055-refused-marker-unwritable.md) ...`
   line and before `- Date:`, the owner's words verbatim between backticks:

   ```text
   - Amended by change refused-commit-auto-merge-on (the owner, <date>: `<his words>`)
   ```

   No ADR amends it, so the line names the change, in the form of a dated Note's source
   (ADR 0002 and ADR 0003 cite changes as `Note (<change>, <date>)`); `refused-marker-unwritable T11`
   finds the ADR 0055 line by its prefix and is unaffected.
2. Under `## Context`, as its first paragraph:

   ```text
   Note (refused-commit-auto-merge-on, <date>): decision 2's hold has one step ahead of it: while the
   pull request the loop judges (the change's, or the archive's after the merge) is open with
   auto-merge on, the next step is the existing `disable-auto-merge`, naming the refused commit; once
   it is off, the hold answers `blocked` as before. Decisions 1, 3 and 4 are unchanged.
   ```
3. The second "Negative (known limit)" bullet (lines 68-71) becomes:

   ```text
   - Negative: the hold stops only what the loop hands, and an auto-merge already enabled on the pull
     request the loop judges could let GitHub merge the head it already has (Mitigated: while the
     commit is held and that pull request, the change's or the archive's, is open with auto-merge on,
     the loop's first step is `disable-auto-merge`; a pull request whose auto-merge the checker does
     not read, a change's in `pr` mode without a train, keeps the limit).
   ```
4. A test pins 1 to 3 (R-7). `<date>` and the words are those of the owner's message; until it
   arrives task 2.1 stays unticked and nothing else waits for it.

**D-7 The spec deltas.** `change-delivery` MODIFIES "A commit the commit agent refused holds the
delivery checker", starting from the text of `openspec/changes/refused-marker-unwritable/specs/change-delivery/spec.md`
(the code on `origin/main` already follows it; `openspec/specs/` does not yet), so the two-folder
sentence and scenarios are kept. That change is delivered and waits for its archive; it must be
archived before this one, or this one's archive would be overwritten by its older text. If the base
syncs it first, nothing changes; if this change's archive comes first, its retro names the order.
`change-coordination` ADDS one requirement and leaves "A refused commit ends the run blocked with its
own reason" and "A refused commit is held before any action of the build part" as they are (both stay
true of the `blocked` row).

## Tests

Every new test's name starts `refused-commit-auto-merge-on <id>`. Layer of R-1 to R-6:
`deliver-check.mjs#nextStep` (pure, on `state()` of `deliver-check-fixtures.mjs`, `onArchiveBranch()`
of `deliver-check-archive-fixtures.mjs`) and R-6 also `collectState`; suite `refused-commit`
(`plugins/openspec/hooks/refused-commit.test.mjs`). Layer of L-1, L-2: `change-loop.mjs#decide`
(`build`, `run`, `rowOf`, `buildRep`, `pmvFacts` as push-after-refused-commit T16-T18 use them); suite
`change-loop-next` (`plugins/openspec/hooks/change-loop-next.test.mjs`). One test per side of each
guard condition, each shown red by the mutation named.

| Id | Condition (guard side) | Expected | Mutation that turns it red |
|---|---|---|---|
| R-1 | refused, `merge`, change PR #12 `OPEN`, `autoMerge: true`, contract met (so no other `disable-auto-merge` row fires: without `refused` the step is not `disable-auto-merge`) | `disable-auto-merge`, `number` 12, `why`, `sha` `REFUSED[0].sha`, `refused` `REFUSED`, reason contains `refused commit a1b2c3d` | M1: delete the `if (open...)` branch |
| R-2 | refused, PR `OPEN`, `autoMerge: false`; and `pr: null` | `blocked`, `refused-commit`, today's reason | M2: test `open?.autoMerge !== false` instead of `=== true` |
| R-3 | refused, PR `MERGED` and `CLOSED` with `autoMerge: true`; PR `OPEN` with no `autoMerge` key (`pr` mode) | `blocked`, `refused-commit` | M3: drop `open?.state === 'OPEN' &&`; M4: `open.autoMerge !== false` |
| R-4 | refused, `train` set, change PR `OPEN`, `autoMerge: true` | `disable-auto-merge`, `why` `refused-commit`, reason contains `refused commit`, not T1's `delivery train` reason | M1 |
| R-5 | `onArchiveBranch()` state with `refused` and `archive.pr` `{ number: 13, state: 'OPEN', autoMerge: true }` and the change's `state.pr` `MERGED`; then `archive.pr.autoMerge: false`; then `archive.pr: null` | `disable-auto-merge` `number` 13; `blocked`; `blocked` | M5: read `state.pr` only (`const open = state.pr`) |
| R-6 | collected: `mergeReady()` (merge mode at 8/8, PR #12 open), a new commit on `feat` above `origin/feat` with a marker, `pr-view` answering `autoMergeRequest` set; then answering `null` | `nextStep(collectState(...))` is `disable-auto-merge` `number` 12, then `blocked`/`refused-commit`; the marker's bytes unchanged | M1 |
| R-7 | `docs/adr/0048-push-after-refused-commit.md` (task 2.1 only) | the D-6 header line after the ADR 0055 line and before `- Date:`; the Note; the mitigated bullet; no "auto-merge ... stays on" known limit left | edit any of the three texts |
| R-8 | `ship-change` `disable-auto-merge` row and the two flow-page texts of D-5 | each holds its D-5 sentence | revert a sentence |
| L-1 | stage checker's next `unit-tests`, row `disable-auto-merge` `{ number: 12, why: 'refused-commit', sha }`; the same row with `{ place: { taken: false, held: 0, places: 2, machine: 'm' } }`; the same row with `pmvFacts()` | each: `kind` `session`, `step` `disable-auto-merge`, `stage` `delivery`, `detail.number` 12, exit 0 | M6: drop `|| refusedOff` |
| L-2 | stage checker's next `unit-tests`, row `disable-auto-merge` `{ number: 12 }` (no `why`) | the `unit-tests` hand-off, as today | M7: `refusedOff` keyed on the step alone |

### Tests that pin the old behaviour

Searched in every suite folder (`plugins/openspec/hooks/`, `plugins/openspec/skills/devkit/scripts/`,
`plugins/core/skills/review-change/scripts/`, `plugins/compozy/kit/scripts/`) for `refused-commit`,
`refused:`, `disable-auto-merge`, `ahead of every other step` and the edited sentences.

| Test | Invariant, layer, suite | What changes |
|---|---|---|
| `refused-commit.test.mjs` push-after-refused-commit T6 | a refused commit is the first row of `nextStep`; layer `nextStep` (pure); suite `refused-commit` | its `disable-auto-merge` case (merge, PR #12 open, `autoMerge: true`, item 2 stale) now expects `disable-auto-merge` with `number` 12, `why`, `sha`, `refused` and the new reason; its `verify` and `review` cases keep `blocked` with today's reason; the title says the hold comes first but for an open pull request's auto-merge |
| `refused-commit.test.mjs` push-after-refused-commit T14 | `ship-change` stops on the refused commit and the flow page says what holds it; layer docs text; suite `refused-commit` | its pinned Attribution text gets D-5's words in place of "ahead of every other step"; the `## Stops` assertion is unchanged |
| `refused-commit.test.mjs` push-after-refused-commit T7, T8, T9, T10, refused-marker-unwritable T5, T6, T11 | archive held with no archive PR; two-prs support; CLI with no PR auto-merge; downloaded files; first known limit | unchanged: no pull request with auto-merge on in their states (T7's `onArchiveBranch` has `archive.pr` null) |
| `change-loop-next.test.mjs` push-after-refused-commit T16, T17, T18 | a refused `blocked` row ends the run before the build part | unchanged |
| `change-loop-remote-state-budget.test.mjs` line 931 (`'refused-commit'` case) | every blocked reason renders in both languages | unchanged: still a `blocked` row |
| `deliver-check-merge-mode.test.mjs` "nextStep row 0b", `delivery-train-boarding.test.mjs`, `deliver-check-archive-phase.test.mjs`, `delivery-models-rows.test.mjs` (`disable-auto-merge` rows) | the other `disable-auto-merge` reasons | unchanged: no `refused` in their states |
| `deliver-check-cli.test.mjs` "format: ship-change enables auto-merge..." (line 762) | the row runs `gh pr merge <next.number> --disable-auto` | unchanged: the row keeps that command; the sentence is appended |
| `change-loop-next.test.mjs` "B6", `change-loop-post-merge.test.mjs` line 300, `delivery-row.test.mjs` line 26 | `disable-auto-merge` is a session step, never behind a merge check, a `main` actor | unchanged |

No test file is added, so `scripts/test-map.json` is not edited; `refused-commit.test.mjs` is in the
`direct` entry of `deliver-check.mjs` and of `docs/adr/0048-push-after-refused-commit.md`,
`docs/openspec-flow.md` and `ship-change/SKILL.md`, and `change-loop-next.test.mjs` in the `direct`
entry of `change-loop.mjs`.

## Alternatives considered

| Alternative | Why rejected |
|---|---|
| R0 stays first and the `blocked` reply tells the owner to turn auto-merge off | The requirements chose the loop turning it off (`requirements.md`, second assumption); a reply leaves GitHub free to merge until someone reads it |
| Move R0 below T1 and the merge-mode row | Those rows fire only in a train or below 8/8; an 8/8 pull request with auto-merge on (the case that merges) would still pass through untouched, and a train reason would hide the refused commit |
| A new step name (`disable-auto-merge-refused`) | Every reader of the steps would learn a new name; requirements and ADR 0048's alternatives reject it |
| Read `autoMergeRequest` in `pr` mode too | Changes the `gh` fields of every `pr`-mode read and their fixtures for a case devkit never creates (it enables auto-merge only in `merge` mode); kept as a declared limit |
| The loop runs `gh pr merge --disable-auto` itself | `deliver-check` never writes to GitHub; the session runs the `ship-change` row, as for every other reason |

## Implementation plan

Order: checker rule (data) → loop (consumer) → docs → ADR (provisional) → evidence.

- **Per surface.** `plugins/openspec/hooks/deliver-check.mjs`: R0 (D-1, D-2). `plugins/openspec/hooks/change-loop.mjs`:
  `buildPart` (D-3). `plugins/openspec/skills/ship-change/SKILL.md`, `docs/openspec-flow.md` (D-5).
  `docs/adr/0048-push-after-refused-commit.md` (D-6, provisional). No worker, panel, CompozyOS kit or
  core pack file.
- **Files.** Modify: the five above, `plugins/openspec/hooks/refused-commit.test.mjs`,
  `plugins/openspec/hooks/change-loop-next.test.mjs`. Create: none. Delete: none.
- **Estimate.** Optimistic 3 h, likely 5 h, pessimistic 8 h (a base merge that brings
  `deliver-check.mjs` and a gate rerun).

| Component | Hours | Type | Risk |
|---|---|---|---|
| R0 rule in `deliver-check.mjs` + R-1 to R-5, T6 edit | 1.5 | Core | LOW |
| R-6 collected test on the merge-mode fixture | 1 | Testing | MEDIUM |
| `buildPart` + L-1, L-2 | 1 | Core | LOW |
| `ship-change` row, flow page, T14 edit, R-8 | 0.5 | Documentation | LOW |
| ADR 0048 edit + R-7 (provisional) | 0.5 | Documentation | LOW |
| Mutation runs M1-M7, gates, evidence | 1.5 | Testing | LOW |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| GitHub still reports `autoMergeRequest` right after `--disable-auto`, so the next pass gives the step again and `ship-change` stops "no progress" | LOW × LOW | The same holds for every other `disable-auto-merge` reason today; the owner reruns; the stop is not a merge |
| `refused-marker-unwritable` is archived after this change, overwriting the modified requirement | MEDIUM × MEDIUM | D-7: this delta starts from that change's text; tasks' Workflow follow-up orders the archives, and the retro checks `openspec/specs/change-delivery/spec.md` |
| The owner does not give the word for the ADR 0048 edit, or words it otherwise | MEDIUM × LOW | Task 2.1 is apart from the code; without it the code ships with the ADR's limit still written, and `release.md`'s Repository line drops the ADR sentence in the same commit |
| A sibling change takes the next devkit-openspec patch number first | HIGH × LOW | `release.md` holds no number; the delivery (`assign-release` or the train's join) numbers it at the merge and rechecks `origin/main` then |
| `mergeReady()` pushes nothing, so the new commit is not "above a remote-tracking ref" as R-6 needs | LOW × LOW | The implementer sets `refs/remotes/origin/feat` at the head before the new commit, as `unpushedChange()` of the same file does |

**Assumptions.** `state.archive` is set exactly in the post-merge phase (`collectState`, line 3683);
the archive facts put the archive pull request in `archive.pr` (line 2097); `deliveryRow` returns the
`disable-auto-merge` row before any override (line 275); the session row of `ship-change` is what both
drivers run for a session step (`.compozy/agents/change-coordinator/AGENT.md`, step 3). If one of
these differs, D-1 or D-3 is wrong and the task stops.

**Dependencies.** ADR 0048 and ADR 0055 (delivered: `origin/main`); `refused-marker-unwritable`'s
delta (D-7); the owner's word for D-6.

## Rollback

Revert the two code hunks and the doc sentences: R0 answers `blocked` again and the loop waits behind
a test stage as before. No data, marker or GitHub state is written by the change; an auto-merge it
turned off stays off until `enable-auto-merge` or the owner turns it on.
