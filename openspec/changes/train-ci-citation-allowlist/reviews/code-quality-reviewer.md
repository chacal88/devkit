Verdict: rejected
Commit: a395875b11bdb865c43b6e80555a447167a3f274

## Quality review — train-ci-citation-allowlist (round 1)

### Findings

- [blocking] openspec/changes/train-ci-citation-allowlist/design.md (Non-Goals, second bullet, and Risks); plugins/openspec/hooks/deliver-check.mjs recordsNumbered / joinCitationEdit — The claim that a record numbered by the base or by an earlier join of the train needs no place in the new rule is false when one file also needs it: reproduced over two commits through trainOwnAccepts, docs/x.md holding `ADR 0002` before, with `ADR [alpha]` (numbered by this commit) and `ADR [beta]` (already 0001) both rewritten as release-merge.mjs rewrites them, is `refused` (release-edit fails on the quoted own number, join-citations does not apply beta), while the same file without the beta line is accepted by join-citations and without the quoted number by release-edit; an earlier join's record is also `a record the train numbered` in confirmed assumption 2 of requirements.md, so such a train still blocks. - fix: for files outside openspec/changes/, let citationLinesNumbered also apply the rewrite of records already numbered at `before` (still requiring a record this commit numbered), with a test of the mixed file and the spec, design and docs sentences following; or, if the limit is kept, replace the false claim in design.md with it and record the owner's acceptance.
- [important] plugins/openspec/hooks/deliver-check.mjs citationLinesNumbered rule 1, with joinCitationEdit — The renamed ADR record itself still blocks the train when it already quoted its number: reproduced, `docs/adr/alpha.md` holding `A train failed quoting ADR 0001.` renamed by the join to `docs/adr/0001-alpha.md` with only the heading citation rewritten is `refused` (release-edit masks the old literal only on the new side; join-citations rejects a path absent at `before`), although the proposal's Why names any file the join rewrites that already quoted the number, and no test or non-goal names this case. - fix: for a record this commit numbered, compare the text of `<dir>/<slug>.md` at `before` with `<dir>/<NNNN>-<slug>.md` at `after` through the same line rule and add that test, or state the exclusion in proposal.md, the spec delta and docs/openspec-flow.md.
- [praise] plugins/openspec/hooks/deliver-check.mjs trainOwnAccepts / trainCommitOutside — What a train commit may change is one ordered list that trainCheck, the refusal message, the tests and the train 32 replay all run, with the five earlier items kept in order and the new one reached only after they refuse.
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs (D-2 rule and selection tests) — Each guard of the line rule and each record-selection condition has its own negative case beside an accepting control, and rewriteCitations was moved, not copied, with an identity test across the two modules.

### Acceptance and gates

- AC-3 re-run here: `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` prints 21 changed paths, `new rule refuses: nothing`, `base rule refuses: openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt`, as the committed output does.
- AC-1, AC-2 and AC-4 have real `--ci` output in `proof/verify-train-runs.txt`. AC-5: the flow page states the line rule and `git diff --stat` of the review range over `docs/adr` prints nothing.
- The suites were not run again; the gate outputs read 22 files / 1834 pass and 60 files / 4193 pass. The red run lists the new tests failing before the code.

### Reproduction of F1 and F2

A scratch script outside the tree built two-commit repositories and asked every item of `trainOwnAccepts` (changes: `alpha`):

```text
case 1: file quoted own number; join also rewrites a base-numbered foreign slug
   docs/x.md refused
control 1b: without the foreign line
   docs/x.md join-citations
control 1c: without the quoted own number
   docs/x.md release-edit
case 2: the renamed record itself quoted its number
   docs/adr/0001-alpha.md refused
   docs/adr/alpha.md release-edit
```

Both cases fail closed: neither lets an unwanted edit through.

### Summary
- 2 findings (1 blocking, 1 important, 0 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
