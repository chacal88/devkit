<!-- devkit-stage evidence result=passed attempt=1 commit=e6ffdaf6b92fee735a865a35c76c7f20bdcdf540 -->
Commit: e6ffdaf6b92fee735a865a35c76c7f20bdcdf540

# Evidence: mediator-from-item-session

## Verification

Where the runs come from. The test runs below were made by the conducting session and saved under
`proof/`; the verifier ran no test and read those files. The verifier itself ran, at this commit,
`openspec validate`, `python3 scripts/check.py` and the `grep`, `diff` and `git diff` commands of the
criterion rows. The merge base and `origin/main` as fetched in this checkout are both `154ba186`
(nothing was fetched). The last commit, `e6ffdaf6`, changes only `proof/own-files.txt` and `tasks.md`
on top of `f151d482`, which holds the code and the texts.

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| 1.6 touched test file | `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --concurrency=3` | pass: `suite: 1 files, 171 tests, 171 pass, 0 fail, 109.6s, concurrency 3`, exit 0 (`proof/sessions-file.txt`) |
| 2.3 own files | `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs --own-files --concurrency=3` | pass: `suite: 17 files, 1777 tests, 1777 pass, 0 fail, 377.9s, concurrency 3`, exit 0, load after `0.79, 1.89, 1.48`; the 17 `selected` lines are in `proof/own-files.txt`, `roadmap-loop-sessions.test.mjs` and `roadmap-overlaps.test.mjs` among them |
| 1.6, 2.3 check | `python3 scripts/check.py` | train: proven by the train record |
| 1.6, 2.3 catalog | `python3 scripts/gen-catalog.py --check` | pass: exit 0, no output (`proof/sessions-file.txt`, `proof/own-files.txt`) |
| 2.3 validate | `openspec validate mediator-from-item-session --type change --strict` | pass: `Change 'mediator-from-item-session' is valid`, exit 0 (`proof/own-files.txt`; run again by the verifier, same line, exit 0) |

`python3 scripts/check.py` is a part of the train's command, so its row is the train's. It also printed
`all checks passed` with exit 0 in both saved runs and in the verifier's run at this commit.

### Red run

| Task | Command | Result |
| --- | --- | --- |
| 1.2, the new test before the sentence | `env TMPDIR=/var/tmp/mfis node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^mediator-from-item-session AC-1" --concurrency=3` | pass: red on the base as the plan expects, `suite: 1 files, 1 tests, 0 pass, 1 fail, 0.2s, concurrency 3`, exit 1, `AssertionError` naming the missing sentence (`proof/red.txt`) |

### Acceptance criteria

| AC | Criterion | What was done and observed | Result |
| --- | --- | --- | --- |
| AC-1 | `skill-names-the-item-mediator`: the `claim` bullet of "An item's session" says that the overlap check of "A tick" step 2 runs in this session too and hands `overlap-mediator` for its claimed change, and a test fails without that sentence | The sentence, the check and the hand-off: `grep -c` of the sentence in `plugins/openspec/skills/devkit/SKILL.md` prints 1, on line 354, which is the `claim` bullet; `git diff --numstat origin/main` prints `1 1` for the skill; the new test passes (`proof/green.txt`: 1 test, 1 pass, exit 0). The test fails without the sentence: `proof/red.txt`, 0 pass, 1 fail, exit 1. The bullet still ends with its title sentence and the hand-off lock allows the mediator from an item's session: the whole test file, which holds `session-titles T25 AC-6 skill` and the `sessions T-35 hand-off` mediator tests, passed 171 of 171 (`proof/sessions-file.txt`) | pass |
| AC-2 | `spec-names-both-drivers`: the requirements "One read-only mediator per overlapping group" and "The mediator's proposal decides nothing" name a driver's session (a tick's or an item's) in place of the tick's session only | Both in `specs/roadmap-conductor/spec.md`, compared block by block with `openspec/specs/roadmap-conductor/spec.md`. "One read-only mediator per overlapping group": now opens `A driver's session (a tick's or an item's) SHALL start exactly one mediator` (`grep -c` prints 1) and gains the scenario "The mediator from an item's session". "The mediator's proposal decides nothing": now sends the proposal only to `the driver's session (a tick's or an item's) that started it` (the line's `grep -c` prints 1). `grep -c` of `tick's session SHALL` or `go to the tick's` prints 0; 8 scenarios; `openspec validate --strict` is valid | pass |
| AC-3 | `documents-name-both-drivers`: the agent's description, its README row, the catalog and `docs/roles.md` name no tick's session as the only caller of the mediator | Agent description: `grep -c "tick's session"` on `plugins/openspec/agents/overlap-mediator.md` prints 0 and the new phrase `a roadmap run's driver session, a tick's or an item's, hands it one group of its claimed change` counts 1. README row: the phrase counts 1 in `plugins/openspec/README.md`. Catalog: it counts 1 in `docs/catalog.md`; `gen-catalog.py --check` exit 0 in the saved runs. `docs/roles.md`, entry `overlap-mediator`: `tick's session` counts 0 and `driver's session` counts 2 (`Delivers` and `Stages`). `overlap AC-3 agent` and `overlap AC-7 text` are in `roadmap-overlaps.test.mjs`, part of the green own-files run | pass |

### Plan checks and limits

- Changed paths (task 2.1): `git diff --name-only origin/main` names only the six files the plan lists
  and files under `openspec/changes/mediator-from-item-session/`; `git status --porcelain` was empty
  before this file was written. `git diff --stat origin/main` of `scripts/test-map.json`,
  `plugins/openspec/hooks/roadmap-loop.mjs`, `docs/openspec-flow.md` and `openspec/specs/` prints nothing.
- Proof folder (task 2.4): `grep -rn` for home paths under `proof/` finds nothing; it lists `red.txt`,
  `green.txt`, `sessions-file.txt` and `own-files.txt`.
- No real run, by the approved plan: no instruction to any session or agent changes what it does or
  writes. No session was started to watch an item's session hand the mediator.
