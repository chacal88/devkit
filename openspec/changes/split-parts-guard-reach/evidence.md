<!-- devkit-stage evidence result=passed attempt=5 commit=54f337674065169d2c7eb99f4a03d60277a06b56 -->
Commit: 54f337674065169d2c7eb99f4a03d60277a06b56

# Evidence: split-parts-guard-reach

## Verification

Date: 2026-12-12. State: updated for the second review fix (round 2, F9), `cc27eb89`. **The stage header
and the `Commit:` line above are stale**: they keep `54f33767`, the last code the evidence gate ran on. The
gate has not been re-run at `cc27eb89`, so this file records no pass of the stage for that commit, and no
review has run on it. The verifier ran no test file and no suite; the test runs cited here were saved under
`proof/` by the conducting session. `origin/main` as fetched in the worktree is `719ab3d5`, the plan base
(no fetch was made here).

Run by the verifier at `54f33767`: `python3 scripts/check.py` (`all checks passed`),
`node --check plugins/openspec/hooks/guard.test.mjs` (exit 0),
`openspec validate split-parts-guard-reach --strict` (valid, `skip_specs`), a `grep -rnF "$HOME"` over
`proof/` (no hit), and two in-memory probes of the helpers on fixed strings (under Known limits).

### Review fix of round 1

Both round 1 verdicts were `rejected` at `0234d827` (`review.md`). Round 2 ran at `4b5943b8` (next section).

- Blocking, the planned-map section missing from `proof/selection-map-only.txt`: added in `68e1bcca`.
- `7b53e2b8` adds cases inside existing tests. Its red run, with the helpers unchanged, had 16 pass and
  2 fail (T-11 and T-12), exit 1 (`proof/red-review-fix.txt`).
- `0c78908b` widens `readerFunctions` to a block-bodied arrow, a wrapped arrow, an arrow with a call as a
  default parameter and a function expression.
- Green run and mutations (`proof/derivations-review-fix.txt`, tree `7b53e2b8` plus the widened helper
  before its commit): unmutated 18 tests, 18 pass, exit 0; then 22 mutations, one at a time, each
  `# exit 1`, covering the new forms and anchors and the round 1 guards (the `m` flag of
  `RELATIVE_SPECIFIER`, `resolve` in `ROOT_CONSTANT`, the `^` and `\.` of `FAMILY_MODULE`, both conditions
  of `liveReaders`). The `s` flag case is headed with no find and replace lines.
- The code is now wider than the text of `tasks.md` H-3, which still describes the arrow pattern as
  "an arrow, its body on the line". No plan file was edited; the coordinator accepted the fix without
  a plan edit.

### Review fix of round 2 (F9)

Round 2, at `4b5943b8`: `test-coverage-reviewer` approved, `code-quality-reviewer` rejected, consensus
FAIL (round 2/2) (`review.md`, `reviews/`). The blocking finding (F9): the patterns of `readerFunctions`
consumed the text after the captured name, so a run-on match swallowed a reader declared after it.

- Red run (`proof/red-review-fix-2.txt`): `2a78b7d1` adds one case each to T-11 and T-12, with the helpers
  as at `1bcfd95d`: 18 tests, 16 pass, 2 fail, exit 1, each giving `['tmp']` for `['tmp', 'readLive']`.
- Fix, `cc27eb89`: in both patterns everything after the captured name is a lookahead.
- Green run and mutations (`proof/mutations-review-fix-2.txt`, `2a78b7d1` plus the fix): unmutated 18
  tests, 18 pass, exit 0. The lookahead removed from the assignment pattern alone turns T-11 red, and from
  the declaration pattern alone T-12 (17 pass, 1 fail, exit 1 each).
- Lone run of `guard.test.mjs` with the fix, load under 12 (same file): `suite: 1 files, 337 tests, 337
  pass, 0 fail, 84.9s, concurrency 3`, exit 0.

### Gates

The rows below are as at `54f33767`. The evidence gate has **not** been re-run at `cc27eb89`, and no gate
row is recorded for that commit.

