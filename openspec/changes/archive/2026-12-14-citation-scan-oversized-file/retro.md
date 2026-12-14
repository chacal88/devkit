<!-- devkit-stage retro result=passed attempt=1 commit=464aadb7333a1f9be8798caf5feffa109661fc87 -->
## Retro: citation-scan-oversized-file

1. Went wrong: the first fix of the oversized-file read passed on the Mac and failed on Linux CI. Over the buffer, `spawnSync` can return status 0 with `error.code` ENOBUFS, and the fake git the pull-request suite uses returned it that way, so the reader took a truncated result for file text. The plan was re-approved with the fix (`r.status === 0 && !r.error`) and a test (T22), and the Linux run is recorded in `evidence.md`. The review round after it counted as round 1 because the verdicts were only stale; `declare review-round` was refused, and the owner's words for a third round were recorded in `review.md`.
2. Better next time: when a plan reads command output over a size limit, test the error-carrying result as well as the non-zero status, and run the change's new tests once under the pull-request environment (fake git) before the first push.
3. Remember: a process result with status 0 may still carry an error; check both.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `show` in `release-merge.mjs` judges `git show` by status alone, the same defect class that failed the Linux check | bug-class | followup | project |
| 2 | Open nits (code-quality F2 and F5, test-coverage F3) and the evidence limits (inter-hunk pin of `citationsOf` unprovable; numstat and name-status reads keep the inherited env) stay notes | process-friction | memory-only | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (followup)
Add one roadmap line for the same defect class in `release-merge.mjs`; `citedAt` and the nits stay notes in this retro.
- before: (no line for the `show` reader of `plugins/openspec/hooks/release-merge.mjs`)
+ after: `- [ ] release-merge-show-error (after: citation-scan-oversized-file) — left open by citation-scan-oversized-file (2026-12-14): `show` in `plugins/openspec/hooks/release-merge.mjs` judges `git show` by its status alone, so a result of status 0 that carries `error` (ENOBUFS over the 64 MiB buffer) passes as file text; treat a result with `error` as no file, with a test.`
- Answer: approved
- Applied: yes
