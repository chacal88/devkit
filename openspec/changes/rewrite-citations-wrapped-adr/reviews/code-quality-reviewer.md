Verdict: rejected
Commit: 858b698c617207ee87bb4034206442319d441ba9

## Quality review — rewrite-citations-wrapped-adr (round 1)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2983 — A wrapped citation with only one of its two lines added by the branch is not read (`citationsOf` matches inside the `-U0` added lines only): changing `see ADR` / `TBD.` to `see ADR` / `[other].` gives cited [] (also when only the `ADR` line changes), and a real `--assign` with `other` already numbered 0002 on the base exits 0 leaving `[other]` unnumbered, against AC-4 ('as the one-line form is'), the spec delta ('every reader') and ADR 0034 decision 3 - fix: match on the head text and keep the matches whose line range holds an added line (from the `@@ +start,count` headers), with a test per half; it changes which lines are read, so it may need a plan revision
- [important] plugins/openspec/hooks/deliver-check.mjs:2823 — The wrapped form of `sharedNumberMatch` has no test and no mutation: on a scratch copy with this hunk reverted, `releaseOnlyEdit` for a wrapped citation of the second of two records sharing a number turns from true to false, while every new test cites only the first record (`feat`) and one-line behaviour is identical - fix: add a `releaseOnlyEdit` case in release-note.test.mjs with `0002-feat` and `0002-other` and a wrapped citation of `other`
- [nit] plugins/openspec/hooks/deliver-check.mjs:2767 — The landed filter's new line-before context is not pinned: with `inContext([r], now[i - 1], now[i])` replaced by the old one-line rewrite, `'ADR\n[beta] and ADR [gamma].'` to `'ADR\n[beta] and ADR 0013.'` is refused instead of accepted, and T12's landed case passes either way - fix: add that pair to T12
- [nit] plugins/openspec/hooks/deliver-check.mjs:3052 — `noteText` joins title and body with one newline, so a title ending in the word `ADR` and a body starting `[core] ...` is now read as a wrapped citation and reported unlanded (reproduced: cited ['core']), although release.md has a blank line there - fix: join them with a blank line
- [nit] openspec/changes/rewrite-citations-wrapped-adr/tasks.md:327 — Task 1.5 is ticked but names T2 among the tests red on the base, and T2 passed there; the test table of the same file says T2 is green on the base and evidence.md states the difference, so this is a slip in the task text rather than a false delivery claim - fix: drop T2 from the list only if the plan is revised for another reason
- [praise] plugins/openspec/hooks/deliver-check.mjs:2582 — One definition (`ADR_WORD`) builds both the number and the slug form, and every replace hands the captured separator back, so the rewrite, mask, give-back and scan agree on the break, indentation and prefix and the line count holds

### Real output observed in scratch repositories

- AC-1 and AC-2, real `release-merge.mjs --assign`: exit 0, `docs/z.md` went from `Read (ADR` / `[feat]).` to `Read (ADR` / `0003).`, trailer `Release-citation: docs/z.md`.
- AC-3, `releaseOnlyEdit` over a renumbered wrapped citation with two records sharing the number: true.
- AC-4, `releaseStateAt`: both halves added gives unlanded ['other'] (as the one-line control); one half added gives [] (F1).
- AC-5, `releaseStateAt`: `assigned []` after the step, then `hand ["docs/adr/feat.md"]` once a wrapped citation of `feat` was committed.

### Summary
- 5 findings (0 blocking, 2 important, 3 nit) + 1 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
