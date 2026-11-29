<!-- devkit-stage proposal result=passed attempt=1 commit=b0f3a71888e94516a1a52e767a7a9f5e2f9504da -->
# Proposal

Change: `readiness-after-plan-fix` · Date: 2026-11-28 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(sources: `requirements.md`; the Workflow follow-up of `openspec/changes/helper-conductor/tasks.md` on
`origin/helper-conductor`; `release.md`). Script: `devkit-lite`. Plan base: `b0f3a71`.

## Why

Once a task of `tasks.md` is ticked, a plan readiness that ran again and `failed` is never counted as
fixed: the before-start rule (a plan file newer than `readiness.md`) is skipped after the start, and
the after-start `plan-revised` rule of `artifactState` (`plugins/openspec/hooks/flow-check.mjs:570-574`)
needs `approvalOk`, which a failed readiness breaks (its hash no longer matches the approval). So
`change-loop.mjs next` hands the planner `fix-after-failure` on every call and never the readiness
again; fast-suite and helper-conductor both had to dispatch the readiness reviewer by hand on
2026-11-28. ADR 0032 decision 7 says a plan revised after the start goes back to its gates; this path
leaves it stuck between them.

## What Changes

- `plugins/openspec/hooks/deliver-check.mjs` gains `planDigestAt(root, dir, rev)`, the plan digest of
  `planDigest` (proposal, design, tasks with every checkbox blanked, every `.md` under `specs/`)
  computed over the files as committed at `rev`, and `planRevisedSince(root, dir, file)`: true when
  `file` (the failed `readiness.md`) is committed as it is on disk and the plan digest at `HEAD`
  differs from the one at the last commit that changed `file`. `planDigest(dir)` keeps its output
  byte for byte (one shared digest body).
- `collectFlow` of `flow-check.mjs` gives the walk a lazy fact `planSinceFailure(file)`, on every live
  change whatever its script (not only a flow with an approval stage), false after the merge.
- `artifactState` gains one rule after the `plan-revised` rule: once the work has started (a task
  ticked), not after the merge, a `readiness` stage whose result is `failed` is fixed when
  `planSinceFailure` holds. The walk then offers `rerun-after-fix` on the readiness (the existing
  `raw.fixed` branch, `flow-check.mjs:709`), and `next` hands the readiness reviewer "readiness is out
  of date". The failures in a row and the ceiling are counted as today. No reason key, message or
  reply is added.
- Unchanged: the before-start mtime rule (`staleAfter`), the passed-readiness `plan-revised` rule
  (`approvalOk` and `planRevision().changed`), every other stage's failure path, and `planRevision`.
  Once the re-run readiness passes, a script with an approval stage asks the approval again through
  today's rules (`approval-stale` in the walk, `stop-plan-approval` in `deliver-check`).
- Tests first (red on the base), each in the existing file that owns its layer, and the roadmap line
  `## Round 30: loop fixes found in round 29` (`tasks.md`).

Non-goals (from `requirements.md`, Out of scope): the passed-readiness `plan-revised` rule; the
before-start mtime rule; any other stage's failure path (proposal, design, review); the fast-suite and
helper-conductor branches. Flagged, not widened: a release note is not a plan file of `planDigest`
(release-at-merge D-32), so after the start a failed readiness whose only fix is `release.md` stays on
the planner, as it does today; a follow-up can name it.

## Acceptance criteria

- AC-1: With a plan approved, a task ticked, the plan revised, the readiness re-run and `failed`, and then a commit that changes the plan digest, `flow-check` reports the readiness as fixed and `change-loop.mjs next` hands the readiness stage (`rerun-after-fix`), not the proposal stage. On `main` the same sequence hands the proposal stage (the red test).
- AC-2: In the AC-1 sequence, once the readiness that runs again is `passed`, the next step is `stop-plan-approval` (a script with an approval stage).
- AC-3: A failed readiness after the start with no commit that changes the plan digest since the failure (nothing changed, only a tick, or only an uncommitted plan edit) is not fixed: `next` keeps handing the planner, as today.
- AC-4: The rule holds with no `approval.md`, with an approval with no `- Plan:` line, and in a `devkit-lite` change with a readiness stage: a committed plan revision after a failed readiness hands the readiness again.
- AC-5: The existing behaviour stays: a passed readiness after the start goes stale with `plan-revised` only when the approval is current and the plan digest changed; before the start the mtime rule decides; every existing test of `flow-check.test.mjs` and `change-loop*.test.mjs` stays green.
- AC-6: `openspec/roadmap.md` holds `## Round 30: loop fixes found in round 29` with the line of `readiness-after-plan-fix`, and every line it held before is unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-stages`: the requirement "A plan revised after the work started goes back to its gates"
  gains scenarios for a readiness that failed after the start: a committed plan revision since the
  failure hands it again whatever the approval's state, then the approval is asked again; no committed
  revision, or a failure not yet committed, keeps the planner (`specs/change-stages/spec.md`).

## Impact

- `plugins/openspec/hooks/deliver-check.mjs`: two exported functions beside `planDigest`; `planDigest`
  refactored onto a shared body, same output.
- `plugins/openspec/hooks/flow-check.mjs`: one import, one lazy fact in `collectFlow`, one rule in
  `artifactState`.
- Tests: `plugins/openspec/hooks/flow-check.test.mjs` and
  `plugins/openspec/hooks/change-loop-declared.test.mjs` gain tests; no existing test is edited, no
  test file is added or moved, so `scripts/test-map.json` is not edited.
- `openspec/roadmap.md`: one round heading and one line appended after Round 29.
- Release: `devkit-openspec`, a patch (`release.md`). No skill, agent, doc, CompozyOS kit file or
  other pack is edited.
- Dependencies: none. Decisions cited: ADR 0010 (decision 3, the attempt ceilings the re-run still
  counts against), ADR 0032 (decision 7, a plan revised after the start goes back to its gates; its
  Note's "an approval with no `- Plan:` line never goes stale" stays true: this rule reads a readiness
  that already failed, never the approval), ADR 0034 (the release note), ADR 0036 (the own-files
  gate). No open decision is touched and no ADR is amended or added.

## Exit criteria

- `openspec validate readiness-after-plan-fix --type change --strict` passes.
- `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` exits 0.
- `claude plugin validate .` passes.
