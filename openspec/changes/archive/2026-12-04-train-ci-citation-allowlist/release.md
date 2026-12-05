# Release note

packs:
- devkit-openspec: patch

## the train check accepts a join's citation rewrite line by line

- **devkit-openspec**: a delivery train's `devkit-reviews` check accepts a file the join rewrote when
  every changed line is the line before with the unnumbered citation of an ADR that join numbered
  turned into its number, even where the file already quoted that number (train 32 failed on two such
  files). Outside `openspec/changes/` such a line may also turn the citation of an ADR numbered
  earlier into its number, as the join does, and the renamed record itself is judged the same way,
  its text before the rename against its text after. A number turned back, a number where no citation
  was and any other edit of the line still fail, naming the commit and the path. The refusal now also
  says that the citations of an ADR numbered at the join are allowed. What a train's own commit may
  change is one list in `deliver-check.mjs`, and the join's citation rewrite and its choice of a
  landed record's number live there too, still importable from `release-merge.mjs`; what the join
  writes and how a change's own records go stale do not change.
- Repository: `docs/openspec-flow.md` states the rule.
