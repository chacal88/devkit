# Release note

packs:
- devkit-openspec: patch

## a green check of the plan after a merge of the base travels with the branch

- **devkit-openspec**: after a merge of the base, a green `merge-check` is now recorded in the change
  folder, `openspec/changes/<id>/merge-check.json` (the merge's sha and `green`), and committed alone
  as `chore(openspec): merge check of <id>`, so the commit rides on the next push and every clone of the
  branch, another machine's or a scratch clone, reads it and is not asked the check again at the same
  head; a new merge of the base is checked again. `next` reads green only from that committed record:
  the record kept in the clone's git directory never skips the check. A red check and a check that cannot
  run behave as before and commit nothing; a record git refuses to commit ends the run blocked as a check
  that could not run, naming git's message. The record's commit leaves the evidence and every review
  verdict current.
- Repository: `docs/openspec-flow.md` and the pack's README say where each result lives; a note in
  ADR 0017 records the move of the green result; tests in `change-loop-post-merge.test.mjs`.
