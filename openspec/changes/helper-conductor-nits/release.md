# Release note

packs:
- devkit-openspec: patch
- devkit-core: patch

## a test slot older than two hours is free, and a gate task written `gate:` is named

- **devkit-openspec**: the machine's test ledger (`roadmap-loop.mjs test-run`) frees a slot taken
  more than two hours ago even while a process with its process id is alive, so a process id the
  system gave again to another process no longer keeps a dead run's slot; a slot with no readable
  time is judged by its process, as before. The train's check for a departure at work reads the
  ledger the same way. An implementation re-hand that comes back unchanged with an open task written
  `gate:` (any case) now ends naming that task as a gate written in another form, as `Gate :` and
  `Gate (...)` already did; `Gate: ...` and words such as `Gatehouse` are read as before.
- Repository: the conductor's skill tests and the review round's skill text tests check commands,
  flags, file names and key words instead of whole sentences, and the `DEVKIT_TEST_CONCURRENCY`
  ceiling test reads the start and end order of its two probes instead of a deadline.
