<!-- devkit-stage tasks result=passed attempt=1 commit=a6e45625ffa8db6cf0ffba4df0222ab3c4c378d8 -->
# Tasks

Change: `review-round-inputs-notes` · Date: 2026-12-10 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/review-round/spec.md](specs/review-round/spec.md),
[release.md](release.md)). Plan base: `a6e45625`, cut from `origin/main` at `fa134c42` (train 115). Script:
`devkit-lite` (no `design.md`: the how is H-1 to H-4 below). One phase, one selective gate, as `docs/conventions.md`
asks of a devkit-lite plan.

After the owner approves this plan, the plan files (`proposal.md`, `specs/`, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this file when the task is done, the loop reads the ticks here,
and a tick does not make the approval stale, while any other edit of a plan file does. Result notes go to
`evidence.md` and `proof/`, never into a task line.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** In `plugins/core/skills/review-change/scripts/review-round.mjs`, `inputsCommand` only:
  - One predicate beside `INPUT_STAGES`: `const goodNotes = (notes) => Array.isArray(notes) && notes.every((n) =>
    typeof n === 'string' && n.trim() !== '');`.
  - `inputsCommand({ stage, args, answerDir, votes, notes })`. Right after the `stage` check and before
    `validateArgs`, in this order: `if (notes !== undefined && stage !== 'finish') throw invalid('notes belong to
    stage finish');` then `if (notes !== undefined && !goodNotes(notes)) throw invalid('notes must be a list of
    strings');`. A key absent from the JSON is `undefined`; `null`, `[]` and every other value count as given, so
    `notes: []` outside `finish` is refused and `notes: null` at `finish` is refused. Both checks run before the
    `mkdirSync`, so a refusal writes nothing; the finish-only check runs first, so `notes: 7` at `outcomes` gets the
    stage message.
  - The `finish` branch writes `values.consolidate = { args, outcomes, failed, notes: notes ?? [] }`; the list is
    written as given (no trim, no copy edits).
  - The CLI's header comment (lines 56 to 60 at the plan base): the shape becomes `inputs: { stage:
    verify|outcomes|finish, args, answerDir, votes?, notes? }`; `consolidate (consolidate.json, notes: [])` becomes
    `consolidate (consolidate.json, notes as given, [] when absent)`; the refusal clause gains `, notes with another
    stage than finish, or notes not a list of non-blank strings`.
  - `consolidateCommand` (and its own `notes must be a list` check), `SUBCOMMANDS`, `COMMANDS`, the other commands
    and `review-round.workflow.js` stay byte for byte.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`, a new section
  `// ---- review-round-inputs-notes: a round's notes passed to inputs at the finish stage (AC-1 to AC-5) ----` at
  the end of the file, after the `review-round-agents-path-input-helper` section, reusing that section's `runOn`,
  `readJson` and `inputVotes` and the file's helpers (`baseArgs`, `bench`, `cq`, `tc`, `stage1Of`, `mixed`,
  `finding`, `cli`, `answerFolder`, `answerFiles`, `readRoot`, `tmpFolder`); no import changes. Five tests, each
  with its `// Invariant: ... Layer: ... Suite: review-round.` comment:
  - **T-A** `review-round-inputs-notes AC-1 inputs finish writes the notes given into consolidate.json and
    consolidate prints them`. Bench `cq`, `tc`; both answer files usable; `votes` `inputVotes()`; `notes`
    `['Workflow result invalid: no reviewMd', 'Workflow lost: no completion notice before the re-run']`.
    `cli('inputs', { stage: 'finish', args, answerDir, votes, notes })` exits 0 with an empty stderr; the parsed
    `consolidate.json` equals `{ args, outcomes, failed, notes }` with `outcomes` and `failed` from
    `cli('outcomes', { args, stage1Files, votes })`; `runOn('consolidate', files.consolidate)` exits 0, its `json`
    equals `cli('consolidate', <that object>).json`, and its `text` matches `/^- Workflow result invalid: no
    reviewMd$/m` and `/^- Workflow lost: no completion notice before the re-run$/m`. Red on the base (the file holds
    `notes: []`).
  - **T-B** `review-round-inputs-notes AC-2 inputs finish without notes writes notes []`. The same bench and votes,
    no `notes` key: exit 0; the parsed `consolidate.json` holds the key `notes` (`Object.hasOwn`) equal to `[]`, and
    equals `{ args, outcomes, failed, notes: [] }`. Green at the base: it pins today's behaviour, and the dropped
    default of task 1.6 is its red run.
  - **T-C** `review-round-inputs-notes AC-3 inputs refuses notes at the verify and outcomes stages and writes
    nothing`. Cases, each with `cwd` a fresh empty folder and a fresh answer folder holding a usable `cq.json`:
    `{ stage: 'verify', notes: ['a note'] }`, `{ stage: 'outcomes', votes: <cq votes>, notes: ['a note'] }`,
    `{ stage: 'verify', notes: [] }` and `{ stage: 'outcomes', notes: 7 }` (the order of the two checks). Each exits
    3 with stderr matching `/^review input invalid: notes belong to stage finish/`; after each,
    `existsSync(join(answerDir, 'inputs'))` is false and `readdirSync(cwd)` is empty. It asserts both variants of
    AC-3, `verify` and `outcomes`, each by its own case and message. Red on the base (exit 0).
  - **T-D** `review-round-inputs-notes AC-4 inputs refuses notes that are not a list of non-blank strings and
    writes nothing`. Cases at `stage: 'finish'` with `votes`, set up as T-C: `notes` `'a note'`, `{}`, `null`,
    `['']`, `['  ']`, `['\t']`, `[7]` and `['ok', null]`. Each exits 3 with stderr matching
    `/^review input invalid: notes must be a list of strings/`, no `inputs` folder and an empty `cwd`; each
    assertion's message is the case's JSON, so a failing run names the case. It asserts every variant of AC-4: not
    a list (string, object, `null`), an empty entry, a whitespace-only entry (spaces, tab) and a non-string entry
    (number, `null` beside a string). Red on the base (exit 0).
  - **T-E** `review-round-inputs-notes AC-5 text the finish call passes the round's notes in the notes key`
    (marks, not sentences, as `helper-conductor-nits AC-3` asks). The line of `SKILL.md` starting
    ``Then run `inputs` with `stage: "finish"` `` includes `` `notes` key ``, `leave the key out`, `the same votes`,
    `consolidate.json` and `no input is edited by hand`; `SKILL.md` does not include `goes into that file`. Red on
    the base.
