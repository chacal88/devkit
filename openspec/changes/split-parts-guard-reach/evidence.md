<!-- devkit-stage evidence result=passed attempt=1 commit=8f4558183d66d596491a60a039a0c6c62c21ea37 -->
Commit: 8f4558183d66d596491a60a039a0c6c62c21ea37

# Evidence: split-parts-guard-reach

## Verification

Date: 2026-12-12. The verifier ran no test file and no suite. The test runs below were saved under
`proof/` by the conducting session and are cited from there; each file names the head it ran at. The
gate run is at `21ceedd8`; the only commit after it, `8f455818`, adds `proof/gate-evidence.txt` and
ticks `tasks.md`. `origin/main` as fetched in the worktree is `719ab3d5`, the plan base (no fetch was
made here).

Run by the verifier at this commit: `python3 scripts/check.py` (`all checks passed`),
`node --check plugins/openspec/hooks/guard.test.mjs` (exit 0),
`openspec validate split-parts-guard-reach --strict` (valid, `skip_specs`), the selection command of
task 1.2, a probe of regex anchors (`proof/anchor-probe.txt`), and a `grep -rnF "$HOME"` over `proof/`
before that file was added (no hit).

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.11 own files | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0 at `21ceedd8`, run with the prefix `env TMPDIR=/var/tmp/f` (`tasks.md` says `/var/tmp/d`). `suite: 7 files, 546 tests, 546 pass, 0 fail, 89.4s, concurrency 3`. The 7 `selected` lines, under `plugins/openspec/hooks/`: `git-seam.test.mjs` by `guard.test.mjs`; `guard.test.mjs`, `test-map-documents.test.mjs` and `test-suite.test.mjs` by `guard.test.mjs, scripts/test-map.json`; `test-map-skills.test.mjs` by `scripts/test-map.json`; `test-tmp.test.mjs` and `unnumbered-adr-citations.test.mjs` by `guard.test.mjs`. The run printed a `nested run root:` notice (that TMPDIR resolves to 18 bytes, over 11, for the run roots `test-suite.test.mjs` makes); no test failed. Full lines in `proof/gate-evidence.txt` |
| 1.11 check | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names this part and the change does not edit the key); it also printed `all checks passed` in `proof/gate-evidence.txt` and in the verifier's own run at this commit |

### Acceptance criteria

The names T-1 to T-16 are the tests of `tasks.md` H-5, in `plugins/openspec/hooks/guard.test.mjs`. All
passed in the named run (`proof/guards-by-name.txt`: 18 tests, 18 pass, exit 0) and in the gate run.
The committed red run (`proof/red.txt`, tests of `69f66bc1` on stubbed helpers and no map line) had 18
of 18 failing.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A change whose only own file is `scripts/test-map.json` selects `guard.test.mjs` | Full tier and direct tier: the task 1.2 command, at the base map, named `test-map-documents`, `test-map-skills` and `test-suite` only; on the planned map it names `guard.test.mjs` and those three, in both tiers (`proof/selection-map-only.txt`). The verifier ran it again at this commit with the same four files in both tiers. T-1 pins the entry and that `guard.test.mjs` is not slow. The map diff against the base is one added line | pass |
| AC-2 | The fixtures-key guard finds the split families from the files on disk, so a new family module with no key, or with a wrong key, fails the test | Families from disk: a scratch `change-loop-zeta-fixtures.mjs` turned the fixtures-keys test red with `change-loop-zeta-fixtures.mjs has an importer` (`proof/new-family-on-disk.txt`, exit 1); T-2. That scratch module had no importer, so it stops at the importer assertion. No key: T-3 (the `misses` string for a family module that a test imports). Wrong key: T-3 (the `lists` and `misses` strings), and on the live map an importer dropped from the remote key failed the test (`proof/derivations.txt`) | pass |
| AC-3 | The guard sees an import of a fixtures module in any quote and import form | Single and double quote in the `from` form (T-4, with a multi-line list), bare `import` (T-5) and `import()` (T-6); a `../` specifier resolved to the module or not (T-7). `proof/mutations.txt`: M-1 (closing quote made free) failed T-4. "Any quote" is read as the plan's "either quote": see the known limits | pass |
| AC-4 | The live-reader guard finds the parts from the same families, and finds a live read through any root constant or reader function declared in the part or in a fixtures module it imports, in either path form | Parts from the families: T-8, and the live-readers test on the tree. Root constant, join form and URL form: T-9, T-10; M-2 failed T-9. Reader function, arrow and declaration: T-11, T-12. Declared in the part (a root, a reader) and in a fixtures module it imports (directly: a root, a reader; through a second module): T-16, which also shows a part with no import is not counted. Segments and slash path: T-13, T-14. No temporary-project path, object key or source string: T-13, T-15; M-3 failed T-15. A live reader missing from `delivery.live` fails: the `budget` mutant of the live-readers test, and leaving `change-loop-compozy` out (`proof/derivations.txt`) | pass |

