# Review: split-parts-guard-reach, round 1

Path: agents · range `origin/main...HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 1 | 2 | 3 | 0 | 0234d82 |
| test-coverage-reviewer | rejected | 0 | 3 | 3 | 0 | 0234d82 |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [blocking] openspec/changes/split-parts-guard-reach/evidence.md:36 — False proof claim: AC-1 cites `proof/selection-map-only.txt` for the planned-map selection, but the file has 4 lines holding only `# base map` and no `# planned map` section, although tasks.md:275 (1.3) is ticked as having saved it (my rerun at HEAD does select guard.test.mjs in both tiers, so only the proof is missing) - fix: run the 1.2 command and append its two lines under `# planned map` with the head.
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2593 — A reader written as a block-bodied arrow (`const readLive = (p) => {\n return readFileSync(join(REPO_ROOT, p)) };`), a wrapped arrow, an arrow with a call as default parameter or a `function` expression is silently not found (probed: `readerFunctions` returns [] for all four), though block arrows are the usual style in the family fixtures modules (e.g. change-loop-remote-state-fixtures.mjs:23) and AC-4 and release.md say `any` reader function; evidence.md Known limits omits it - fix: let the arrow pattern also take a `{ ... \n}` body and a next-line expression, with one test per form (or state the limit where the claim is made).
- code-quality-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2604 — Guard conditions with no test, against the project's one-test-per-guard rule: in `liveReaders` both `FIXTURES_MODULE.test(path)` and `path in sources` can be dropped with T-16 still green (every import there is a present fixtures module), and dropping the `^` or `\.` of `FAMILY_MODULE` changes no T-2 result (proof/anchor-probe.txt) - fix: add to T-16 a part importing a non-fixtures module present in sources and one importing an absent fixtures module, and to T-2 the negatives `old-change-loop-zeta-fixtures.mjs` and `change-loop-zeta-fixtures-mjs`.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2677 — [6] A bare import below line 1 is unpinned: T-5 puts `import './m-fixtures.mjs'` at position 0, so dropping the `m` flag of RELATIVE_SPECIFIER (line 2545) stops seeing a bare import on any later line (AC-3, the normal case in a real test file) and no split test fails (probed in memory); write in: T-5, suite guard, a case with a preceding line such as "const a = 1;\nimport './m-fixtures.mjs';".
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2712 — [5] The `resolve(` half of ROOT_CONSTANT (line 2587; H-3 says joined or resolved) has no case: with it removed, `const ROOT = resolve(HERE, '..', '..', '..')` is no root, its live reads are missed silently (AC-4, any root constant) and no split test fails (probed in memory); write in: T-9, suite guard, one positive `resolve` case.
- test-coverage-reviewer — [important] plugins/openspec/hooks/guard.test.mjs:2725 — [5] Two arrow forms readerFunctions accepts (line 2593) are unpinned, because every arrow fixture is synchronous with a parenthesised parameter list: dropping `(?:async\s*)?` or the bare-parameter branch silently loses `const r = async (p) => join(REPO_ROOT, p)` or `const r = p => join(REPO_ROOT, p)` (AC-4, any reader function) and no split test fails (probed in memory); write in: T-11, suite guard, one positive case each.

## Refuted by verification
None.

## Notes
None.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: split-parts-guard-reach, round 2

Path: agents · range `0234d8272fbe28f5440a3606d0d3b15d566eec67..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 1 | 0 | 1 | 0 | 4b5943b |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 4b5943b |

Consensus: FAIL (round 2/2)

## Open findings
- code-quality-reviewer — [blocking] plugins/openspec/hooks/guard.test.mjs:2598 — Regression of the fix, and a false claim: matchAll consumes each match, so an indented block arrow (" const tmp = (p) => {...\n };" inside a test, a form the family parts already use) runs on to a later join(REPO_ROOT and swallows the reader declared after it: readerFunctions gives ['tmp'] where 0234d827 gave ['readLive'], and liveReaders gives [] for a part that reads openspec/roadmap.md through it (probed in memory; the four derived readers on today's tree are unchanged), against AC-4 and against evidence.md:102-104, which says this run-on can only turn the live-readers test red. The one-line declaration case does the same in the declaration pattern. Fix: put everything after the captured name of both patterns in a lookahead, (?=...), so no match consumes a later declaration (probed: ['tmp','readLive']), and add that case to T-11.

## Refuted by verification
None.

## Notes
None.

## Next
Consensus deadlock after round 2: the owner decides.

# Review: split-parts-guard-reach, round 1

Path: agents · range `4b5943b8b41c83ec71cf1a94c863715711848803..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 16eb5f6 |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 16eb5f6 |

Consensus: PASS (round 1/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- This is the third review round of the change, after round 2/2 failed: the owner allowed one more, and the coordinator session relayed the typed answer (not typed in this session): `3 permito`. The loop gives no `declare review-round` once the fix staled the verdicts, so it hands this round as round 1; there is no further round.

## Next
Ready to ship.
