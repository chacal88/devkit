# Release note

packs:
- devkit-openspec: minor
- devkit-core: patch

## the delivery's links and criteria follow the change

- **devkit-openspec**: the numbering of an unnumbered ADR, on the train's join and on
  `assign-release`, also rewrites that record's citations in the change's own folder
  (`openspec/changes/<id>/`), except its `release.md` and the `- ADR:` lines of its `decisions.md`;
  another change's folder and the archive keep theirs. The plan digest and the readiness hash of the
  approval read the change's own numbers back as their slugs, and the train's own-commit rule accepts
  the rewrite in a boarded change's folder, so the approval, the readiness, the evidence and the
  reviews stay current. The `archive` step names a new script, `hooks/archive-links.mjs`, which the
  `archive` row of `ship-change` runs after `openspec archive`: it adds one `../` to each relative link
  of the moved folder that left it and no longer resolves. `deliver-check` reads acceptance-criterion
  ids only from the list items of the "Acceptance criteria" section, so a test name quoted inside a
  criterion asks for no proof row. `/devkit status` lists an open change of a named roadmap in the
  block of its state, its row naming the roadmap. Record: `ADR [round-29-link-and-criteria-fixes]`.
- **devkit-core**: the requirements-grill skill says how `deliver-check` reads a criterion's id.
- Repository: `openspec/config.yaml` lists the new record; `docs/openspec-flow.md` documents the
  four rules.
