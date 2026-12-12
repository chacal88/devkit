Verdict: approved
Commit: 4976e7e0c84dce3e0774eb0c5ff04385b6c2d3a0

## ADR review — train-citation-scan-added-lines

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:citationsOf (the `diff(['-U0', ...])` call) — Drifts from ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 3: with `diff.external` or `GIT_EXTERNAL_DIFF` set, the `-U0` call returns the external tool's output (empty with `diff.external=true`, reproduced in a scratch repository), so an added unlanded citation is not read and the step does not refuse, where the whole-file read did; tasks.md H-1 declares this as a limit; fix: pass `--no-ext-diff --no-textconv` on that call and let `scripts/git-fake.mjs` accept them (a plan revision, since the plan leaves the fake unedited), with a test on real git. · fixed in 546056f97deda297e7c8b548d6e69d986c6d6096
- [nit] openspec/changes/train-citation-scan-added-lines/proposal.md:58 (Non-goals, `contentTouched`) — The revised non-goal says `contentTouched` fails towards "touched", but with a setting that empties the patch (`diff.external`, a textconv) both range lists are empty and `rangesTouch` answers false, so the merge counts as not touched, against the fail-safe rule of ADR 0038 decision 2 (`docs/adr/0038-fast-suite-own-files-by-content.md`); the code is unchanged by this change; fix: file the follow-up of tasks.md as a fail-open defect, not as a fail-safe one.

ADRs reviewed: ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), ADR 0025 (`docs/adr/0025-a-base-merge-stales-only-on-the-changes-own-files.md`), ADR 0034 (`docs/adr/0034-release-at-merge.md`), ADR 0035 (`docs/adr/0035-release-at-merge-step-record.md`), ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`), ADR 0038 (`docs/adr/0038-fast-suite-own-files-by-content.md`), ADR 0040 (`docs/adr/0040-round-29-link-and-criteria-fixes.md`), ADR 0041 (`docs/adr/0041-git-seam-tests.md`).

### Conformance checked (round 2: the previous finding and the lines changed since 2265d4d)

- ADR 0034 decision 3: the previous finding is closed. The added-line read passes `--no-ext-diff`, `--no-textconv`, `--text` and `--literal-pathspecs` with colour off, and a `git diff` that fails now makes the release state an error instead of an empty citation list. The settings have one test each on real git in `release-note.test.mjs`, green in the saved real-git run.
- ADR 0041 decisions 1, 3 and 5: git still goes through the seam; the fake accepts exactly the new forms, refuses `--text` outside a patch, and has a differential case; the tests of settings the fake does not apply run on real git.
- ADR 0022 and ADR 0035: the step and the join refuse on the existing error state; `release-merge.mjs` is unchanged.
- ADR 0036 and ADR 0025: the phase-2 own-files gate has its own row in `evidence.md` with its `selected` lines and `suite:` line; `scripts/test-map.json` needs no edit, no test file being added.
- No version, ADR number or release line is written by hand; `release.md` carries the release. No new decision record is needed, no open decision is touched and nothing requires a superseder.

No test file and no suite was run by this review; the pass counts come from `proof/` and `evidence.md`.

### Summary
- 2 findings (0 blocking, 1 important, 1 nit) + 0 praise; open: F2; fixed: F1; refuted: none
