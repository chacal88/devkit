<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Two defects of the delivery checks, both on what the train and the delivery check accept.
>
> 1. Roadmap line `deliver-check-train-head-sha` of `openspec/roadmaps/coordinator.md`: `plugins/openspec/hooks/deliver-check.mjs` accepts a passing `train head` row of `evidence.md` without comparing the `head` its proof file names to the branch's product files, so a row that predates a product commit passes. Make the check read the proof's `head` and refuse a row whose head is older than the last commit that changed a product file.
>
> 2. Found 2026-12-21, no roadmap line: `boardedSet` in `plugins/openspec/hooks/train-loop.mjs` recognises an archive pull request only on a branch `chore/archive-<id>`, while `archiveHeads` and `isArchiveHead` in `plugins/openspec/hooks/deliver-check.mjs` also accept `archive-<id>`. An archive PR opened from `archive-<id>` passed the delivery check and was invisible to the train (PR 715 had to be reopened as PR 716). Make the two agree through one shared helper (search before writing a second copy) and keep whatever name the archive step itself creates working.
>
> Plan rules: one test per condition of every new guard, negatives included; before the plan goes for approval list the existing tests that pin the rules changed (search by field and key names and through the helpers that read them); a new or moved test file edits scripts/test-map.json in the same commit; state the gate's selection from scripts/test-map.json. In the archive commit tick the roadmap line and note defect 2 in the retro as delivered by this change.

## Assumptions

- The head a passing `train head` row names is the `branch` sha of its last cell, `(base <baseSha>, branch <branchHead>)`, which `proof/train-head.txt` carries as its `branchHead:` line (the row is copied from it by the verifier). Stated by the coordinator's brief; the owner was not asked this point by itself.
- A row is stale when the last commit of the branch head that changed a file outside `openspec/` is not an ancestor of that sha, or the sha does not resolve. A stale passing row counts as missing, so the loop's `verify` step runs the train head again.
- A passing row that records no `(base ..., branch ...)` shas (older rows, `pass: ok`) is accepted as before: it names no head to compare.
- The archive PR branch the archive step creates is `chore/archive-<id>`; `archive-<id>` stays accepted. The train takes the id of an archive head from one helper owned by `deliver-check.mjs`, next to `archiveHeads` and `isArchiveHead`.

## Acceptance criteria

- AC-1 `stale-pass-row-refused`: with the train head needed, a `pass` row whose recorded branch sha is older than the last commit that changed a file outside `openspec/` makes item 1 open (no passing simulated train head row) and `next` hands `verify`.
- AC-2 `fresh-pass-row-accepted`: a `pass` row whose recorded branch sha holds the last such commit, or a branch that changed only under `openspec/` since it, stays met; a `pass` row with no recorded shas stays met; an unresolvable sha is refused.
- AC-3 `train-sees-archive-dash-heads`: `boardedSet` boards an archive PR opened from `archive-<id>` as it does one from `chore/archive-<id>`, through one shared helper; `chore/archive-<id>` still works.
- AC-4 `docs-say-it`: `docs/openspec-flow.md` states both rules.

## Out of scope

- Reading `proof/train-head.txt` itself in the check (the row carries its sha).
- Failing rows (`mergedSince`, `openspecOnlySince` keep their rules).
- Any other archive-head reader (status line, guard, change-loop).
