# Release note

packs:
- devkit-openspec: patch

## a roadmap line with an unreadable after: entry is blocked, and the state command reads each run file once

- **devkit-openspec**: a roadmap line whose `after:` list holds an entry that is neither a bare id nor
  `<roadmap>/<id>` (such as `Alpha/x`) no longer loses that dependency silently: the roadmap run shows
  the line blocked, naming the entry, says so once and never starts it, as it already does for an
  unknown roadmap or a missing id. A line whose entries are all well formed is read as before. The
  state command (`change-loop.mjs state`) reads each roadmap run file once per call instead of once
  per change it lists; the entries it prints do not change. The flow page's named-roadmaps paragraph
  names the new case.
- Repository: the D-13 and D-14 text tests of `guard.test.mjs` check file names, flags, keys and the
  order of entries instead of whole sentences, and the AC-14 test of `roadmap-named.test.mjs` builds
  the expected run file from `emptyRun()`.
