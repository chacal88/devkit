Verdict: approved
Commit: 0724183e5299200550e06f1d28c47c3562f895ca

## Quality review — train-ci-citation-allowlist (round 2)

### Findings
- [blocking] openspec/changes/train-ci-citation-allowlist/design.md (Non-Goals, second bullet, and Risks); plugins/openspec/hooks/deliver-check.mjs recordsNumbered / joinCitationEdit — The claim that a record numbered earlier needs no place in the new rule is false when one file also quotes the new number: such a file, with both citations rewritten as the join rewrites them, was refused. - fix: apply the earlier records' rewrites outside openspec/changes/, with a test, and correct the claim. · fixed in e730de16
- [important] plugins/openspec/hooks/deliver-check.mjs citationLinesNumbered rule 1, with joinCitationEdit — The renamed ADR record itself still blocked the train when it already quoted its number, with no test or non-goal naming the case. - fix: compare the unnumbered text before with the numbered text after through the same line rule, with a test. · fixed in e730de16
- [praise] plugins/openspec/hooks/deliver-check.mjs trainOwnAccepts / trainCommitOutside — What a train commit may change is one ordered list that trainCheck, the refusal message, the tests and the train 32 replay all run, with the five earlier items kept in order and the new one reached only after they refuse.
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs (D-2 rule and selection tests) — Each guard of the line rule and each record-selection condition has its own negative case beside an accepting control, and rewriteCitations was moved, not copied, with an identity test across the two modules.
- [nit] plugins/openspec/hooks/deliver-check.mjs joinCitationEdit (landed) and citationLinesNumbered (applied) — landed holds every record numbered before the commit, while the join rewrites only the foreign slugs cited as ADR [slug], and a changed line must equal all of them applied: a file outside the change folders quoting ADR 0002, whose line 'See ADR [alpha], first drafted as docs/adr/beta.md.' the join turns into 'See ADR 0002, first drafted as docs/adr/beta.md.' (beta numbered earlier, never cited as ADR [beta]), is refused, although the phase-1 rule (no landed) accepts it and the delta's first requirement reads as a pass; it fails closed and needs three coincidences. - fix: accept a changed line that equals either the rewrite of records alone or of records plus landed, with that case as a test.
- [nit] plugins/openspec/hooks/deliver-check.mjs joinCitationEdit (construction of landed) — landed is built with one or two git ls-tree spawns per earlier record before knowing whether the commit numbered any record or the path is in a change folder, where it is unused; with 44 records one refused path in a commit that numbered nothing took 866 ms here. - fix: return false when records is empty, and build landed only when ownChangeOf(path, ctx.changes) is null.
- [nit] openspec/changes/train-ci-citation-allowlist/proposal.md header (the base-merge sentence) — The sentence lists docs/openspec-flow.md and scripts/test-map.json as the named files changed by 02f69625..51b66da9, but openspec/roadmaps/train.md, which the same header names, changed too (8 insertions, 2 deletions); readiness attempt 7 recorded it as low and it was left. - fix: add the file to the sentence if the plan is edited again.
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs (D-10 landed and renamed record tests); plugins/openspec/hooks/release-note.test.mjs (landedNumber identity) — The revised rule reuses the join's own landedNumber instead of a copy, with an identity test, and the renamed-record refusals (kept record, other ADR folder, outside the ADR folders, second number) each stand beside a legitimate numbering so only the named condition can refuse.

### Acceptance and gates

- Both round-1 reproductions rebuilt in a scratch script over two commits at HEAD: the mixed file (new number quoted, `ADR [alpha]` and `ADR [beta]` rewritten) is accepted by `join-citations`; the renamed record that quoted its number is accepted by `join-citations` and the deletion of its unnumbered path by `release-edit`. Both fixes are in `e730de16`.
- AC-3 re-run here: `node openspec/changes/train-ci-citation-allowlist/proof/train-32-replay.mjs` ends with `new rule refuses: nothing` and `base rule refuses: openspec/changes/git-seam-tests/evidence.md, openspec/changes/git-seam-tests/proof/train-head.txt`.
- AC-1, AC-2, AC-4, AC-6 and AC-7 have real `--ci` or over-revisions output in `proof/verify-train-runs.txt`. AC-5: the flow page states the line rule, the earlier record and the renamed record, and the range from the base over `docs/adr` is empty.
- No suite or test file was run in this review. The recorded gates read 22 files / 1855 pass (`proof/gate-4.1.txt`) and 60 files / 4216 pass (`proof/gate-4.4.txt`); `proof/red-3.txt` (9 fail) and `proof/red-3b.txt` (1 fail) list the new tests failing before the code. No path outside `openspec/` changed after the base merge `d07d7fc4`.
- `landedNumber` moved with the same behaviour (`esc` in place of the identical local helper's role) and stays re-exported by `release-merge.mjs`; `deliver-check.mjs` gains no import.

### Reproduction of F5 and F6

Scratch script outside the tree (`/private/tmp/claude-501/s/530914340798/scratchpad/rev2/cq/probe.mjs`):

```text
F1 docs/x.md join-citations
F2 docs/adr/0001-alpha.md join-citations
F2 docs/adr/alpha.md release-edit
N docs/x.md refused
N without landed (phase 1 rule) true
N with landed false
cost-no-numbering docs/y.md refused 866ms
```

The join's side of F5 is read from the code, not run: `citationsOf` collects only the `ADR [x]` form, and the join rewrites foreign slugs only from that list.

### Summary
- 5 findings (1 blocking, 1 important, 3 nit) + 3 praise; open: F5, F6, F7; fixed: F1, F2; refuted: none
