<!-- devkit-stage tasks result=passed attempt=1 commit=b0955e54343418f458167de7f3bccaadc5914966 -->
# Tasks

Change: `guard-no-active-change-sibling-worktree` · Script: `devkit-lite` (no `design.md`) · Date: 2026-12-08 · Plan base: `origin/main` 3784d582.

Edited: `plugins/openspec/hooks/guard.mjs` (the predicate and its three call sites) and
`plugins/openspec/hooks/guard.test.mjs` (added cases, fixtures and their comment), plus this change's
folder (`release.md`, `specs/change-stages/spec.md`). Not edited: `scripts/test-map.json` (no test file
is added or moved; `guard.test.mjs` selects itself), any pack manifest, any other test.

Every check that runs a test is the conducting session's, run after the coordinator grants the machine
slot: as a background command of the tool, never with a shell `&`, with `env TMPDIR=/var/tmp/devkit-suite`
in front, and never while `/var/tmp/devkit-suite/whole-suite.lock` exists (check it again after the run).
Each gate's and mutation run's output is saved under
`openspec/changes/guard-no-active-change-sibling-worktree/proof/` as extracted lines only, home paths
redacted.

What the guard does today (probe, scratch pair of worktrees): in `guardEdit` the line
`const ch = resolveChange(root); if (!ch) return;` and in `judgeTarget` the line `if (!ch) return;`
allow every write in a checkout with no active change; `resolveChange` returns null at
`if (changes.length === 0) return null;` (`plugins/openspec/hooks/guard.mjs`).

The predicate: `siblingApprovalViolation(root, c, actor, rel)`, exported, called by `guardEdit`, `judgeTarget`
and the shell patch branch (`UNREADABLE`) in place of their `!ch` returns. Conditions, in order, each with its
test below: (1) `c.kind` is `code`; (2) not an `adr-author` write of a decision record (`isDecisionRecord(rel)`);
(3) the git seam lists other checkouts (a failing listing, a prunable or bare entry, the root itself and a
missing folder are no sibling); (4) the sibling resolves, with `resolveChange(sibling, {}, branch)`, to one
change, not null and not ambiguous; (5) `asksLiteApproval(sibling, changeDir(...))`; (6) the existing
`liteApprovalViolation(sibling, name)` is not null. The refusal is that function's message plus
` The change is in the sibling worktree <path>.` There is one English message; the guard has no language table
for it (only the spend readout has `SPEND_MESSAGES`). No second approval reader is written.

