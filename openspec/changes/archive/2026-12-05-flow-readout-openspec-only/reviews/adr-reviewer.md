Verdict: approved
Commit: 4266191837cf2f1c674bd6c53637b65bce80f22a

## ADR review — flow-readout-openspec-only

### Findings
- [nit] openspec/changes/flow-readout-openspec-only/proposal.md:13 and :91 ("Why" and "Decisions cited") — Both cite "ADR 0044, decisions 2 and 5" for an openspec/-only pull request boarding no train, but in `docs/adr/0044-helper-conductor.md` decision 2 is the empty tick and decision 5 is that a helper never asks the owner; the rule is decision 13, with the Amends line on ADR 0022 decisions 2 and 5 in a conducted run. Fix: cite ADR 0044 decision 13 (its amendment of ADR 0022, decisions 2 and 5) in both places.

ADRs reviewed: ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0044 (`docs/adr/0044-helper-conductor.md`), ADR 0045 (`docs/adr/0045-train-draft-boarding.md`). The project keeps no ADR index and no open-decisions log.

### Conformance

- ADR 0044 decision 13 and its amendment of ADR 0022 decisions 2 and 5: in a conducted run the readout now reads no train facts for an openspec/-only pull request, as the checker does. `collectState` keeps its behaviour, and the `openspecOnly` detail that `roadmap-loop.mjs` uses for the live-documents gate comes from the checker, which this diff does not change in behaviour.
- ADR 0045 decision 1: a draft that boards no train keeps its steps; a draft in a train project still does not board.
- ADR 0022 decisions 2 and 10: outside a conducted run, or with a file outside `openspec/`, the train readout stays, and the added test pins that auto-merge is disabled first on a draft.
- ADR 0017 decision 1: the readout and the checker now ask one exported predicate.
- ADR 0034: the change carries `release.md` (a patch of `devkit-openspec`); the diff bumps no version and numbers no ADR.
- ADR 0036 decision 4 and ADR 0037 decision 5: the own-files gate has its own row in `evidence.md` with its `suite:` line and the `selected` lines under `proof/`; no file is added or moved under the suite folders.
- ADR 0041: the predicate tests run on the default git; the readout tests opt into real git with `realGit(t)`, as the neighbouring train test does.

### Tests run by this review

`TMPDIR=/var/tmp timeout 600 node scripts/test-suite.mjs --test-name-pattern="^flow-check (openspec-only predicate|delivery train):" plugins/openspec/hooks/flow-check.test.mjs`: 1 file, 15 tests, 15 pass, 0 fail, 65.1s. No whole-suite or `--own-files` run.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
