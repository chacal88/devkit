# ADR [coordination-cleanup]: The old coordination leaves without a compatibility layer, its delivery row moves to its own module, and the delivery checker stays whole

- Status: accepted
- Accepted by: the owner, on 2026-12-05, in the approval of the plan of change coordination-cleanup (openspec/changes/coordination-cleanup/approval.md)
- Date: 2026-12-05
- Change: coordination-cleanup
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decisions 1 and 3): the delivery numbers it once, at the merge, and rewrites its citations
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 7, what was built under ADRs 0006,
  0008 and 0009 stays shipped until the round that replaces it; ADR 0042
  (0042-coordination-panels.md), whose Consequences leave the deletion of the old pane's files to
  this change; ADR 0044 (0044-helper-conductor.md), which removed the session per change of a
  roadmap run
- Amends: ADR 0024 (0024-compozy-runs-the-short-loop.md), decision 1, "through `conduct-check`,
  `deliver-check`": the change loop reaches the delivery checker through `delivery-row.mjs`; and the
  table "What stays shipped until its round" of `docs/coordination-design.md`, which ADR 0010
  decision 7 points to: `deliver-check.mjs` is not removed in round 24. The rest of those records is
  unchanged.

## Context

ADR 0010 decision 7 kept the pieces built under ADRs 0006, 0008 and 0009 shipped until the round that
replaces them, and the design's table "What stays shipped until its round" names round 24
(`coordination-cleanup`) for `conduct-check.mjs`, for `deliver-check.mjs` as the next-step oracle,
for the child-session rules and code of ADR 0006, and for `devkit-panel`, the old pane. Rounds 15 to
23 shipped their replacements: the change loop (`change-loop.mjs`, `flow-check`), the read-only
panels (ADR 0042), the short CompozyOS loop (ADR 0024) and the conducting task (ADR 0044).

What is left of those pieces is not all dead. `conduct-check.mjs` (869 lines) holds the round mode,
the child-session rows and a CLI nothing live calls, and also `deliveryRow` with the release-conflict,
ADR-clash, assign-release and train-rejoin overrides, which `change-loop.mjs` imports
(`plugins/openspec/hooks/change-loop.mjs:47`) and which decide the delivery steps of every change.
The CompozyOS kit resolver (`devkit-kit`) exposes a `conduct-check` subcommand, hashed in
`.compozy/kit-manifest.json`. `deliver-check.mjs` is no longer the next-step oracle, but it is the
delivery checker the change loop asks through `deliveryRow`, the `--ci` check of
`.github/workflows/devkit-reviews.yml`, and one of the three files consumer projects' CI downloads,
with `guard.mjs` and `merge-setup.mjs`.

Several accepted records (ADRs 0006, 0009 and 0010, and ADR 0024, proposed) describe the removed code
or name round 24 as the round that removes it. The repository's convention for a later change that
does not alter a record's decision is a dated `Note (<change>, <date>)` in that record's Context,
its Status line unchanged (ADR 0003, 0004, 0010, 0013); a new record is written when a decision
changes. The requirements of `coordination-cleanup`, answered on the owner's delegation, fix that
no record changes its Status line.

## Decision

1. **The replaced pieces are deleted, not deprecated.** `conduct-check.mjs` with its round mode,
   child-session rows, CLI, fixtures and tests; the old pane's files and the dead members of the kept
   panel files; and the `devkit-kit conduct-check` subcommand of the kit resolver (both copies and
   the manifest hash) go. A file or member goes only when a search by name and by key finds nothing
   live that imports or names it.
2. **No compatibility layer.** No shim keeps `conduct-check.mjs` importable and no stub keeps the
   kit subcommand answering for older installed kits or CI pins. The boundary consumer projects
   depend on is the three files their CI downloads (`guard.mjs`, `deliver-check.mjs`,
   `merge-setup.mjs`); they keep their names and none imports the deleted file.
3. **The delivery row lives in its own module.** `deliveryRow`, the `listWorktrees` re-export where
   still needed and the four overrides move, with identical behaviour, to
   `plugins/openspec/hooks/delivery-row.mjs`, which `change-loop.mjs` imports (its one live importer,
   `plugins/openspec/hooks/change-loop.mjs:47`; the train loop imports nothing from
   `conduct-check.mjs`, and the kit only had the subcommand decision 1 removes). They do not move into `deliver-check.mjs`, which consumer CI downloads alone: a module it
   would have to carry is not added to that boundary.
4. **The delivery checker stays whole.** `deliver-check.mjs` keeps every mode, and `ship-change` and
   the review Workflow script (ADR 0008) stay. They are no longer next-step oracles; the documents
   say what each still serves, and the design's table no longer lists `deliver-check.mjs` for
   removal in round 24.
5. **The records are kept by Notes.** No record changes its Status line. The implementation adds a
   dated `Note (coordination-cleanup, <date>)` to the Context of ADRs 0006, 0009, 0010, 0024 and 0042
   saying that the code or round each names as pending is removed, citing this record, with its
   Decision text left as it is. This record carries the only changed decisions (decisions 3 and 4).

## Consequences

- Positive: about 870 lines of `conduct-check.mjs` and the old pane's files leave, with their tests
  and fixtures; the delivery logic the change loop runs has one home whose name says what it holds;
  no document claims that a removed piece exists or stays until round 24.
- Positive: the consumer CI boundary is unchanged, so no consumer project has to act on the upgrade.
- Negative: a project that pinned an older CompozyOS kit or called `conduct-check.mjs` directly fails
  on the next plugin update with a missing-file or unknown-subcommand error, with no message pointing
  to the replacement. Mitigated: the kit is regenerated by `gen-agents.mjs`, and devkit's consumers
  run the change loop, not `conduct-check`.
- Negative: deleted tests take their invariants with them; the plan lists each deleted test with the
  invariant it kept and why that invariant no longer exists, and moved tests keep their assertions.
- Neutral: `deliver-check.mjs` stays about as large as it is; reducing it is a later change's
  decision, outside this one.

## Alternatives

| Option | Pros | Cons | Cost |
| --- | --- | --- | --- |
| Keep `conduct-check.mjs` as a thin re-export of `delivery-row.mjs` for a release | Older kits and direct callers keep working one more release | Keeps the name the design retires; a shim with no end date tends to stay; no consumer is known to call it | low |
| Move `deliveryRow` and the overrides into `deliver-check.mjs` | One file fewer | Grows the file consumer CI downloads alone and couples the change loop's delivery overrides to the consumer boundary | medium |
| Remove `deliver-check.mjs` as the design's table planned | Closes the table's line as written | It is the CI check, the consumer download and the delivery checker the change loop asks; removing it changes behaviour this change keeps unchanged | high |
| A new record that supersedes ADRs 0006 and 0009, with their Status lines changed | The removal is visible on the records' Status lines | The requirements fix that no Status line changes; ADR 0010 decision 7 already decided the removal, so only the dated Notes the repository uses are needed | low |
