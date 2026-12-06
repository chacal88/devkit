Verdict: approved
Commit: 47952f541b9bfcf3649e02158821830e252e0d85

## Coverage analysis — guard-adrs-line-pin-order (test-only loosening of two ADRs-line pins)

In-scope surfaces: plugins/openspec/hooks (guard.test.mjs, release-note.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: D-14 config test -> assertD14Line on the real line (caught by the existing config test, green in proof/guard-alone.txt); AC-14 texts test -> adrsPairLinked on the real line (caught by the existing AC-14 test, green in proof/release-note-alone.txt); both helpers -> sample lines (caught by the two new tests). Mutation runs: 0 (read only).

### Findings
- [nit] [2] assertD14Line `includes('amends 0034')` and the `amends 0003, 0010 and 0013` check are substring tests: `amends 00345` or a longer list would pass. Not a plausible regression; no action needed. · guard.test.mjs, assertD14Line
- [nit] [2] adrsPairLinked strips only a trailing `)` and splits on `; `; an entry that carries text after the `)` would make the second entry fail to match, which reads as red, not as a false green. Safe direction.

### Well covered
- AC-1: assertD14Line finds each entry by number or unnumbered name plus leading words. The new test is green with an entry between them, one at the end, the two reversed, the unnumbered forms and the two adjacent. It is red when either entry is missing and when the round-29 entry stops amending 0034. The pin still runs on the real config line.
- AC-2: adrsPairLinked requires the first record to name `amended by <second id>` and the second to name `amends <first id>`, and compares the ids across the two. Red cases: amender removed, second's back-link removed, the first naming another amender (0099), the second naming another record (0033), the second's name gone. Green cases: a record between and one at the end, the unnumbered forms, the pair alone.
- AC-3: one new proof test per pin, shown red before the edit and green after (proof/red-*.txt, proof/green-*.txt). The old ADRS_LINE_TAIL is gone, and the AC-14 call site now uses adrsPairLinked.
