Verdict: rejected
Commit: 05dd43faaa4de13db79f5096f1fa80c521587d40

## Coverage analysis — citation-scan-oversized-file (af08db81...HEAD)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3006 — [6] No test expects a citation from any hunk but a file's first: if hunksOf (or the flatMap) kept only the first hunk, an unlanded `ADR [other]` added further down an edited file would pass the step, the join and the checker (every positive case is a new or single-hunk file; the two-hunk tests expect no refusal; by reading, not run; the old addedLinesOf path had the same hole, so not blocking) - write in: release-note.test.mjs, `rewritten('a\nb\nc\nd\ne\nf\n', 'A\nb\nc\nd\ne\nAmends ADR [other].\n')` then `refusesOther`, fake git
- [nit] plugins/openspec/hooks/deliver-check.mjs:2968 — [3] No test holds that the `\ No newline at end of file` marker stays out of a hunk's text: widening the filter to every non-`-` line would miss a citation on a file whose base has no final newline (base `Amends ADR\nTBD.`, head `Amends ADR\n[other].\n`, the marker lands between the two parts) - write in: release-note.test.mjs, `rewritten` + `refusesOther`
- [nit] plugins/openspec/hooks/deliver-check.mjs:3002 — [3] A failing `ls-tree` has no test (declared in H-5 and evidence limit b): a change that turned that failure into an empty answer would skip the unreadable file and leave the suite green; the code today throws, so this is a note only

In-scope surfaces: plugins/openspec (devkit-openspec hooks: `citationsOf`, `hunksOf`, `contentTouched`), docs.
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading; mutation runs by this reviewer: 0, no test was run):
- unreadable head file throws -> T1, T2, T11 (state and checker), T9 (`--assign`), T10 (join); M1 recorded red
- deleted path, old rename name, gitlink skipped -> T3, T4; M2
- binary file under the buffer skipped -> T3
- overlap with an added span, offsets included -> T7 (guard), T5, T6; M3
- one context line (`-U1`) -> T5, T6; M4
- removed lines out of the new side -> T6 (the removed `TBD.` sits between the two parts)
- blank context line kept -> T17; M7
- note title and body still matched -> existing `release-note AC-7` changelog-body test and `rewrite-citations-wrapped-adr review-1 AC-4 note (guard)`
- scan diff flags and colour through the new constants -> existing `train-citation-scan-added-lines AC-2 settings` and `AC-6` tests
- `contentTouched` flags -> T12 (M5, M6), T14 (M6); by reading, dropping the flags from only one of the two `-U0` reads also turns T12 red, since an empty side makes `rangesTouch` false
- noted change with a PR head not in local history -> T15; by reading, dropping `it(5).status !== 'blocked'` from `byRelease` skips the setup row and turns it red
- every hunk of a file read -> gap (F1)

### Well covered
- The error reaches every caller with the exact message, and `--assign` and the join are asserted to leave the head and the worktree as they were (T9, T10).
- The wrapped citation is pinned from both sides (only the `ADR` line added, only the bracket line added) with a guard for one the base holds whole.
- The settings tests run on real git, where the fake would not apply the setting or `maxBuffer`, so they assert behaviour and not a mock.
- Red run before the code (10 expected failures) and mutations M1 to M7 are recorded under `proof/`.

### Notes
- The declared limit that the inter-hunk pin of `citationsOf` cannot be proven holds by reading: with context lines kept, a joined hunk has the real lines between its parts.
- T13 passes at the base and only holds the outer catch of `contentTouched`: the `--numstat` read fails under the same setting, so it does not tell which `git diff` failed. No action needed.
- No mock-only test and no impossible fixture found.

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