- **H-3, the text.** `plugins/core/skills/review-change/SKILL.md` line 100: the part before `A \`failed\` entry`
  becomes: "Then run `inputs` with `stage: "finish"`, the same votes and the round's notes in its `notes` key (a
  list of strings, such as `Workflow result invalid: ...` or `Workflow lost: ...`; leave the key out when the round
  has none), and check every file and consolidate (Output below) with the files it writes: one
  `check-file-<reviewer>.json` per reviewer with an outcome and `consolidate.json`, which carries those notes, so no
  input is edited by hand." The rest of the line, from `A \`failed\` entry`, stays. No other line of `SKILL.md`
  changes (line 94's `{ stage, args, answerDir, votes? }` stays, as the proposal's non-goals say).
- **H-4, pins and files checked** (`git grep` at the plan base, outside `openspec/changes/archive/`, of `notes: []`,
  `notes must be`, `INPUT_STAGES`, `Then run \`inputs\``, `a note of the round`, `goes into that file`,
  `Workflow result invalid`, `Workflow lost`, `stage: "finish"` and `review-round.mjs inputs` in the test files and
  docs; to be run again after any merge of the base):
  - `review-round.test.mjs`, tests that pin `inputs` by its keys: `review-round-agents-path-input-helper AC-4 inputs
    finish writes consolidate.json, the input consolidate takes by hand` and `... AC-7 inputs keeps a reviewer whose
    answer file is missing, ...` compare the written `consolidate.json` with `{ args, outcomes, failed, notes: [] }`
    by `deepEqual`, on calls with no `notes` key: they stay green and back AC-2; the dropped default of task 1.6
    turns them red with T-B. `... AC-5 inputs refuses an unknown stage and a bad answerDir, and writes nothing`
    passes no `notes` and keeps its messages. `... AC-1`, `AC-2` and `AC-3` pass no `notes` and check no
    `consolidate.json` content. None is edited.
  - `review-round.test.mjs`, tests that pin the text of `SKILL.md`: `review-round-agents-path-input-helper AC-6 text
    the agents path names the inputs command and its three stages` (`stage: "finish"` stays on line 100);
    `review round: text review-change holds the result-check row and runs the whole round on the agents path`
    (finds the first `Workflow result invalid`, on line 88, and reads 600 characters around it; line 100 lies
    outside that window); `review round: text review-change holds the lost-round row and
    drops the busy mark` (finds `Workflow lost: no completion notice`, on line 89 only; H-3 writes `Workflow lost:
    ...`, not that string); `review round: text review-change names the script, the two paths and check-file`
    (each `review-round.mjs <sub>` and `check-file`, all kept). None is edited.
  - `review-round.test.mjs`, `review round: cli consolidate returns the consensus and the review.md section` pins
    how `consolidate` prints a note (`- <note>`): `consolidate` is not edited, and T-A relies on that form.
  - `plugins/openspec/hooks/validate-type.test.mjs` pins the line `` - OpenSpec repo with a change id: `...` `` of
    `SKILL.md`, which H-3 does not touch. `plugins/openspec/hooks/deliver-check-items.test.mjs` and
    `deliver-check-records.test.mjs` call the rules' `consolidate` with `notes: []`, a function this change does
    not edit. No test pins the header comment of `review-round.mjs`.
  - The other tests the map gives `review-round.mjs` (`plugins/compozy/kit/scripts/devkit-kit.test.mjs`,
    `deliver-check-merge-mode.test.mjs`, `git-seam.test.mjs`) pin none of the edited words; they run at the gate.
  - `scripts/test-map.json`: no script or test file is added or moved, so it is not edited; `files` maps
    `review-round.mjs` and `SKILL.md` to the files above.
  - Docs: `docs/openspec-flow.md` line 407 names `inputs` and the four files it writes, true after this change;
    `docs/compozy-kit.md` names `review-round.mjs` for the `devkit-review` loop, out of scope. Neither is edited.
  - The catalog and the CompozyOS agents: no skill description or agent changes, so nothing regenerates.

