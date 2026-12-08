<!-- devkit-stage proposal result=passed attempt=1 commit=2b166980e5f74133dcfe85c673e39508f0c0db08 -->
# Proposal

Change: `refused-commit-auto-merge-on` · Date: 2026-12-07 · Owner: the owner · PRD / tech spec: n/a
(sources: `requirements.md`, `design.md`, `release.md`, `specs/change-delivery/spec.md`,
`specs/change-coordination/spec.md`; ADR 0048, ADR 0055). Script: `devkit-lite`. Plan base: the branch
at `2b166980` (`origin/main` at `9d6ed0cc`, train 88). Roadmap line: `refused-commit-auto-merge-on` of
`openspec/roadmaps/train.md`.

## Why

ADR 0048 made the delivery checker hold `blocked` (`why: refused-commit`) while a commit the commit
agent refused is unpushed on the branch it judges, ahead of every other row, `disable-auto-merge`
included. It declared a known limit: an auto-merge already enabled on the pull request stays on, so
GitHub can still merge that pull request while the loop is held. The hold must turn that auto-merge
off.

## What Changes

- `nextStep` in `plugins/openspec/hooks/deliver-check.mjs`, row R0: while `state.refused` is not
  empty and the pull request the checker judges (the change's `state.pr`, or the archive's
  `state.archive.pr` once the change is merged) is `OPEN` with `autoMerge === true`, the step is the
  existing `disable-auto-merge`, with that pull request's `number` and the hold's `why`
  `refused-commit`, `sha` and `refused`, and a reason naming the refused commit. Otherwise R0 answers
  `blocked` exactly as today. No new step name; `refusedCommits` and `state.refused` stay the only
  marker reader. A pull request that is not open, or whose `autoMerge` the checker did not read
  (`undefined`), gives `blocked`.
- `buildPart` in `plugins/openspec/hooks/change-loop.mjs`: a delivery row whose step is
  `disable-auto-merge` with `why` `refused-commit` is not passed over for a test stage: the loop hands
  it to the session through the existing `disable-auto-merge` row (`session('delivery')`), as every
  other `disable-auto-merge`. A refused `blocked` row ends the run as today.
- `plugins/openspec/skills/ship-change/SKILL.md`, the `disable-auto-merge` row, and
  `docs/openspec-flow.md` (the `**Attribution.**` paragraph, the merge-mode `**Steps**` bullet and one
  Troubleshooting row) name the new cause.
- ADR 0048: its second "Negative (known limit)" consequence becomes a mitigated one, with an
  `Amended by` header line and a dated Note on decision 2. **Provisional: pending the owner's own
  word**, on its own task line (task 2.1), apart from the code.

Non-goals: rewriting, amending, pushing or deleting the refused commit or its marker; any new step
name or second marker reader; reading `autoMergeRequest` where the checker does not read it today (a
change's pull request in `pr` mode without a train); turning auto-merge back on (the loop's existing
`enable-auto-merge` row does that in `merge` mode once the hold is lifted and the contract is 8/8,
except a delivery train's change pull request, whose auto-merge stays off).

## Acceptance criteria

- AC-1 `disable-when-held`: With a held refused commit and an open change pull request with auto-merge on, `nextStep` returns `disable-auto-merge` with that pull request's number.
- AC-2 `blocked-when-off`: With the same refused commit and auto-merge off (or no pull request), `nextStep` returns `blocked` with `why: refused-commit`, as before.
- AC-3 `archive-pr`: The same holds for an archive pull request.
- AC-4 `no-pr-no-step`: A pull request that is not open, or one whose auto-merge state is unreadable, does not produce `disable-auto-merge`.
- AC-5 `next-carries-it`: The loop's `next` reports the `disable-auto-merge` step in that state and carries it out as it does for the other reasons.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "A commit the commit agent refused holds the delivery checker"
  gains the auto-merge step ahead of the hold (`specs/change-delivery/spec.md`).
- `change-coordination`: one added requirement, the loop carries that step ahead of its build part
  (`specs/change-coordination/spec.md`).

## Impact

- `plugins/openspec` (devkit-openspec): `hooks/deliver-check.mjs` (R0 of `nextStep`),
  `hooks/change-loop.mjs` (`buildPart`), `skills/ship-change/SKILL.md` (one row). Patch release
  (`release.md`).
- `plugins/core`, `plugins/compozy`, `plugins/panel`: no file. The CompozyOS driver reads the same
  `change-loop next` action and its coordinator seat runs the `ship-change` row of that name
  (`.compozy/agents/change-coordinator/AGENT.md`, step 3), so it needs no edit.
- Consumer CI: `deliver-check.mjs` gains no import (push-after-refused-commit T11 keeps it so).
- Docs: `docs/openspec-flow.md`, `docs/adr/0048-push-after-refused-commit.md` (provisional).
- Tests: `plugins/openspec/hooks/refused-commit.test.mjs`, `plugins/openspec/hooks/change-loop-next.test.mjs`;
  no new test file, so `scripts/test-map.json` is not edited (both files are already in the map's
  `direct` entries of `deliver-check.mjs` and `change-loop.mjs`).

## Dependencies

- `push-after-refused-commit` (archived) and `refused-marker-unwritable` (delivered in 0.74.5, its
  folder still active): R0, `refusedCommits` and the two marker folders exist on `origin/main`.
- The `change-delivery` delta copies the requirement text of `refused-marker-unwritable`'s delta (not
  yet synced to `openspec/specs/`), so that change's archive goes first (design D-7).

## Exit criteria

- Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green.
- Phase 2 (evidence) gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py`
  green, after the loop's merge of the base if one is due.
- `openspec validate refused-commit-auto-merge-on --type change --strict` and `claude plugin validate .` pass.

## Decisions cited

- ADR 0048 (`docs/adr/0048-push-after-refused-commit.md`), decisions 2 and 4, and its second
  "Negative (known limit)" consequence, which this change mitigates.
- ADR 0055 (`docs/adr/0055-refused-marker-unwritable.md`), decision 3 (the loop reads both folders as
  one set of facts; the hold unchanged).
- ADR 0002 (`docs/adr/0002-merge-without-the-owner-opt-in.md`), Decision: auto-merge is disabled as
  soon as the contract drops below 8/8; ADR 0003 (`docs/adr/0003-auto-merge-the-archive-pr.md`),
  Decision: the archive PR's auto-merge is disabled when a condition stops holding.
- ADR 0022 (`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`), decision 10: auto-merge is
  never enabled on a boarded change's own pull request.
- ADR 0017 (`docs/adr/0017-a-change-state-is-derived-in-one-place.md`), decision 1: the step is derived
  on every read; nothing is stored.

## Open decisions inherited

- The ADR 0048 edit needs the owner's own word (as `Aceito a ADR e as edições na 0048` for
  refused-marker-unwritable); task 2.1 waits for it, the code does not.
