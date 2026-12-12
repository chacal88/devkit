# Release note

packs:
- devkit-openspec: patch

## A test keeps the removed conductor out of the flow page and the delivery scripts' comments

- **devkit-openspec**: the comment above `planApprovalReason` in `deliver-check.mjs` no longer names the removed
  conductor as a reader of its reason. No behaviour changes.
- Repository: `plugins/openspec/hooks/removed-reader-prose.test.mjs` fails when `docs/openspec-flow.md` or a comment
  of `deliver-check.mjs`, `release-merge.mjs` or `delivery-row.mjs` holds "the conductor's" or "conductor reads", a
  wrapped phrase included, and passes on the roadmap conductor of ADR 0044 ("the conductor's tick", "roadmap
  conductor reads"). `scripts/test-map.json` selects it when any of those four files changes, and the hub pin of
  `test-suite.test.mjs` lists it.