| Gate | Command | Result |
|---|---|---|
| 1.11 own files | `node scripts/test-suite.mjs --own-files --concurrency=3` | pass: exit 0 at `54f33767`, run with the prefix `env TMPDIR=/var/tmp/f` (`tasks.md` says `/var/tmp/d`). `suite: 7 files, 546 tests, 546 pass, 0 fail, 81.5s, concurrency 3`. The 7 `selected` lines, under `plugins/openspec/hooks/`: `git-seam.test.mjs` by `guard.test.mjs`; `guard.test.mjs`, `test-map-documents.test.mjs` and `test-suite.test.mjs` by `guard.test.mjs, scripts/test-map.json`; `test-map-skills.test.mjs` by `scripts/test-map.json`; `test-tmp.test.mjs` and `unnumbered-adr-citations.test.mjs` by `guard.test.mjs`. The run printed a `nested run root:` notice (that TMPDIR resolves to 18 bytes, over 11, for the run roots `test-suite.test.mjs` makes); no test failed. Full lines in `proof/gate-evidence.txt`. Count per file, from the run's `=== ` blocks (`proof/gate-counts.txt`): `git-seam` 18, `test-map-documents` 10, `unnumbered-adr-citations` 10, `test-tmp` 12, `test-map-skills` 3, `test-suite` 156, `guard` 337, total 546 |
| 1.11 check | `python3 scripts/check.py` | train: proven by the train record (`devkit.delivery.train` on `origin/main` names this part and the change does not edit the key); it also printed `all checks passed` in `proof/gate-evidence.txt` and in the verifier's own run at `54f33767` |

### Acceptance criteria