Every test run below is run by the session under its machine slot (the implementer runs none), with a short
`TMPDIR` (`/var/tmp/devkit-suite`, or `/var/tmp/ds` on a machine where that path is over the socket limit), named
in the evidence row's result column. Proof files hold extracted lines only (the `selected`, `suite:`, `# pass` and
`# fail` lines, each failing test's name and assertion line, the exit line), with home paths written `$HOME`, before
the first commit. The pattern runs select the twelve tests of the two `inputs` sections (five new, seven of
`review-round-agents-path-input-helper`).

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-A (new) | `consolidate.json` holds the notes given, and `consolidate` on it prints each as a `- <note>` line, the same output as on the hand-built input | the `inputs`, `outcomes` and `consolidate` CLIs, real process | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-B (new, green at the base) | without a `notes` key, `consolidate.json` holds `notes: []` | the `inputs` and `outcomes` CLIs | same | AC-2 |
| `review-round-agents-path-input-helper` AC-4 and AC-7 (existing) | the written `consolidate.json` equals the hand-built input with `notes: []` | the `inputs`, `outcomes` and `consolidate` CLIs | same | AC-2 |
| T-C (new) | `notes` at `verify` and at `outcomes` (each its own case: a list, `[]`, a number) exits 3 with `notes belong to stage finish` and writes nothing; asserts both variants of AC-3 | the `inputs` CLI | same | AC-3 |
| T-D (new) | each bad `notes` at `finish` exits 3 with `notes must be a list of strings` and writes nothing; asserts each variant of AC-4: not a list (string, object, `null`), `''`, whitespace-only (spaces, tab), a non-string entry (number, `null`) | the `inputs` CLI | same | AC-4 |
| T-E (new) | line 100 of `SKILL.md` names the `notes` key of the finish call and no hand edit | the skill's text | same | AC-5 |
| The text pins of H-4 (existing) | the pinned strings of `SKILL.md` stay | the skill's text | `review-round.test.mjs`, `validate-type.test.mjs` | AC-5 |
| Run 1.3, the pattern run on the base | T-A, T-C, T-D and T-E fail; T-B and the seven earlier tests pass | the base | real run, `proof/red.txt` | AC-1, AC-3, AC-4, AC-5 (red before the code) |
| Run 1.6, the finish-only guard removed | T-C fails; the other eleven pass | `inputsCommand`, scratch edit | real run, `proof/mutation-no-finish-guard.txt` | AC-3 |
| Run 1.6, the string check removed | T-D fails (at `['']`); the other eleven pass | `goodNotes`, scratch edit | real run, `proof/mutation-no-string-check.txt` | AC-4 |
| Run 1.6, the blank check reduced to `''` | T-D fails (at `['  ']`); the other eleven pass | `goodNotes`, scratch edit | real run, `proof/mutation-no-trim.txt` | AC-4 (whitespace-only variant) |
| Run 1.6, the `[]` default dropped | T-B and the earlier AC-4 and AC-7 tests fail; the other nine pass | `inputsCommand`, scratch edit | real run, `proof/mutation-no-default.txt` | AC-2 |
| Run 1.7, the CLI on a scratch round | finish with notes writes and prints them; finish without writes `[]`; notes at `verify` and at `outcomes`, a blank note and a string `notes` are each refused with exit 3 and nothing written | the `inputs` and `consolidate` CLIs, real process, no agent | real run, `proof/real-run-notes.txt` | AC-1, AC-2, AC-3, AC-4 |
| Gate 1.9 | every test the change's own files map to passes | the selection of `scripts/test-map.json` | `node scripts/test-suite.mjs --own-files`, `proof/evidence-gate-own-files.txt` | AC-1 to AC-5 |

