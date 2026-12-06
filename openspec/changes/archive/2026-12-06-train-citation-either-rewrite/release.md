# Release note

packs:
- devkit-openspec: patch

## the train check accepts a join that rewrites only the earlier ADRs it cites

- **devkit-openspec**: a delivery train's `devkit-reviews` check no longer refuses a file the join
  rewrote outside `openspec/changes/` when a line quotes the path of an ADR numbered earlier that the
  boarded change never cites as `ADR [<slug>]`. On each changed line, each ADR numbered before the join
  has both its citation forms turned into its number or both kept as written, beside the rewrite of
  the ADR the join numbered; a mixed line (one earlier ADR rewritten, another's path kept) passes, and
  the renamed record is judged the same way. An earlier ADR rewritten in one form only, a wrong number
  and any other edit still fail, naming the commit and the path; nothing the check accepted before is
  refused. The earlier ADRs are now read only when a line needs them, so a path in a
  change folder or a commit that numbers nothing no longer pays for them. Nothing changes inside the
  change folders or in what the join writes.
