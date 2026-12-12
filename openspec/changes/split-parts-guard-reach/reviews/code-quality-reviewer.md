Verdict: rejected
Commit: 0234d8272fbe28f5440a3606d0d3b15d566eec67

## Quality review — split-parts-guard-reach (round 1)

### Findings
- [blocking] openspec/changes/split-parts-guard-reach/evidence.md:36 — False proof claim: AC-1 cites `proof/selection-map-only.txt` for the planned-map selection, but the file has 4 lines holding only `# base map` and no `# planned map` section, although tasks.md:275 (1.3) is ticked as having saved it (my rerun at HEAD does select guard.test.mjs in both tiers, so only the proof is missing) - fix: run the 1.2 command and append its two lines under `# planned map` with the head.
- [important] plugins/openspec/hooks/guard.test.mjs:2593 — A reader written as a block-bodied arrow (`const readLive = (p) => {\n return readFileSync(join(REPO_ROOT, p)) };`), a wrapped arrow, an arrow with a call as default parameter or a `function` expression is silently not found (probed: `readerFunctions` returns [] for all four), though block arrows are the usual style in the family fixtures modules (e.g. change-loop-remote-state-fixtures.mjs:23) and AC-4 and release.md say `any` reader function; evidence.md Known limits omits it - fix: let the arrow pattern also take a `{ ... \n}` body and a next-line expression, with one test per form (or state the limit where the claim is made).
- [important] plugins/openspec/hooks/guard.test.mjs:2604 — Guard conditions with no test, against the project's one-test-per-guard rule: in `liveReaders` both `FIXTURES_MODULE.test(path)` and `path in sources` can be dropped with T-16 still green (every import there is a present fixtures module), and dropping the `^` or `\.` of `FAMILY_MODULE` changes no T-2 result (proof/anchor-probe.txt) - fix: add to T-16 a part importing a non-fixtures module present in sources and one importing an absent fixtures module, and to T-2 the negatives `old-change-loop-zeta-fixtures.mjs` and `change-loop-zeta-fixtures-mjs`.
- [nit] plugins/openspec/hooks/guard.test.mjs:2587 — `join(HERE, '../../..')`, a multi-line `join(` and a `dirname(dirname(dirname(...)))` root are not found, and a root declared with `resolve` is accepted but a read through `resolve(ROOT, 'docs', 'adr')` is not (probed; none of these forms is in the family files today) - record them in Known limits or widen the two patterns.
- [nit] plugins/openspec/hooks/guard.test.mjs:2594 — A one-line declaration (`function helper() { return 1; }`) has no line starting with `}`, so the match runs on into later code and reports `helper` as a reader (probed); it fails safe, as a false live reader only turns the test red.
- [nit] plugins/openspec/hooks/guard.test.mjs:2547 — A backtick `import(`./m-fixtures.mjs`)` is not seen although AC-3 says `any quote`; disclosed in evidence.md Known limits and matching the runner's `RELATIVE_IMPORT`.
- [nit] plugins/openspec/hooks/guard.test.mjs:2554 — `importedPaths` re-implements `relativeImports` of scripts/test-suite.mjs:218; the plan keeps the runner out of scope and tasks.md H-7 leaves the shared export to a follow-up, so keep that follow-up on the roadmap.
- [praise] plugins/openspec/hooks/guard.test.mjs:2550 — Hand lists replaced by pure derivations over given names and texts, so each is tested on fixed input while the two tree tests keep their live negative mutants; the red run (18 of 18) and the per-pattern mutations show the tests can fail.

### What was analyzed

- Intent: proposal.md, requirements.md, tasks.md (all boxes ticked). Diff `origin/main...HEAD`: product surface is `plugins/openspec/hooks/guard.test.mjs` and one added line of `scripts/test-map.json`; the rest is the change folder. Scope matches the proposal.
- Architecture: test-only change, no hook, script or agent behaviour changes, `skip_specs: true` is consistent with the diff. No ADR conflict found (ADR 0044 decision 13 is the rule the live-reader guard holds).
- No suite was run. I ran the task 1.2 selection command (both tiers name guard.test.mjs and the three map tests) and a scratch node probe that evaluates the helpers in memory on fixed inputs and on the family files (the four live readers match the plan's H-6). The tree stayed clean.

### Acceptance

- AC-1: the behaviour holds at HEAD (rerun), the cited saved proof for the planned map is missing (F1).
- AC-2: shown by proof/new-family-on-disk.txt, T-2 and T-3; anchors of the family pattern are unpinned (F3).
- AC-3: shown for both quotes and the three forms (T-4 to T-7); backtick not covered (F6).
- AC-4: shown for the forms the tests name; common reader forms are missed (F2) and some root forms (F4).

### Summary
- 7 findings (1 blocking, 2 important, 4 nit) + 1 praise; open: F1, F2, F3, F4, F5, F6, F7; fixed: none; refuted: none
