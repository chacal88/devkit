# Release note

packs: []

## The canonical specs pass openspec validate --specs --strict

- Repository: the 44 requirements longer than 500 characters in 15 canonical specs (`change-coordination`,
  `change-delivery`, `change-stages`, `change-state`, `commit-attribution`, `compozy-driver`,
  `coordination-locks`, `delivery-train`, `devkit-panel`, `project-definition`, `project-setup`,
  `reviews-check`, `roadmap-conductor`, `roadmap-coordination`, `verdict-files`) are split into 135
  requirements that each state one behaviour, every scenario kept word for word, so
  `openspec validate --specs --strict` exits 0. A change whose delta names one of the 44 old headers
  must use the new ones. `plugins/openspec/hooks/specs-strict.test.mjs` runs the strict validation and
  fails on any warning, and `scripts/test-map.json` maps the 15 specs to it. No behaviour changes and no
  pack changes.
