<!-- devkit-stage evidence result=passed attempt=1 commit=07b8db2c911431a74efdcbb8e549337f9035348a -->
Commit: 07b8db2c911431a74efdcbb8e549337f9035348a

# Evidence: blocked-why-held

The phase gate ran once, by the coordinating session, at 07b8db2c (nothing after it but `tasks.md` ticks and `proof/` files). This verification read that output and ran only `openspec validate` and read-only greps; it ran no suite.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.6 | `node scripts/test-suite.mjs --own-files` | pass: selective gate, 27 `selected` lines and `suite: 27 files, 3001 tests, 3001 pass, 0 fail, 1770.0s, concurrency 2` in `openspec/changes/blocked-why-held/proof/gate-1.6.txt`. An earlier run (`proof/gate-1.6-psim-openspec-path.txt`) had 1 failure, `flow-check AC-9`, caused by this machine's `openspec` wrapper on PATH; with the fnm v26 `openspec`, that file passed alone (`proof/gate-1.6-flow-check-rerun.txt`: `suite: 1 files, 177 tests, 177 pass, 0 fail`) and the full re-run above was green. This is the selective gate, not a whole-suite pass. |
| 1.6 | `python3 scripts/check.py` | pass: all checks passed, recorded at the end of `proof/gate-1.6.txt` |

Other checks (task checks, not gates): `proof/checks-1.2-1.4.txt` (7 files, 915 tests, 915 pass, 0 fail); `proof/own-files-pattern-1.4.txt` (27 files, 30 tests, 30 pass, no `refused:` line); `openspec validate blocked-why-held --type change --strict` run now: valid. `git diff origin/main -- openspec/specs/` is non-empty only because the local `origin/main` is ahead of the merge base; between the merge base and HEAD the branch changes nothing under `openspec/specs/`.

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `reply blocked --param why=held` exits 0, prints `devkit-end: x blocked` first, then the `held` text in en and pt-BR | `proof/reply-held.txt`: real run in the worktree, both languages exit 0; first line `devkit-end: blocked-why-held blocked`; en reply holds "it waits for the coordinator's word before it opens or merges its pull request", pt-BR reply holds "espera a palavra do coordenador antes de abrir ou fazer o merge do pull request". The `blocked-why-held AC-1` test passes in the gate. | pass |
| AC-2 | Both tables hold `blocked-why.held`; the tests that render every `blocked-why` code render it | `change-loop.mjs` lines 417 (en) and 723 (pt-BR) hold the key. `change-loop.test.mjs` and `roadmap-loop.test.mjs` (key parity, `renderings`, `BLOCKED_PARAMS`) pass in `proof/checks-1.2-1.4.txt` and in the gate. | pass |
| AC-3 | A `/devkit change` run whose last marker is a `held` end is let stop by the stop hook | `proof/stop-held.txt`: `guard.mjs stop` refuses before the reply (exit 2, why `stage-ready`) and allows after the `reply blocked why=held` output (exit 0, why `end-recorded`). | pass |
| AC-4 | `changeState` of a declared `blocked` end with `why: held` has `reason.code` `held`, the `held` text and the title `⛔ <stage icon> <id>` | `proof/roadmap-held.txt`: `roadmap-loop.mjs reply blocked ... why=held` recorded `declared.a = {state: blocked, why: held}` in the run file. The `blocked-why-held AC-4` test (state, reason code and text, title form) passes in the gate; the readout itself was not run apart from that test. | pass |
| AC-5 | A run file held on `held` is not counted by `waitsForPlace` | The `blocked-why-held AC-5` test passes in the gate (it pins base behaviour: a recorded end is no `own` entry, so no wake). `proof/roadmap-held.txt` shows the in-flight entry gone after the end. | pass |
| AC-6 | The devkit and devkit-session skills say how a session declares a hold | `plugins/openspec/skills/devkit/SKILL.md` line 120 and `plugins/openspec/skills/devkit-session/SKILL.md` line 28 name `reply blocked --param id=<id> --param why=held` (grep). The `blocked-why-held AC-6` skill test passes in the gate; `python3 scripts/check.py` passes. | pass |

Defects found: none.
