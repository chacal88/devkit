Verdict: approved
Commit: a4b3617a89d92ce44f5ec5128d0c3bca288e0500 (uncommitted changes)

## ADR review — change-state-stage-results (plan)

ADRs reviewed: ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0017
(`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`),
ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`,
decision 3), ADR 0020 (`docs/adr/0020-a-change-can-run-on-another-machine.md`), ADR 0026
(`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`, decision 6), ADR 0036
(`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`),
ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0046
(`docs/adr/0046-train-head-gate.md`), ADR 0049 (`docs/adr/0049-coordination-cleanup.md`), ADR 0051
(`docs/adr/0051-tick-firing-in-another-folder.md`); draft ADR [change-state-stage-results]
(`docs/adr/change-state-stage-results.md`, status proposed, unnumbered).

Material: `proposal.md`, `design.md`, `tasks.md`, `decisions.md`, `release.md`, `requirements.md` and the three
spec deltas of `openspec/changes/change-state-stage-results/`, plus the draft record, at plan base `a4b3617a`
with the plan files uncommitted.

### Findings
- [important] `docs/adr/change-state-stage-results.md` header `Amends:` (lines 11 to 22) and Decision 2 (line 63) — incomplete statement of what it amends in ADR 0042 (`docs/adr/0042-coordination-panels.md`) § Decision 4
  - What is wrong: Decision 2 of the draft adds `flow-check` to the list of commands that ADR 0042 decision 4 says the pane never runs. That changes decision 4, but the `Amends:` list names only decisions 1, 2 and 3 and the first rejected alternative. `release.md` line 24, `proposal.md` line 39 and `design.md` D-11 repeat "decisions 1, 2 and 3".
  - Fix: add decision 4 to the draft's `Amends:` list (its list of what the pane never runs gains `flow-check`), and change "decisions 1, 2 and 3" to "1 to 4" in `release.md`, `proposal.md` and `design.md` D-11.

No other finding. Checked and conforming:
- The draft's statement of what it overrides is otherwise exact. It quotes the sentence it changes in each of 0042 decisions 1, 2 and 3. It says which of decision 3's reads stand. It takes the stage-results half of 0042's first rejected alternative and keeps the phase's-tasks half rejected. Its Context cites 0042's review trigger, which names this case, and argues why that alternative's cost reason no longer holds. It has a review trigger of its own: a bulk consumer of the results, or the phase's tasks from a command.
- ADR 0017 decision 1: the change returns the panel to reading the state command for stage results. No stored state is added (ADR 0010 decision 3). The field is computed on every read from the report `nextAction` already builds.
- ADR 0042 decision 2 as amended: the JSON board's rows stay as they are (D-4, AC-4, K1, K2, B2). The `roadmap-coordination` spec delta carries the "less its `stageResults`" wording that the draft states.
- ADR 0042 decision 4's `--lang` rule: the remaining `state --change` read keeps `--lang`. P4 pins it.
- ADR 0020 and ADR 0044: `machine-probe.mjs`, the status line and `helper-next` are not edited and receive no new option (D-3, D-5).
- ADR 0026 decision 6, ADR 0036, ADR 0037 and ADR 0041: the phase 1 gate is `--own-files --direct` and the phase 2 evidence gate is `--own-files`, each its own row. The panel's `plugin test` runs outside the node suite. The fake git is the default, and the plan forces no real-git run.
- ADR 0046: the train-head step for a change that adds an ADR is named in the Workflow follow-up, and `openspec/config.yaml` declares `devkit.delivery.train_head`.
- ADR 0049 and ADR 0051: nothing in the plan touches the old pane's removal or the tick's prompt hook.
- ADR 0034 decision 3 (with ADR 0040), format of the draft:
  - It is named `docs/adr/<change-id>.md` and titled `# ADR [change-state-stage-results]: ...`.
  - The change's files cite it `ADR [change-state-stage-results]`.
  - Its `Number: none` line cites ADR 0034 decisions 1 and 3, as ADR 0049 and ADR 0051 did.
  - It has a `Change:` line.
  - It has the sections Context, Decision, Consequences with Review trigger, and Alternatives.
  - It carries no number, `release.md` is present, and no task numbers it or edits ADR 0042.
- Status: the draft says `proposed` and has no `Accepted by` line. No file of the change records the owner's acceptance. `tasks.md` (Workflow follow-up) only plans to write it before the first review round, and `decisions.md` keeps `result=pending`.

### Summary
- 1 finding (0 blocking, 1 important, 0 nit)
