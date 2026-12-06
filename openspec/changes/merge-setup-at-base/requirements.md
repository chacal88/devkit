<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> merge-setup-at-base (after: helper-conductor) — found by helper-conductor's real run (2026-11-29): mergeSetup (plugins/openspec/hooks/merge-setup.mjs) checks the reviews workflow at the change branch's HEAD, so a /devkit setup done on main while an item is open blocks that item merge-setup until its branch merges main. Reading the file from the base is not the fix: the strict ruleset merges the item only once its branch holds the base, and the pull_request workflow runs from the merge commit, which a conflicting branch does not get. When the file is missing at HEAD and present on origin/<base>, give update-branch (merge the base, as for a branch behind it) instead of stop-merge-setup; the other three items read the repository's settings and stay blocking. With a deliver-check test.

## Assumptions

- Classification: domain=process type=bug flags=[] (strict not needed: one function and one step, no new contract
  field a consumer reads other than `atBase`).
- Script `devkit-lite`, reason `small`.
- `mergeSetup` in `plugins/openspec/hooks/merge-setup.mjs` returns a new field `atBase: true` when the only missing
  fact is `.github/workflows/devkit-reviews.yml` at HEAD and `git cat-file -e origin/<defaultBranch>:<WORKFLOW_PATH>`
  succeeds (no fetch). Otherwise `atBase` is absent. `missing` and `ok` are unchanged: `ok` stays false.
- No `origin/<defaultBranch>` locally, or the file absent there: `atBase` is absent and the stop stays.
- `plugins/openspec/hooks/deliver-check.mjs`, at its two `stop-merge-setup` sites (the archive phase and the change
  phase), gives `update-branch` (`{ number: <pr number> }`) instead of the stop when `state.setup.atBase` is true and
  a pull request is open. With no open pull request the stop stays, and its text says the branch must merge
  `origin/<base>`. The existing `update-branch` step (`deliver-check.mjs` line ~3326) needs a pull request, so no
  step for a branch behind its base before a PR exists is reused.
- `deliver-check.mjs` and `merge-setup.mjs` are two of the three files consumer CI downloads alone: no new import
  outside `guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`.
- Tests that pin `mergeSetup`'s output or the `stop-merge-setup` step by field (`missing`, `ok`, `defaultBranch`,
  `setup`) are searched by field name before readiness and listed in the plan.

## Acceptance criteria

- AC-1: `workflow-only-at-base-updates`: with an open PR, the workflow missing at HEAD, present on
  `origin/<default>` and the three other facts met, `nextStep` is `update-branch` with the PR number.
- AC-2: `other-fact-keeps-stop`: with the workflow missing at HEAD and at the base but also another fact missing
  (or the workflow present at the base and another fact missing), `nextStep` is `stop-merge-setup`.
- AC-3: `no-base-ref-keeps-stop`: with no `origin/<default>` locally, or the file absent there, the step stays
  `stop-merge-setup`.
- AC-4: `no-pr-keeps-stop`: with the workflow only at the base and no open PR, the step is `stop-merge-setup` and its
  text says the branch must merge `origin/<base>`.
- AC-5: `at-base-field`: `mergeSetup` returns `atBase: true` only in the case of AC-1 and never changes `ok` or
  `missing`.
- AC-6: `both-phases`: the change phase and the archive phase give the same answer in the case of AC-1.
- AC-7: `consumer-files-alone`: no import outside the three consumer files is added.

## Out of scope

- Reading the workflow file from the base as proof that the branch is set up.
- The other three facts (auto-merge, merge method, the required check): they stay blocking.
- Any change to `update-branch`'s execution (`gh pr update-branch`, then `git pull --ff-only`).

## Questions asked

Answered by the coordinator session on the owner's standing delegation (2026-12-06); drafted and answered
before triage, so no triage ran.
1. [scope] `update-branch` only when the workflow is the single missing fact? → yes, one test per side.
2. [edges] No open PR? → stays `stop-merge-setup`, message says the branch must merge `origin/<base>`.
3. [end effect] How is "present at the base" read? → `atBase: true` on `mergeSetup`'s result; no local
   `origin/<base>` stays blocking, with its test.
