<!-- devkit-stage requirements result=passed attempt=1 commit=9e99a947b70eab2eddefddb918cc84057861ccf3 -->
# Requirements

## Request

> list-roadmaps-at-unused (after: coordination-cleanup) — follow-up of coordination-cleanup (2026-12-06): `guard.mjs#listRoadmapsAt` has no reader in production after the removal of the old coordination; remove it with its tests, or name the reader that needs it.

Classification: domain=product type=feature flags=[] (from the files; no owner question left)

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- No reader needs the function, so the change removes `listRoadmapsAt` from `plugins/openspec/hooks/guard.mjs` (with its comment line) rather than naming a reader.
- Its three tests (`D-1 listRoadmapsAt ...`) and their invariant comment leave `plugins/openspec/hooks/roadmap-named.test.mjs`; no other test changes.
- `roadmapsFrom`, `roadmapFileName`, `ROADMAPS_DIR`, `DEFAULT_ROADMAP_FILE` and `gitRead` stay: they have other callers.
- No test or script file is added, moved or removed, so `scripts/test-map.json` is not edited.
- The release goes in `openspec/changes/list-roadmaps-at-unused/release.md` (pack openspec); no version, changelog or catalog line is edited. No spec delta and no ADR.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `listRoadmapsAt-gone` — `git grep -n listRoadmapsAt -- plugins scripts` prints nothing.
- AC-2: `roadmap-readers-unchanged` — no behaviour changes: the tests of `plugins/openspec/hooks/roadmap-named.test.mjs` that remain pass, `listRoadmaps` and `readRoadmap` included.

## Out of scope

- Any other unused export, the other readers of the roadmaps, and `openspec/changes/archive/`.

### Answered by triage

1. [scope] Does any code or written decision still need `listRoadmapsAt`? → No: only its definition, its three tests and the roadmap line name it; no ADR, spec or open change names a future reader. (source: `openspec/roadmaps/coordinator.md:42`)
2. [end effect] Does a spec or document require reading the roadmaps at a revision? → No spec delta or document edit follows; the slice contract reads `openspec/roadmap.md` through its own `git show`. (source: `plugins/openspec/hooks/guard.mjs:478`)
3. [edges] Which helpers become unused? → None; only the two comments go with the removed code. (source: `plugins/openspec/hooks/guard.mjs:2198`)
4. [project rules] Which release, test-map and record obligations apply? → A `release.md` note; no version or catalog edit, no test-map edit, no ADR. (source: `CONTRIBUTING.md:84`)
