Verdict: rejected
Commit: 4b5943b8b41c83ec71cf1a94c863715711848803

## Quality review — split-parts-guard-reach (round 2)

### Findings
- [blocking] openspec/changes/split-parts-guard-reach/evidence.md:53 — Round 1: false proof claim, proof/selection-map-only.txt had no planned-map section although AC-1 and task 1.3 cited it. The file now holds '# planned map' with its head and both tiers naming guard.test.mjs. · fixed in 68e1bcca14569907eba3e0dad3c1dd44ff87ac20
- [important] plugins/openspec/hooks/guard.test.mjs:2590 — Round 1: block-bodied arrow, wrapped arrow, call-default arrow and function-expression readers were silently not found. All four forms are now found, each with positive and negative cases and a mutation (the swallowing the block form adds is F9). · fixed in 0c78908bf1d2aee15a2d85571f8aa45dc0500fdf
- [important] plugins/openspec/hooks/guard.test.mjs:2609 — Round 1: no test for the FIXTURES_MODULE and 'path in sources' conditions of liveReaders, nor for the '^' and '\.' of FAMILY_MODULE. T-16 and T-2 now carry the negatives, and each mutation fails in proof/derivations-review-fix.txt. · fixed in 7b53e2b8ab149e992f1f7e9ae419e415a6feb09a
- [nit] plugins/openspec/hooks/guard.test.mjs:2587 — Round 1: root forms not found (join(HERE, '../../..'), multi-line join, dirname chain, a resolve() read); now recorded under Known limits of evidence.md, one of the two fixes asked. · fixed in 54f337674065169d2c7eb99f4a03d60277a06b56
- [nit] plugins/openspec/hooks/guard.test.mjs:2599 — Round 1: a one-line declaration runs on into later code and reports the wrong name. My round 1 note that this 'fails safe' was wrong: the match consumes the later reader, which is then missed (see F9).
- [nit] plugins/openspec/hooks/guard.test.mjs:2545 — Round 1: a backtick import() is not seen although AC-3 says any quote; still so, disclosed under Known limits and matching the runner's RELATIVE_IMPORT.
- [nit] plugins/openspec/hooks/guard.test.mjs:2554 — Round 1: importedPaths re-implements relativeImports of scripts/test-suite.mjs; the shared export stays a retro follow-up (tasks.md Workflow follow-up).
- [praise] plugins/openspec/hooks/guard.test.mjs:2548 — Round 1: the hand lists became pure derivations tested on fixed input, while the two tree tests keep their live negative mutants.
- [blocking] plugins/openspec/hooks/guard.test.mjs:2598 — Regression of the fix, and a false claim: matchAll consumes each match, so an indented block arrow (" const tmp = (p) => {...\n };" inside a test, a form the family parts already use) runs on to a later join(REPO_ROOT and swallows the reader declared after it: readerFunctions gives ['tmp'] where 0234d827 gave ['readLive'], and liveReaders gives [] for a part that reads openspec/roadmap.md through it (probed in memory; the four derived readers on today's tree are unchanged), against AC-4 and against evidence.md:102-104, which says this run-on can only turn the live-readers test red. The one-line declaration case does the same in the declaration pattern. Fix: put everything after the captured name of both patterns in a lookahead, (?=...), so no match consumes a later declaration (probed: ['tmp','readLive']), and add that case to T-11.
- [nit] openspec/changes/split-parts-guard-reach/tasks.md:97 — H-3 still states the narrower arrow pattern ('its body on the line') than the code now has; disclosed in evidence.md and left unedited by the coordinator's bound, so no action is required before delivery.
- [nit] plugins/openspec/hooks/guard.test.mjs:2636 — The new deepEqual pins a hand list of four parts, so a new live-reading part correctly added to delivery.live turns the test red until the list is edited, and the two includes() assertions above it are now redundant.
- [praise] plugins/openspec/hooks/guard.test.mjs:2739 — The fix was driven by a saved red run (T-11 and T-12 failing on the old helper) and 22 one-at-a-time mutations, each failing a test, with a negative case beside each new reader form.

### What was analyzed

- Re-review: my round 1 findings and the lines changed since 0234d827 (`git diff 0234d827..HEAD`): the `readerFunctions` patterns, the new cases in T-2, T-5, T-9, T-11, T-12 and T-16, the pinned derived set, evidence.md and the new proof files.
- Scope: outside the change folder the change still touches only `plugins/openspec/hooks/guard.test.mjs` and one line of `scripts/test-map.json`. No plan file was edited by the fix. No ADR conflict found.
- No suite and no `--own-files` run was made. The saved runs under `proof/` were read (7 files, 546 tests, 546 pass at 54f33767). A scratch probe outside the tree evaluated the helpers in memory, at HEAD and at 0234d827, on fixed strings and on the family files. The tree stayed clean.

### Acceptance

- AC-1: shown, both tiers, base and planned map in `proof/selection-map-only.txt` (F1 fixed).
- AC-2: shown by `proof/new-family-on-disk.txt`, T-2 and T-3.
- AC-3: shown for both quotes and the three forms (T-4 to T-7); backtick not covered (F6).
- AC-4: shown for the forms the tests name and for today's tree; not met for a reader declared after an indented block (F9).

### Summary
- 10 findings (2 blocking, 2 important, 6 nit) + 2 praise; open: F5, F6, F7, F9, F10, F11; fixed: F1, F2, F3, F4; refuted: none
