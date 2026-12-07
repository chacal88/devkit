# Release note

packs:
- devkit-openspec: minor

## the short script asks your plan approval, and product code stays closed until you give it

- **devkit-openspec**: a `devkit-lite` change opened from this release on follows flow version 3, which
  has an `approval` stage after `tasks`: once the plan is written, `change-loop.mjs next` ends
  `waiting-for-owner` and hands no implementer, the guard refuses product code to the main session and
  to every agent until `approval.md` says `- Status: APPROVED`, and `deliver-check` answers
  `stop-plan-approval`. The approval records the plan's digest (`- Plan:`) and, with a release note,
  its hash, with no `- Readiness:` line; `change-loop.mjs record-approval`, the CompozyOS driver and a
  roadmap run record it by the same paths as the full script's. An edit of a plan file or of
  `release.md` after the approval, before or after the work started, asks for it again; a ticked task
  or the evidence does not. A change open on flow version 1 or 2 is asked nothing new and keeps its
  code open (ADR [lite-plan-approval], amending ADR 0016).
