Verdict: approved
Commit: 1d9e2d248c3eb6427021b51227c30e18510c78b7

## ADR review — suite-tmpdir-symlink

### Findings
- [nit] commit 1d9e2d248c3eb6427021b51227c30e18510c78b7, message body, first sentence — The body says the change "resolves a symlinked TMPDIR before the suite builds its daemon socket path", but the diff only changes one test's expected value to realpathSync(t.file) and proposal.md lists any change to scripts/test-suite.mjs as a non-goal; no ADR is violated (ADR 0026, `docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`, decision 4 already covers the suite's resolved TMPDIR), so keep that sentence out of the pull request and squash or merge text.

ADRs reviewed: ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`). The project keeps no ADR index and no open-decisions log was found at the root, under `openspec/` or as a folder index.

### Conformance

- ADR 0026: the edit leaves the one test command, the per-file resolved `TMPDIR` (decision 4) and the set of test names (decision 5) as they are; the expected value now matches a resolved root also in a lone `node --test` run. No test file imports another and no raw temporary folder call is added.
- ADR 0036 and ADR 0037: `evidence.md` carries the selective `--own-files` gate as its own `pass` row, naming the proof file with the five `selected` lines and quoting the `suite:` line (5 files, 515 tests, 515 pass, 0 fail). No whole-suite run is claimed for this change; it stays with the train.
- ADR 0041: the runs are on the fake git, as decision 4 sets for a local selective gate; no production script and no git seam changes.
- ADR 0034: `release.md` holds an empty `packs:` list, a title and a body; no version, changelog, catalog or CI pin line is edited, and no ADR is added.
- Scope: the only path outside the change folder is the one test file the plan names (+2 -1); `change-loop.mjs` is unchanged. No new dependency and no open decision touched.
- No test or suite was run in this review, as instructed; results were read from `evidence.md` and `proof/`.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
