# Release note

packs:
- devkit-openspec: patch
- devkit-compozy: patch

## Approval words refused over 200 characters, the review limit kept across a fix, and two plan and proof checks

- **devkit-openspec**: `change-loop.mjs record-approval` refuses the owner's words when they hold more than 200
  characters, naming the limit and the length, and writes nothing; before, it cut them at 200 without a word. After a
  fix committed past a failed last review round, the loop now waits at the review's deadlock for the owner's word
  instead of starting a new round 1, so `declare review-round` records it as one more round. The gate proof of the
  CompozyOS driver drops a line naming the home folder followed by dots or inside a `file://<host>/` URL, and writes
  the repository root before a sentence's period as `.`.
- **devkit-compozy**: the plan approval request of the `devkit-change` loop says the words hold at most 200
  characters.
- Repository: a test of `specs-strict.test.mjs`, selected by every change's own gate, fails when a requirement a
  change's delta modifies would break the strict validation once applied to the canonical spec.
