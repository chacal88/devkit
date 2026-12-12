# Release note

packs:
- devkit-openspec: patch

## The unused reader of the roadmaps at a revision is gone

- **devkit-openspec**: `guard.mjs` no longer exports `listRoadmapsAt`, which read the roadmaps at a git revision and
  had no caller since the old coordination was removed; its three tests leave `roadmap-named.test.mjs`. No behaviour
  changes: `listRoadmaps` and `readRoadmap` read the roadmaps as before.