Pins searched before the plan: `no recorded plan approval` is asserted by the `lite-plan-approval T7 guard` and
`guard-test-write-before-approval` cases of `guard.test.mjs` and named by
`change-loop-declared-ends.test.mjs` (the flow page's troubleshooting table); the message is not edited, so
neither changes. The existing case `worktree: an Edit of a file in a worktree is gated by the worktree change`
allows a write in a main checkout beside a sibling `devkit` change: the sibling rule reads only `devkit-lite`, so
it stays green unedited. Tests that count the git calls of the guard: none found (`grep -n "worktree list"
plugins/openspec/hooks/*.test.mjs`).

Names: every new case's name starts with `guard-no-active-change-sibling-worktree `, no existing name does, so
`^guard-no-active-change-sibling-worktree` selects exactly the new cases (8 AC-1, 1 AC-2, 8 AC-3 and 2 AC-4 cases = 19). Fixture
`siblingWorld({ change, config })`: `gitRepo({ config, files: { 'openspec/changes/archive/.gitkeep': '' } })`, a
worktree `other` with no change and a worktree `wt` carrying `openspec/changes/feat/` from `change` (default the
file's `lite3`), as `worktreeRepo` builds its one; it returns `{ main, wt, other }`. Writes are made in `other`
with `editAt` and `bashAt`.

Test table:

| Id | Variant | Proof (case name after the prefix) | Tasks |
|---|---|---|---|
| AC-1 | `wt` has no `approval.md`, the main session, `tdd-implementer`, `e2e-tester`, each to `src/a.ts` and `plugins/x/flow-check.test.mjs` | `AC-1 refused: no approval.md, written by <who>` (3 cases, exit 2, message with the sibling path) | 1.1, 1.3 |
| AC-1 | same, `Status: NEEDS-REVISION` | `AC-1 refused: NEEDS-REVISION, written by <who>` (3 cases) | 1.1, 1.3 |
| AC-1 | a shell redirect `cat > <other>/src/a.ts` | `AC-1 refused: a shell redirect` | 1.1, 1.3 |
| AC-1 | a patch whose diff cannot be read | `AC-1 refused: an unreadable patch` | 1.1, 1.3 |
| AC-2 | `approval.md` APPROVED written in `wt` (the file `record-approval` writes): the same writes in `other`, each writer | `AC-2 allowed after approval` (one case, each of the four writers) | 1.1, 1.3 |
| AC-3 | no sibling worktree (a lone checkout) | `AC-3 allowed: no sibling` | 1.1, 1.3 |
| AC-3 | sibling change on the `devkit` schema, no readiness | `AC-3 allowed: a devkit sibling` | 1.1, 1.3 |
| AC-3 | sibling with no active change | `AC-3 allowed: a sibling with no change` | 1.1, 1.3 |
| AC-3 | sibling change on flow 2 | `AC-3 allowed: a sibling on flow 2` | 1.1, 1.3 |
| AC-3 | sibling with two changes | `AC-3 allowed: a sibling with two changes` | 1.1, 1.3 |
| AC-3 | `openspec/changes/x/tasks.md` and `.claude/x.md` in `other` | `AC-3 allowed: planning paths` | 1.1, 1.3 |
| AC-3 | `adr-author` writes `docs/adr/0001-x.md` in `other` | `AC-3 allowed: the adr-author's record` | 1.1, 1.3 |
| AC-3 | a checkout with its own change is judged by it, not the sibling | `AC-3 allowed: own change approved beside an unapproved sibling` | 1.1, 1.3 |
| AC-4 | predicate exported and the production path's | `AC-4 siblingApprovalViolation is exported`; `AC-4 returns null for a path outside code` (call with `{ kind: 'planning' }`) | 1.1, 1.3 |
| AC-4 | existing cases unedited | `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` shows 0 in its deleted column | 2.4 |
| AC-5 | mutations: predicate returns null; condition 5 removed; condition 6 inverted | named in 1.4, each with the cases that go red | 1.4 |

## 1. The predicate

- [x] 1.1 In `plugins/openspec/hooks/guard.test.mjs`, after the `guard-test-write-before-approval` cases, add the fixture `siblingWorld` and the cases of the test table, with one `// Invariant: ... Layer: ... Suite: ...` comment; verify with `env TMPDIR=/var/tmp/devkit-suite node --test --test-name-pattern='^guard-no-active-change-sibling-worktree' plugins/openspec/hooks/guard.test.mjs` that the AC-1 cases fail (red) on the unchanged `guard.mjs` and the AC-2, AC-3 and AC-4 allowed cases pass, except the two AC-4 cases, which fail too (the predicate is not exported yet). Conductor, under the slot. Covers AC-1, AC-2, AC-3, AC-4.
- [x] 1.2 In `plugins/openspec/hooks/guard.mjs` add and export `siblingApprovalViolation` (right after `liteApprovalViolation`, reusing it, `asksLiteApproval`, `resolveChange`, `isDecisionRecord` and `execGit`) and call it in `guardEdit`, in `judgeTarget` and in the patch branch where the code now returns on `!ch`; verify that the command of 1.1 reports every new case passing and the file's other cases unchanged. Conductor, under the slot. Covers AC-1, AC-2, AC-3, AC-4.
- [x] 1.3 Conductor: red by mutation, after 1.2 is green. Mutation A: `return null;` first in `siblingApprovalViolation`; expect the 8 AC-1 cases red. Mutation B: delete the `isDecisionRecord` exemption; expect `AC-3 allowed: the adr-author's record` red. Mutation C: delete the `c.kind` condition; expect `AC-3 allowed: planning paths` red. Mutation D: invert the result of `liteApprovalViolation` inside the predicate (`v ? null : 'x'`); expect every AC-1 case and `AC-2 allowed after approval` red. Save each run's summary and failing case names as `proof/mutation-a.txt` to `proof/mutation-d.txt`; undo each; after the undos `git diff --stat origin/main -- plugins/openspec/hooks/guard.mjs` shows only the task 1.2 hunks. Covers AC-5.
- [x] 1.4 Gate: `node scripts/test-suite.mjs --own-files --direct` green; its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-2, AC-3, AC-4.
- [x] 1.5 Gate: `python3 scripts/check.py` exits 0.
- [x] 1.6 In `openspec/changes/guard-no-active-change-sibling-worktree/release.md` write the release note (pack `devkit-openspec`, patch) and verify `python3 scripts/check.py` still exits 0.

## 2. Validation

- [ ] 2.1 Gate: `node scripts/test-suite.mjs --own-files` green after the last merge of the base (the evidence gate); its `selected` lines and `suite:` line are their own `pass` row of `evidence.md`. Covers AC-1, AC-2, AC-3, AC-4.
- [ ] 2.2 Gate: `python3 scripts/check.py` exits 0 after the last merge of the base.
- [ ] 2.3 The new cases under CI's branch variable: `env TMPDIR=/var/tmp/devkit-suite GITHUB_HEAD_REF=guard-no-active-change-sibling-worktree node --test --test-name-pattern='^guard-no-active-change-sibling-worktree' plugins/openspec/hooks/guard.test.mjs` reports every case passing; its summary lines are a row of `evidence.md`. Covers AC-1, AC-2, AC-3.
- [ ] 2.4 No test edited: `git diff --numstat origin/main -- plugins/openspec/hooks/guard.test.mjs` shows 0 in its deleted column; the output is a row of `evidence.md`. Covers AC-4.
- [ ] 2.5 Gate: `openspec validate guard-no-active-change-sibling-worktree --type change --strict` passes.
