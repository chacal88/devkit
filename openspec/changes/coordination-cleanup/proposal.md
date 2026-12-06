<!-- devkit-stage proposal result=passed attempt=4 commit=8e3ba7b0c4d5b288a0d969cca65f5a1e459e9c67 -->
# Proposal

Change: `coordination-cleanup` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(source: [requirements.md](requirements.md); decisions: [decisions.md](decisions.md), the record
`docs/adr/coordination-cleanup.md`, cited ADR [coordination-cleanup]; the how: [design.md](design.md);
release: [release.md](release.md)). Plan base: the branch at `e6493c37`, opened on `origin/main` at
`34c1fdf5` (train 49); no fetch was made for this plan.

## Why

Rounds 15 to 23 replaced the old coordination: the change loop and `flow-check` decide each step, the
read-only panels (ADR 0042) show the state and the short CompozyOS loop (ADR 0024) drives the roles.
What they replaced still ships: `plugins/openspec/hooks/conduct-check.mjs` (869 lines, its round mode,
child-session rows and CLI called by nothing live), the old pane's files and dead members of the panel
pack, the `devkit-kit conduct-check` subcommand, and documents that say those pieces exist or stay
until round 24. Round 24 (`coordination-cleanup`, after `coordination-panels` and `compozy-driver`,
ADR 0010 decision 7) removes them now that nothing live reads them, except the delivery row the change
loop still imports.

## What Changes

- **BREAKING (for a direct caller only)** `plugins/openspec/hooks/conduct-check.mjs` is deleted with
  its three test files and `conduct-check-fixtures.mjs`. Its live delivery part (`deliveryRow`,
  `deliveryStep`, `actorOf`, `stateOf`, the ADR-clash, release-conflict, assign-release and
  train-rejoin overrides, the `ADR_DIRS` re-export) moves to the new module
  `plugins/openspec/hooks/delivery-row.mjs`; `change-loop.mjs` imports `deliveryRow` from it and
  `listWorktrees` from `deliver-check.mjs`. What `change-loop.mjs next` decides does not change. The
  44 live tests move to `delivery-row.test.mjs` and `delivery-row-release.test.mjs` with their
  assertions unchanged; 92 tests of the removed code are deleted, each listed in `design.md` D-6 with
  the invariant it kept and why it no longer exists. No compatibility layer
  (ADR [coordination-cleanup], decisions 1 to 3).
- **BREAKING (for an older installed kit)** the `devkit-kit conduct-check` subcommand is removed from
  `plugins/compozy/kit/templates/bin/devkit-kit` and `.compozy/bin/devkit-kit`; the kit manifest is
  re-rendered: the resolver's hash and, because `origin/main` `4cdd24e1` carries them stale, the
  digests of the `commit-and-pr` and `pr-verifier` agents and the recorded `pack` version.
- The old pane leaves the panel pack: `pane.tsx`, `commands.ts`, `conducted.ts`, `report.test.tsx`,
  `detail.ts`, `steps.ts`, `report.ts`, `sessions.ts` and seven old fixtures, with the dead members of
  `grammar.ts`, `look.ts`, `i18n.ts`, `project.ts` and `types/index.d.ts` and the comments of kept
  files that name them (`look.ts`, `lines.ts`, `types/index.d.ts`). The new panels are unchanged.
- `scripts/check.py#check_panel_parity` keeps its four comparisons and reads live copies:
  `SECTION_RE` and `TASK_RE` from `deliver-check.mjs` as today, `CHANGE_ID_RE` from
  `plugins/openspec/hooks/guard.mjs#isChangeId`, `NOT_IDS` from
  `plugins/openspec/hooks/deliver-check.mjs#locateChange`; each comparison gets tests with negatives.
- The `devkit-panel` description in `plugins/panel/.claude-plugin/plugin.json` and
  `.claude-plugin/marketplace.json` (and the generated `docs/catalog.md`) says read-only panels and
  names no button that fills the prompt.
- `deliver-check.mjs` stays whole (ADR [coordination-cleanup], decision 4); the documents say what it
  still serves.
- Documents (D-11): `docs/coordination-design.md`, `docs/openspec-flow.md`, `docs/compozy-kit.md`,
  `CONTRIBUTING.md`, the READMEs of the openspec, compozy and panel packs; dated Notes in ADRs 0006,
  0009, 0010, 0024 and 0042; spec deltas below. `CLAUDE.md` is not edited: it names nothing removed
  (searched for `conduct-check`, `pane.tsx`, `devkit-session` and the removed panel files).
  `docs/openspec-flow.md` keeps the fetch rule of its `conduct-check` paragraph, worded for
  `deliver-check`, which the delivery row reuses in-process and which never fetches.
  `docs/coordination-design.md` keeps section 10's "Waiting on GitHub" decision. Two tests pin these
  texts (`change-loop-release-note.test.mjs:420`, `change-loop-compozy.test.mjs:347`; `design.md`,
  "Test readers of the phase 4 and 5 edits"), so phase 5 changes no test.
- Delivery: a pull request of its own with auto-merge, not boarded on a train (CONTRIBUTING.md step 5:
  a head whose manifest it edited beyond `version` can be refused by the train's join, and such a
  change "is delivered alone, merged on its own green checks, and its plan says so").

Non-goals: removing any mode of `deliver-check.mjs`, `ship-change` or the review Workflow script; a
compatibility layer for older installed kits or CI pins; editing `CLAUDE.md`; any behaviour change of
the change loop, the roadmap loop, the train loop or the new panels; any edit of an ADR's Status line.

## Acceptance criteria

