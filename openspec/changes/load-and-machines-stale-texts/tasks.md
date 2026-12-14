<!-- devkit-stage tasks result=passed attempt=1 commit=466782280719d598f42f1cac7b7905b5fb8e5f3a -->
# Tasks

Change: `load-and-machines-stale-texts` · Script: `devkit-lite` (no `design.md`: the how is below, H-1
to H-6) · Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`,
`requirements.md`, `release.md`, ADR 0054, ADR 0044). Plan base: `46678228` on `origin/main` `f87627a4`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/roadmap-conductor/spec.md`, `tasks.md`, `release.md`,
`.openspec.yaml`) are not edited after the plan approval but for ticks: each task's box is ticked in
this `tasks.md` when the task is done, the loop reads the ticks here, and a tick does not make the
approval stale, while any other edit of a plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/load-and-machines-stale-texts/`
the files edited are `plugins/openspec/hooks/change-loop.mjs` (two lines added to `MESSAGES`),
`plugins/openspec/hooks/roadmap-loop.mjs` (one line of `#conductCmd`, one of `#compozyTickCmd`),
`plugins/openspec/.claude-plugin/plugin.json` (`userConfig.machines.description` only),
`docs/openspec-flow.md` (one troubleshooting row), `plugins/openspec/hooks/roadmap-loop-followups.test.mjs`
and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (H-4 and H-5). No version, `CHANGELOG.md`
line or CI pin is written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).
Siblings that edit `change-loop.mjs` land before this change: every edit below is named by function,
message key or test name, and the `MESSAGES` lines go right after the `roadmap-held` line of each
language, wherever that line sits after a merge of the base.

No real-run task: no instruction to any session or agent changes; the texts are printed by the scripts
and every printing caller has its own test (H-4).

