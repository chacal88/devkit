Verdict: approved
Commit: 73a54384be8e40661c307f3572f49e610c10d067

## ADR review — panel-null-stages-sentence

### Findings
- [nit] scripts/test-map.json:2286 — The `direct` entry of `scripts/check.py` leaves out the new `check-local-identity.test.mjs`, that script's own test, so a `--direct` phase gate on a later edit of `check.py` skips it (drifts from the intent of ADR 0037 decision 5, `docs/adr/0037-fast-suite.md`; the full `--own-files` gate still runs it). Fix: add it to the direct entry and to `OTHER_DIRECT_ENTRIES` of `test-suite.test.mjs`, here or in a later change.
- [nit] plugins/openspec/hooks/project-loop.mjs:574 — The refusal of a slice renders change texts that send it to `/ship-change`, whose skill does not cover slices, while ADR 0015 decision 4 (`docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md`) gives a slice no archive PR or retro and ADR 0029 decision 5 keeps it out of the change commands' view; the proposal declares this as a known limit with a retro follow-up. Fix: give a refused slice reply keys of its own in that follow-up.

ADRs reviewed: ADR 0010 (`docs/adr/0010-openspec-as-the-harness.md`), ADR 0015 (`docs/adr/0015-a-project-slice-is-a-change-delivered-in-one-pull-request.md`), ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0029 (`docs/adr/0029-a-project-slice-is-claimed-on-github-when-it-opens.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0042 (`docs/adr/0042-coordination-panels.md`), ADR 0053 (`docs/adr/0053-change-state-stage-results.md`), ADR 0059 (`docs/adr/0059-session-titles-show-stage.md`). No open-decisions log in the project.

### Conformance
- Panel (ADR 0017 decision 1, ADR 0042 decisions 1, 3 and 4, ADR 0053): `noStagesLine` only picks a label from fields of the state entry the pane already reads; no new source, command or field, and no state is derived or stored.
- Slice archive (ADR 0010 decision 3, ADR 0015 decisions 4 and 5, ADR 0029): the refusal comes before `openspec archive`, moves nothing and leaves the slice's delivery contract unchanged.
- Release (ADR 0034): `release.md` follows the note's form; no version, changelog line or ADR number is written by the branch.
- Tests (ADR 0026, ADR 0036, ADR 0041): the new test file uses its own temporary folders, imports no test file, calls `realGit` where it reads a repository and is mapped in `scripts/test-map.json` in the full tier.
- Gates (`docs/conventions.md`, devkit-lite): one `--own-files` gate row, `check.py` on its own row.
- No decision needs a new ADR or a superseder.

No test was run in this review; the results are those of `evidence.md` and `proof/`.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 0 praise; open: F1, F2; fixed: none; refuted: none
