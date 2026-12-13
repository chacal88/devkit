Verdict: rejected
Commit: 73a54384be8e40661c307f3572f49e610c10d067

## Coverage analysis — panel-null-stages-sentence (origin/main...HEAD)

### Findings
- [important] scripts/check.py:466 — [5] No test runs the identity check in a linked worktree, where .git is a file and every code change is made: replacing .exists() with .is_dir() leaves all four local-identity tests green (they only use git init), and check.py then passes a worktree whose shared config holds an example address. Write in plugins/openspec/hooks/check-local-identity.test.mjs: a repo() with an example email, one commit, git worktree add, then assertFails on the linked root (real git, the fixtures' git()).
- [nit] scripts/check.py:473 — [4] Dropping --local leaves every test green, because GIT_ENV points global and system config at /dev/null: an example address set only globally would then fail check.py with a command that removes nothing. Write in check-local-identity.test.mjs: a repository with no local identity, run with GIT_CONFIG_GLOBAL pointing at a file that holds an example address, passes.
- [nit] plugins/panel/hooks/change-panel.ts:66 — [4] The guard 'state.stages !== null returns unknown' is not pinned: T-6 uses GAPS (state running, code ready), which reaches unknown through default too, so removing the guard leaves it green, and a state with stages listed, an absent current stage and code wrong-branch (or state archived) would name a cause. Write in plugins/panel/hooks/screens.test.tsx: a second variant in T-6 with one of those values.
- [nit] scripts/check.py:469 — [3] The half 'Path(top).resolve() != ROOT' is not pinned: the fake-.git case of T-12 sits outside any repository, so top is None; without the comparison, a root with a stray .git folder inside another repository would be judged by that repository's identity. Write in check-local-identity.test.mjs: the fake .git folder nested inside a repo() that holds an example address, passing.
- [nit] scripts/check.py:476 — [3] The trailing '>' strip that H-4 states has no case: removing rstrip('>') leaves T-9 and T-10 green, and user.name 'Dev <dev@example.com>' would pass. Write in check-local-identity.test.mjs: that value as one more name in T-10.
- [nit] plugins/panel/hooks/screens.test.tsx:1516 — impossible fixture: state 'archived' with reason code marker-missing is a state no producer emits (changeState gives an archived state reason null, and every run fact that sets a code also replaces the state); the precedence over the code is already pinned by the possible variant above it (archive branch with wrong-branch).

In-scope surfaces: devkit-panel (`plugins/panel`, `claude plugin test`), devkit-openspec (`plugins/openspec`, `node --test` through `scripts/test-suite.mjs`), repository tooling (`scripts/check.py`, `scripts/test-map.json`)

Blocking gaps (8-10 without a plan): 0

Seams checked (by reading; mutation runs by this reviewer: 0; no test was run):

- `stageRowsOf` -> `noStagesLine`: caught by the `null-stages AC-1` tests and the edited D-8 test
- `stageRows` -> `noStagesLine`: caught by the `null-stages AC-1` tests (`stageText` in both languages) and the edited D-9 test
- `noStagesLine` archived by state and by own archive branch, before the reason code: caught by `null-stages AC-1 archived` (M-1 in `proof/mutations.txt`)
- `noStagesLine` reason-code switch (three codes and default): caught by the wrong-branch, previous-script, lost-marker and no-known-cause tests
- `noStagesLine` guard for listed stages: gap (F3)
- producer reason code -> panel switch: `reason.code` is the end's `why`; `previous-script` and `marker-missing` are pinned as `end.why` in `change-loop-compozy.test.mjs`, so no gap
- `archiveCommand` previous-script and marker-missing refusals, before `openspec archive`: caught by the two `null-stages AC-2 archive` tests (exit code, whole body in both languages, folder kept, empty archive)
- `main()` -> `check_local_identity`: caught by `local-identity AC-3` (the check runs as a process)
- `check_local_identity` in a linked worktree: gap (F1); `--local`: gap (F2); toplevel comparison: gap (F4); `>` strip: gap (F5)
- `scripts/test-map.json` entry: `proof/own-files.txt` shows `check-local-identity.test.mjs` selected

### Well covered

- The sentence of each cause, on both screens and in both languages: `expectCause` asserts the expected sentence and the absence of the other four, with literals of the test rather than values read from `text.ts`.
- The slice archive refusal: both causes go through `PL.main` and assert the rendered reply, exit 2 and that nothing moved; red before the fix (`proof/archive-red.txt`).
- The example-domain pattern: five matching forms and three near-miss domains; both anchors turn a test red (M-2, M-3).

### Summary
- 6 findings (0 blocking, 1 important, 5 nit) + 0 praise; open: F1, F2, F3, F4, F5, F6; fixed: none; refuted: none
