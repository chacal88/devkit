<!-- devkit-stage tasks result=passed attempt=1 commit=8432bc34e0bbe2e32203ac49e0911de672546359 -->
# Tasks

Change: `roadmap-loop-sessions-nits` · Date: 2026-12-12 · Script: `devkit-lite` (no `design.md`) · Plan base: `main` f40d5f4c ·
Requirements: [requirements.md](requirements.md) · Proposal: [proposal.md](proposal.md) · Release note: [release.md](release.md) ·
Spec delta: none (`skip_specs: true`).

The plan files, this one included, are not edited after the plan approval except for ticks. Each task's box is ticked
here when the task is done, and the loop reads the ticks here. A tick does not make the approval stale; any other
edit of a plan file does. Result notes go to `evidence.md` or `proof/`, never into this file.

Edited: `plugins/openspec/hooks/roadmap-loop.mjs` (the import line of `./tick-gate.mjs`, and the option list of
`conductCmd`; no other function), `plugins/openspec/skills/devkit/SKILL.md` (the Settings sentence on `machines`, and
the `conduct` command of "The typed command" step 5), `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (T1, T2)
and `plugins/openspec/hooks/guard.test.mjs` (a helper taken from T-36's body, and T3). Read and left alone:
`guard.mjs` (mutated by hand in 1.2 only, and restored), `run-file.mjs`, `parseOpts`, `USAGE`, the header comment,
`tickCmd`, `helperNextCmd` and `boardPlaces` of `roadmap-loop.mjs` (another change in flight edits `boardPlaces` and
`tickCmd`). No test file is added or moved, so `scripts/test-map.json` is not edited. No message key is added or
changed. No task bumps a version, edits a CHANGELOG line or a CI pin, or numbers an ADR: `release.md` carries the
release.

Running tests. During implementation only the two touched test files run, one at a time, each through
`node scripts/test-suite.mjs <file>` (never bare `node --test`) with `TMPDIR=/var/tmp/n` (made with `mkdir -p` when
missing), as a background command of the tool, never with a shell `&`. None runs while another run holds the
machine's test slot or the whole-suite lock. Each run's extracted lines only go under
`openspec/changes/roadmap-loop-sessions-nits/proof/`: the `selected` lines, the `suite:` line and the exit line, plus
the failing test's name and its first assertion line for a red run. No raw log and no home path. A mutation (1.2) is a hand edit to
the working tree. It is undone by editing the line back, never by a git command, and it is never committed.

Order of the red runs: 1.1 (T3 green at the base, pinning today's behaviour), then 1.2 (M1, M2, M3, each red on its
own shape, each undone before the next), then 1.3 (T1 and T2 red at the base), then the code of 1.4 to 1.6, then 1.7
(T1 and T2 green, both files whole and green).

Test table. Each new test's name starts `roadmap-loop-sessions-nits T<n>`. Each has a comment above it naming its
invariant, its layer and its suite, worded as below.

| Test | AC (variant) | Invariant | Layer | Suite | Red by |
|---|---|---|---|---|---|
| `roadmap-loop-sessions-nits T1` | AC-2 (one call per value the skill could have passed: `''`, `'[]'`, the placeholder `'${user_config.machines}'` never substituted, and a filled list `[{"host":"other","folder":"/r","places":2}]`; T1 asserts each) | `conduct` takes no `--machines`: a call that passes it, whatever its value, exits 3 with `error` starting `unknown option --machines; usage: roadmap-loop.mjs `, `reply` equal to `render('en', 'request-unreadable')` and the run file byte-equal; the same call without the flag still exits 0 | `roadmap-loop.mjs#main`, `conductCmd`, `parseOpts`, `failure` | `roadmap-loop-sessions.test.mjs` | the base (`conductCmd` lists `--machines`): the first value exits 0 |
| `roadmap-loop-sessions-nits T2` | AC-3 (the one `conduct` command of the skill) | the skill holds exactly one `roadmap-loop.mjs conduct` call, and it is `` `node <skill-dir>/../../hooks/roadmap-loop.mjs conduct --roadmap <name, or default> --session ${CLAUDE_SESSION_ID} --lang ${user_config.language} --load-limit ${user_config.load_limit}` ``; its line names no `--machines` | skill text, `plugins/openspec/skills/devkit/SKILL.md` | `roadmap-loop-sessions.test.mjs` | the base (the call ends `--machines '${user_config.machines}'`) |
| `roadmap-loop-sessions-nits T3` | AC-4, three variants, each its own case, each asserted for both predicates: `an item that is no object` (`{ items: { a: 'local_a' } }`, false); `an item key that is no change id` (`{ items: { '-a': entry } }`, false); `a malformed item beside a whole one` (`{ items: { a: entry, b: { ...entry, marker: 'abc' } } }`, true) | the guard's file-only `conductedOf` and the loop's `isConducted(readRun(file))` agree with the expected value on each shape | `guard.mjs#conductedOf` (`wholeItem`), `run-file.mjs#isConducted`, `readRun` | `guard.test.mjs` (suite: guard) | M1, M2, M3 of 1.2, one per shape |
| `roadmap-run-preopens-sessions T-36 conductedOf and isConducted agree ...` (changed: its body moves into the helper, its eight cases unchanged) | no behaviour change | the same invariant as before, on the same eight cases | `conductedOf`, `isConducted` | `guard.test.mjs` | stays green through every task |

