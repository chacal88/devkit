# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch
- devkit-openspec: patch

## Every spec selects the strict validation, and the planner writes rules, made folders and real paths

- **devkit-core**: the `change-planner` agent's `TMPDIR` sentence now says the task creates the folder
  (`mkdir -p <folder>`) before the command, and that a folder's real path is what counts: on macOS `/tmp`
  and `/var/tmp` resolve under `/private`, so no folder under `/var/tmp` there fits a limit of 11 bytes. A new
  bullet asks for a predicate as a rule in words with its test rows, odd inputs included, never as a code
  block for the implementer to copy.
- **devkit-compozy**: the generated `change-planner` seat carries the agent's new text.
- **devkit-openspec**: the `verify` row of the `ship-change` skill tells the evidence writer, when the Write
  tool refuses `evidence.md`, to write the same file through one quoted heredoc to the same path in the
  change's worktree, never to another folder. A session isolated in another worktree no longer leaves the
  evidence elsewhere.
- Repository: `scripts/test-map.json` maps the whole `openspec/specs/` folder to
  `plugins/openspec/hooks/specs-strict.test.mjs`, so a new or edited spec selects the strict validation, and
  the `ship-change` skill's key lists the 12 tests that read the skill and were missing. Tests in
  `test-map-skills.test.mjs` and `test-map-documents.test.mjs` fail when a spec or a reader of the skill is
  left out. `CONTRIBUTING.md` says no folder under `/tmp` or `/var/tmp` fits the nested run root on macOS,
  and `openspec/config.yaml` asks plans to name edits by function, message key or test name, never by line
  number.