- AC-1 `old-panel-gone` — the listed old panel files and dead members are gone, and a search by name over every tracked file outside `openspec/changes/archive/`, `openspec/trains/`, `CHANGELOG.md` and `docs/adr/` finds no reference to a removed file, export or message key; the panel pack's tests pass and the new panel opens in a real run.
- AC-2 `conduct-check-gone` — `conduct-check.mjs`, its round mode, child-session rows, CLI and fixtures are gone, the same search finds no reference to them, and the live delivery part runs from `delivery-row.mjs`.
- AC-3 `no-behaviour-change` — no behaviour changes in what `change-loop.mjs next` decides: a real run on a scratch change covers the first step and a step decided through `deliveryRow`, and the moved tests pass with unchanged assertions.
- AC-4 `guards-that-stay` — each guard that stays or moves (including the three panel parity comparisons and the `NOT_IDS` one) has a test, negatives included, with a mutation proof that the test fails when the guard is broken.
- AC-5 `kit-without-conduct-check` — the kit resolver has no `conduct-check` subcommand, its manifest hash matches, and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` passes.
- AC-6 `panel-description-read-only` — both manifests and `docs/catalog.md` describe `devkit-panel` as read-only panels, naming no button that fills the prompt; `python3 scripts/gen-catalog.py --check` and `claude plugin validate .` pass.
- AC-7 `design-docs-finished` — no document in scope says a removed thing exists, ships or stays until round 24, and the stale claims found (the panel reading `conduct-check`, the ticket lock marked as existing, a session per change in section 10) are corrected; `python3 scripts/check.py` passes.
- AC-8 `consumer-ci-unaffected` — the three files consumer CI downloads keep their names and none imports the deleted file.

How the search of AC-1 and AC-2 is read before the merge (the planner's reading, `design.md` D-12,
widened by the plan's approver on 2026-12-05): AC-1 and AC-2 mean that no live product, test or
document outside change records names the removed pieces. Change folders are records of what a change
did, the ones in flight included, so the search leaves out the whole `openspec/changes/` tree. It also
leaves out the ticked history lines of `openspec/roadmap.md` and `openspec/roadmaps/`, and the canonical `openspec/specs/` (their deltas apply at the archive; the
search over `openspec/specs/` after the archive is a Workflow follow-up); the negative guard tests that
assert the removed name is absent and one captured proposal text in a panel fixture are listed hits.
Removed files are matched on a path boundary, distinctive member names as whole words, generic member
names (`Phase`, `Task`, `Worktree`, `Candidate`, `PanelView`) only as panel imports, and message keys
through the removed `uiText` table and `UiText` type that alone reached them (D-12, searches S-1 to
S-4, each run on the base tree).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-stages`: "Today's flow reads a change written with the header" no longer names
  `conduct-check` among the readers that ignore the header.
- `coordination-locks`: "A lock never traps" drops the scenario about the removed `devkit-session`
  skill (REMOVED, then ADDED under a new header with the other four scenarios).
- `devkit-panel`: "The pane reads the state, the board and the files of the shown and the session's
  change" no longer names `conduct-check` among the commands it never runs.
- `change-delivery`: "Every reader of the plan approval checks the release note" drops the
  conductor's planning row as a reader (REMOVED, then ADDED under a new header without it).
- `verdict-files`: "A verdict file is read from its first Verdict line" drops the plan-audit reader of
  the conduct checker and its scenario (REMOVED, then ADDED under a new header).
- `change-coordination`: "The conductor numbers a noted change only through the release step" and "The
  conductor classifies a noted change's conflict by the release step's rule" name the removed conduct
  checker; they become the same two requirements of "the delivery row", with the same behaviour and
  scenarios (REMOVED, then ADDED under the new headers).

## Impact

- `devkit-openspec` (`plugins/openspec/`): one module added (`hooks/delivery-row.mjs`), one deleted
  (`hooks/conduct-check.mjs`); one import line and comments of `hooks/change-loop.mjs`; comments of
  four other hooks; tests and fixtures moved or trimmed; `scripts/test-map.json`; the pack README.
- `devkit-panel` (`plugins/panel/`): 15 files deleted, five trimmed, its description and README.
- `devkit-compozy` (`plugins/compozy/`): the kit resolver template, its test, the pack README; the
  repository's `.compozy/bin/devkit-kit` and `.compozy/kit-manifest.json` re-rendered.
- Repository: `scripts/check.py`, `docs/catalog.md` (generated), `.claude-plugin/marketplace.json`,
  `CONTRIBUTING.md`, `docs/coordination-design.md`, `docs/openspec-flow.md`, `docs/compozy-kit.md`, five
  ADR Notes, the new ADR [coordination-cleanup] (numbered at the merge).
- Consumer projects: none. Their CI downloads `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs`
  (`plugins/openspec/skills/devkit/templates/devkit-reviews.yml:20-23`), none of which names the
  deleted file (`design.md` D-9).
- Dependencies: `coordination-panels` and `compozy-driver` are archived (`openspec/roadmap.md`); no
  open decision of the repository is touched.
- Exit criteria: every phase gate of [tasks.md](tasks.md) green; the evidence gate
  `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check && claude plugin validate .`;
  the panel pack's `plugin test`; the two whole-suite runs CONTRIBUTING.md asks of a fixtures-module
  change; `openspec validate coordination-cleanup --type change --strict`.
- Decisions cited: ADR 0010 (decision 7), ADR 0024, ADR 0034, ADR 0042, ADR 0044, ADR 0046 (the
  `train head` row, handed by the loop since this change adds a record), ADR [coordination-cleanup].
