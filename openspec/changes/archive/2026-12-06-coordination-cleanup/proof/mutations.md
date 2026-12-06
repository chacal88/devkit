# Mutation proofs (design.md D-13)

Change: `coordination-cleanup`. Phase 1: G-1 to G-9, G-18 and G-19. Each mutation was written into
`plugins/openspec/hooks/delivery-row.mjs`, the named test file run alone
(`node scripts/test-suite.mjs <file>`, `TMPDIR=/private/var/tmp/devkit-suite`, fake git), and the
original bytes written back. After the last run the file hashes the same as before the first
(`sha256 4447674fb0122318...`), so no mutation is left over.

| Id | Mutation | File run | Failing test(s) named by D-13 | Exit |
| --- | --- | --- | --- | --- |
| G-1 | delete the `disable-auto-merge` early return of `deliveryRow` | `delivery-row.test.mjs` | `delivery-row: auto-merge still on is switched off before an ADR number the base took is renumbered` | 1 (1 failing in the file) |
| G-2 | drop `base: ctx.base` from the `rejoin-train` row | `delivery-row-release.test.mjs` | `coordinator-loop-fixes AC-13 T118 a change that left a train keeps rejoin-train with the base, whatever it conflicts in` | 1 (1 failing in the file) |
| G-3 | make `adrClash` return `undefined` | `delivery-row.test.mjs` | `upfront AC-11 adr: a number the base gave another file is renumbered to the next free one` | 1 (4 failing in the file) |
| G-4 | swap the two branches of the `noted ?` test | `delivery-row.test.mjs` | `conduct: a change PR in conflict only in release files is resolve-release-conflict with the paths (AC-6)`<br>`release-note AC-4 conduct: a noted change in a release-only conflict gets assign-release for the main session, never resolve-release-conflict` | 1 (15 failing in the file) |
| G-5 | make `trainRejoin` return `undefined` | `delivery-row-release.test.mjs` | `coordinator-loop-fixes AC-13 T117 an archive that left a train keeps its blocked stop-archive for a conflict outside the release files` | 1 (1 failing in the file) |
| G-6 | move `assign-release` out of `MAIN` | `delivery-row.test.mjs` | `release-note AC-4 conduct: actorOf gives assign-release to the main session` | 1 (2 failing in the file) |
| G-6 | move `assign-release` out of `MAIN` | `change-loop-guard-modes.test.mjs` | `release-note AC-4 loop: assign-release is a session step of the delivery with the number, the base, the branch and the command` | 1 (1 failing in the file) |
| G-7 | change the fallback's reason text | `delivery-row.test.mjs` | `conduct: a deliver-check step with no actor mapping stops the change with "unknown step <name>"` | 1 (1 failing in the file) |
| G-8 | delete the `answer` correction of `deliveryStep` | `delivery-row.test.mjs` | `conduct: deliveryStep maps every deliver-check step to its actor, agent and final state (design D9 table)` | 1 (1 failing in the file) |
| G-9 | add a fetch to `resolves`: `execGit(['-C', root, 'fetch', '-q', 'origin'], { stdio: 'ignore', timeout: 5000 })` | `change-loop-release-note.test.mjs`, the one test (`node --test --test-name-pattern 'fresh-base-check 9:'`) | `fresh-base-check 9: the two checkers never fetch, and their headers say so` | 1 (1 failing in the file) |
| G-18 | delete the `the overrides (design D9)` comment | `change-loop-next.test.mjs` | `change-loop decide: the B rows are exactly the steps the checkers can return` | 1 (1 failing in the file) |
| G-19 (a) | delete the line `const step = ` | `delivery-row.test.mjs` | `upfront AC-11 adr: a number the base gave another file is renumbered to the next free one`<br>`delivery-row: every function the module calls is declared in it or imported` | 1 (19 failing in the file) |
| G-19 (b) | delete `changeAdrs` from its import | `delivery-row.test.mjs` | `delivery-row: every function the module calls is declared in it or imported` | 1 (1 failing in the file) |

## Controls and notes

- G-1: `delivery-row.test.mjs` without the mutation: `suite: 1 files, 31 tests, 31 pass, 0 fail`. The
  moved `release-merge-conflict 13` passes under the mutation (it builds no ADR number clash, so no
  override applies to `disable-auto-merge`); the guard is proven by the new test D-13 names.
- G-9: the one test, never the whole file: under the mutation a later wait test of that file never ends.
  Control without the mutation, `node --test --test-name-pattern 'fresh-base-check 9:'
  plugins/openspec/hooks/change-loop-release-note.test.mjs`: exit 0, 1 test, 1 pass. Mutated: exit 1,
  `AssertionError [ERR_ASSERTION]: delivery-row.mjs hands git no fetch`.