AC-1 has no test: its proof is the command of 1.6. AC-5 is the text of `release.md`, checked in 1.8. AC-6 is 1.9's
diff counts together with the gate of 1.11.

Existing tests that pin what changes. Found by a search of the 110 `*.test.mjs` files outside `openspec/changes/archive/`
(every suite, not only roadmap-loop's) for `conduct` (as `'conduct'`, `"conduct"`, `conduct --` and `conduct',`),
`--machines`, `user_config.machines`, `Every roadmap call`, `as it arrives`, `which only`, `also carries`, `USAGE`
and `tick-gate`. Each stays green unedited, except T-36, whose body moves into the helper:

| Test (file) | What it pins | Why it stays green |
|---|---|---|
| `sessions T-27 skill typed ...` (`roadmap-loop-sessions.test.mjs`) | step 5 matches `Run \`node <skill-dir>/../../hooks/roadmap-loop.mjs conduct --roadmap` | a prefix; the flags after it are not read |
| `conductor skill typed: the typed command loads the session tools ...` (`roadmap-loop-conductor.test.mjs`) | the typed part matches `roadmap-loop.mjs conduct --roadmap` and the `--test-gates` of `run` | a prefix; `run` keeps its flags |
| `session-titles T25 AC-6 skill ...` (`roadmap-loop-sessions.test.mjs`) | step 5 holds `TITLE_RENAME` and `TITLE_KEPT` | neither text holds the removed flag |
| `sessions T-40 roles, README and the capability Purpose ...` (`roadmap-loop-sessions.test.mjs`) | the README row names `conduct` | the row is not edited |
| the `conduct` helper and every `conduct` CLI test, `sessions T-19` to `T-25` and after (`roadmap-loop-sessions.test.mjs`) | `conduct --roadmap <r> --session <s> --lang en --load-limit 80` (`FLAGS`) | none passes `--machines` |
| `roadmap-loop skill: every roadmap-loop command carries the person's language and the load limit` (`roadmap-loop-followups.test.mjs`) | `--lang` and `--load-limit` on the calls of `run`, `next`, `status`, `draft`, `reply`, `owner-watch`, `owner-waits`, `answered` | `conduct` is not in its list and keeps both flags |
| the start-anyway skill test, line 501 (`roadmap-loop-followups.test.mjs`) | step 8's `next ... --machines '${user_config.machines}' --start-anyway` | step 8 is not edited |
| `conductor AC-22 skill: the settings list holds test_gates and test_concurrency ...` (`roadmap-loop-conductor.test.mjs`) | "What stays" names `machines` | that part is not edited |
| `change-loop skill: every reply not yet shown ends the turn ...` (`change-loop-compozy.test.mjs`) | other bullets of the Settings section | the `machines` bullet is not among them |
| `status` usage test, line 396 (`roadmap-board.test.mjs`) | the `status` part of `USAGE` | `USAGE` is not edited |
| the `helperAt` tests, line 1488 (`roadmap-loop-conductor.test.mjs`) | `helper-next ... --machines <json>` | `helperNextCmd` keeps the flag |
| the tick-note tests, lines 400 to 424 (`tick-gate.test.mjs`) | the note's `tick ... --machines` | the note and `tickCmd` are not edited |
| the `--machines` tests of `run`, `next`, `status` and `checkout` (`roadmap-loop-upfront-check.test.mjs`) | those commands read the setting | their option lists are not edited |
| `conductor AC-22 conductedOf ...` and `roadmap-run-preopens-sessions T-36 conductedOf: a run file that holds items ...` (`guard.test.mjs`) | `conductedOf` alone | not edited |

The header comment of `roadmap-loop.mjs`, the line-19 sentence, the line-12 sentence and the line-313 sentence are
pinned by no test. `roadmap-loop-conductor.test.mjs` and `roadmap-loop-sessions.test.mjs` import from
`./tick-gate.mjs` themselves, so the removed import line touches neither.

| Id | Tasks |
|---|---|
| AC-1 | 1.6, 1.9 |
| AC-2 | 1.3, 1.4, 1.7 |
| AC-3 | 1.3, 1.5, 1.7 |
| AC-4 | 1.1, 1.2 |
| AC-5 | 1.8 |
| AC-6 | 1.1, 1.9, 1.11 |

## 1. The three nits (one phase, test first)

- [ ] 1.1 AC-4, AC-6: the parity helper and T3. In `plugins/openspec/hooks/guard.test.mjs`, take the body of
  `roadmap-run-preopens-sessions T-36 conductedOf and isConducted agree ...` from `const root = gitRepo(...)`
  through its `for` loop into a helper placed just above it, `agreeOnRunFiles(cases)`: it makes the repository and
  `.git/devkit/roadmap-run.json`, writes each case's body (a string as it is, else `JSON.stringify`), and asserts
  `GUARD.conductedOf(root)` and `isConducted(readRun(file))` each equal to the case's expected value, labelled
  `conductedOf: <what>` and `isConducted: <what>`. T-36 keeps its name, its comment, its `entry` and `ended` and its
  eight cases, and calls the helper. After T-36, add the test
  `roadmap-loop-sessions-nits T3 conductedOf and isConducted agree on an item that is no object, a key that is no change id and a malformed item beside a whole one`,
  with its comment (invariant, layer and suite from the test table) and its own `entry` (the T-36 shape). It calls
  the helper with the three cases of the test table, in that order. Check: run
  `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^(roadmap-loop-sessions-nits T3|roadmap-run-preopens-sessions T-36)"`;
  both tests pass at the base, since the three shapes pin what the code already does. Save it as
  `proof/t3-base.txt`. Its evidence row reads `pass: green on the base as the plan expects`, with the counts.
- [ ] 1.2 AC-4: one mutation per shape, each a hand edit of `plugins/openspec/hooks/guard.mjs` on the tree of 1.1.
  Each is run with
  `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits T3"`,
  then undone by editing the line back before the next one:
  - M1, the no-object shape: in `wholeItem` (line 2321), `isChangeId(id) && isRecord(e) && <the rest>` becomes
    `isChangeId(id) && (!isRecord(e) || (<the rest>))`, so an item that is no object reads as whole. T3 fails on
    `conductedOf: an item that is no object`.
  - M2, the key shape: in `wholeItem` (line 2321), `isChangeId(id) && ` is deleted. T3 fails on
    `conductedOf: an item key that is no change id`.
  - M3, the beside shape: in `conductedOf` (line 2329), `.some(([id, e]) => wholeItem(id, e))` becomes
    `.every(([id, e]) => wholeItem(id, e))`. T3 fails on `conductedOf: a malformed item beside a whole one`.

  Save the runs as `proof/mutation-m1.txt`, `proof/mutation-m2.txt` and `proof/mutation-m3.txt`. Each is its own
  evidence row, reading `pass: red under <mutation> as the plan expects`. Check: after the last undo,
  `git diff origin/main -- plugins/openspec/hooks/guard.mjs` prints nothing, and the 1.1 command passes again.
- [ ] 1.3 AC-2, AC-3: T1 and T2, red. In `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, after `sessions T-25`,
  add `roadmap-loop-sessions-nits T1 conduct with --machines ends in the usage error and writes nothing`. On
  `itemsRoot(['a'])`, it keeps `rawOf(root)` and then, for each value of the test table, calls
  `cmd(root, ['conduct', '--roadmap', 'default', '--session', 'S1', ...FLAGS, '--machines', value])`. Each call must
  give `code` 3, `JSON.parse(stdout).error` matching `/^unknown option --machines; usage: roadmap-loop\.mjs /`,
  `reply` equal to `render('en', 'request-unreadable')`, and `rawOf(root)` unchanged, each assertion labelled with
  the value. Last, `conduct(root).code` is 0. After `sessions T-27`, add
  `roadmap-loop-sessions-nits T2 skill: the conduct command carries the session, the language and the load limit and no --machines`.
  It filters `skillMd().split('\n')` to the lines that include `roadmap-loop.mjs conduct` and asserts there is one.
  Its backticked call must equal the text in the test table, and the line must not match `/--machines/`. Each test
  carries its comment from the test table. Check: run
  `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^roadmap-loop-sessions-nits "`
  and see both fail: T1 on the first value's `code` (0 at the base), T2 on the call's text (it ends
  `--machines '${user_config.machines}'`). Save it as `proof/red-base-t1-t2.txt`; its evidence row reads
  `pass: red on the base as the plan expects`, with the counts.
- [ ] 1.4 AC-2: in `plugins/openspec/hooks/roadmap-loop.mjs#conductCmd`, the `parseOpts` line becomes
  `const opts = parseOpts(args, { values: ['--roadmap', '--session', '--lang', '--load-limit'] });`. Check: the
  `conductCmd` hunk of `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` is that one line.
- [ ] 1.5 AC-3: in `plugins/openspec/skills/devkit/SKILL.md`, "The typed command" step 5, the `conduct` call loses
  ` --machines '${user_config.machines}'` and ends at `--load-limit ${user_config.load_limit}`. In Settings, the
  `machines` bullet's second sentence, "Every roadmap call passes it as it arrives, and the script reads it.", becomes
  "The calls that take it (`run`, `next`, `status`, `checkout`, and a tick's `tick` and `helper-next`) pass it as it
  arrives." Line 12, step 8 and the tick part are not edited. Check:
  `git grep -n "roadmap-loop.mjs conduct" -- plugins/openspec/skills/devkit/SKILL.md` prints one line, and that line
  holds no `--machines`. The grep reads the skill only, so the new test names of 1.3 are not among its hits.
- [ ] 1.6 AC-1: in `plugins/openspec/hooks/roadmap-loop.mjs`, delete the line
  `import { taskIdOf, promptOf, isTaskIdOf } from './tick-gate.mjs';`. Check:
  `git grep -n -e tick-gate -e taskIdOf -e promptOf -e isTaskIdOf -- plugins/openspec/hooks/roadmap-loop.mjs` prints
  nothing, and `node --input-type=module -e "await import('./plugins/openspec/hooks/roadmap-loop.mjs')"`, run from
  the worktree's root, exits 0. Save both outputs as `proof/imports.txt`.
- [ ] 1.7 AC-2, AC-3: green. Run the 1.3 command again: T1 and T2 pass. Then run each touched test file whole, one at
  a time: `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, then
  `TMPDIR=/var/tmp/n node scripts/test-suite.mjs plugins/openspec/hooks/guard.test.mjs`; each exits 0. Save the three
  runs as `proof/green-t1-t2.txt`, `proof/green-sessions.txt` and `proof/green-guard.txt`, each its own evidence row.
- [ ] 1.8 AC-5: `openspec/changes/roadmap-loop-sessions-nits/release.md`, written with the plan, says that a
  `conduct` call that still passes `--machines` now ends in the usage error. Check:
  `grep -n "now ends in the usage error" openspec/changes/roadmap-loop-sessions-nits/release.md` prints one line,
  and the file is unedited since the approval.
- [ ] 1.9 AC-1, AC-6: the diff holds only the planned lines. Check:
  `git diff origin/main --numstat -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/skills/devkit/SKILL.md plugins/openspec/hooks/guard.mjs`
  reads 1 added and 2 deleted for `roadmap-loop.mjs` (the import line deleted, the `conductCmd` line replaced),
  2 added and 2 deleted for `SKILL.md` (lines 19 and 306 replaced), and no line for `guard.mjs`. Also,
  `git diff origin/main --name-only` names no file outside those two, the two test files and the change's folder.
  Save both outputs as `proof/diff-counts.txt`.
- [ ] 1.10 `openspec validate roadmap-loop-sessions-nits --type change --strict` passes, and `python3 scripts/check.py`
  exits 0, on the working tree. Each is its own evidence row.
- [ ] 1.11 Gate: `TMPDIR=/var/tmp/n node scripts/test-suite.mjs --own-files --concurrency=3` green after the last merge of `origin/main` (AC-2, AC-3, AC-4, AC-6). The run's `selected` lines and `suite:` line go under `proof/gate.txt` and are their own `pass` row in `evidence.md`, handed to the pr-verifier.

## Workflow follow-up

- The retro names one follow-up line: `tick` and `helper-next` also accept `--machines` and never read it
  (`tickCmd` and `helperNextCmd` of `plugins/openspec/hooks/roadmap-loop.mjs`); a later change decides whether they
  stop accepting it, as `conduct` does here, or start reading it.
- The pull request body names `roadmap-loop-sessions-nits`, AC-1 to AC-6 and
  `openspec/changes/roadmap-loop-sessions-nits/evidence.md`.
- Archive the change after its train merges.
