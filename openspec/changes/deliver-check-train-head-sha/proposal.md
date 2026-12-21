<!-- devkit-stage proposal result=passed attempt=1 commit=ab050d903c47bd2a6409105b99054d09c0f569fc -->
# Proposal

Change: `deliver-check-train-head-sha` · Date: 2026-12-21 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md); the line `deliver-check-train-head-sha` of
`openspec/roadmaps/coordinator.md`; [tasks.md](tasks.md); [release.md](release.md); [decisions.md](decisions.md);
the record `docs/adr/deliver-check-train-head-sha.md`, cited `ADR [deliver-check-train-head-sha]`, proposed). Script: `devkit-lite`
(no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-12). Plan base: the branch at `ab050d90`,
opened on `main` at `c634d7a0` (train 155), which is also the local `origin/main`. No fetch was made
for this plan.

## Why

Two delivery checks accept what they should not, or miss what they should see.

1. `plugins/openspec/hooks/deliver-check.mjs#trainHeadRow` answers `{ row: 'pass' }` for any passing
   `train head` row and never reads the `(base <sha>, branch <sha>)` tail of that row. When the
   evidence is recorded again after a product commit and the old row is carried forward, item 1 is
   met. Only a reviewer catches it. The adr-reviewer of `suite-lock-in-runner` (2026-12-15) did: it
   held that such a row breaks ADR 0046, decisions 4 and 5.
2. `plugins/openspec/hooks/train-loop.mjs#boardedSet` takes an archive pull request only from a head
   `chore/archive-<id>` (its own regex `/^chore\/archive-(.+)$/`). `deliver-check.mjs#archiveHeads`
   and `#isArchiveHead` also accept `archive-<id>`. An archive pull request opened from
   `archive-<id>` was invisible to the train, and PR 715 had to be reopened as PR 716.

## What Changes

- **A stale passing row counts as missing** (`deliver-check.mjs`). A new pure reader,
  `trainHeadPasses(text, command)`, gives the recorded commits of each passing row. In
  `judgedTrainHead`, a row is set aside when two things hold. Every passing row records its
  commits, and each recorded branch sha is stale by `staleness`, the rule that already judges the
  evidence's own `Commit:` line. The row is then `missing` with `setAside: 'stale-head'` and a new
  field `stale` that holds the reason. Item 1's reason gains `(the passing row is stale: <reason>)`,
  and the loop's `verify` step runs the train head again, since it already fires on
  `row === 'missing'`. A passing row with no recorded commits is read as before. `trainHeadRow` and
  the rules for failing rows do not change.
- **One reader of an archive head's id** (`deliver-check.mjs#archiveIdOfHead`, next to
  `archiveHeads` and `isArchiveHead`). It gives `<id>` for `chore/archive-<id>` and for
  `archive-<id>`, and null otherwise. `boardedSet` uses it in place of its own regex. A head that is
  itself the id of an active change at that head stays that change's pull request, the rule
  `foreignArchiveHead` already applies (coordinator-loop-fixes D-20). Without this guard, a change
  named `archive-x` would turn into the archive of `x`.
- **The archive rows read the archive pull request of an `archive-<id>` head**
  (`deliver-check.mjs#archiveBaseFacts`). This edit is not in the request, but AC-3 needs it.
  `archiveBaseFacts` always names `chore/archive-<id>` as the archive branch. On a checkout of
  `archive-<id>`, the delivery checker therefore answers `stop-archive` ("the change is archived in
  the working tree of archive-gamma, not on chore/archive-gamma"), never `boarded`. A scratch run of
  the train fixtures on the base showed this (task 2.2 saves that red run as proof). The branch becomes
  the checkout's own branch when that branch is one of `archiveHeads(id)`. From any other branch,
  the change branch included, it stays `chore/archive-<id>`, so the archive step still creates
  `chore/archive-<id>`.
- `docs/openspec-flow.md` states both rules (AC-4).
- The test fixture `delivery-train-fixtures.mjs#addArchive` gets an optional `branch`. No test file
  is added or moved, so `scripts/test-map.json` does not change (tasks.md, H-11).

**Reading of the requirements.** Assumption 2 of requirements.md calls a row stale when "the last
commit of the branch head that changed a file outside `openspec/`" is not an ancestor of the
recorded sha. This plan judges that sha by the evidence's own rule (`staleness` with its own-files
and release exemptions). The two readings differ in one case only: a merge of the base that changes
none of the change's own lines. The literal reading would set the row aside there. ADR 0046,
decision 5, says the row "goes stale exactly when the change's evidence does by today's rules (a new
product commit; a merge of the base that changes the change's own text, ADR 0038)". So this plan
keeps such a row and pins that case with a test (T-3). Revised after review round 1 (`review.md`,
adr-reviewer F1): this reading sets a passing row aside while `evidence.md` is current, which the last
sentence of ADR 0046 decision 5 ("a `pass` row stays current while the evidence does") does not allow.
ADR [deliver-check-train-head-sha] records the reading: it amends ADR 0046 decision 5 so that a `pass`
row also goes stale when the branch sha it records is stale by the evidence's own staleness rules
(its decision 1). It keeps what T-3 pins: a move of the base, and a merge of the base that changes
none of the change's own lines, leave the recorded sha current and keep the row (its decision 5). The
owner accepts or refuses the record in their own words; the delegate's approval of the draft is not
that acceptance.

