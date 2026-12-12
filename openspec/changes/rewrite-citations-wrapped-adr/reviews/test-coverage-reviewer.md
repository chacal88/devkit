Verdict: approved
Commit: 59a14e97ff3f3840991f133cf967c302650261e9

## Coverage analysis — rewrite-citations-wrapped-adr (858b698c..HEAD, round 2)

### Findings
- [blocking] plugins/openspec/hooks/deliver-check.mjs:2823 — [8] sharedNumberMatch with a wrapped citation had no assertion (writing `ADR \u0001` for `ADR${sep}\u0001` left every test green). Now T15 asserts releaseOnlyEdit is true after the renumbering, and mutation M8 turns it red (proof/mutation-review-1.txt). · fixed in bdb54609
- [blocking] plugins/openspec/hooks/deliver-check.mjs:2888 — [8] citedAt's text filter had no negative assertion. Now T16 asserts that `See [feat] notes.` reads assigned with no paths, and mutation M9 turns it red. · fixed in bdb54609
- [nit] plugins/openspec/hooks/deliver-check.mjs:2767 — [4] The line-before context of the landed-record filter was not pinned for a wrapped landed citation left standing. Now T17 asserts it, and mutation M10 turns it red. · fixed in bdb54609
- [nit] plugins/openspec/hooks/release-note.test.mjs:595 — [3] The one-builder pin let an inline copy of the former one-line pattern pass. It now also counts the shared prefix `(?<![A-Za-z0-9])ADR`, and mutation M11 turns it red. · fixed in bdb54609
- [praise] plugins/openspec/hooks/release-note.test.mjs:1509 — T5 to T11 drive the real step and releaseState, not only the regex: the two git grep lists, the own-folder rewrite, the `- ADR:` put-back, the refusal with head and tree unchanged and citedAt's positive side each have a red-on-base or mutation record.
- [praise] plugins/openspec/hooks/release-note.test.mjs:1587 — T10 pins the hunk boundary and the blank line at step level, with mutations M1 and M3 showing it red.
- [nit] openspec/changes/rewrite-citations-wrapped-adr/release.md:15 — [2] The declared limit says more than the code and T20 show: a half-added wrapped citation is left unnumbered only when no other added line or the note cites that ADR, since release-merge.mjs:619 then puts it in `numbers` and the whole-file rewrite numbers it too (read, not run; spec delta says the same); T20 also runs only the half where the slug line is added.
- [nit] plugins/openspec/hooks/deliver-check.mjs:2983 — [3] With `diff.interHunkContext` set, `git diff -U0` joins nearby hunks (checked in a scratch repository), addedLinesOf skips the context line with no separator, and added `Amends ADR` / kept line / added `[other].` reads as one wrapped citation and would refuse the change; no test goes red. Write in: release-note.test.mjs beside T10, the same halves with that config set in noteRepo (the diff call would need `--inter-hunk-context=0`).

In-scope surfaces: devkit-openspec hooks (`deliver-check.mjs`, `release-merge.mjs`) and their three test files.

Blocking gaps (8-10 without a plan): 0

Re-review: the previous findings and the lines changed since 858b698c. No test was run and no mutation run was made by this reviewer (mutation runs: 0); the red, green and gate results are the ones saved in `proof/`. The own-files gate of the round 1 fix reads 73 files, 4732 tests, 4732 pass, 0 fail, at 6c7069d8.

### Seams changed since round 1

- note title and body joined by a blank line -> caught by T18 (red before the fix, red under M12); T19 guards the wrapped citation inside the body
- unnumbered-citation scanner reading a wrapped document -> caught by U1 (red before the fix, red under M13)
- declared limit, one added line of a wrapped citation -> pinned by T20 for the added slug line (see F7)

### The declared limit against the code

`citationsOf` reads only the added lines of each hunk, so a wrapped citation with one added line is not collected: it is not refused while its ADR has not landed. It is not numbered on its account once landed, and the change's own ADR is numbered either way because the rewrite reads whole files. The one qualification is F7.

### Well covered

- shared number with a wrapped citation -> T15
- a bracketed slug that is no citation -> T16
- a wrapped landed citation left standing -> T17
- note title and body read apart -> T18, T19

### Summary
- 6 findings (2 blocking, 0 important, 4 nit) + 2 praise; open: F7, F8; fixed: F1, F2, F3, F4; refuted: none
