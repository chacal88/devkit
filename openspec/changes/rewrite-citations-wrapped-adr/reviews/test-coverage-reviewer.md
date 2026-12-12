Verdict: rejected
Commit: 858b698c617207ee87bb4034206442319d441ba9

## Coverage analysis — rewrite-citations-wrapped-adr (origin/main...HEAD)

### Findings
- [blocking] plugins/openspec/hooks/deliver-check.mjs:2823 — [8] sharedNumberMatch with a wrapped citation has no assertion: write `ADR \u0001` instead of `ADR${sep}\u0001` and no test goes red (the shared-number tests, deliver-check-records.test.mjs:228-243, are one-line, and T7 asserts only text and plan digest), so after a merge by hand with two records numbered 0002 the step's renumbering of `ADR\n0002` would stale the evidence, against the spec scenario 'A wrapped number read back'; write in: release-note.test.mjs, T7 no-merge case, keep the head after mergeByHand and assert D.releaseOnlyEdit(root, thatHead, headOf(root), 'docs/z.md') is true.
- [blocking] plugins/openspec/hooks/deliver-check.mjs:2888 — [8] citedAt's new text filter has no negative assertion: the grep now lists any file holding `[<slug>]`, and replacing the adrCitationRe test by `return hits.status === 0` leaves every test I found green (T11 is positive only; I found no fixture with a bare `[feat]`), so a numbered head with `See [feat] notes.` in docs would read `hand` ('still cited') and refuse the delivery; write in: release-note.test.mjs beside T11, noteRepo with docs/z.md 'See [feat] notes.\n', stepCommit, expect stateOf(root) kind 'assigned' and paths [].
- [nit] plugins/openspec/hooks/deliver-check.mjs:2767 — [4] The line-before context of the landed-record filter is not pinned for a wrapped landed citation left standing: filtering on now[i] alone would refuse before 'ADR\n[beta] and ADR [gamma].' / after 'ADR\n[beta] and ADR 0013.' (beta left as written, gamma numbered) with no test red (T12's last case numbers the wrapped one); write in: delivery-train-after-citations.test.mjs beside T12, with ecJudged or a BETA/GAMMA landed list.
- [nit] plugins/openspec/hooks/release-note.test.mjs:595 — [3] The one-builder pin now searches `(?<![A-Za-z0-9])ADR(` only, so an inline copy of the former one-line pattern `(?<![A-Za-z0-9])ADR ` in another hook, which would miss wrapped citations, passes it; asserting that the common prefix `(?<![A-Za-z0-9])ADR` appears once, in deliver-check.mjs, would cover both.
- [praise] plugins/openspec/hooks/release-note.test.mjs:1509 — T5 to T11 drive the real step and releaseState, not only the regex: the two git grep lists, the own-folder whole-text rewrite, the `- ADR:` put-back, the refusal with head and tree unchanged and citedAt's positive side each have a red-on-base or mutation record (M3, M4, M6, M7).
- [praise] plugins/openspec/hooks/release-note.test.mjs:1587 — T10 pins the hunk boundary and the blank line at step level, with mutations M1 and M3 showing it red.

In-scope surfaces: devkit-openspec hooks (`deliver-check.mjs`, `release-merge.mjs`) and their two test files.

Blocking gaps (8-10 without a plan): 2

No test was run in this round (as instructed) and no mutation run was made (mutation runs: 0). The gap verdicts come from reading the tests and the fixtures searched by name; the green, red and mutation results cited are the ones saved in `proof/` and `evidence.md`.

### Seams checked

- `rewriteCitations` through `adrCitationRe` -> caught by T1, T2, T14
- `adrNumberRe` wrapped, `maskNumbers` keeping the separator -> caught by T3, T6, T7
- `givenBackBySpan` keeping the separator -> caught by T4
- `numberRelease` first pattern list -> caught by T8 (M7)
- `numberRelease` own-folder pattern list and whole-text rewrite -> caught by T5
- `- ADR:` lines put back -> caught by T5 and the existing own-folder test (M4)
- `citationLinesNumbered`, line read with the one before (records path) -> caught by T12 (M5)
- `citationLinesNumbered`, wrapped landed record numbered -> caught by T12, last assert
- `citationLinesNumbered`, wrapped landed record left standing -> gap (F3)
- `citationsOf` match and `addedLinesOf` hunk separator -> caught by T8, T9, T10
- `citedAt`, wrapped citation still cited -> caught by T11 (M6)
- `citedAt`, bracketed slug that is no citation -> gap (F2)
- `sharedNumberMatch` with a wrapped number -> gap (F1)

### Summary
- 4 findings (2 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
