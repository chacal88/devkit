# Release note

packs:
- devkit-openspec: patch

## a roadmap tick fired with an empty folder field names the folder it runs in

- **devkit-openspec**: the tick's prompt hook (`hooks/tick-gate.mjs`) now counts an empty `cwd` in its
  payload as no `cwd`. When such a firing is refused for running outside its project, the line names the
  folder the hook runs in instead of naming no folder. Every other firing behaves as before.
- Repository: `plugins/openspec/hooks/tick-gate.test.mjs` also covers a refused firing of a project with
  no run file, ADR 0051 takes the heading `## Alternatives considered`, and the archived plan of
  `tick-firing-in-another-folder` says its record was accepted on 2026-12-06.