## Acceptance criteria

- AC-1 `stale-pass-row-refused`: with the train head needed, a `pass` row whose recorded branch sha is older than the last commit that changed a file outside `openspec/` makes item 1 open (no passing simulated train head row) and `next` hands `verify`.
- AC-2 `fresh-pass-row-accepted`: a `pass` row whose recorded branch sha holds the last such commit, or a branch that changed only under `openspec/` since it, stays met; a `pass` row with no recorded shas stays met; an unresolvable sha is refused.
- AC-3 `train-sees-archive-dash-heads`: `boardedSet` boards an archive PR opened from `archive-<id>` as it does one from `chore/archive-<id>`, through one shared helper; `chore/archive-<id>` still works.
- AC-4 `docs-say-it`: `docs/openspec-flow.md` states both rules.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`:
  - the requirement "The simulated-head row goes stale with the evidence" is MODIFIED, because its
    sentence "a `pass` row stays current while the evidence does" no longer holds alone;
  - an ADDED requirement sets a stale passing row aside;
  - an ADDED requirement boards an archive pull request from either archive head.

  No other open change on the base touches these requirements: `openspec/changes/` holds only this
  change.

## Impact

- Surfaces: the `devkit-openspec` pack (two hooks), one test fixture, three suite test files and the
  flow page. `release.md` releases `devkit-openspec` as a patch. Outside the change folder, the
  diff holds the decision record `docs/adr/deliver-check-train-head-sha.md` (new, proposed, the
  adr-author's, unnumbered: the train numbers it, ADR 0034), and the edited files of the
  implementation are exactly these seven:
  - `plugins/openspec/hooks/deliver-check.mjs`;
  - `plugins/openspec/hooks/train-loop.mjs`;
  - `plugins/openspec/hooks/delivery-train-fixtures.mjs`;
  - `plugins/openspec/hooks/train-head-gate.test.mjs`;
  - `plugins/openspec/hooks/delivery-train-archives.test.mjs`;
  - `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`;
  - `docs/openspec-flow.md`.
- Which runs reach the new code:
  - The stale-row rule runs wherever `collectState` judges item 1 with a simulated head to prove.
    That is a local `deliver-check.mjs` run, the loop's `next`, and `boardedSet`'s judgement of
    each open pull request. Each of these needs the train on, `devkit.delivery.train_head` set and
    a branch that adds an ADR (ADR 0046, decision 1). CI (`devkit-reviews`) sets those rows apart
    and never judges them (`ciTrainHeadApart`, train-head-gate D-14), so CI is unchanged.
  - The archive branch rule runs in every post-merge `collectState` of a change (the loop's archive
    steps, `ship-change`, `boardedSet` for an archive pull request). It changes an answer only on a
    checkout of `archive-<id>`.
- Out of scope, as requirements.md says: the archive-head readers of `guard.mjs`
  (`archiveBranchChange`), `status-line.mjs`, `change-loop.mjs` and `flow-check.mjs`. Each keeps its
  own `chore/archive-` literal, and none of them decides boarding. Reading `proof/train-head.txt`
  is out of scope too, because the row carries its sha.
- Dependency: `suite-lock-in-runner` (archived), whose retro proposed this line.
- Decisions cited:
  - ADR [deliver-check-train-head-sha] (`docs/adr/deliver-check-train-head-sha.md`, proposed, part
    of this change's diff, listed in [decisions.md](decisions.md)): the decision this change
    implements. It amends ADR 0046 decision 5: a `pass` row also goes stale when the branch sha it
    records is stale by the evidence's own staleness rules.
  - ADR 0046 decisions 4 and 5: the row, and "Staleness follows the evidence", as amended by
    ADR [deliver-check-train-head-sha]. This change applies that rule to the row's own recorded
    commit.
  - ADR 0046 decision 1: the branch now adds a decision record, so this change's own delivery needs a
    current simulated train head row (`node scripts/test-suite.mjs --own-files`, the repository's
    `devkit.delivery.train_head`).
  - ADR 0038: a merge of the base stales only the change's own text.
  - ADR 0022 decision 2: a ready archive boards like a change.
  - ADR 0003: the archive pull request on `chore/archive-<id>`, which the archive step still
    creates.
  - ADR 0045: a draft does not board.
  - ADR 0036 and ADR 0037 decision 5: the selective gates.
  - ADR 0041: the fake git by default.
  - ADR 0034: the release note.
  - ADR 0052: the owner's plan approval.

  Rejected alternatives that this change does not take:
  - ADR 0046's "Run again whenever the base moves": a base move alone, and a base merge that leaves
    the change's own lines, still ask for no new run (T-3, and `train-head-gate T11`).
  - ADR 0046's "A second join written for the step": no join changes.

  Open decisions inherited: none.
