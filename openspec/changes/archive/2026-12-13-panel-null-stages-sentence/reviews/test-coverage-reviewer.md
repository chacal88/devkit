Verdict: approved
Commit: bd7bf9e5f044574af98b5fb66b227349d617f1d8

## Coverage analysis — panel-null-stages-sentence (re-check after the merge of train 138, 230a7b7e..HEAD)

### Findings
- [important] scripts/check.py:467 — [5] No test ran the identity check in a linked worktree, where .git is a file: replacing .exists() with .is_dir() left every local-identity test green and check.py would pass a worktree whose shared config holds an example address. · fixed in 9fb6f1ba
- [nit] scripts/check.py:474 — [4] Dropping --local left every test green, because GIT_ENV points global and system config at /dev/null: an example address set only globally would fail check.py with a command that removes nothing. · fixed in 9fb6f1ba
- [nit] plugins/panel/hooks/change-panel.ts:66 — [4] The guard 'state.stages !== null returns unknown' is not pinned: T-6 uses GAPS (state running, code ready), which reaches unknown through default too; write a second variant of T-6 in plugins/panel/hooks/screens.test.tsx with stages listed, an absent current stage and code wrong-branch or state archived.
- [nit] scripts/check.py:470 — [3] The half 'Path(top).resolve() != ROOT' is not pinned: without it, a root with a stray .git folder inside another repository would be judged by that repository's identity; write in check-local-identity.test.mjs a fake .git folder nested inside a repo() that holds an example address, passing.
- [nit] scripts/check.py:477 — [3] The trailing '>' strip of H-4 had no case: removing rstrip('>') left T-9 and T-10 green and user.name 'Dev <dev@example.com>' would pass. · fixed in 9fb6f1ba
- [nit] plugins/panel/hooks/screens.test.tsx:1516 — Impossible fixture: state 'archived' with reason code marker-missing is a state no producer emits; the precedence over the code is already pinned by the possible variant above it (archive branch with wrong-branch).
- [nit] openspec/changes/panel-null-stages-sentence/specs/devkit-panel/spec.md:34 — [2] The narrowed scenario's new clause (state archived with root null keeps the unread line, not 'it is archived') has no test: the root: null tests of screens.test.tsx use a running state, so an archived-only reorder ahead of unreadLine stays green; write beside T-4 a { state: 'archived', root: null } case on both screens expecting the noRoot line ('has no worktree on this clone').

In-scope surfaces: devkit-panel (`plugins/panel`, `claude plugin test`), devkit-openspec (`plugins/openspec`, `node --test` through `scripts/test-suite.mjs`), repository tooling (`scripts/check.py`, `scripts/test-map.json`)

Blocking gaps (8-10 without a plan): 0

Scope of this round: the previous findings and the lines changed since `230a7b7e`. The range changes no product or test line of this change; it holds the base merge `4475a3af` and the change's own records. The one conflicted file, `scripts/check.py`, keeps the base's `HOME_SLUG` and this change's `EXAMPLE_DOMAIN` and `check_local_identity` as independent definitions, with no condition joined, so the merge adds no new behaviour to test. The base's files in the range were not reviewed as this change's.

Seams checked (by reading; mutation runs by this reviewer: 0; no test was run):

- `check_local_identity` in a linked worktree (`.git` is a file): caught by `local-identity AC-3 a linked worktree...` (exit 1 and the exact line)
- `git config --local`: caught by `local-identity AC-3 an example address set only in the global config passes...`
- trailing `>` strip: caught by the `Dev <dev@example.com>` case of T-10
- `check_local_identity` beside the base's `HOME_SLUG` change: the six identity tests pass on the merged tree (`proof/merge-138.txt`) and are selected by the evidence gate at `4475a3af` (`proof/own-files.txt`, 4736 of 4736)
- `noStagesLine` guard for listed stages: gap (F3); toplevel comparison: gap (F4); archived with no worktree: gap (F7)

The two review mutations of `proof/identity-review.txt` were not run again on the merged `scripts/check.py`, and `evidence.md` says so; the lines of `check_local_identity` and its tests did not change, so the result by reading stands. The panel run (500 of 500) predates the merge, which touched no file under `plugins/panel/`.

### Well covered

- The linked-worktree test proves its own precondition (`.git` is a file) before it asserts the refusal, so it cannot pass as a second main-checkout case.
- The global-config test uses a repository with no local identity, so only the `--local` read decides its result.

### Summary
- 7 findings (0 blocking, 1 important, 6 nit) + 0 praise; open: F3, F4, F6, F7; fixed: F1, F2, F5; refuted: none
