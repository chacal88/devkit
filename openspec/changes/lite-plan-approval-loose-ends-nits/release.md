# Release note

packs:
- devkit-openspec: patch

## the plan approval's reader names its kind

- **devkit-openspec**: `changeApproval` (in `hooks/deliver-check.mjs`) returns the kind of its reading,
  `plan` for the short script's plan-digest approval and `readiness` otherwise, and `readsByPlan` reads
  that kind instead of the presence of a `plan` key, so a field added later to the readiness answer cannot
  change how the loop and the delivery checker read an approval. The checker's state and report keep their
  `approval` keys. New tests pin a flow that declares both a readiness and the short script's approval, and
  the refusal of `record-approval` when a full-script plan has no `readiness.md`.
