Verdict: approved
Commit: 99b2a7155831cf331d5397d174f06b4a15236a06

## ADR review — train-head-orphan-registration

ADRs reviewed: ADR 0046 (`docs/adr/0046-train-head-gate.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`), ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0026 (`docs/adr/0026-the-devkit-test-suite-runs-by-file-in-parallel.md`)

### Findings
None. ADR review — pass.

- ADR 0046 decision 3: `dropHead` in `plugins/openspec/hooks/train-head.mjs` now restores "removes what it creates" when `git worktree remove` fails. The same helper is still used by the step and by the train, with no second join.
- ADR 0041 decisions 1 and 5: all new git calls go through `spawnGit` (the `git` helper), with no direct spawn. The new H20 to H25 cases use `realGit(t)`, which fits worktree work staying on real git.
- ADR 0022 and ADR 0026: no train setting, no output field, no new file, and no `test-map.json` edit needed. Cleanup is scoped to one worktree, with no repository-wide prune.

### Summary
- 0 findings (0 blocking, 0 important, 0 nit)
