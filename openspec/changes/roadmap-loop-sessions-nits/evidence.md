<!-- devkit-stage evidence result=passed attempt=1 commit=803be5242b10a7f997871d0258852099edb2ba4a -->
Commit: 803be5242b10a7f997871d0258852099edb2ba4a

# Evidence: roadmap-loop-sessions-nits

## Verification

The product and test files last changed in e8325e66; the commit after it touches only `proof/gate.txt` and the ticks
of `tasks.md`. `origin/main` is the local ref f40d5f4c (not fetched). The surfaces touched are a hook script, a skill
text and two test files: there is no UI, API or deploy step to exercise.

The gate of task 1.11 was run before this verification and was not run again here: its row is read from
`proof/gate.txt`. The same holds for the rows that name a `proof/` file and say "recorded by the implementation".
Rows that say "run here" were run in this verification.

### Gates

| Gate | Command | Result |
|---|---|---|
| 1.11 gate, own files | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 81 files, 5590 tests, 5590 pass, 0 fail, 1499.3s, concurrency 3`, exit 0; recorded by the implementation; its 81 `selected` lines are in `proof/gate.txt` |
| 1.1 T3 and T-36 at the base | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^(roadmap-loop-sessions-nits T3\|roadmap-run-preopens-sessions T-36)"` | pass: green on the base as the plan expects, 1 file, 3 tests, 3 pass, 0 fail; recorded by the implementation, `proof/t3-base.txt` |
| 1.2 mutation M1 (no-object item reads as whole) | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits T3"` | pass: red under M1 as the plan expects, 1 test, 0 pass, 1 fail on `conductedOf: an item that is no object`; recorded by the implementation, `proof/mutation-m1.txt` |
| 1.2 mutation M2 (key check removed) | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits T3"` | pass: red under M2 as the plan expects, 1 test, 0 pass, 1 fail on `conductedOf: an item key that is no change id`; recorded by the implementation, `proof/mutation-m2.txt` |
| 1.2 mutation M3 (`some` becomes `every`) | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits T3"` | pass: red under M3 as the plan expects, 1 test, 0 pass, 1 fail on `conductedOf: a malformed item beside a whole one`; recorded by the implementation, `proof/mutation-m3.txt` |
| 1.3 T1 and T2 at the base | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits "` | pass: red on the base as the plan expects, 1 file, 2 tests, 0 pass, 2 fail; recorded by the implementation, `proof/red-base-t1-t2.txt` |
| 1.7 T1 and T2 after the code | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits "` | pass: 1 file, 2 tests, 2 pass, 0 fail, 0.4s; recorded in `proof/green-t1-t2.txt` and run here again with the same counts |
| 1.7 sessions test file whole | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` | pass: 1 file, 170 tests, 170 pass, 0 fail; recorded by the implementation, `proof/green-sessions.txt` |
| 1.7 guard test file whole | `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs` | pass: 1 file, 342 tests, 342 pass, 0 fail; recorded by the implementation, `proof/green-guard.txt` |
| 1.10 change validation | `openspec validate roadmap-loop-sessions-nits --type change --strict` | pass: "Change 'roadmap-loop-sessions-nits' is valid" (zero deltas, `skip_specs`); run here |
| 1.10 repository checks | `python3 scripts/check.py` | pass: "all checks passed"; run here |
| Catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output; run here |

### Acceptance criteria

| Id | Criterion | Proof | Result |
|---|---|---|---|
| AC-1 | `roadmap-loop.mjs` imports nothing from `./tick-gate.mjs` that it does not use | Run here: `git grep -n -e tick-gate -e taskIdOf -e promptOf -e isTaskIdOf -- plugins/openspec/hooks/roadmap-loop.mjs` printed nothing; `node --input-type=module -e "await import('./plugins/openspec/hooks/roadmap-loop.mjs')"` exited 0. Same outputs in `proof/imports.txt` | pass |
| AC-2 | `conduct` with `--machines` ends in the usage error, and a test pins it | Run here: T1 passed. It calls `conduct` with `--machines` set to `''`, `'[]'`, the unsubstituted placeholder `'${user_config.machines}'` and a filled list, and asserts for each exit 3, the `unknown option --machines; usage:` error, the `request-unreadable` reply and an unchanged run file; the call without the flag exits 0. Red on the base (`proof/red-base-t1-t2.txt`) | pass |
| AC-3 | the `conduct` command of the `devkit` skill passes no `--machines`, and a test pins it | Run here: T2 passed (one `conduct` line, exact command text, no `--machines`); `git grep -n "roadmap-loop.mjs conduct"` on `SKILL.md` printed one line (306), ending `--load-limit ${user_config.load_limit}`. Red on the base (`proof/red-base-t1-t2.txt`) | pass |
| AC-4 | the parity test of `conductedOf` and `isConducted` covers three malformed shapes | Test T3 in `guard.test.mjs`, one case per variant, each asserting both predicates; green in the guard file and the gate (`proof/green-guard.txt`, `proof/gate.txt`). Item that is no object: red under M1 (`proof/mutation-m1.txt`). Item key that is no change id: red under M2 (`proof/mutation-m2.txt`). Malformed item beside a whole one: red under M3 (`proof/mutation-m3.txt`). The mutation runs were not repeated here; `guard.mjs` has no diff against `origin/main` | pass |
| AC-5 | the release note says a `conduct` call that still passes `--machines` now ends in the usage error | Run here: `grep -n "now ends in the usage error"` on `release.md` printed one line (line 10), in a sentence about a `conduct` call that still passes `--machines`; no commit after e7492068 (the plan) changes `release.md` | pass |
| AC-6 | no other behaviour changes | Run here: `git diff origin/main --numstat` reads 1 added and 2 deleted for `roadmap-loop.mjs` (import line, `conductCmd` option list), 2 and 2 for `SKILL.md` (the `machines` settings sentence and the `conduct` step), no line for `guard.mjs`; outside the change folder the only other files are `guard.test.mjs` and `roadmap-loop-sessions.test.mjs`. Gate green, 5590 pass (`proof/gate.txt`, `proof/diff-counts.txt`) | pass |
