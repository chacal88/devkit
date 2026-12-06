<!-- devkit-stage proposal result=passed attempt=1 commit=369eb1fe6cdd8253d5b38d4e57e496305c524d2a -->
# Proposal

Change: `train-pr-guard-several-changes` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech
spec: n/a (sources: [requirements.md](requirements.md), the roadmap line found while delivering
`push-after-refused-commit`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how
is in [tasks.md](tasks.md), H-1 to H-6). Plan base: the branch at `369eb1fe`, opened on `main` at
`0c9f6b57` (train 64); no fetch was made for this plan.

## Why

With no live train claim and outside a tick, the `gh pr create` hook judges a `train/<n>` pull request
by the change the checkout resolves (`plugins/openspec/hooks/guard.mjs`, lines 1819 to 1830). At the
root checkout of a clone whose `main` holds two active change folders, the loop's own `open-train-pr`
command is refused with `several active OpenSpec changes (...)`, while the same command passes in the
train's worktree, where the train's branch has archived them. So the verdict depends on the folder, and
the follow-up named by helper-conductor D-39 point 4 (a typed `/devkit train` refused with several
active change folders) is still open.

## What Changes

- In `guardBash`'s `gh pr create` loop, a head matching `^train/\d+$` with no live train claim and
  outside a tick is the train's own pull request, not a change's. It no longer falls through to the
  change rule (`changeAt` and `prViolation`). It passes only when the train's record exists: the branch
  `train/<n>` holds `openspec/trains/<n>.md`, read through git from the main checkout of the clone (the
  folder above `commonDirOf(root)`, whose refs every worktree shares). The existing reader
  `parseTrainRecord` of `plugins/openspec/hooks/deliver-check.mjs` reads it with no `error`, and the
  record's `n` equals the head's number. No second reader is written.
- Otherwise the hook refuses with a message of its own that names the missing or invalid record, never
  the several-changes message (four texts, fixed in tasks.md H-3).
- `guard.mjs` reaches `parseTrainRecord` through a dynamic `import('./deliver-check.mjs')` in that
  branch only, as its `ci` mode already does (`guard.mjs` lines 2203 to 2216). So the guard keeps no
  static import of a pack module (helper-conductor D-39 point 1), no ESM cycle is formed at load, and
  consumer CI keeps downloading the same three files (`guard.mjs`, `deliver-check.mjs`,
  `merge-setup.mjs`; `plugins/openspec/skills/devkit/templates/devkit-reviews.yml` lines 21 to 23).
  `guardBash` stays a plain function: only a command with a train head returns a promise, which the unawaited dispatch line leaves pending until the import and the read are done. If that import fails, the guard refuses (fails
  closed). The coordinator's fallback, a new module `train-record.mjs`, is not taken: guard and
  deliver-check would import a fourth file that consumer CI does not download (tasks.md H-2).
- Unchanged: a live claim held by this session with no agent role passes. A live claim of another
  session, an agent of the holder, or a tick without the claim is refused with the existing
  `the pull request of train/<n> is opened only by the tick's session ...` message. A head that is not
  `train/<n>` (`feat`, `train/x`) keeps the change rule, including the several-changes refusal.
- Narrower in one case: a `train/<n>` pull request with no live claim, outside a tick and with no
  active change used to pass with no record. It now needs the record too. Every train the loop pushes
  has one, because `push-train` is given only for a local train whose branch holds its record
  (`train-loop.mjs` lines 896 to 899, the `cat-file -e train/<n>:openspec/trains/<n>.md` check). A stage agent with no live claim and outside a tick is judged like a session, as today's
  no-claim rule never singled out a role.
- `docs/openspec-flow.md` states the new rule in its "The conductor" paragraph (line 310) and in the
  `gh pr create` row of the gate table (line 370).
- `release.md` releases `devkit-openspec` as a patch.

Non-goals: any change to how `train-loop.mjs` writes, pushes or opens a train or its record; the owner's
roadmap-line pull request on a branch named after no change (the other D-39 follow-up); the CI check
`devkit-reviews`, which already judges a `train/<n>` pull request by its record; any change to
`parseTrainRecord`.

## Acceptance criteria

- AC-1: with no live train claim, outside a tick, two active changes and a valid record for `train/<n>`, `gh pr create --head train/<n>` is let through.
- AC-2: the same command with no record, a record of another number, or a record `parseTrainRecord` reports an `error` for is refused with a message that names the missing or invalid record, not the several-changes one.
- AC-3: a head that is not `train/<n>` with several active changes is still refused with the several-changes message.
- AC-4: a train head with a live claim held by another session, or in a tick without the claim, is still refused as today.
- AC-5: a real run of the guard hook on the same input gives the same verdict at the root checkout and in the train's worktree.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `roadmap-conductor`: the requirement "The tick's session that holds the train's claim opens the
  train's pull request" drops its last sentence ("judged as before") and points to a new requirement,
  "A train's pull request outside a conducted train passes on its record", with the scenarios of
  AC-1 to AC-5.

## Impact

- Surfaces: `plugins/openspec` only. `plugins/openspec/hooks/guard.mjs` (the `gh pr create` loop of
  `guardBash`, one comment; the dispatch line is not edited) and `plugins/openspec/hooks/guard.test.mjs` (one test
  rewritten, new tests). `docs/openspec-flow.md` (two sentences). No skill, agent, schema, template or
  manifest is edited. `deliver-check.mjs` and `train-loop.mjs` are not edited.
- Tests: no test file is added or moved, so `scripts/test-map.json` is not edited. `guard.mjs`'s and
  `docs/openspec-flow.md`'s entries select the gate's files.
- Dependencies: none open. `push-after-refused-commit` is archived on `main` (`0c9f6b57`).
- Decisions cited: ADR 0044 decision 12 (the train's session drives the train's loop as
  `/devkit train` does) and helper-conductor D-39 (the train's pull request rule this change completes);
  ADR 0022 (the train and its record); ADR 0041 decisions 1 and 5 (git through the seam; the guard's git
  readings stay on real git); ADR 0034 (the release note); ADR 0036 and ADR 0037 (the selective gate).
  No decision changes, so no new ADR.
- Open decisions inherited: none.

Exit criteria: the gate of tasks.md (`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs
--own-files && python3 scripts/check.py`) green; `guard.test.mjs` green run alone; the real runs before
and after the edit saved under `proof/`; `openspec validate train-pr-guard-several-changes --type change
--strict` passes.
