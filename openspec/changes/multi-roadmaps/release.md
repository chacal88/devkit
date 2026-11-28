# Release note

packs:
- devkit-openspec: minor

## a repository holds several named roadmaps, each run on its own

- **devkit-openspec**: a repository may hold named roadmaps, `openspec/roadmaps/<name>.md`, beside the
  default `openspec/roadmap.md`. `/devkit roadmap [<name>] [round <k>] [<n> | stop]` runs one roadmap,
  whole or one round, up to `<n>` changes at once, and stops only that roadmap's run; an unknown name or
  round label is answered with the ones that exist. Each named roadmap's run keeps its own bookkeeping
  file and lock (`roadmap-run-<name>.json`, `roadmap-run-<name>.lock`) beside the default's, with the same
  fields; runs of two roadmaps go on at once in two sessions and share the load limit and the places of
  each listed machine. The run line names the roadmap and the round, so the locks hold a session only on
  its own roadmap. `after:` may name `<roadmap>/<id>`; an unknown roadmap, an id it does not list, or an id
  on two roadmaps blocks the line with the reason. `/devkit status` lists every roadmap with its done and
  total counts before the board. The archive's `tick-roadmap` step ticks the line in the file that lists
  the change, and the archive and train file rules admit a named roadmap file. A repository without
  `openspec/roadmaps/` behaves as before. Record: `ADR [multi-roadmaps]`.
- Repository: `openspec/config.yaml` lists the new record; `docs/openspec-flow.md` documents named
  roadmaps.
