Verdict: approved
Commit: 16eb5f685501a9255b60b27960e60d3ac520a77c

## Quality review — split-parts-guard-reach (round 3)

### Findings
- [blocking] openspec/changes/split-parts-guard-reach/evidence.md:53 — Round 1: false proof claim, proof/selection-map-only.txt had no planned-map section although AC-1 and task 1.3 cited it; the file now holds '# planned map' with its head and both tiers naming guard.test.mjs. · fixed in 68e1bcca14569907eba3e0dad3c1dd44ff87ac20
- [important] plugins/openspec/hooks/guard.test.mjs:2590 — Round 1: block-bodied arrow, wrapped arrow, call-default arrow and function-expression readers were silently not found; all four forms are now found, each with positive and negative cases and a mutation. · fixed in 0c78908bf1d2aee15a2d85571f8aa45dc0500fdf
- [important] plugins/openspec/hooks/guard.test.mjs:2609 — Round 1: no test for the FIXTURES_MODULE and 'path in sources' conditions of liveReaders, nor for the '^' and '\.' of FAMILY_MODULE; T-16 and T-2 now carry the negatives and each mutation fails in proof/derivations-review-fix.txt. · fixed in 7b53e2b8ab149e992f1f7e9ae419e415a6feb09a
- [nit] plugins/openspec/hooks/guard.test.mjs:2587 — Round 1: root forms not found (join(HERE, '../../..'), multi-line join, dirname chain, a resolve() read); recorded under Known limits of evidence.md, one of the two fixes asked. · fixed in 54f337674065169d2c7eb99f4a03d60277a06b56
- [nit] plugins/openspec/hooks/guard.test.mjs:2599 — Round 1: a one-line declaration runs on into later code and reports a name that is no reader; it no longer swallows the later reader (F9), the extra name remains and is disclosed under Known limits.
- [nit] plugins/openspec/hooks/guard.test.mjs:2545 — Round 1: a backtick import() is not seen although AC-3 says any quote; still so, disclosed under Known limits and matching the runner's RELATIVE_IMPORT.
- [nit] plugins/openspec/hooks/guard.test.mjs:2554 — Round 1: importedPaths re-implements relativeImports of scripts/test-suite.mjs; the shared export stays a retro follow-up (tasks.md Workflow follow-up).
- [praise] plugins/openspec/hooks/guard.test.mjs:2548 — Round 1: the hand lists became pure derivations tested on fixed input, while the two tree tests keep their live negative mutants.
- [blocking] plugins/openspec/hooks/guard.test.mjs:2598 — Round 2: a run-on match consumed the text and swallowed a reader declared after it; both patterns now consume only the name (probed in memory: ['tmp','readLive'] at HEAD against ['tmp'] at 4b5943b8), with one case in T-11 and T-12, each red before and pinned by its own mutation. · fixed in cc27eb89404c5ca70232658950d205f4656110f1
- [nit] openspec/changes/split-parts-guard-reach/tasks.md:97 — Round 2: H-3 still states the narrower arrow pattern than the code now has; disclosed in evidence.md and left unedited by the coordinator's bound, no action required before delivery.
- [nit] plugins/openspec/hooks/guard.test.mjs:2636 — Round 2: the deepEqual pins a hand list of four parts, so a new live-reading part correctly added to delivery.live turns the test red until the list is edited, and the two includes() assertions above it are redundant.
- [praise] plugins/openspec/hooks/guard.test.mjs:2739 — Round 2: the round 1 fix was driven by a saved red run and 22 one-at-a-time mutations, with a negative case beside each new reader form.
- [nit] plugins/openspec/hooks/guard.test.mjs:2587 — ROOT_CONSTANT keeps the F9 class on one line: "const d = join(x, 'a'); const ROOT = join(HERE, '..', '..', '..');" yields ['d'] and ROOT is lost (probed in memory, same at 4b5943b8, derived roots on today's tree are right); follow-up: put what follows the captured name in a lookahead here too.
- [praise] plugins/openspec/hooks/guard.test.mjs:2598 — The F9 fix is the smallest one that removes the cause (consume the name, look ahead for the rest), in both patterns, each proven by its own red case and its own mutation.

### What was analyzed

- Re-review: my previous findings and the lines changed since 4b5943b8: the two patterns of `readerFunctions` and their comment (`cc27eb89`), the two new cases in T-11 and T-12 (`2a78b7d1`), `evidence.md`, `review.md` and the new or changed proof files. `git diff cc27eb89..HEAD -- plugins scripts` is empty.
- A scratch probe outside the tree evaluated the helpers in memory, at HEAD and at 4b5943b8, on fixed strings and on the family files: the nine parts and the four derived live readers are the same at both, and the F9 cases now report both names. The tree stayed clean.
- No suite and no `--own-files` run was made. The saved runs under `proof/` were read: red run 16 pass 2 fail, mutations 18 of 18 unmutated and 17 of 18 for each pattern, lone `guard.test.mjs` 337 of 337, gate 7 files, 546 tests, 546 pass at `fb9341f0`.
- No plan file was edited by this fix. No unticked task in `tasks.md`. No ADR conflict found.

### Acceptance

- AC-1: shown, both tiers, base and planned map in `proof/selection-map-only.txt`.
- AC-2: shown by `proof/new-family-on-disk.txt`, T-2 and T-3 (not changed since round 2).
- AC-3: shown for both quotes and the three forms (T-4 to T-7); backtick not covered (F6).
- AC-4: shown for the declaration forms the tests name, for a reader declared after a run-on match and for today's tree; the forms not found are listed under Known limits.

### Summary
- 11 findings (2 blocking, 2 important, 7 nit) + 3 praise; open: F5, F6, F7, F10, F11, F13; fixed: F1, F2, F3, F4, F9; refuted: none
