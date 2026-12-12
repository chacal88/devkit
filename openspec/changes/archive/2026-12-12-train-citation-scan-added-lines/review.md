# Review: train-citation-scan-added-lines, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | rejected | 0 | 1 | 1 | 0 | 2265d4d |
| spec-reviewer | rejected | 0 | 1 | 1 | 0 | 2265d4d |
| code-quality-reviewer | rejected | 0 | 1 | 1 | 0 | 2265d4d |
| test-coverage-reviewer | rejected | 0 | 2 | 2 | 0 | 2265d4d |

Consensus: FAIL (round 1/2)

## Open findings
- adr-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:citationsOf (the `diff(['-U0', ...])` call) — Drifts from ADR 0034 (`docs/adr/0034-release-at-merge.md`) decision 3: with `diff.external` or `GIT_EXTERNAL_DIFF` set, the `-U0` call returns the external tool's output (empty with `diff.external=true`, reproduced in a scratch repository), so an added unlanded citation is not read and the step does not refuse, where the whole-file read did; tasks.md H-1 declares this as a limit; fix: pass `--no-ext-diff --no-textconv` on that call and let `scripts/git-fake.mjs` accept them (a plan revision, since the plan leaves the fake unedited), with a test on real git.
- spec-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2949 — Partial coverage of "The numbering refuses a slug taken and a citation not landed" (scenarios "A citation of another change's ADR", "A citation in a source comment", "The checker sees the citation first") and of the delta's "read on the lines a branch adds": the porcelain `git diff` runs without `--no-ext-diff --no-textconv`, so with `diff.external` or `GIT_EXTERNAL_DIFF` set the output is not a patch (reproduced: 0 bytes with `diff.external=true`), no added line is read and an unlanded citation passes the checker, the step and the join, where the previous blob read refused it (a textconv driver likewise rewrites the lines read, reproduced); tasks.md H-1 declares this as a limit, the spec delta does not, and adding the flags needs the fake git's table (scripts/git-fake.mjs) to hold them.
- code-quality-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2949 — The citation gate now fails open: `git diff -U0` honours `diff.external`, `GIT_EXTERNAL_DIFF` (user-level too, e.g. difftastic) and textconv, so no `@@`/`+` line is parsed and an unlanded `ADR [other]` passes checker, step and join (reproduced: with `diff.external=true` or `GIT_EXTERNAL_DIFF=true` the patch is empty, exit 0; a textconv rewrites the added text), while the base code read the blob and was unaffected; tasks.md H-1 names a repository setting as a limit but not that the check silently turns off. Fix: pass `--no-ext-diff --no-textconv` (add both to the diff flag table of scripts/git-fake.mjs, a plan revision) with a real-git test that sets `diff.external`.
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [7] diff -> parse seam fails open and no test goes red: with diff.external (repo or user-global, e.g. difftastic), GIT_EXTERNAL_DIFF or a textconv driver, `git diff -U0` yields no patch hunks (reproduced on git 2.53.0 with diff.external=true and a textconv of head -n1: empty output; GIT_EXTERNAL_DIFF: helper output only), so a branch adding `Amends ADR [other]` passes the checker, step and join unlanded (AC-2), where the base read the file itself; tasks.md H-1 declares the limit for a repository setting but not the silent pass, the user-global or the env form (without that declaration I would score it 8) - write in: deliver-check-own-files.test.mjs, the AC-2 row N4 case under realGit(t) with `git config diff.external true`; the fix (--no-ext-diff --no-textconv) also needs those flags in scripts/git-fake.mjs, which refuses unknown ones
- test-coverage-reviewer — [important] plugins/openspec/hooks/deliver-check.mjs:2949 — [5] `-c color.diff=false` is pinned by no test: drop it and, with color.ui=always or color.diff=always, every patch line starts with an escape code (confirmed on git 2.53.0), no added line is read, an unlanded citation passes and the suite stays green (no *.test.mjs sets a color config and the tests of this scan's configuration run on defaults) - write in: deliver-check-own-files.test.mjs, the AC-2 row N4 case under realGit(t) with `git config color.ui always`

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-citation-scan-added-lines, round 2

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| adr-reviewer | approved | 0 | 0 | 0 | 0 | 4976e7e |
| spec-reviewer | approved | 0 | 0 | 0 | 0 | 4976e7e |
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 4976e7e |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 4976e7e |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
None.

## Next
Ready to ship.
