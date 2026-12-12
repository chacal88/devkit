<!-- devkit-stage tasks result=passed attempt=2 commit=9dff8550081398f0a0bd1dbed83fceb058b0f106 -->
# Tasks

Change: `board-next-tick-wording` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to
H-5, and revision 2's H-6 to H-9) · Date: 2026-12-12 · Owner: Kaue (chacal88) · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `specs/roadmap-coordination/spec.md`, `release.md`). Plan base: `f4880107` on
`main` `5728575d`. Revision 2, after review round 1 at `9dff8550`: phases 1 and 2 are delivered and
ticked as they were; phase 3 is the fix.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `tasks.md`, `release.md`, `specs/roadmap-coordination/spec.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/board-next-tick-wording/`
the only files edited are `plugins/openspec/hooks/roadmap-loop.mjs` (`stateRow` and its import line),
`plugins/openspec/hooks/change-loop.mjs` (four lines of the message table),
`plugins/openspec/hooks/run-file.mjs` (the `export` of `sessionOfItem`),
`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (four added tests, then in revision 2 two of
them edited and one more added), `plugins/openspec/hooks/roadmap-loop.test.mjs` (one assertion and its
comment), `plugins/openspec/hooks/change-loop-next.test.mjs` (revision 2: one `SAMPLE` value) and
`docs/openspec-flow.md` (one clause). No test file is added or moved, so `scripts/test-map.json` is not
edited. No version, `CHANGELOG.md` line, CI pin or ADR number is written (ADR 0034: the delivery reads
`release.md`). Run test files only through `node scripts/test-suite.mjs`, never bare `node --test`,
with `TMPDIR` under `/var/tmp` and `--concurrency=3`, as a background command of the tool, never with a
shell `&`. Before every test run, check that `/var/tmp/devkit-suite/whole-suite.lock` does not exist
and wait (run nothing) while it does; check it again after the run, and if it appeared during the run,
run the step again once it is gone. No whole-suite run is made by this change. A gate's output saved
under `proof/` keeps the extracted lines only (each `selected` line, the `suite:` line and the exit
line), never the raw log; `grep -n /home/ <file>` finds nothing in it before it is committed.

## How

- **H-1 The predicate.** In `plugins/openspec/hooks/run-file.mjs` (line 452 at the plan base),
  `const sessionOfItem = (run, id) => ...` becomes `export const sessionOfItem = (run, id) => ...`, its
  body unchanged: the item's `session` when it is a string and its `lost` is null, else null. It stays
  the one rule `orderReady` and `wakeDue` read (D-6 of `roadmap-run-preopens-sessions`); the board reads
  it too, so a session the run would order is the session the board says the change goes on in.
- **H-2 The row.** In `plugins/openspec/hooks/roadmap-loop.mjs`, `sessionOfItem` joins the import from
  `./run-file.mjs` (line 40). In `stateRow` (line 634), the object handed to `runFactsOf` (the run's
  own fields when `f.run` is conducted, else `f`) is bound to a name, and the line
  `if (s.reason?.code === 'ready' && facts.conducted) return [block, say('running.next-tick')];`
  becomes: when `s.reason?.code === 'ready'` and `facts.conducted`, the row is
  `say('running.next-tick')` if that object's `task` is not null (a run that records its scheduled
  task, whatever items it also records: AC-3), else `say('running.item-session')` if
  `sessionOfItem(<that object>, e.id) !== null` (AC-1), else `say('running.item-no-session')` (AC-2:
  lost, refused, not started yet, or no item of the run). A conducted object with no task always holds
  a non-empty `items` (`isConducted`), so `sessionOfItem` reads a defined `items`. Nothing else in
  `stateRow`, `boardPlaces`, `boardJsonOf` or `changeState` changes: the block stays `running`, the
  state's reason stays `ready` with `running.ready`, and the JSON board carries no row text. The row of
  a change another named roadmap lists (`status-roadmap-row`, line 495) goes through the same
  `stateRow` with that roadmap's run and so gets the same words.
- **H-3 The texts** (revision 1; the `running.item-no-session` row of the table below is replaced by
  H-7). In `plugins/openspec/hooks/change-loop.mjs`, after `running.next-tick` in `en`
  (line 412) and in `pt-BR` (line 748), two keys each:

  | Key | en | pt-BR |
  | --- | --- | --- |
  | `running.item-session` | `goes on in its own session` | `segue na própria sessão` |
  | `running.item-no-session` | `has no session: type /devkit roadmap again to start one` | `não tem sessão: digite /devkit roadmap de novo para abrir uma` |

  `running.next-tick` keeps `goes on at the next tick of the run` and
  `segue no próximo disparo da rodada`. The new texts take no parameter, hold no backtick, file name,
  option, hyphenated id or lone `?`, and differ between the languages, so the sample table of
  `change-loop-next.test.mjs`, which renders every key of both languages and compares their key sets,
  passes with them unchanged (it lists neither key in `EXEMPT_EQUAL`). The pt-BR pair is in the register
  of `roadmap-no-session-lost` and `roadmap-no-session-elsewhere`.
- **H-4 The document** (revision 1; its clause is extended by H-8). In `docs/openspec-flow.md` (line 327, the paragraph "A session per change."),
  the clause `so the board says an open change nobody has claimed goes on at the next tick,` becomes
  `so the board says an open change nobody has claimed goes on at the next tick (in a run of item
  sessions, that it goes on in its own session, or that it has none and typing /devkit roadmap again
  starts one),` with `/devkit roadmap` in backticks as the paragraph writes commands. The rest of the
  paragraph is not rewritten (`proposal.md`, non-goals).
- **H-5 The test table.** The search made for the plan, by key and by text, over every `*.test.mjs`
  and `*.test.tsx` of the repository: `running.next-tick` is asserted only by
  `roadmap-loop-conductor.test.mjs` (lines 2221, 2225, 2236 at the plan base), the text
  `goes on at the next tick of the run` only by `roadmap-loop.test.mjs` (line 1009); the sample table
  of `change-loop-next.test.mjs` (`renderings` at line 88 and the test that reads it, lines 105 to 135) renders every key and compares the
  two languages' key sets; no other test names a `running.` key or the two texts. The conductor tests'
  run fixture (`run()`, line 62) records `task: TASK`, so their rows keep `running.next-tick` and stay
  unchanged; the status test of `roadmap-loop.test.mjs` line 1009 runs `doRun`, a typed run that
  records an item for `a` with no session reported, so its expected row changes to
  `running.item-no-session`. The new tests are T1 to T4 in `roadmap-loop-sessions.test.mjs` (suite
  `roadmap-loop-sessions`, the suite of the items run, a `direct` entry of `roadmap-loop.mjs` and of
  `run-file.mjs` in `scripts/test-map.json`), next to `sessions T-37 board:`, on its `itemsProject`
  fixture (one open change `a`, an items run with `a`'s item `ITEM()`), each reading
  `cmd(root, ['status', '--lang', lang, '--load-limit', '80'])` and matching `a`'s row under the
  `status-running` heading by `^ {2}a +<text>$` (multiline). Names start `sessions board wording:`.

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | `en`, an item with a live session (`ITEM()`) | T1, which asserts each language: the row is `render('en', 'running.item-session')` and `a`'s row holds no `tick` |
  | AC-1 | `pt-BR`, the same item | T1, the same test: the row is `render('pt-BR', 'running.item-session')` and `a`'s row holds no `disparo` |
  | AC-1 | the state is unchanged (spec scenario "The state keeps its reason") | T1, the same test: `status --board`'s in-progress row of `a` carries the state `running` with the reason `{ code: 'ready', text: render(lang, 'running.ready') }` |
  | AC-2 | lost (`ITEM({ lost: <a time> })`) | T2, which asserts each of its four variants in `en` and `pt-BR`: the row is `render(lang, 'running.item-no-session')` |
  | AC-2 | refused (`ITEM({ session: null, refused: 'too many open sessions' })`) | T2, the same test |
  | AC-2 | not started yet (`ITEM({ session: null })`) | T2, the same test; and the real `run` command: `roadmap-loop.test.mjs` "roadmap-loop status: nothing written", its line 1009 expecting `has no session: type /devkit roadmap again to start one` |
  | AC-2 | no item of the run (`items: { b: ITEM({ session: 'local_b' }) }`, queue `['a']`) | T2, the same test |
  | AC-3 | a task run with no item | `roadmap-loop-conductor.test.mjs` "conductor AC-7 board: ... an unclaimed open change goes on at the next tick", unchanged (`placed.c` is `render(lang, 'running.next-tick')` in both languages) |
  | AC-3 | a task run whose item holds a live session (`itemsProject({ task: TASK })`) | T3, which asserts each language: the row is `render(lang, 'running.next-tick')` |
  | AC-3 | byte for byte | T4: `render('en', 'running.next-tick')` equals `goes on at the next tick of the run` and `render('pt-BR', 'running.next-tick')` equals `segue no próximo disparo da rodada` |
  | AC-1, AC-2 | the texts | T4, the same test: each new key renders the H-3 text in each language, and the two languages' texts differ; `change-loop-next.test.mjs`'s sample table, unchanged, renders both new keys |

  Estimate: optimistic 1 h, likely 2 h, pessimistic 3 h (one more pinned row found by a gate). Risk: a
  test that renders an items run's board as a whole text and was not found by the key and text search
  (LOW × LOW). Mitigation: the gate of 1.5 selects every `direct` test of the three edited modules; a
  red test there that pins the old row is reported to the conducting session before any edit, since
  the test table above is a claim the review reads.

## How, revision 2 (review round 1)

Round 1 (`review.md`, the open findings of `adr-reviewer`, `spec-reviewer` and `code-quality-reviewer`)
found that a ready change of a named roadmap's items run with no session reads "type /devkit roadmap
again", while that command with no name runs only the default roadmap (ADR 0039 decision 2: "No name,
or `default`, runs the default roadmap"; `roadmap-coordination`, scenario "No name runs the default
roadmap"), so it starts no session for that change. The coordinator, under the owner's delegation,
approved this direction: the key takes the command as a parameter, a named roadmap's row reads
`/devkit roadmap <name>`, and the default roadmap's row stays byte for byte as delivered.

- **H-6 The row's command.** In `plugins/openspec/hooks/roadmap-loop.mjs`, beside `stateRow`, one
  module-private helper gives the command of a roadmap: `/devkit roadmap` for `default` or no name,
  `/devkit roadmap <name>` for any other name. In `stateRow` the no-session row becomes
  `say('running.item-no-session', { command: <that helper>(f.roadmap) })`; `f.roadmap` is the name
  `collectRoadmap` records for the board it builds (`'default'` for the text board of `status`, the
  roadmap's own name for each roadmap of `status --board`), and a missing one reads as `default`. In
  `boardPlaces`, the call for a change a named roadmap lists (line 495 at `9dff8550`,
  `stateRow(own, { ...f, ...f.otherRuns?.[name], run: ..., actions: f.otherActions }, say, lang)`) also
  passes `roadmap: name` in that object, so that row names its own roadmap. `running.next-tick`,
  `running.item-session`, the blocks, the state and the JSON board are as in H-2.
- **H-7 The text.** In `plugins/openspec/hooks/change-loop.mjs` the two lines of
  `running.item-no-session` become:

  | Key | en | pt-BR |
  | --- | --- | --- |
  | `running.item-no-session` | `has no session: type {command} again to start one` | `não tem sessão: digite {command} de novo para abrir uma` |

  With `command` `/devkit roadmap` both render the revision 1 texts byte for byte. `render` throws on a
  missing parameter (`reply <key> needs the parameter command`), so every caller and test of the key
  passes `command`.
- **H-8 The document.** In `docs/openspec-flow.md` (line 327), the clause H-4 wrote,
  `or that it has none and typing /devkit roadmap again starts one)` (the command in backticks), becomes
  `or that it has none and typing /devkit roadmap again, or /devkit roadmap <name> for a named roadmap,
  starts one)`, both commands in backticks. The rest of the paragraph is a follow-up (below).
- **H-9 The tests of revision 2.** The search made for this revision, by key name
  (`running.item-no-session`), by literal text (`has no session: type`, `não tem sessão: digite`) and
  through the tables that render every key, over every test file of the repository:
  - `roadmap-loop-sessions.test.mjs` line 1340 (T2, `render(lang, 'running.item-no-session')` with no
    parameter) and line 1358 (T4, the two literals): both would throw or fail once the key takes a
    parameter, so both are edited: T2 renders the key with `{ command: '/devkit roadmap' }`; T4 keeps
    its two literals as the default rendering (`{ command: '/devkit roadmap' }`, the default row pinned
    byte for byte) and adds the named rendering, `{ command: '/devkit roadmap alpha' }` →
    `has no session: type /devkit roadmap alpha again to start one` and
    `não tem sessão: digite /devkit roadmap alpha de novo para abrir uma`.
  - `roadmap-loop.test.mjs` line 1010 (the literal of the default roadmap's row on the real `run` and
    `status` commands): unchanged, and it stays green, which pins the default row on a real run.
  - `change-loop-next.test.mjs`, test `change-loop replies: no internal term in either language`:
    `renderings` (line 88) renders every key of both languages with `SAMPLE` (line 67), adding only a
    code family for `why`, `what`, `driver`, `setting`, `gate` and `script`; `SAMPLE` has no `command`,
    so `render` would throw on the new token. `SAMPLE` gains `command: '/devkit roadmap alpha'`, which
    passes the test's checks (no option, no file name, no `name=value`, no refused word). The key-set
    comparison (line 115) and the translated check (`EXEMPT_EQUAL`, line 117) hold unchanged: the token
    is in both languages and the texts differ.
  - `roadmap-overlaps.test.mjs` reads the key names only (`KEYS`, line 21) and renders none; no other
    test names the key or the texts.
  - T5, new, in `roadmap-loop-sessions.test.mjs` (suite `roadmap-loop-sessions`, layer the board's
    `stateRow` and `boardPlaces`): on `projectWithRoadmaps({ alpha: ROUNDS(['Round 1: a', '[ ] a1']) },
    { roadmap: roadmapText('[ ] a') })` with `a` and `a1` opened (`addOpen`), the default run file an
    items run with `a: ITEM({ session: null })` and the `alpha` run file
    (`putRun(root, ..., 'alpha')`) an items run with `a1: ITEM({ session: null })`, the real `status`
    command's under-way block holds, in `en` and `pt-BR`, `a1`'s row
    `render(lang, 'status-roadmap-row', { where: render(lang, 'running.item-no-session', { command: '/devkit roadmap alpha' }), name: 'alpha' })`,
    in `en` literally `has no session: type /devkit roadmap alpha again to start one · roadmap alpha`,
    and `a`'s row, in `en` literally `has no session: type /devkit roadmap again to start one` (the
    default row byte for byte). Its name starts `sessions board wording:`.

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-2 | a change of a named roadmap, no session | T5, which asserts it in `en` and `pt-BR` on the real `status` command, and T4 for the rendering; the real-run case of 3.5 |
  | AC-2 | a change of the default roadmap, row byte for byte as before | T5, the same test, in the same project; T4 (the two literals); `roadmap-loop.test.mjs` line 1010, unchanged; the real-run cases of revision 1 and 3.5 |
  | AC-2 | lost, refused, not started yet, no item of the run (default roadmap) | T2, edited to pass `command`, asserting each as before |
  | AC-1, AC-2 | every key renders in both languages | `change-loop replies: no internal term in either language`, with `SAMPLE.command` |

  Estimate for revision 2: optimistic 1 h, likely 1.5 h, pessimistic 2.5 h. Risk: T5's two run files on
  the fake git show `a1` outside the under-way block (LOW × LOW). Mitigation: the red run of 3.1 fails
  T5 only on the row's words; any other failure there is reported to the conducting session before the
  code of 3.2.

## 1. The board's row (phase 1)

- [x] 1.1 Add T1 to T4 of H-5 to `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, each with its invariant, layer (`stateRow` of the board for T1 to T3, `MESSAGES` for T4) and suite `roadmap-loop-sessions` in its comment, and change the assertion of `plugins/openspec/hooks/roadmap-loop.test.mjs` line 1009 and its comment (line 1008) to the `running.item-no-session` row, before H-1 to H-3 are made; check (red, expected to fail): `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions board wording:" --concurrency=3` exits non-zero with T1, T2 and T4 failing and T3 passing, `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs --test-name-pattern="^roadmap-loop status: nothing written" --concurrency=3` exits non-zero, and `grep -c "^test(.sessions board wording:" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 4 (the four new tests of this change, and no other) (AC-1, AC-2, AC-3)
- [x] 1.2 Make H-1 in `plugins/openspec/hooks/run-file.mjs` and H-2 in `plugins/openspec/hooks/roadmap-loop.mjs`; check: `grep -n "^export const sessionOfItem" plugins/openspec/hooks/run-file.mjs` finds one line, `grep -oE "running\.(next-tick|item-session|item-no-session)" plugins/openspec/hooks/roadmap-loop.mjs | sort -u | wc -l` prints 3, and `git diff origin/main -- plugins/openspec/hooks/run-file.mjs` changes that one line only (AC-1, AC-2, AC-3)
- [x] 1.3 Make H-3 in `plugins/openspec/hooks/change-loop.mjs`; check: `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` counts 4 added lines and 0 deleted, the red runs of 1.1 now exit 0 with T1 to T4 green and the status test green, and `grep -rn "next tick of the run" plugins --include=*.test.mjs` finds exactly one line, the T4 literal of this change in `roadmap-loop-sessions.test.mjs` (no new test's name holds the text) (AC-1, AC-2, AC-3)
- [x] 1.4 Make H-4 in `docs/openspec-flow.md` and check names, descriptions, links and language; check: `grep -c "goes on in its own session" docs/openspec-flow.md` prints 1, `git diff --numstat origin/main -- docs/openspec-flow.md` counts 1 added line and 1 deleted, and `python3 scripts/check.py` exits 0 (AC-1, AC-2)
- [x] 1.5 Gate: `node scripts/test-suite.mjs --own-files --direct` green; its `selected` lines, `suite:` line and exit line saved in `proof/own-files-direct.txt`; covers AC-1, AC-2, AC-3

## 2. Validation (the evidence gate)

- [x] 2.1 Validate the change; check: `openspec validate board-next-tick-wording --type change --strict` exits 0
- [x] 2.2 Check names, descriptions, links and language after the last merge of the base; check: `python3 scripts/check.py` exits 0
- [x] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green, run after the last merge of the base (the evidence gate); its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3

## 3. Fix of review round 1 (phase 3, the evidence gate of the fix)

- [x] 3.1 Make the test edits of H-9 before H-6 and H-7: T2 and T4 edited and T5 added in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, T5 with its invariant, layer and suite in its comment, and `command: '/devkit roadmap alpha'` added to `SAMPLE` in `plugins/openspec/hooks/change-loop-next.test.mjs`; check (red, expected to fail): `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^sessions board wording:" --concurrency=3` exits non-zero with T4 and T5 failing (the rows and the rendering still say the bare command) and T1, T2 and T3 passing; `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-next.test.mjs --test-name-pattern="^change-loop replies:" --concurrency=3` exits 0 (the added `SAMPLE` value is unused until H-7); `grep -c "^test(.sessions board wording:" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 5 (the five tests of this change, and no other) (AC-2)
- [x] 3.2 Make H-6 in `plugins/openspec/hooks/roadmap-loop.mjs` and H-7 in `plugins/openspec/hooks/change-loop.mjs`; check: `grep -c "{command}" plugins/openspec/hooks/change-loop.mjs` prints 2, `grep -n "running.item-no-session', { command" plugins/openspec/hooks/roadmap-loop.mjs` finds one line, `grep -c "roadmap: name" plugins/openspec/hooks/roadmap-loop.mjs` prints 2 (1 at `9dff8550`, in the owner lines of line 2276; the second is the `boardPlaces` call), and `git diff 9dff8550 --numstat -- plugins/openspec/hooks/change-loop.mjs` counts 2 added lines and 2 deleted (AC-2)
- [x] 3.3 Run the green single-file runs; check: the run of `roadmap-loop-sessions.test.mjs` of 3.1 exits 0 with T1 to T5 green, the run of `change-loop-next.test.mjs` of 3.1 exits 0, and `node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop.test.mjs --test-name-pattern="^roadmap-loop status:" --concurrency=3` exits 0 (the default row of line 1010 unchanged and the named roadmap rows of `roadmap-loop status:` as before) (AC-1, AC-2, AC-3)
- [x] 3.4 Make H-8 in `docs/openspec-flow.md`; check: `grep -c "for a named roadmap" docs/openspec-flow.md` prints 1, `git diff --numstat origin/main -- docs/openspec-flow.md` still counts 1 added line and 1 deleted, and `python3 scripts/check.py` exits 0 (AC-2)
- [x] 3.5 Conductor: add a named-roadmap case to the real-run proof `proof/board-rows.txt`: the real `roadmap-loop.mjs status` command on a scratch project (`mktemp` under `/var/tmp`) with a default roadmap listing `a` and the named roadmap `alpha` listing `a1`, each run file an items run whose item has no session; the case's heading names the commit it ran at, and its lines give `a1`'s row and `a`'s row in `en` and `pt-BR` (`a1`'s naming `/devkit roadmap alpha`, `a`'s reading byte for byte `has no session: type /devkit roadmap again to start one`), then `a1`'s state on `status --board` (`running`, reason `ready`), and the exit line; check: `grep -c "/devkit roadmap alpha" proof/board-rows.txt` prints at least 2 and `grep -n /home/ proof/board-rows.txt` finds nothing (AC-2)
- [ ] 3.6 Validate the change and check the documents after the last merge of the base; check: `openspec validate board-next-tick-wording --type change --strict` exits 0 and `python3 scripts/check.py` exits 0
- [ ] 3.7 Gate: `node scripts/test-suite.mjs --own-files` green, run after the last merge of the base (the evidence gate of the fix; it selects the `direct` set too, so no separate `--direct` gate is run); its `selected` lines, `suite:` line and exit line saved in `proof/own-files-fix.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3

## Workflow follow-up

- The line `board-next-tick-wording` of `openspec/roadmaps/coordinator.md` is ticked by the delivery's
  `tick-roadmap` step, at the archive (`docs/openspec-flow.md`, the delivery rows); no task of this
  plan ticks it.
- Two follow-ups of revision 2, which the conducting session adds to the roadmap at the archive:
  `roadmap-no-session-lost` also says the bare `/devkit roadmap` for an item of a named roadmap; the
  paragraph "A session per change." of `docs/openspec-flow.md` is stale beyond the clause this change
  edits.
- Archive the change after the review bench approves it; the delivery writes the version and the
  changelog entry from `release.md`.
