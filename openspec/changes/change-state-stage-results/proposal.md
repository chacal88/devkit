<!-- devkit-stage proposal result=passed attempt=1 commit=a4b3617a89d92ce44f5ec5128d0c3bca288e0500 -->
# Proposal

Change: `change-state-stage-results` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md); the follow-up named by `coordination-panels`' plan and
retro, 2026-11-30; ADR 0042's review trigger; [release.md](release.md)). Script: `devkit-lite`; the how
is in [design.md](design.md) (D-1 to D-11) and the steps in [tasks.md](tasks.md). Plan base: `a4b3617a`
(the open commit) on `main` `8bfb36cd` (train 69); `origin/main` is the same commit locally, and no fetch
was made for this plan.

## Why

The state entry of `change-loop.mjs state --change <id>` names the current stage and the list of stages,
not each stage's result, so the change panel runs `flow-check.mjs <id> --json` as a second process on
every refresh to draw its stage dots, Now box, agents and documents (ADR 0042 decision 3). The state
command already builds the report those results come from. Carrying them in the entry gives the panel
one source and drops a process per refresh, as ADR 0042's review trigger foresaw.

## What Changes

- The state command's entry gains one field, `stageResults`: one object per id of `stages`, in the same
  order, each with `id`, `title`, `file`, `state`, `result`, `attempt`, `role`, `skills`, `reasonCode`
  and `reason`, `title` and `reason` in the `--lang` of the call; `null` wherever `stages` is `null`.
  Each object equals the same stage of `flow-check <id> --json --lang <l>` (its `titleText` as `title`,
  its `reasonText` as `reason`). The listing (no `--change`) carries it too, since each listed entry is
  the one `--change` prints.
- Only the state command computes it, from the report its next-action read already builds: `next`'s
  action and the JSON board's in-progress rows (`roadmap-loop.mjs status --board`) print no
  `stageResults` and are byte-identical to before. `stages`, every other field, `flow-check`'s own
  output and the text `status` do not change.
- The change panel and its stage detail read each stage's result from the shown change's state entry
  and never run `flow-check`. Its other reads (`tasks.md`, the proposal's summary, a document at its
  press) stay. A state entry with no `stageResults` (an older devkit-openspec) draws the stage rows by
  position with no results, no agents and no documents, with no error and no `flow-check` run.
- The stage detail's reason line reads the current stage's own reason from its entry instead of
  `flow-check`'s `next.reason` (design D-7: the two differ only for a stage failed and retried, and a
  change that ended, where the line was absent and now shows the stage's reason).
- A new decision record, `docs/adr/change-state-stage-results.md` (status `proposed`, numbered at the
  merge), amends ADR 0042 decisions 1 to 4 and reverses the alternative ADR 0042 rejected ("Add each
  stage's result ... to `change-loop.mjs state`"); `decisions.md` lists it.
- A board row's entry is the state command's entry less `stageResults` (it was "the same object").
- Documents: `docs/openspec-flow.md` ("A change's state" and the panel's "What it reads"),
  `docs/conventions.md` (the `panel` scope row) and `plugins/panel/README.md` say so.
- `release.md`: `devkit-openspec` minor, `devkit-panel` minor.

Non-goals: publishing the state to another machine (`change-state-other-machine`); any change to
`flow-check`'s output, to the text `status`, the status line or the session title; carrying the current
phase's tasks in the state (the panel keeps reading `tasks.md`); a fallback to `flow-check` for an older
state.

## Acceptance criteria

- AC-1 `state-carries-results`: `state --change <id>` of a change in the middle of its flow prints `stageResults` with one entry per id of `stages`, in the same order, and each entry's `state`, `result` and `attempt` equal those of the same stage in `flow-check <id> --json`.
- AC-2 `results-in-language`: with `--lang pt-BR` and with `--lang en` each entry's `title` and `reason` are in that language.
- AC-3 `null-when-no-stages`: an archived change, a change with no flow and a previous-script change print `stageResults: null`, as they print `stages: null`.
- AC-4 `board-unchanged`: the JSON board's in-progress rows and `next` print no `stageResults`; their output is byte-identical to before.
- AC-5 `panel-no-flow-check`: a refresh of the change panel runs no `flow-check` process, and draws the same stage dots, Now box, agents and documents from the state entry as from `flow-check` before.
- AC-6 `panel-old-state`: a state entry with no `stageResults` draws without error and with no stage results; no `flow-check` is run.
- AC-7 `real-run`: a real run of `change-loop.mjs state --change <id>` on a real change of this repository and the pane's model drawing that output give the dots of the same change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-state`: one ADDED requirement, "Each entry carries the result of each stage it lists", with
  the scenarios of AC-1 to AC-4.
- `roadmap-coordination`: the MODIFIED requirement "The status command prints every roadmap's board as
  JSON" keeps its text; two scenarios say a row's entry is the state command's entry less its
  `stageResults`.
- `devkit-panel`: two MODIFIED requirements. "The change panel shows the change and its stages" keeps
  its text and scenarios (two scenarios now name the state entry's stage results) and gains the
  scenario of AC-6. "The pane reads the state, the board and the files of the shown and the session's
  change" drops the shown change's `flow-check` read, keeps every scenario under its name, and gains
  the scenario of AC-5.

## Impact

- `plugins/openspec` (minor): `hooks/flow-check.mjs` (one exported helper beside `appliedStages`),
  `hooks/change-loop.mjs` (`nextAction`'s new option, `stateEntryOf`'s new option, `stateEntries`), and
  the tests that pin the entry (design.md, test table).
- `plugins/panel` (minor): `types/index.d.ts`, `hooks/model.ts`, `hooks/reads.ts`, `hooks/register.tsx`,
  `hooks/change-panel.ts`, `hooks/stage-detail.ts`, `hooks/document-screen.ts`, `hooks/fixtures/state.ts`,
  a new capture `hooks/fixtures/real-run.ts`, `README.md`, and the three panel test files.
- Docs: `docs/openspec-flow.md` (lines 242 and 358), `docs/conventions.md` (line 23), the new ADR and
  `decisions.md`. `plugins/openspec/README.md`
  names no field of the state entry and is not edited.
- Tests: no test file is added or moved under the suite's folders, so `scripts/test-map.json` is not
  edited; `plugins/panel/` is one prefix key of the map and covers the new fixture.
- Dependencies: `coordination-panels` (archived) and `change-state-time` (merged, `since`). Siblings just
  opened on the same files, no plan yet: `change-state-other-machine` and `panels-board-extras`
  (escalated for an order, design D-10).
- Decisions cited: ADR 0017 decision 1; ADR 0042 decisions 1 to 4, its review trigger and its
  rejected alternative; ADR 0034 (release note, unnumbered ADR); ADR 0036 and ADR 0037 (gates); ADR 0041
  (fake git); ADR 0046 (train head for a change that adds an ADR). New: ADR [change-state-stage-results].
- Open decisions inherited: none.

Exit criteria: the gates of tasks.md green (phase 1 `node scripts/test-suite.mjs --own-files --direct &&
python3 scripts/check.py`; phase 2, the evidence gate, the panel's `plugin test`, `node
scripts/test-suite.mjs --own-files`, `python3 scripts/check.py`, `python3 scripts/gen-catalog.py --check`
and `claude plugin validate .`); the real runs under `proof/`; `openspec validate
change-state-stage-results --type change --strict` passes.
