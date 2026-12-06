<!-- devkit-stage proposal result=passed attempt=1 commit=5ec7e752f6bc5486dd37cb78968710eaf4618a76 -->
# Proposal

Change: `flow-readout-openspec-only` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md), [release.md](release.md); the how is in
[tasks.md](tasks.md), devkit-lite has no design stage). Plan base: the branch at `5ec7e752`, opened on
`origin/main` at `4cdd24e1`; no sibling change has merged since.

## Why

In a conducted run of a project with a delivery train, a pull request whose every file is under
`openspec/` boards no train: the checker (`plugins/openspec/hooks/deliver-check.mjs#collectState`) leaves
its train facts out and gives it the steps of a project with no train (ADR 0044, decisions 2 and 5;
ADR 0045, decision 1). The flow readout (`plugins/openspec/hooks/flow-check.mjs#readDelivery`) does not
ask that question, so it reads such a pull request as `boarded`, `draft-pr`, `on-train` or `left-train`,
and the loops that drive a change from the readout (`change-loop.mjs`, `roadmap-loop.mjs`) see a wait
the checker does not. The reviews of train-draft-boarding (2026-12-05) found it, and found that no
`flow-check` test pins that a draft with auto-merge on reads `disable-auto-merge` first.

## What Changes

- **One owner for the predicate.** The closure `openspecOnly` inside `collectState` becomes the exported
  function `openspecOnlyOf(gh, root, { trainOn })` of `plugins/openspec/hooks/deliver-check.mjs`,
  written just above `collectState`; `collectState` calls it where the closure stood. Its body, and so
  the checker's steps, do not change. No other function of `deliver-check.mjs` is edited: sibling
  changes edit other functions of that file.
- **The readout asks the same predicate.** `readDelivery` of `plugins/openspec/hooks/flow-check.mjs`
  reads no train facts for a pull request the predicate calls openspec/-only, and so takes the path of
  a project with no train (`check-failing`, `checks-pending`, then by ship mode `owner-merges`,
  `auto-merge-on` or `enable-auto-merge`), draft or not. `collectFlow` hands it the predicate, asked
  only when the walk reaches the train rows.
- **Tests** in `plugins/openspec/hooks/flow-check.test.mjs`, beside `flow-check delivery train: a draft
  change waits for the owner, ...`: one test per condition of the predicate (each negative flips one
  condition of the positive case), the readout of an openspec/-only pull request (both ship modes,
  draft or not, carried by or taken off a train), the readout that keeps the train path (outside a
  conducted run, a file outside `openspec/`, an empty or unreadable file list), and the draft with
  auto-merge on (AC-3).
- **Release note**: a patch of `devkit-openspec` ([release.md](release.md)).

Non-goals (requirements.md, Out of scope): the checker's next step, `train-loop.mjs#boardedSet` and the
train departure; the readout of an archived change and of a change whose pull request merged (neither
reaches the train rows); any docs edit, since `docs/openspec-flow.md` ("Boarding") already says that a
pull request that boards no train keeps its steps, draft or not, which the readout now follows.

## Acceptance criteria

- AC-1: For an open pull request whose every file is under `openspec/`, of a change in a conducted run of a project with a delivery train, `flow-check` reads none of `draft-pr`, `boarded`, `on-train` and `left-train`; it reads the path of a project with no train (`check-failing`, `checks-pending`, and by ship mode `owner-merges`, `enable-auto-merge` or `auto-merge-on`), draft or not.
- AC-2: Outside a conducted run, or for a pull request with a file outside `openspec/`, an empty file list or an unreadable one, `flow-check` keeps the train readout of today.
- AC-3: A `flow-check` test pins that a train project's draft pull request with auto-merge on reads `disable-auto-merge` first (test only; the behaviour is already right).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The specs already state the behaviour the readout now follows: `roadmap-conductor`, "A pull
request of openspec files only boards no train", and `delivery-train`, "A draft pull request waits for
the owner to mark it ready" (a draft changes no step where no train boards it). The change is a fix that
restores specified behaviour, so `.openspec.yaml` sets `skip_specs: true`.

## Impact

- **`devkit-openspec`**: `plugins/openspec/hooks/deliver-check.mjs` (new export `openspecOnlyOf`; the
  closure in `collectState` replaced by a call), `plugins/openspec/hooks/flow-check.mjs` (`readDelivery`,
  `collectFlow`, the import line). The readout of a conducted run of a train project asks GitHub for the
  pull request's file list once more (`gh api repos/{owner}/{repo}/pulls/<n>/files`), as the checker
  already does.
- **Readers of the readout**: `change-loop.mjs` and `roadmap-loop.mjs` call `collectFlow` and get the
  corrected readout; neither is edited.
- **Tests**: `plugins/openspec/hooks/flow-check.test.mjs` only. No message, reason code or output field
  changes, so no test pinning `TEXT` or the JSON readout changes. `scripts/test-map.json` already maps
  both edited files (`files` and `direct` keys) and the test file; no file is added, so the map is not
  edited.
- **Docs, other packs, CI**: none.
- **Dependencies**: train-draft-boarding (archived on `main`, `2026-12-05-train-draft-boarding`), the
  roadmap line's `after:`; helper-conductor (archived, `2026-11-30-helper-conductor`), which made the
  checker's predicate.

## Exit criteria

`node scripts/test-suite.mjs --own-files && python3 scripts/check.py` (the evidence gate, ADR 0036),
`node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs` alone and
`openspec validate flow-readout-openspec-only --type change --strict` exit 0, each with its own row in
`evidence.md` before the first review round. No whole-suite run: the train runs it at the merge.

## Decisions cited

ADR 0044 (`docs/adr/0044-helper-conductor.md`), decisions 2 and 5 in a conducted run: an openspec/-only
pull request boards no train. ADR 0045 (`docs/adr/0045-train-draft-boarding.md`), decision 1: a draft
does not board, and a draft that boards no train keeps its steps. ADR 0022, decision 2 (boarding), and
the auto-merge rule of "Boarding" in `docs/openspec-flow.md` (AC-3). ADR 0034 (the release note),
ADR 0036 and ADR 0037 decision 5 (the selective gates). No new ADR. Open decisions inherited: none (the
repository keeps no open-decisions log; requirements.md has no open question).
