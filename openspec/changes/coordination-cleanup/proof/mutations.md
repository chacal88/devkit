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
