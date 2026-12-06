Verdict: approved
Commit: b55309e670f19d3014490a4a087944cd20d29da2

## ADR review — train-leave-argument-checks

ADR review — pass. 6 ADRs reviewed: ADR 0045 (`docs/adr/0045-train-draft-boarding.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0037 (`docs/adr/0037-fast-suite.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`); plus the `delivery-train` spec (`openspec/specs/delivery-train/spec.md`, requirement "A bad request to take a pull request off is refused before anything is built").

### Findings

None.

- `plugins/openspec/hooks/train-loop.mjs` `parseDepart`: a `--why` followed by an option of `depart` is now refused before git, GitHub or the lock, naming the `--leave` it belongs to; this restores ADR 0045 decision 3 (a `--leave` without its `--why` is refused, naming what is wrong) and the spec's "An unpaired flag" scenario. A free reason starting with `--` stays a reason, so ADR 0045 decision 2 (free owner text) is untouched.
- `plugins/openspec/hooks/train-loop.mjs` `leaveProblem`: the repeated-number check brings the exported `depart()` in line with ADR 0045 decision 3 ("a number given twice") with the command line's text; no new refusal kind or record value is introduced, so decision 4's `Why` vocabulary is unchanged.
- Tests sit beside T22 in `plugins/openspec/hooks/delivery-train-after.test.mjs` on the fake git (ADR 0041); no file added or moved, so `scripts/test-map.json` needs no edit (ADR 0036). The T22 argument-order edit keeps its usage-error invariant under the new rule.
- `release.md` declares `devkit-openspec: patch` (ADR 0034); `skip_specs: true` matches the proposal's claim that the spec already states the behaviour. Commits are conventional. No open decision is touched (the project keeps no open-decisions log).

### Summary
- 0 findings (0 blocking, 0 important, 0 nit)
