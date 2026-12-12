# Release note

packs: []

## The unreadable-action test of roadmap-named runs on the fake git

- Repository: the test `round-29 AC-4 an alpha change whose action cannot be read stays under "Outside the
  roadmap" and the board still prints` of `plugins/openspec/hooks/roadmap-named.test.mjs` no longer calls
  `realGit(t)`: its fixture, a directory named `.openspec.yaml`, gives the same outcome on the fake git, so it
  runs on the fake by default and on real git with `DEVKIT_SUITE_GIT=real` (ADR 0041). Its name and
  assertions are unchanged. No hook's behaviour changes. No pack changes.
