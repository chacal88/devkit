Verdict: approved
Commit: 2a954f4f0af87c46673e5171c302343d15f5d5b6

## ADR review — tick-folder-mismatch-nits

### Findings

ADRs reviewed: ADR 0004 (`docs/adr/0004-devkit-per-project.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0051 (`docs/adr/0051-tick-firing-in-another-folder.md`)

### Conformance

ADR review — pass. No findings.

- ADR 0051 and ADR 0044 decision 2: the one-line change in `gate` of `plugins/openspec/hooks/tick-gate.mjs` changes only which folder is judged and named when the payload `cwd` is empty. The order of the checks, the block reason's words and the log line are unchanged. The new no-run-file test pins the order ADR 0051 decision 1 states: the folder block comes before any read of the run files.
- ADR 0004, as amended by ADR 0051: the opt-in is still read from the named root, so no project that did not choose devkit gets a new block.
- ADR 0051 heading: the diff changes that one line of the accepted record and no text under it. The owner allowed this rename, and `approval.md` records it.
- Archived plan of `tick-firing-in-another-folder`: the edits add the acceptance date the record's header states and put one sentence of the plan revision in the past tense. No decision changes.
- ADR 0034: `release.md` carries the pack list, title and body, no manifest version is written by the change, and the approval records the note's hash.
- ADR 0036: the gate ran in the selective mode and its `selected` and `suite:` lines are saved under `proof/`.
- No new decision in the diff needs a record of its own.

No test was run in this review.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit) + 0 praise; open: none; fixed: none; refuted: none