## Phase 2: G-10 to G-14

Each mutation was written into the file named in its row, the named test file run alone
(`node scripts/test-suite.mjs <file>`, `TMPDIR=/private/var/tmp/devkit-suite`, fake git), and the
original bytes written back. Every run restored its file to the same hash: `scripts/check.py`
`sha256 56bbb55de4452b3b...`, `plugins/openspec/hooks/merge-setup.mjs` `sha256 c874bb25a2d1f1e1...`,
the same before the first mutation and after the last.

| Id | Mutation | File run | Failing test(s) | Exit |
| --- | --- | --- | --- | --- |
| G-10 | delete the `expect_literal("SECTION_RE", ...)` line of `check.py` | `guard.test.mjs` | `check.py panel parity: a changed SECTION_RE is a problem` | 1 (1 failing in the file) |
| G-11 | point `CHANGE_ID_RE` at `deliver-check.mjs` in `check.py` | `guard.test.mjs` | `check.py panel parity: the repository's own grammar.ts, deliver-check.mjs and guard.mjs give no problem`<br>`check.py panel parity: a CHANGE_ID_RE that differs from guard.mjs is a problem`<br>`check.py panel parity: a missing guard.mjs is a CHANGE_ID_RE problem` | 1 (3 failing in the file) |
| G-12 (a) | `return` before the `NOT_IDS` comparison of `check.py` | `guard.test.mjs` | `check.py panel parity: a name grammar.ts adds to NOT_IDS is a problem`<br>`check.py panel parity: a name locateChange changes is a NOT_IDS problem`<br>`check.py panel parity: a deliver-check.mjs without the locateChange anchor is a NOT_IDS problem`<br>`check.py panel parity: a grammar.ts without NOT_IDS is a problem`<br>`check.py panel parity: a missing deliver-check.mjs is a NOT_IDS problem, named` | 1 (5 failing in the file) |
| G-12 (b) | delete the `NOT_IDS` comparison's "not found" branch | `guard.test.mjs` | `check.py panel parity: a missing deliver-check.mjs is a NOT_IDS problem, named` | 1 (1 failing in the file) |
| G-12 (c) | make that branch silent (`pass` in place of the problem) | `guard.test.mjs` | `check.py panel parity: a missing deliver-check.mjs is a NOT_IDS problem, named` | 1 (1 failing in the file) |
| G-13 | delete the early return for a tree with no `grammar.ts` | `guard.test.mjs` | `check.py panel parity: a tree with no grammar.ts gives no problem` (with six `install-scope`, `changelog` and `language lint` tests, whose trees have no panel either) | 1 (7 failing in the file) |
| G-14 | add an async function holding `await import('./delivery-row.mjs')` to `merge-setup.mjs` | `release-note.test.mjs` | `coordination-cleanup AC-8: the three files consumer CI downloads import neither the deleted conductor nor the delivery row` | 1 (1 failing in the file) |

- G-12 (a): the missing-`deliver-check.mjs` tree still exits 1 through `SECTION_RE`'s "not found"; its test
  fails because it asks for the line naming `NOT_IDS`.
- Controls, on the unmutated tree: the eleven `check.py panel parity` tests and the G-14 test pass; both
  whole files pass in `proof/phase-2-alone.txt`.
- Red before the change: with `check.py` still reading the deleted conductor, seven of the eleven parity
  tests failed (the positive, the two `CHANGE_ID_RE` ones and four `NOT_IDS` ones); the other four pin
  behaviour the old check already had.

## Phase 3: G-15

The mutation was written into `plugins/compozy/kit/templates/bin/devkit-kit`, the test file run alone
(`node scripts/test-suite.mjs plugins/compozy/kit/scripts/devkit-kit.test.mjs`,
`TMPDIR=/private/var/tmp/devkit-suite`), and the original bytes written back. The file hashes the same
before and after (`sha256 2aa87aad7838acd0...`).

| Id | Mutation | File run | Failing test(s) | Exit |
| --- | --- | --- | --- | --- |
| G-15 | add `conduct-check` back to the template's `case` | `devkit-kit.test.mjs` | `compozy-resolver subcommands: conduct-check is unknown and exits 3` | 1 (1 failing in the file) |

- Control, unmutated: `suite: 1 files, 30 tests, 30 pass, 0 fail`.
- The renamed `lists all six` test passes under this mutation: it pins that the message names the six
  subcommands, not the `case`.
- Red before the change: against the old template the G-15 test failed (`no conduct-check found` in
  place of `unknown subcommand`); 29 of 30 passed.

