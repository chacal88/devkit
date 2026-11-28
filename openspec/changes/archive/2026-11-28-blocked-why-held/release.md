# Release note

packs:
- devkit-openspec: minor

## a run held by the coordinator ends blocked with its own reason

- **devkit-openspec**: the loop's blocked reasons gain `held`, with its text in English and in
  Brazilian Portuguese: the run waits for the coordinator's word before it opens or merges its pull
  request. A session declares it with `change-loop.mjs reply blocked --param id=<id> --param
  why=held`, which prints `devkit-end: <id> blocked`, so the stop hook lets the turn end and the stop
  no longer reads as a wait for a place (`no-place`). Where a roadmap run file records the hold, the
  change's state reads blocked with the reason `held` and its title keeps the blocked form
  `⛔ <stage icon> <id>`; a freed place does not wake it. No reply key, end state or stop-hook text
  is added.
- The `devkit` and `devkit-session` skills say how a session declares the hold and how the
  coordinator's word resumes it.
- Repository: `scripts/test-map.json` maps `plugins/openspec/skills/devkit-session/SKILL.md` to the
  tests that read it.