Test runs. The tdd-implementer runs only the named, pattern-filtered runs of tasks 1.3, 1.7 and 1.8, each
`env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs <files> --test-name-pattern="<re>" --concurrency=3`
(`mkdir -p /var/tmp/lamst` first), through `scripts/test-suite.mjs`, never bare `node --test`, and never
while a train's whole suite runs on the machine; the conducting session runs the gate 1.12. Every run
takes the test slot the coordinator grants. A run's output saved under `proof/` keeps the extracted
lines only (each `selected` line, each failing test's name, the `suite:` line and the exit line), never
the raw log; `grep -rn "/Users/\|/home/" openspec/changes/load-and-machines-stale-texts/proof/` finds
nothing before the first commit. No test was run while this plan was written: the red run of task 1.3
and the mutation runs of task 1.8 are the proof that each new or edited test catches what it pins.

## How

- **H-1 The message key.** In `plugins/openspec/hooks/change-loop.mjs`, `MESSAGES.en`, right after the
  `'roadmap-held'` line, add exactly:
  `'roadmap-held-unordered': '{id} is ready to start, but the machine is loaded (processor at {load}%, limit {limit}%): I hold the start, and start it once I look again and the load is below the limit.',`
  and in `MESSAGES['pt-BR']`, right after its `'roadmap-held'` line, exactly:
  `'roadmap-held-unordered': '{id} está pronta para começar, mas a máquina está carregada (processador em {load}%, limite {limit}%): seguro o começo, e começo quando eu voltar a olhar e a carga estiver abaixo do limite.',`
  The two `'roadmap-held'` lines are not edited. The new texts hold no backtick, file name, option,
  hyphenated id or lone `?`, and the two languages differ, as `change-loop replies: no internal term in
  either language` requires of every key.
- **H-2 The callers.** In `plugins/openspec/hooks/roadmap-loop.mjs`: in `#conductCmd`, the line under
  the comment `// 7: a ready item the load holds is said, with the load and the limit.` says
  `say('roadmap-held-unordered', { id: held, load, limit })` in place of `say('roadmap-held', ...)`; in
  `#compozyTickCmd`, the `if (load > limit)` line says `render(lang, 'roadmap-held-unordered', { id:
  facts.ready[0].id, load, limit })` in place of `'roadmap-held'`. `#decideRoadmap` (the `holdNow` line
  `if (holdNow && !f.held) lines.push(...)`) keeps `'roadmap-held'`. No other line changes.
- **H-3 The setting.** In `plugins/openspec/.claude-plugin/plugin.json`, `userConfig.machines.description`
  becomes, as JSON:
  `"Other machines /devkit status asks, as a JSON list: [{\"host\": \"<the app's SSH connection name>\", \"folder\": \"<the repository folder there>\", \"places\": <how many changes may implement there at once>}]. The list places no change: /devkit status lists what is open on each, and the checkout verb reaches a change claimed on one. Empty lists none"`.
  `type`, `title`, `default`, every other key and every `version` field are unchanged.
- **H-4 The new tests**, each with a comment above it naming its invariant, its layer and its suite
  (`Invariant (load-and-machines-stale-texts AC-n): ... Layer: ... Suite: this file.`). In
  `plugins/openspec/hooks/roadmap-loop-followups.test.mjs`, after the test `roadmap-loop compozy tick: a
  loaded machine starts none and prints the held line; at the limit it starts`, using the helpers
  already in the file (`render`, `MESSAGES`, `czProject`, `czCmd`, `calls`, `projectWith`,
  `roadmapText`, `putRun`, `cmd`, `events`) and adding none:
  - T1 `load-and-machines-stale-texts AC-2 key: roadmap-held-unordered names the item, the load and the limit and offers no start anyway, in en and pt-BR`:
    for each language, `render(lang, 'roadmap-held-unordered', { id: 'a', load: 95, limit: 80 })`
    equals H-1's text with `a`, `95` and `80` put in, includes `a`, `95%` and `80%`, does not match
    `/start anyway/i` nor `/mesmo assim/i`, and differs from the `roadmap-held` rendering.
  - T2 `load-and-machines-stale-texts AC-3 key: roadmap-held keeps its offer to start anyway, in en and pt-BR`:
    `MESSAGES.en['roadmap-held']` equals `'{id} is ready to start, but the machine is loaded (processor at {load}%, limit {limit}%): I hold the start until it eases. Tell me to start anyway and it starts now.'`
    and `MESSAGES['pt-BR']['roadmap-held']` equals `'{id} está pronta para começar, mas a máquina está carregada (processador em {load}%, limite {limit}%): seguro o começo até aliviar. Se quiser começar mesmo assim, é só dizer.'`.
  - T3 `load-and-machines-stale-texts AC-2 compozy-tick: a loaded machine prints roadmap-held-unordered, with no offer to start anyway, in en and pt-BR`:
    for each language, a fresh `czProject(t)` and `czCmd(p, ['compozy-tick', '--places', '2',
    '--load-limit', '80', '--lang', lang], { load: 95 })`: exit 0, no `run` call, and a stdout equal
    to the `roadmap-held-unordered` rendering for `a`, 95 and 80 plus a newline, which includes `a`,
    `95%` and `80%` and does not match `/start anyway/i` nor `/mesmo assim/i`.
  - T4 `load-and-machines-stale-texts AC-3 next: a loaded machine's next prints roadmap-held with its offer to start anyway, in en and pt-BR`:
    for each language, a fresh `projectWith(roadmapText('[ ] a'))` with `putRun(root, { places: 3,
    placed: {} })` and `cmd(root, ['next', '--lang', lang, '--load-limit', '80'], { load: 95 })`:
    `events(stdout)` includes `▸ ` plus the `roadmap-held` rendering for `a`, 95 and 80, and that line
    ends with `Tell me to start anyway and it starts now.` (en) or `Se quiser começar mesmo assim, é só
    dizer.` (pt-BR).

  In `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, after the test `sessions T-19 conduct: a
  ready item with the load at the limit gets no order and one held line naming the load and the limit`,
  using `itemsRoot`, `conduct`, `conducted`, `cmd` and `render` already in the file:
  - T5 `load-and-machines-stale-texts AC-2 conduct: a ready item not yet ordered with the load above the limit gets one roadmap-held-unordered line, with no offer to start anyway, in en and pt-BR`:
    for each language, a fresh `itemsRoot(['a'])` and the `conduct` verb at load 95 (en through
    `conduct(root, { load: 95 })`, pt-BR through `cmd(root, ['conduct', '--roadmap', 'default',
    '--session', 'S1', '--lang', 'pt-BR', '--load-limit', '80'], { load: 95 })`): no action, `lines`
    equal to the one line `▸ ` plus the `roadmap-held-unordered` rendering for `a`, 95 and 80, which
    includes `a`, `95%` and `80%` and does not match `/start anyway/i` nor `/mesmo assim/i`.
- **H-5 The edited tests**, each keeping its name, its invariant and every other assertion:
  - `roadmap-loop setting: the load_limit user setting` (`roadmap-loop-followups.test.mjs`; invariant:
    the pack's settings are declared as the skill reads them; layer: `plugin.json`'s `userConfig`):
    the `description` of its `plugin.userConfig.machines` literal becomes H-3's text (one line).
  - `roadmap-loop compozy tick: a loaded machine starts none and prints the held line; at the limit it
    starts` (`roadmap-loop-followups.test.mjs`; invariant: a loaded CompozyOS tick starts none and says
    one held line, the limit itself not loaded; layer: `roadmap-loop.mjs#compozyTickCmd`): its held
    stdout is the `'roadmap-held-unordered'` rendering in place of `'roadmap-held'` (one line).
  - `sessions T-19 conduct: a ready item with the load at the limit gets no order and one held line
    naming the load and the limit` (`roadmap-loop-sessions.test.mjs`; invariant: a loaded conduct gives
    no order, leaves the run file untouched and says one held line; layer:
    `roadmap-loop.mjs#conductCmd`): its `r.lines` is the `'roadmap-held-unordered'` rendering in place
    of `'roadmap-held'`, and its load is 80, the limit itself, as its name says (the `conduct` call and
    the rendering, two lines).
  - `sessions T-45 unreadable line: conduct says the load holds the ready line and still names the
    unreadable one` (`roadmap-loop-sessions.test.mjs`; came with the merge of `origin/main` `b95450bf`;
    invariant: the load's held line names the ready line and the unreadable one is still said after it;
    layer: `roadmap-loop.mjs#conductCmd`): the held line of its `r.lines` is the `'roadmap-held-unordered'`
    rendering in place of `'roadmap-held'` (one line). Its red run is the run of the merged base with the
    change's code, `proof/merge-red.txt`.
- **H-6 The troubleshooting row.** In `docs/openspec-flow.md`, `## Troubleshooting`, the row whose first
  cell is `"<id> is ready to start, but the machine is loaded (processor at <n>%, limit <m>%)"` keeps its
  first two cells; its third cell becomes `Wait: a later turn of the run's session starts it once the
  load is below the limit (a message from you gives it a turn); or raise the `load_limit` option above 100 to force it. Start anyway reaches only a change that holds
  `load` ("The load." above), never an item not yet ordered`. The row stays one line of three cells.

Tests that read the edited texts (grep of the test files for `roadmap-held`, `MESSAGES`, the old and new
texts and the field names `userConfig` and `machines`), each a row of this table:

| Test | File | What it asserts of an edited text | This change |
|---|---|---|---|
| `roadmap-loop setting: the load_limit user setting` | `roadmap-loop-followups.test.mjs` | the `machines` setting, whole | edited (H-5) |
| `roadmap-loop compozy tick: a loaded machine starts none and prints the held line; at the limit it starts` | `roadmap-loop-followups.test.mjs` | the `compozy-tick` held line | edited (H-5) |
| `sessions T-19 conduct: a ready item with the load at the limit gets no order and one held line naming the load and the limit` | `roadmap-loop-sessions.test.mjs` | the `conduct` held line | edited (H-5) |
| `sessions T-45 unreadable line: conduct says the load holds the ready line and still names the unreadable one` | `roadmap-loop-sessions.test.mjs` | the `conduct` held line | edited (H-5) |
| `followups AC-8 next: start anyway starts what is held now, and a change ready later is held and said again` | `roadmap-loop-followups.test.mjs` | `next` says `roadmap-held`, which ends with its start-anyway sentence in en and pt-BR | kept |
| `followups AC-15 decide: a start held by the load has its line in the decision that holds it, said once, and starts when the load eases` | `roadmap-loop-followups.test.mjs` | `decideRoadmap` says `roadmap-held` | kept |
| `remote AC-8 next: this machine is skipped while loaded, and a start is held only when nothing can take it` | `roadmap-loop-upfront-check.test.mjs` | `next` says `roadmap-held` | kept |
| `roadmap-loop decide: load at or above the limit holds the start, also with nothing open, and says so once` | `roadmap-loop.test.mjs` | `decideRoadmap` says `roadmap-held` | kept |
| `roadmap-loop decide: events each of the table once, in order, none for a stage change or a GitHub wait` | `roadmap-loop.test.mjs` | `decideRoadmap` says `roadmap-held` among its events | kept |
| `change-loop replies: no internal term in either language` | `change-loop-next.test.mjs` | renders every key of `MESSAGES`, the new one included: no internal term, translated, the same keys in both languages | kept |
| `project-loop start: every new message key renders in both languages with no internal term` | `project-loop-rounds.test.mjs` | the key sets of `MESSAGES.en` and `MESSAGES['pt-BR']` are equal | kept |
| `overlap AC-5 reader: a known MESSAGES.en key is a key` | `roadmap-overlaps.test.mjs` | reads `Object.keys(MESSAGES.en)[0]`, which H-1 does not move | kept |
| `delta-strict-canonical-length AC-5 every open change's modified requirements pass openspec validate --specs --strict once applied` | `specs-strict.test.mjs` | this change's delta, applied to `roadmap-conductor` | kept |

No other test pins the old texts: `grep -rn "Tell me to start anyway\|may open changes on\|Empty runs every change\|or tell the session to start anyway" --include=*.test.mjs --include=*.py plugins scripts`
finds only the lines of `followups AC-8 next: ...` (kept) and of `roadmap-loop setting: ...` (H-5),
and, once written, the lines of T2 and T4. No test reads the troubleshooting row by its text, and no test counts
the keys of `MESSAGES`.

Selections (`scripts/test-map.json`, read, not run): `plugins/openspec/hooks/change-loop.mjs` maps
`change-loop-next.test.mjs` and `project-loop-rounds.test.mjs`; `plugins/openspec/hooks/roadmap-loop.mjs`
maps `roadmap-loop-followups.test.mjs`, `roadmap-loop-sessions.test.mjs`, `roadmap-loop.test.mjs`,
`roadmap-loop-upfront-check.test.mjs` and `roadmap-overlaps.test.mjs`; `plugins/openspec/.claude-plugin/plugin.json`
maps `roadmap-loop-followups.test.mjs`; `docs/openspec-flow.md` maps `removed-reader-prose.test.mjs`
among its six; the folder key `openspec/changes/` maps `specs-strict.test.mjs`; the two edited test files
select themselves and, by S8, the map's `scanners`. Every test of the table above is in the
`--own-files` selection, so `scripts/test-map.json` is not edited.

Test table, one row per variant of each criterion:

| Criterion, variant | Proof |
|---|---|
| AC-1, the old sentence is gone from the description | task 1.6's grep |
| AC-1, the description says the list places no change and names `/devkit status` and `checkout` | task 1.6's grep and `roadmap-loop setting: the load_limit user setting` (red in 1.3, green in 1.7) |
| AC-2, the key, en | T1 (red in 1.3, green in 1.7, caught M1-en in 1.8) |
| AC-2, the key, pt-BR | T1, which asserts each language (caught M1-pt in 1.8) |
| AC-2, `conduct`, en | T5 (red in 1.3, caught M3 in 1.8) and the edited `sessions T-19 conduct: ...` |
| AC-2, `conduct`, pt-BR | T5, which asserts each language |
| AC-2, `compozy-tick`, en | T3 (red in 1.3, caught M4 in 1.8) and the edited `roadmap-loop compozy tick: ...` |
| AC-2, `compozy-tick`, pt-BR | T3, which asserts each language |
| AC-3, the key `roadmap-held`, en | T2 (its red run is M2-en in 1.8) |
| AC-3, the key `roadmap-held`, pt-BR | T2, which asserts each language (its red run is M2-pt in 1.8) |
| AC-3, the `next` decision | T4, which asserts en and pt-BR (its red run is M5 in 1.8), and the kept `followups AC-8 next: ...` and `roadmap-loop decide: ...` tests (gate 1.12) |
| AC-4, the row offers no start anyway for an item not yet ordered | task 1.9's grep and `python3 scripts/check.py` (gate 1.12) |
| AC-5, the scenario no longer requires the offer | task 1.10's grep |
| AC-5, `openspec validate --specs --strict` passes with the delta applied | `delta-strict-canonical-length AC-5 every open change's modified requirements pass ...` (gate 1.12) and `openspec validate load-and-machines-stale-texts --type change --strict` (gate 1.12) |

T2 and T4 pin behaviour this change keeps, so they pass at the base: their red run is the mutation
of task 1.8 that removes what they pin.

## 1. The texts (the one phase; its gate is the evidence gate)

- [x] 1.1 Check that no CompozyOS loop, kit template or skill quotes the held line, before any edit; check: `grep -rn "Tell me to start anyway\|mesmo assim, é só dizer\|machine is loaded (processor" .compozy plugins/compozy plugins/openspec/skills` prints nothing (AC-2, AC-3)
- [x] 1.2 Make H-4 and H-5 in `plugins/openspec/hooks/roadmap-loop-followups.test.mjs` and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, before H-1 to H-3; check: `grep -c "^test('load-and-machines-stale-texts " plugins/openspec/hooks/roadmap-loop-followups.test.mjs` prints 4 and the same for `roadmap-loop-sessions.test.mjs` prints 1; `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-followups.test.mjs | grep -c "^-[^-]"` prints 2 and the same for `roadmap-loop-sessions.test.mjs` prints 3 (`sessions T-45`, came with the merge of `b95450bf`, and the two lines of `sessions T-19`); `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs | grep -c "^-test("` prints 0 (AC-1, AC-2, AC-3)
- [x] 1.3 Run, before H-1 to H-3, `env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^(load-and-machines-stale-texts|sessions T-19 conduct: a ready item with the load at the limit|roadmap-loop compozy tick: a loaded machine|roadmap-loop setting: the load_limit user setting)" --concurrency=3`; check (red, expected to fail): it exits non-zero with exactly six tests failing (T1, T3, T5 and the three H-5 tests) and T2 and T4 passing, extracted lines in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1, AC-2)
- [x] 1.4 Make H-1 in `plugins/openspec/hooks/change-loop.mjs`; check: `grep -cF "'roadmap-held-unordered': '{id} is ready to start, but the machine is loaded (processor at {load}%, limit {limit}%): I hold the start, and start it once I look again and the load is below the limit.'," plugins/openspec/hooks/change-loop.mjs` prints 1, `grep -cF "'roadmap-held-unordered': '{id} está pronta para começar, mas a máquina está carregada (processador em {load}%, limite {limit}%): seguro o começo, e começo quando eu voltar a olhar e a carga estiver abaixo do limite.'," plugins/openspec/hooks/change-loop.mjs` prints 1, `grep -cF "Tell me to start anyway and it starts now." plugins/openspec/hooks/change-loop.mjs` prints 1, and `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` prints `2	0` (AC-2, AC-3)
- [x] 1.5 Make H-2 in `plugins/openspec/hooks/roadmap-loop.mjs`; check: `grep -cF "'roadmap-held-unordered'" plugins/openspec/hooks/roadmap-loop.mjs` prints 2, `grep -F "'roadmap-held'" plugins/openspec/hooks/roadmap-loop.mjs` prints one line, the `if (holdNow && !f.held)` line of `#decideRoadmap`, and `git diff --numstat origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` prints `2	2` (AC-2, AC-3)
- [x] 1.6 Make H-3 in `plugins/openspec/.claude-plugin/plugin.json`; check: `grep -c "may open changes on\|Empty runs every change" plugins/openspec/.claude-plugin/plugin.json` prints 0, `grep -cF "The list places no change: /devkit status lists what is open on each, and the checkout verb reaches a change claimed on one. Empty lists none" plugins/openspec/.claude-plugin/plugin.json` prints 1, `git diff --numstat origin/main -- plugins/openspec/.claude-plugin/plugin.json` prints `1	1`, and `git diff origin/main -- plugins/openspec/.claude-plugin/plugin.json | grep -c '"version"'` prints 0 (AC-1)
- [x] 1.7 Run the command of task 1.3 again, after H-1 to H-3; check: it exits 0 with the eight tests passing, extracted lines in `proof/green.txt` (AC-1, AC-2, AC-3)
- [x] 1.8 Run the mutations, one at a time, each applied alone to the code of H-1 or H-2, then `env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs plugins/openspec/hooks/roadmap-loop-followups.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs --test-name-pattern="^load-and-machines-stale-texts" --concurrency=3`, then reverted: M1-en appends ` Tell me to start anyway and it starts now.` to the en text of `roadmap-held-unordered` (T1 fails); M1-pt appends ` Se quiser começar mesmo assim, é só dizer.` to its pt-BR text (T1 fails); M2-en removes ` Tell me to start anyway and it starts now.` from the en text of `roadmap-held` (T2 fails); M2-pt removes ` Se quiser começar mesmo assim, é só dizer.` from its pt-BR text (T2 fails); M3 makes the held line of `#conductCmd` say `'roadmap-held'` (T5 fails); M4 makes the held line of `#compozyTickCmd` say `'roadmap-held'` (T3 fails); M5 makes the `holdNow` line of `#decideRoadmap` say `'roadmap-held-unordered'` (T4 fails); check: each of the seven runs exits non-zero with its named test among the failing ones, one block per mutation (its id, the failing tests' names, the `suite:` line, the exit line) in `proof/mutations.txt`; after the last revert the checks of tasks 1.4 and 1.5 pass again unchanged (AC-2, AC-3)
- [x] 1.9 Make H-6 in `docs/openspec-flow.md`; check: `grep -c "or tell the session to start anyway" docs/openspec-flow.md` prints 0, `grep -cF '| Wait: a later turn of the run's session starts it once the load is below the limit (a message from you gives it a turn); or raise the `load_limit` option above 100 to force it. Start anyway reaches only a change that holds `load` ("The load." above), never an item not yet ordered |' docs/openspec-flow.md` prints 1, and `git diff --numstat origin/main -- docs/openspec-flow.md` prints `1	1` (AC-4)
- [x] 1.10 Check the delta, written with this plan; check: `grep -c "and that the owner may say to start anyway" openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md` prints 0, `grep -c "the line does not offer to start anyway$" openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md` prints 1, `grep -c "^#### Scenario: " openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md` prints 9, and `grep -c "SHALL" openspec/changes/load-and-machines-stale-texts/specs/roadmap-conductor/spec.md` prints 3 (AC-5)
- [x] 1.11 Check the changed paths and the proof folder; check: `git diff --name-only origin/main` and `git status --porcelain` name only the six files of the preamble and files under `openspec/changes/load-and-machines-stale-texts/`; `git diff --stat origin/main -- scripts/test-map.json openspec/specs/ .compozy plugins/compozy plugins/openspec/skills` prints nothing; `grep -rn "/Users/\|/home/" openspec/changes/load-and-machines-stale-texts/proof/` prints nothing; `ls openspec/changes/load-and-machines-stale-texts/proof/` lists `red.txt`, `green.txt`, `mutations.txt`, `merge-red.txt` and, after 1.12, `own-files.txt` (AC-1, AC-2, AC-3, AC-4, AC-5)
- [x] 1.12 Gate: `env TMPDIR=/var/tmp/lamst node scripts/test-suite.mjs --own-files --concurrency=3` green, run by the conducting session under the suite slot the coordinator grants, after the last merge of the base (the evidence gate; run again after any later merge that stales it), its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md` (its selection holds every test of the table above); `python3 scripts/check.py` exits 0, its own row; `claude plugin validate .` exits 0, its own row; `openspec validate load-and-machines-stale-texts --type change --strict` exits 0, its own row; covers AC-1, AC-2, AC-3, AC-4, AC-5

## Workflow follow-up

- At the retro, offer as notes (no new roadmap line unless the owner asks): the `roadmap-machine-silent`
  troubleshooting row, the `load_limit` description ("above" for "at or above"), and the `compozy-tick`
  threshold (`load > limit`, where `conduct` and `next` hold at or above the limit).
- Archive the change after `unsent-order-redo` is archived (both modify the requirement "The run's
  session orders each item once, when it is ready"; this delta carries its text), after the review bench
  and the merge, then tick `load-and-machines-stale-texts` in
  `openspec/roadmaps/coordinator.md`.
