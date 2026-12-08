# Release note

packs:
- devkit-openspec: patch

## the plan approval and the readiness keep a plan whose only change is the numbering of a quoted record

- **devkit-openspec**: the plan approval (its plan digest and its readiness hash) and the check that
  a failed readiness was fixed by a plan revision read a plan file that changed since the approval,
  or since the readiness's own commit, only by the numbering of the change's own records, line by
  line, as the text it had then, also when the file already quoted the number the record took next
  to `ADR [<slug>]`. The owner is not asked again and the readiness is not sent back after
  `assign-release` or the train's join numbers such a plan. A changed line that is not the rewrite
  of the line before, a line added or removed, or a changed `- ADR:` line still reads as a plan
  edit. With no record numbered, and for an approval not committed as it is on disk, the digests
  are read as before. The values the approval records and the next step carries are unchanged.
