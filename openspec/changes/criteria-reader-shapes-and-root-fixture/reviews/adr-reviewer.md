Verdict: approved
Commit: cdf2a445e08e86a84c0078a8b1a6e33fa2395a6f

## ADR review — criteria-reader-shapes-and-root-fixture

ADRs reviewed: ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`)

### Findings
- [nit] `plugins/openspec/hooks/roadmap-named.test.mjs:1295` — ADR 0041 (`docs/adr/0041-git-seam-tests.md`) § decision 3 and decision 5
  - What is wrong: the test keeps `realGit(t)`, yet its own comment and `proof/fake-git-probe.txt` say the four assertions pass on the fake git, and a test that needs no real repository reads runs on the fake by default.
  - Fix: either drop `realGit(t)` or state in the comment which real-repository reading (decision 5) keeps it on real git. The current choice is conservative and does not violate the ADR.

### Summary
- 1 finding (0 blocking, 0 important, 1 nit)

Checks passed:
- No product script changed, so no ADR on stack, architecture or auth is touched. No open decision is resolved or contradicted.
- ADR 0034: `release.md` carries `packs: []` (no release) and a changelog title and body. No ADR number or version is written by the change.
- ADR 0036 and ADR 0037: both test files map to themselves, and `scripts/test-map.json` needs no edit because no file is added or moved. `evidence.md` records the `--own-files` gate as its own `pass` row with the `selected` lines and the `suite:` line.
- ADR 0041: both tests keep their names and assertions, and the fixture change does not add a git spawn.