### Other proof

- Counts: `guard.test.mjs` 321 tests before (`proof/before-counts.txt`, head `b296a5c7`) and 337 after
  (`proof/after-counts.txt`), 16 more; `test-map-documents.test.mjs` 10 and 10. All runs exit 0.
- Mutations of task 1.6 (`proof/mutations.txt`): M-1, M-2 and M-3 applied together failed exactly
  three tests, T-4, T-9 and T-15, exit 1.
- One-at-a-time mutations asked by the coordinator (`proof/derivations.txt`): 33 cases, each
  `# exit 1`. They are: an importer dropped from the map (1), a live reader left out of `delivery.live`
  (1), a part file removed from its family (1), `splitParts` (6), `readerFunctions` (8),
  `readsLiveDocument` (4), `LIVE_ARGS` (11) and `escapeRegExp` (1).
- Greps (`proof/greps.txt`, head `69f66bc1`): the hits for `split-parts-guard-reach AC-` are all in
  `guard.test.mjs`. Scope (`proof/scope.txt`): outside the change folder only `scripts/test-map.json`
  and `plugins/openspec/hooks/guard.test.mjs` changed.

### Beyond the plan text

Extra cases were added inside existing H-5 tests after the committed red run (`git diff 69f66bc1
21ceedd8 -- plugins/openspec/hooks/guard.test.mjs`). There is no new test name, and they were never run
red against the stubs: their proof that they can fail is `proof/derivations.txt`.

| Test | Added cases |
|---|---|
| T-8 (`splitParts`) | 4 negative file names: a prefix before `change-loop-`, a suffix after `.mjs`, `-test.mjs`, `.test-mjs` |
| T-11 (`readerFunctions`, arrow) | 3 negatives: `myconst`, `pathjoin`, a longer root name |
| T-12 (`readerFunctions`, declaration) | 4 negatives: `myfunction`, `pathjoin`, a longer root name, a `join` after the closing brace |
| T-13 (`readsLiveDocument`, join) | 1 positive, `join($ROOT, ...)` for `escapeRegExp`; 2 negatives, `pathjoin` and no comma after the root |
| T-14 (`readsLiveDocument`, reader) | 2 negatives: a longer function name, no call parenthesis |
| T-15 (no live read) | 6 negative strings: four mismatched quotes in the segments, one in the slash path, `docs/adr-notes` |

### Known limits

- A reader function whose name starts with `$` is never found, because of the leading `\b` before the
  reader name in `readsLiveDocument`. A root constant that starts with `$` is found (T-13).
- `importedPaths` reads a single or a double quote only, the same two as `RELATIVE_IMPORT` of
  `scripts/test-suite.mjs`. A dynamic `import()` with a backtick specifier is not seen. This is read
  from the pattern; no test covers it, and the plan's variants of AC-3 are the two quotes.
- The mutation list is scoped to `splitParts`, `readerFunctions`, `readsLiveDocument` and `LIVE_ARGS`, as the header of
  `proof/derivations.txt` says. It has no case for `FAMILY_MODULE`, `ROOT_CONSTANT`,
  `RELATIVE_SPECIFIER` or `FIXTURES_MODULE` (M-1 and M-2 cover one point each of the second and third).
  The verifier's probe shows that dropping the `^` or the `\.` of `FAMILY_MODULE`, or the `\b` of
  `from`, the `^` of the bare `import` or the `\b` of `import` in `RELATIVE_SPECIFIER`, changes no
  result on the inputs of T-2 and T-4 to T-7, so no test there pins them (`proof/anchor-probe.txt`).
  No criterion depends on these anchors; the gap is in how strongly the tests hold the patterns.
