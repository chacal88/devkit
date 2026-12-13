# Release note

packs:
- devkit-openspec: patch

## The roadmap texts describe the item sessions of ADR 0054

- **devkit-openspec**: the pack README, the `ship-change` skill's plan-approval and retro rows, and the
  refusals of the roadmap run's hand-off lock now describe a typed `/devkit roadmap` run as ADR 0054
  built it: one session per item, ordered by the run's session, which also records a delegated gate in
  its sweep; a tick and its scheduled task are named only for a run an earlier release left. The
  devkit skill names the title line `# Request: <one line>` among the headings of a gate request's
  draft, so a first `request` call no longer exits 3 `missing-heading` for want of it. No behaviour,
  message key or exit code changes.
