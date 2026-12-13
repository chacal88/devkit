# Release note

packs:
- devkit-openspec: patch

## a roadmap line that cannot be read is told in one sentence everywhere

- **devkit-openspec**: `/devkit status`, `status --board` (and so the roadmap panel) and a tick's `lines`
  now say of an open roadmap line whose change cannot be read here what a run already said: "x stopped:
  the change cannot be read (<error>). The changes after it wait." The message of its own the board and
  the tick used ("x cannot be read here (<error>): it stays blocked until it can be read") is gone. Which
  lines are blocked, claimed or started, and every exit code, are unchanged.
