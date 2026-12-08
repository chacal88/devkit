<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Roadmap line `boarded-pr-body-ids-nits` of `openspec/roadmaps/train.md`: guard `next.missing` with `|| []` in `boardedSet` of `train-loop.mjs`, and pin the archive pull request case at `edit-pr-body` in `delivery-train-next.test.mjs`.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The only product edit is the `edit-pr-body` branch of `boardedSet` in `plugins/openspec/hooks/train-loop.mjs`: `next.missing.join(', ')` becomes `(next.missing || []).join(', ')`, the guard `deliver-check.mjs` already uses for the same field. No other line of `train-loop.mjs` changes (a sibling change edits its record functions). Source: roadmap line, task brief.
- The only test file edited is `plugins/openspec/hooks/delivery-train-next.test.mjs`, one test per nit. Source: roadmap line.
- No behaviour changes for a step that carries `missing`: the skipped reason text stays `its next step is edit-pr-body: its body is missing <items>`. Source: existing test `boarded-pr-body-ac-ids T1`.
- No spec delta: no requirement of `openspec/specs/` changes. Source: the line states two nits, no new behaviour.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: a pull request whose next step is `edit-pr-body` with no `missing` field is listed in `boardedSet`'s `skipped` with the reason `its next step is edit-pr-body: its body is missing ` and does not throw; red when the `|| []` guard is removed.
- AC-2: an archive pull request (`chore/archive-<id>`) whose body names neither an acceptance criterion id nor the `evidence.md` link never reaches `edit-pr-body`: it is in `boardedSet`'s `boarded` and not in its `skipped`, beside a change pull request whose body gap is in `skipped`, because the delivery check never judges an archive's body (item 8 of the archive's state is met with no missing item and its next step is `boarded`); red when an archive's body is judged, in `boardedSet` or in the archive's state.

## Out of scope

- Any other function of `train-loop.mjs`, any change to `deliver-check.mjs`, any new rule for archive bodies.

**Answered by triage:**
1. [scope] Which files change? -> `boardedSet` in `train-loop.mjs` and `delivery-train-next.test.mjs` only (source: `openspec/roadmaps/train.md` line `boarded-pr-body-ids-nits`).

**Questions asked:**
1. [scope] Confirm AC-1, AC-2 and the scope -> confirmed by the coordinator; the plan settles whether an archive pull request reaches `edit-pr-body` in the fixture, and if not, AC-2 pins the archive pull request staying out of `skipped`, with the reason.
2. [scope] Does an archive pull request reach `edit-pr-body`? -> No (settled by the plan from the code): `collectState` (`deliver-check.mjs`) takes its post-merge branch for an archived folder and sets item 8 met with `missing: []`, `nextStep` hands the state to `archiveNext` before its `edit-pr-body` row, `archiveNext` has no `edit-pr-body` step, and `archivePrList` does not even read the body. AC-2 was reworded under answer 1 to pin that instead; the delivery-train spec's requirement already speaks of a change pull request only.