The names T-1 to T-16 are the tests of `tasks.md` H-5, in `plugins/openspec/hooks/guard.test.mjs`. The
latest saved run of the `split-parts-` tests is the unmutated case of `proof/mutations-review-fix-2.txt`
(18 tests, 18 pass, exit 0). The first red run (`proof/red.txt`, tests of `69f66bc1` on Cases were added inside existing tests after the first red run (`git diff 69f66bc1 cc27eb89 --
and no map line) had 18 of 18 failing.

| AC | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | A change whose only own file is `scripts/test-map.json` selects `guard.test.mjs` | Full tier and direct tier: the task 1.2 command, at the base map, named `test-map-documents`, `test-map-skills` and `test-suite` only; on the planned map it names `guard.test.mjs` and those three, in both tiers (`proof/selection-map-only.txt`, sections `# base map` and `# planned map`). The map is unchanged by the review fix. T-1 pins the entry and that `guard.test.mjs` is not slow | pass |
| AC-2 | The fixtures-key guard finds the split families from the files on disk, so a new family module with no key, or with a wrong key, fails the test | Families from disk: a scratch `change-loop-zeta-fixtures.mjs` turned the fixtures-keys test red with `change-loop-zeta-fixtures.mjs has an importer` (`proof/new-family-on-disk.txt`, exit 1); T-2, now with two more negative names. That scratch module had no importer, so it stops at the importer assertion. No key: T-3 (the `misses` string for a family module that a test imports). Wrong key: T-3 (the `lists` and `misses` strings), and on the live map an importer dropped from the remote key failed the test (`proof/derivations.txt`) | pass |
| AC-3 | The guard sees an import of a fixtures module in any quote and import form | Single and double quote in the `from` form (T-4, with a multi-line list), bare `import` (T-5, now also below line 1) and `import()` (T-6); a `../` specifier resolved to the module or not (T-7). `proof/mutations.txt`: M-1 (closing quote made free) failed T-4. "Any quote" is read as the plan's "either quote": see the known limits | pass |
| AC-4 | The live-reader guard finds the parts from the same families, and finds a live read through any root constant or reader function declared in the part or in a fixtures module it imports, in either path form | Parts from the families: T-8, and the live-readers test on the tree. Root constant, join, `resolve` and URL form: T-9, T-10. Reader function, one-line, `async`, bare parameter, block body, wrapped and call default: T-11; declaration and function expression: T-12. A reader declared after a run-on match: one case each in T-11 and T-12, red before `cc27eb89` and each pinned by a mutation (`proof/red-review-fix-2.txt`, `proof/mutations-review-fix-2.txt`). Declared in the part and in a fixtures module it imports (directly and through a second module): T-16, which also shows that a part with no import, with a non-fixtures import or with an absent fixtures module is not counted. Segments and slash path: T-13, T-14. No temporary-project path, object key or source string: T-13, T-15. The live-readers test (`split-parts-loose-ends AC-4 live readers`) now also asserts that the derived set equals the four files of `delivery.live`, and its `budget` mutant shows that a missing one fails. "Any" holds for the declaration shapes above: see the known limits | pass |

### Other proof

- Counts: `guard.test.mjs` had 321 tests before (`proof/before-counts.txt`, head `b296a5c7`) and 337
  after the first implementation (`proof/after-counts.txt`), 16 more; `test-map-documents.test.mjs` 10
  and 10. The review fix adds no test name: its cases are inside existing tests, so `guard.test.mjs` has
  337 tests before and after it and both gate runs total 546. The second fix adds no test name either (337 in its lone run). The 18 tests of the `^split-parts-` pattern
  are the 16 new ones plus the 2 `split-parts-loose-ends` tests this change edits. A lone run of `guard.test.mjs` at `54f33767` after the gate had
  `suite: 1 files, 337 tests, 337 pass, 0 fail, 80.8s, concurrency 3`, exit 0 (`proof/gate-counts.txt`).
- Mutations of task 1.6 (`proof/mutations.txt`): M-1, M-2 and M-3 applied together failed exactly
  three tests, T-4, T-9 and T-15, exit 1.
- Earlier one-at-a-time mutations (`proof/derivations.txt`): 33 cases, each `# exit 1`, on the helpers
  before the review fix; its `readerFunctions` cases ran on the narrower patterns.
- Greps (`proof/greps.txt`, head `69f66bc1`): the hits for `split-parts-guard-reach AC-` are all in
  `guard.test.mjs`. Scope (`proof/scope.txt`): outside the change folder only `scripts/test-map.json`
  and `plugins/openspec/hooks/guard.test.mjs` changed; the review fixes changed no file outside the change folder but the latter.

### Beyond the plan text

Cases were added inside existing tests after the first red run (`git diff 69f66bc1 0c78908b --
plugins/openspec/hooks/guard.test.mjs`). There is no new test name. The first batch was never run red
against the stubs; its proof that it can fail is `proof/derivations.txt`.

| Test | Added before round 1 | Added by the review fixes |
|---|---|---|
| T-2 (`splitFamilies`) | none | 2 negative names: a prefix before `change-loop-`, `-fixtures-mjs` |
| T-5 (bare `import`) | none | 1 positive: an import below line 1 |
| T-8 (`splitParts`) | 4 negative file names | none |
| T-9 (`rootConstants`) | none | 1 positive: `resolve` |
| T-11 (arrow readers) | 3 negatives | `async`, bare parameter, block body, wrapped, call default, spaces before a line break, and negatives for a body that ends before the `join`; round 2: 1 positive, a reader declared after a run-on arrow |
| T-12 (declaration readers) | 4 negatives | function expression: block and one-line positives, another folder and two ended bodies as negatives; round 2: 1 positive, a reader declared after a run-on declaration |
| T-13 to T-15 (`readsLiveDocument`) | 1 positive and 10 negatives | none |
| T-16 (`liveReaders`) | none | 2 negative parts: a non-fixtures import, an absent fixtures module |
| `split-parts-loose-ends AC-4 live readers` | none | the derived set equals the four files of `delivery.live` |

### Known limits

Read from the helpers at `54f33767` and probed in memory on fixed strings (no test file run). The run-on
item was rewritten and probed the same way at `cc27eb89`. No test states these limits.

- `readerFunctions` does not find: a parameter list with two levels of parentheses; a `function`
  declaration with a call as a default parameter; a parameter list over several lines; a body opened by
  `=> (` or by a call whose `join` is on a later line; a `{` followed by a comment on its line.
- A named function expression (`const r = function named(p) {`) is reported under `named`, not `r`, so
  calls of `r` are not seen.
- An indented closing brace does not end a block: the read goes on to the next line that starts with
  `}`. A one-line declaration runs on the same way. Both can report a function that is no reader. Since
  `cc27eb89` only the name is consumed, so a run-on no longer hides a later declaration: the extra name can
  only add a part to the derived set, which can only turn the live-readers test red.
- A reader whose name starts with `$` is listed by `readerFunctions`, but its calls are not counted,
  because of the leading `\b` in `readsLiveDocument`. A root constant that starts with `$` is found
  (T-13).
- `rootConstants` does not find a `join(` over several lines, a `dirname(dirname(dirname(...)))` root or
  `join(HERE, '../../..')`. A read written `resolve(ROOT, 'docs', 'adr')` is not counted.
- `importedPaths` reads a single or a double quote only, the same two as `RELATIVE_IMPORT` of
  `scripts/test-suite.mjs`: a backtick `import()` is not seen.
- Unpinned anchors: of those `proof/anchor-probe.txt` lists, the `^` and `\.` of `FAMILY_MODULE` are now
  pinned (`proof/derivations-review-fix.txt`, with the `m` flag of `RELATIVE_SPECIFIER`). The `\b` of
  `from`, the `^` of the bare `import` and the `\b` of `import` in `RELATIVE_SPECIFIER` still change no
  result on the 15 inputs of T-4 to T-7 at this code (verifier probe, not saved under `proof/`).
- Round 1 nits with no new case, by reading the tests: two roots at once in `readerFunctions`, a part
  that calls no live read while a fixtures module it imports does, and a module named plain
  `fixtures.mjs`.