## 1. A round's notes passed to inputs at the finish stage (phase 1)

- [x] 1.1 Add the section and T-A to T-E to `plugins/core/skills/review-change/scripts/review-round.test.mjs`, as H-2 says; T-B is green at the base, the others red (AC-1, AC-2, AC-3, AC-4, AC-5). Check: `grep -c "^test('review-round-inputs-notes" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `5`, and `git diff --name-only origin/main -- plugins/` lists that test file only.
- [x] 1.2 Conductor (run by the session): red run of the pattern on the base code, before 1.3 (AC-1, AC-3, AC-4, AC-5). Check: `node scripts/test-suite.mjs --test-name-pattern="^review-round-(inputs-notes|agents-path-input-helper)" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with 12 tests, T-A, T-C, T-D and T-E failing and T-B and the seven `review-round-agents-path-input-helper` tests passing; the extracted lines saved as `openspec/changes/review-round-inputs-notes/proof/red.txt`.
- [x] 1.3 Add the `notes` key to `inputsCommand` in `plugins/core/skills/review-change/scripts/review-round.mjs` as H-1 says: `goodNotes`, the two checks, the `notes ?? []` default and the header comment (AC-1, AC-2, AC-3, AC-4). Check: `grep -c "notes belong to stage finish\|notes must be a list of strings\|notes ?? \[\]" plugins/core/skills/review-change/scripts/review-round.mjs` prints `3`; `grep -c "notes: \[\] }" plugins/core/skills/review-change/scripts/review-round.mjs` prints `0`; `grep -c "votes?, notes? }" plugins/core/skills/review-change/scripts/review-round.mjs` prints `1`; `git diff --stat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` prints nothing.
- [x] 1.4 Edit line 100 of `plugins/core/skills/review-change/SKILL.md` as H-3 says (AC-5). Check: `grep -c "goes into that file" plugins/core/skills/review-change/SKILL.md` prints `0`; `grep -c "no input is edited by hand" plugins/core/skills/review-change/SKILL.md` prints `1`; `grep -c "Workflow lost: no completion notice" plugins/core/skills/review-change/SKILL.md` prints the same count as on `origin/main` (`git show origin/main:plugins/core/skills/review-change/SKILL.md | grep -c "Workflow lost: no completion notice"`); `git diff --numstat origin/main -- plugins/core/skills/review-change/SKILL.md` prints one line added and one deleted; `python3 scripts/gen-catalog.py --check` exits 0.
- [x] 1.5 Conductor (run by the session): green run of the pattern and of the two files that pin the edited text (AC-1, AC-2, AC-3, AC-4, AC-5). Check: `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs plugins/openspec/hooks/validate-type.test.mjs` exits 0 with no failing test; the extracted lines saved as `openspec/changes/review-round-inputs-notes/proof/green.txt`.
- [x] 1.6 Conductor (run by the session): four scratch mutations of `review-round.mjs`, each run with the command of 1.2 and restored before the next (AC-2, AC-3, AC-4). Copy `review-round.mjs` to a folder outside the repository under `/var/tmp` first. (a) In `inputsCommand`, delete the line `if (notes !== undefined && stage !== 'finish') ...`: exits non-zero with T-C failing and the other eleven passing, saved as `openspec/changes/review-round-inputs-notes/proof/mutation-no-finish-guard.txt`. (b) In `goodNotes`, replace the body by `Array.isArray(notes)`: T-D fails, its failing assertion naming the case `[""]`, the other eleven pass, saved as `openspec/changes/review-round-inputs-notes/proof/mutation-no-string-check.txt`. (c) In `goodNotes`, replace `n.trim() !== ''` by `n !== ''`: T-D fails, its failing assertion naming the case `["  "]`, the other eleven pass, saved as `openspec/changes/review-round-inputs-notes/proof/mutation-no-trim.txt`. (d) In `inputsCommand`, replace `notes: notes ?? []` by `notes`: T-B and `review-round-agents-path-input-helper` AC-4 and AC-7 fail, the other nine pass, saved as `openspec/changes/review-round-inputs-notes/proof/mutation-no-default.txt`. Each restore copies the saved file back. Check: the four files hold those lines; after the last restore `cmp` of the saved copy and the file prints nothing and the command of 1.2 exits 0 with 12 passing, its lines appended to `openspec/changes/review-round-inputs-notes/proof/mutation-no-default.txt`.
- [x] 1.7 Conductor (run by the session): the CLI on a scratch round, no agent (AC-1, AC-2, AC-3, AC-4). In a new folder `/var/tmp/devkit-rrin-<n>/` (outside the repository, removed after the run by its literal path): `args` from the worktree (`tree` for `head` and `dirty`) with `change` this change's id, `changeDir` a scratch copy of this change's folder, `round: 1`, `path: 'agents'`, `range: 'origin/main..HEAD'`, `structural: 'PASS'`, the worktree preamble and the bench `code-quality-reviewer`; `stage1` run with `answerDir` `<folder>/answers`, and that reviewer's answer file written by hand as a stage-1 object with no findings, in the form its prompt file asks. Cases: F1 `inputs` with `stage: "finish"`, `votes: {}` and `notes: ["Workflow result invalid: no reviewMd", "Workflow lost: no completion notice"]`; F0 the same with no `notes` key, in a copy of the answer folder; then, each on a fresh copy of the answer folder: V `stage: "verify"` with `notes: ["a note"]`; O `stage: "outcomes"` with `votes: {}` and `notes: ["a note"]`; B `stage: "finish"` with `notes: ["  "]`; S `stage: "finish"` with `notes: "a note"`. Check: F1 exits 0, its `consolidate.json` `notes` is the given list, and `consolidate --input <files.consolidate>` exits 0 with both `- <note>` lines in its `text`; F0 exits 0 and its `consolidate.json` holds `notes: []`; V and O each exit 3 with stderr `review input invalid: notes belong to stage finish`; B and S each exit 3 with stderr `review input invalid: notes must be a list of strings`; `ls -A` of each refused case's answer folder before and after is the same (no `inputs/`). The inputs, exit codes, stderr lines, the two `notes` values, the `ls` lines and the `consolidate` text's notes lines saved as `openspec/changes/review-round-inputs-notes/proof/real-run-notes.txt`, home paths written `$HOME`.
- [x] 1.8 Scope and plan check (AC-3, AC-4, AC-5). Check: `git diff --name-only origin/main -- plugins/ docs/ scripts/ openspec/specs/` lists exactly `plugins/core/skills/review-change/SKILL.md`, `plugins/core/skills/review-change/scripts/review-round.mjs` and `plugins/core/skills/review-change/scripts/review-round.test.mjs`, and `openspec validate review-round-inputs-notes --type change --strict` passes; output saved as `openspec/changes/review-round-inputs-notes/proof/scope.txt`.
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under its slot after the last merge of the base, its `selected` and `suite:` lines saved as `openspec/changes/review-round-inputs-notes/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3, AC-4 and AC-5.
- [x] 1.10 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/review-round-inputs-notes/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (the slot waits and the gate's run included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-A to T-E and the red run (1.1, 1.2) | 0.6 | Testing | LOW |
| The `notes` key in `inputsCommand` and the header comment (1.3) | 0.2 | Core | LOW |
| `SKILL.md` line 100 (1.4) | 0.1 | Documentation | LOW |
| Green run and the four mutations (1.5, 1.6) | 0.5 | Testing | LOW |
| The CLI on a scratch round (1.7) | 0.4 | Testing | LOW |
| Scope check and the gates (1.8, 1.9, 1.10) | 0.7 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| A refusal writes the `inputs` folder first | LOW × MEDIUM | both checks run before `validateArgs` and `mkdirSync`; T-C and T-D check no `inputs` folder and an empty cwd per case |
| A whitespace-only note slips through as an empty bullet of `review.md` | LOW × LOW | `goodNotes` trims; T-D has the spaces and the tab cases; mutation (c) proves them red without the trim |
| The `SKILL.md` edit breaks a pinned string (`stage: "finish"`, the `Workflow ...` row windows) | LOW × LOW | H-3 keeps `stage: "finish"` and writes no `Workflow lost: no completion notice`; 1.4's greps and 1.5's run read the pins |
| `review-round-verdict-path-one-source` edits the line above in `inputsCommand` and conflicts | MEDIUM × LOW | the later of the two merges the base, runs the H-4 greps and the gate again; this plan edits only the `values.consolidate` line, the checks and the comment |
| A session keeps adding notes to `consolidate.json` by hand | LOW × LOW | line 100 says the key and that no input is edited by hand; T-E pins both |

Assumptions: `cli` in `review-round.test.mjs` writes its input file outside the `cwd` it is given, so an empty `cwd`
stays empty after a refusal (the archived AC-5 test relies on it); the rules' `consolidate` prints each note as a
`- <note>` line (`review-round.workflow.js`, `notes.map((n) => '- ' + n)`); `node scripts/test-suite.mjs` takes test
files together with `--test-name-pattern` (its usage line); the map's `files` entries are as H-4 states
(`scripts/test-map.json` at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: the gate parts 1.9 and 1.10 are each their own `pass` row, 1.9 with its
  `selected` and `suite:` lines; `proof/red.txt` and each mutation file are rows worded "pass: red ... as the plan
  expects" with the measured numbers; the scratch run of 1.7 is a row of its own, its cases F1, F0, V, O, B and S
  named.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins are
  written at the merge; no task bumps them. The train runs the whole suite on real git.
- After the archive, tick the line `review-round-inputs-notes` in `openspec/roadmaps/train.md`.
