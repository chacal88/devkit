Verdict: approved
Commit: 78caf8ad6c844a6534e8a9f42238d945b116b424

## ADR review — stage-marker-missing-reply

### Findings

ADR review — pass. No finding. 7 ADRs reviewed.

ADRs reviewed: ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0032 (`docs/adr/0032-the-loop-declares-the-decisions-outside-the-stage-gates.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0052 (`docs/adr/0052-lite-plan-approval.md`), ADR 0053 (`docs/adr/0053-change-state-stage-results.md`)

### Conformance checked
- ADR 0010 decision 3: `marker-missing` is a `blocked` end with its reason, one of the four ends; the checker reads files and writes none.
- ADR 0017: the reason comes from `decide` in `change-loop.mjs`, the single place the state is derived; the real run shows the blocked state and title.
- ADR 0032 decision 1: the new stop is a declared end of `next`. Restoring the lost first line from a commit repairs a damaged file; it is not a hand edit of a header to move a change past a gate.
- ADR 0034: the change carries `release.md`, bumps no version and numbers no ADR.
- ADR 0036: no script or test file is added, so the map needs no edit; `evidence.md` has its own `--own-files` row and names `proof/own-files.txt` for the `selected` lines.
- ADR 0052: the approval stage of flow 3 is untouched; a pinned change is still moved by `flow <id>` as before, and no `flow.json` changes.
- ADR 0053: `stageResults` stays null wherever `stages` is null.
- No decision record is needed: the change refines a requirement of `change-stages` and locks no new architecture. No open-decisions log entry is touched.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
