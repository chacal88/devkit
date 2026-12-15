<!-- devkit-stage proposal result=passed attempt=1 commit=3c5b1227136277793c328d7922a816b25f0d36bd -->
# Proposal

Change: `release-merge-show-error` · Date: 2026-12-15 · Owner: the roadmap coordinator, as the owner's delegate ·
PRD / tech spec: n/a (sources: [requirements.md](requirements.md); the line `release-merge-show-error` of
`openspec/roadmaps/coordinator.md`; [release.md](release.md)). Script: `devkit-lite` (no `design.md`: the how is
in [tasks.md](tasks.md), H-1 to H-5). Plan base: the branch at `3c5b1227`, opened on `main` at `0935ed3a`
(train 151). No fetch was made for this plan.

## Why

The `show` helper of `plugins/openspec/hooks/release-merge.mjs` returns a file's text at a revision, or null when
the file is not there. It judges the `git show` result by its status alone. Over the 64 MiB read buffer, Node can
return status 0 with an `error` (`ENOBUFS`) and a cut `stdout`, and `show` then hands the cut text to its callers as
the file. The sibling reader `repoReader.file` of `deliver-check.mjs` was fixed for the same defect by
`citation-scan-oversized-file`, whose retro left this line open (that defect failed the pull request's Linux
check there).

## What Changes

- `plugins/openspec/hooks/release-merge.mjs`, `show`: a result that carries `error` is no file (null), whatever its
  status. A result of status 0 with no `error` is still the file's text, and a non-zero status is still null. The
  helper's comment says so. No other line of the file changes.
- `plugins/openspec/hooks/release-merge.test.mjs`: two new tests reach `show` through its exported caller
  `assignBlocking`, with the git runner injected through the seam of `guard.mjs` (`useGit`, ADR 0041). One pins the
  `error` branch, the other pins the two results that keep their meaning.
- No new file, so `scripts/test-map.json` is not edited. No other hook, no doc and no spec changes.

## Acceptance criteria

- AC-1: When the `git show` result has status 0 and an `error`, `show` returns null, so its callers see no file.
- AC-2: When the result has status 0 and no `error`, `show` still returns the text, and a non-zero status still returns null.
- AC-3: No other behaviour of `release-merge.mjs` changes.

## Non-goals

- The other `spawnGit` calls of `release-merge.mjs` (`mergeTexts`, `dirtyOutsideOpenspec` and `sh`) and any other
  hook file (requirements.md, Out of scope).
- Raising or removing the 64 MiB buffer.
- Exporting `show`: an exported caller reaches it (tasks.md, H-1).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The fix brings `show` back to its stated contract (file text, or null when there is no file to read), as
`repoReader.file` already reads. No requirement of `openspec/specs/` describes this helper's reading, and no
spec-level behaviour changes, so the change sets `skip_specs: true` in its `.openspec.yaml`.

## Impact

- `plugins/openspec/hooks/release-merge.mjs` (the devkit-openspec pack): the one helper `show`, read by the
  `--base`, `--assign` and `--merge` paths (`resolveVersions`, `mergeStages`, `pinPackVersion`, `assignBlocking`,
  `numberRelease` and `main`). For a file under the buffer nothing changes.
- `plugins/openspec/hooks/release-merge.test.mjs`: two tests added, one import of `guard.mjs` added. No existing test
  is edited (tasks.md, H-2).
- Release: a patch of `devkit-openspec` ([release.md](release.md)), versioned at the merge (ADR 0034).
- Other packs and surfaces: none.

## Dependencies

- `citation-scan-oversized-file` (archived on 2026-12-14): the precedent fix of `repoReader.file` and its
  injected-runner test `citation-scan-oversized-file AC-1 reader` in `release-note.test.mjs`, which this change
  follows.
- ADR 0041: the git seam (`spawnGit`, `useGit`) through which a test hands `show` a result.

## Exit criteria

- Phase gate: `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py`.
- Evidence gate: `node scripts/test-suite.mjs --own-files`, `python3 scripts/check.py` and
  `npx --no-install openspec validate release-merge-show-error --type change --strict`.

## Decisions cited

ADR 0034 (the release note, versions at the merge), ADR 0036 and ADR 0037 (the own-files gates and their direct
tier), ADR 0041 (the git seam and the tests' git), ADR 0052 (the short script's plan approval). No new ADR.

## Open decisions inherited

None.
