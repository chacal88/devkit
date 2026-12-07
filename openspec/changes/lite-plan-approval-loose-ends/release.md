# Release note

packs:
- devkit-openspec: patch

## the short script's schema says flow version 3, and one helper reads every plan approval

- **devkit-openspec**: `schemas/devkit-lite/schema.yaml` declares `version: 3`, the version of its
  `flow.json`. The loop (`change-loop.mjs next`, `accept-decisions`, `record-approval`) and the delivery
  checker (`deliver-check`) read a change's plan approval through one helper, `changeApproval`, which
  reads a `devkit-lite` change on flow version 3 by its plan digest and any other by its readiness, as
  before; no behaviour changes. New tests pin that an approved short-script plan with a stale or missing
  `- Plan:` line keeps product code open in the guard (ADR 0052), and that the CompozyOS view asks the
  short script's approval, asks again when it is stale and hands the implementer once it is current.
