<!-- devkit-stage tasks result=passed attempt=1 commit=483dca1785be90986bc303c01b05f52630d46f12 -->
# Tasks

Change: `slice-unreadable-commands` · Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-8) ·
Date: 2026-12-13 · Owner: the project owner · PRD / tech spec: n/a (`proposal.md`, `requirements.md`,
`release.md`, ADR 0015, ADR 0034). Plan base: `483dca17` on `f87627a4`; `origin/main` at `7f88c314`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `specs/project-definition/spec.md`, `tasks.md`, `release.md`, `.openspec.yaml`)
are not edited after the plan approval but for ticks: each task's box is ticked in this `tasks.md` when the task
is done, the loop reads the ticks here, and a tick does not make the approval stale, while any other edit of a
plan file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/slice-unreadable-commands/` the
files edited are `plugins/openspec/hooks/project-loop.mjs` (H-1 to H-5), `plugins/openspec/hooks/change-loop.mjs`
(H-6: four added lines, the two new keys in each table, and nothing else), `plugins/openspec/hooks/project-loop-rounds.test.mjs`
and `plugins/openspec/hooks/change-loop-next.test.mjs` (H-7, H-8). No file is added, moved or deleted, so
`scripts/test-map.json` is not edited. Not edited: `flow-check.mjs`, `guard.mjs`, `roadmap-loop.mjs`,
`deliver-check.mjs` (sibling sessions edit them), any other function or table line of `change-loop.mjs`, `docs/`,
the `devkit` skill, the canonical specs. No version, `CHANGELOG.md` line, catalog line or CI pin is written and no
ADR is written or numbered (ADR 0034: the delivery reads `release.md`). No ADR is needed: a slice stays a change
on `devkit-project` (ADR 0015), and no recorded decision is superseded.

Test runs. Every task whose check runs a test, a scratch run or a mutation run is the conducting session's
(`Conductor:`); the tdd-implementer runs no test. Before the first run, `mkdir -p /var/tmp/su`. Every
`node scripts/test-suite.mjs` run is `env TMPDIR=/var/tmp/su node scripts/test-suite.mjs ... --concurrency=3`,
under the machine slot the coordinator grants, a background command of the tool, never a shell `&`, never bare
`node --test`, and none runs while a whole-suite lock is held or a train's suite runs on the machine; the load is
recorded beside each run. In `evidence.md` the command cell of a gate row is the literal command of its `Gate:`
task, and the `env` prefix and the flags go in the result column. A run's output saved under `proof/` keeps the
extracted lines only (each `selected` line, each failing test's name, the `suite:` line, the exit line), never the
raw log. Before the first commit of a proof file,
`grep -rn "/Users/\|/home/\|-home-\|/private/\|/var/folders/" openspec/changes/slice-unreadable-commands/proof/` prints
nothing: every scratch path is written `<scratch>`.

No test was run while this plan was written. The selection below was computed from `scripts/test-map.json` with
`selectTests` of `scripts/test-suite.mjs` over the planned own files, at `483dca17`, without running a test.

Known overlap (before the plan approval). `origin/main` `7f88c314` (train 141) holds the requirement "The slice
archive is refused while the stage check cannot read the slice's stages" of `panel-null-stages-sentence` in
`openspec/specs/project-definition/spec.md`; this branch does not, so the delta here adds its own archive
requirement. That requirement's previous-script scenario ("a reply that says the slice began under the previous
script") is the reply this change replaces. The base merge (task 1.1) is due before the approval; after it, the
delta's ADDED "The slice archive names the file to restore when the stage check cannot read the slice's stages"
becomes a MODIFIED block of that requirement (its header and both scenarios kept, its reply sentence and the
previous-script scenario's outcome reworded as here), with the proposal's Modified Capabilities line, in the same
pre-approval revision, and `openspec validate slice-unreadable-commands --type change --strict` passes after it.

## How

- **H-1 The helper, in `plugins/openspec/hooks/project-loop.mjs`.** A new exported pure function, placed in the
  section "reading the slice (D-6)" right before `findSlice`, with this header comment and body, byte for byte:

  ```js
  // The stage file whose first line a slice lost, when the stage check cannot read the slice's stages: { stage, file }, or null for a
  // readable slice. A slice never begins under the previous script, so a report read as previous is read again as a lost marker:
  // computeFlow on the same facts with the flow version pinned names the first file of the earliest stage that has files.
  export function unreadableOf(report, facts, flow) {
    if (report.end?.reasonCode === 'marker-missing') return { stage: report.end.stage, file: report.end.params.file };
    if (report.script !== 'previous') return null;
    const lost = computeFlow({ ...facts, flowVersion: { ...facts.flowVersion, pinned: true } }, flow, {}).end;
    return { stage: lost.stage, file: lost.params.file };
  }
  ```

  It is the one place that decides "this slice's stages cannot be read, and which file" for the three commands; no
  copy of `computeFlow`'s lost-file rule (`flow-check.mjs#computeFlow`, the `marker-missing` end) is written. A
  report read as previous with no flow (`schema-without-declaration`) never reaches it for a slice:
  `flow-check.mjs#collectFlow` throws a `FlowUsageError` for a `devkit-project` change whose flow it cannot read,
  because `devkit-project` is not in `DEVKIT_SCHEMAS` (`guard.mjs`), so `facts.flowVersion` and `flow` are always
  set when `report.script` is `previous`.
- **H-2 The fact, in `readFacts`.** The object returned for an active slice (the last `return` of `readFacts`)
  gains `unreadable: unreadableOf(report, facts, flow),` right after `report,`; the comment above `decideSlice`
  that lists the facts gains `unreadable` after `report`. A not-opened slice, an archived one and one archived on
  the default branch get no such field.
- **H-3 `next` and `wait`, in `decideSlice`.** The first line of `activePart()`, before
  `if (n?.stage === 'open')`, is
  `if (facts.unreadable) return blocked('slice-marker-missing', { file: facts.unreadable.file }, facts.unreadable.stage);`.
  The end is `{ kind: 'end', end: { state: 'blocked', why: 'slice-marker-missing' }, stage: <the lost file's stage> }`
  with the reply `render(lang, 'blocked', { id, why: 'slice-marker-missing', file })`; `exitCodeOf` gives 2.
  `runWait` polls `nextSlice`, and `change-loop.mjs#waitLoop` returns a first decision that is not a wait on GitHub
  at once, so `wait --slice` gives the same end with no change of its own.
- **H-4 `status`, in `statusText`.** Right after the machine line (`if (machine) lines.push(...)`), the line

  ```js
  if (facts.kind === 'active' && facts.unreadable) return `${[...lines, say('slice-unreadable', { id: slice, file: facts.unreadable.file })].join('\n')}\n`;
  ```

  so the readout is the title, the machine line when the metadata names one, and the one line; no stage line and
  no line after the five.
- **H-5 `archive`, in `archiveCommand`.** The comment line, the `const refused = ...` line and the two lines
  `if (report.script === 'previous') ...` and `if (report.end?.reasonCode === 'marker-missing') ...` (added by commit
  `c7c40487`) become three lines:
  `// a slice whose stages the check cannot read lists none of them as open: it is refused with the file to restore, before anything runs`,
  `const lost = unreadableOf(report, facts, flow);` and
  `if (lost) return { code: 2, body: { version: 1, slice, result: 'archive-refused', reply: render(l, 'blocked', { id: slice, why: 'slice-marker-missing', file: lost.file }) } };`.
  Nothing runs after it, so `openspec archive` never runs; the reply is the one `next` gives the same slice.
- **H-6 The two keys, in `plugins/openspec/hooks/change-loop.mjs`.** Four added lines, no line changed or removed:
  in the `en` table, `'slice-unreadable'` right after `'slice-delivered'` and `'blocked-why.slice-marker-missing'`
  right after `'blocked-why.undeclared-stage'`; in the `pt-BR` table the same two, at the same places. The texts,
  byte for byte:
  - en `slice-unreadable`:
    `The stages cannot be read: the first line of {file}, its devkit-stage comment, is missing. Restore that line from the last commit of that file that has it, then type /devkit project {id}.`
  - pt-BR `slice-unreadable`:
    `As etapas não podem ser lidas: falta a primeira linha de {file}, o comentário devkit-stage. Restaure essa linha a partir do último commit desse arquivo que a tem e depois digite /devkit project {id}.`
  - en `blocked-why.slice-marker-missing`:
    `the first line of {file}, its devkit-stage comment, is missing: restore that line from the last commit of that file that has it, then type /devkit project {id}`
  - pt-BR `blocked-why.slice-marker-missing`:
    `falta a primeira linha de {file}, o comentário devkit-stage: restaure essa linha a partir do último commit desse arquivo que a tem e depois digite /devkit project {id}`

  Inside the `blocked` reply the en reason reads "The change billing stopped: the first line of
  openspec/changes/billing/business.md, its devkit-stage comment, is missing: restore that line ..., then type
  /devkit project billing. Nothing more runs until this is sorted out." The wrapper is the one every blocked slice
  end uses today (`blocked-why.archive-refused`, `blocked-why.branch-conflict`). `blocked-why.previous-script` and
  `blocked-why.marker-missing` are not edited. `/devkit project <slice>` resumes the slice (`is-slice`).
- **H-7 The tests, in `plugins/openspec/hooks/project-loop-rounds.test.mjs`.** Invariant: a slice whose stage check
  cannot read its stages (lost marker, read as previous script) gets, from `status`, `next`, `wait` and `archive`,
  the one reason that names the file to restore and `/devkit project`, in both languages, and a readable slice and
  a change keep what they had; layer: `project-loop.mjs#unreadableOf` through `PL.main` (`lp`) and
  `PL.runCommand`, the entries the command line calls; suite: project-loop-rounds. A constant
  `const LOST = 'openspec/changes/billing/business.md';` sits above the tests.
  - Edited helper `unreadableSlice(t, { pinned = true, machine = true } = {})`: it also asserts the metadata
    holds a line `x-devkit-machine: ` and, with `machine: false`, drops that line too; with the defaults it writes
    what it writes today.
  - Edited, names unchanged: `null-stages AC-2 archive: a slice whose first stage file lost its marker is refused archive-refused with the checker's reason and stays active`
    and `null-stages AC-2 archive: a slice begun under the previous script is refused archive-refused with the checker's reason and stays active`:
    each `refusedWith(...)` argument becomes `{ why: 'slice-marker-missing', file: 'openspec/changes/billing/business.md' }`.
    `refusedWith` itself is not edited (both languages, the folder active, nothing archived).
  - Edited: `NEW_KEYS` gains `'slice-unreadable'` and `'blocked-why.slice-marker-missing'` at its end, 45 entries
    to 47; the test `project-loop start: every new message key renders in both languages with no internal term`
    reads it and is not edited.
  - New, right after the two `null-stages AC-2 archive` tests, every name starting `slice-unreadable AC-`:
    - T-1 `slice-unreadable AC-1 status of a slice whose first stage file lost its marker prints the title, the machine line and the line that names the file, and no stage line`:
      `unreadableSlice(t)`; for `en` and `pt-BR`, `lp(wt, ['status', 'billing'], { lang })` exits 0 and its lines
      deep-equal `[CL.render(lang, 'slice-title', { id: 'billing' }), CL.render(lang, 'slice-machine', { machine: CL.thisMachine() }), CL.render(lang, 'slice-unreadable', { id: 'billing', file: LOST })]`.
    - T-2 `slice-unreadable AC-1 status of a slice read as begun under the previous script prints the same three lines`:
      the same with `{ pinned: false }`.
    - T-3 `slice-unreadable AC-1 status of an unreadable slice whose metadata names no machine prints the title and the file's line only`:
      `{ machine: false }`; the two lines without the machine line, in both languages.
    - T-4 `slice-unreadable AC-2 AC-3 next of a slice whose first stage file lost its marker ends blocked with exit 2 and the reply that names the file and /devkit project, in both languages`:
      for each language, `lp(wt, ['next', '--slice', 'billing'], { lang })` exits 2; `[kind, end.state, end.why, stage]`
      deep-equals `['end', 'blocked', 'slice-marker-missing', 'business']`; `reply` equals
      `CL.render(lang, 'blocked', { id: 'billing', why: 'slice-marker-missing', file: LOST })`, holds `LOST` and
      `/devkit project billing`, and does not hold `/ship-change`.
    - T-5 `slice-unreadable AC-2 AC-3 next of a slice read as begun under the previous script ends the same way, naming the same file, in both languages`:
      the same with `{ pinned: false }`.
    - T-6 `slice-unreadable AC-2 wait --slice returns the blocked end of either unreadable slice at once`:
      async; for `pinned` of `true` and `false`, a `loopProject()` and `unreadableSlice`, then
      `PL.runCommand(['wait', '--slice', 'billing', '--lang', 'en', '--interval', '5'], { cwd: wt, env: ENV, gh: OFFLINE, sleep: async () => { throw new Error('no wait'); } })`
      exits 2 with `end.why` `slice-marker-missing` and the reply of T-4. It asserts each of the two.
    - T-7 `slice-unreadable AC-3 the two slice texts name the file, the line to restore and /devkit project, and neither /ship-change nor git, in both languages`:
      `CL.MESSAGES.en['slice-unreadable']` and `CL.MESSAGES.en['blocked-why.slice-marker-missing']` equal the en
      texts of H-6; for each language and each of the two keys, the text rendered with `{ id: 'billing', file: LOST }`
      holds `LOST`, `devkit-stage` and `/devkit project billing`, does not hold `/ship-change` and does not match
      `/\bgit\b/`, and the pt-BR text differs from the en one.
    - T-8 `slice-unreadable AC-4 a change keeps its two texts: the previous script and the lost marker still say /ship-change, in both languages`:
      `CL.MESSAGES[lang]['blocked-why.previous-script']` and `CL.MESSAGES[lang]['blocked-why.marker-missing']`, for
      `en` and `pt-BR`, equal the four texts of `change-loop.mjs` at `483dca17`, held as literals of the test. Green
      at the base.
    - T-9 `slice-unreadable AC-5 a readable slice: status lists the five stages, next gives the archive step and archive archives the folder`:
      `readySlice(t)`, `verdictFor`, `record-review billing` exits 0; `status` lines deep-equal
      ``['Slice billing', `Machine: ${CL.thisMachine()}`, 'Business: passed', 'Domain model: passed', 'Architecture: passed', 'Implementation plan: passed', 'Roadmap: passed', 'next: the pull request']``;
      `next --slice billing` exits 0 with `[kind, step, stage]` `['session', 'archive', 'delivery']`; `archive billing`
      exits 0 with `result` `archived`. Green at the base.
  - Count after (`grep -c "^test("`): `project-loop-rounds.test.mjs` 32 → 41.
- **H-8 The message-table test, in `plugins/openspec/hooks/change-loop-next.test.mjs`.** Two lines change, no test
  is added or renamed: `NAMES_ITS_FILE` becomes
  `['waiting-budget', 'blocked-why.marker-missing', 'blocked-why.slice-marker-missing', 'slice-unreadable']` and
  `WHY_NAMES_ITS_FILE` becomes `['marker-missing', 'slice-marker-missing']`, so
  `change-loop replies: no internal term in either language` accepts the file the two keys name (it renders every
  key, and every `blocked-why.` code inside `blocked`, `roadmap-blocked`, `roadmap-blocked-others` and
  `need.blocked`). That test is green at the base with the edit, since the keys are absent there.
- **The tests that pin what this change touches, searched by text, key and field name** (`grep -rn` over
  `plugins/` and `scripts/` for `blocked-why.previous-script`, `blocked-why.marker-missing`, `why: 'previous-script'`,
  `why: 'marker-missing'`, `Object.keys(MESSAGES`, `'blocked-why.'`, `NAMES_ITS_FILE`, `'slice-`, `archive-refused`,
  `x-devkit-flow` and the helpers `unreadableSlice`, `refusedWith`, `NEW_KEYS`, at `483dca17`):
  - Altered by this change: the two `null-stages AC-2 archive` tests, the helper `unreadableSlice` and the list
    `NEW_KEYS` of `project-loop-rounds.test.mjs` (H-7); the lists `NAMES_ITS_FILE` and `WHY_NAMES_ITS_FILE` read by
    `change-loop replies: no internal term in either language` of `change-loop-next.test.mjs` (H-8).
  - Read and not edited, green before and after: `roadmap-loop replies: a blocked line renders every blocked reason in both languages`
    (`roadmap-loop.test.mjs`, renders the new `blocked-why.` code with its `BLOCKED_PARAMS`, which hold `id` and
    `file`); the `KEYS` of `roadmap-overlaps.test.mjs` (`KEYS[0]`, the first key of the table, does not move);
    `version-pin AC-6 flow: an unpinned change of the previous script is refused and its folder stays byte for byte`
    (`version-pin.test.mjs`), `stage-marker-missing change-loop: next on a pinned change that lost its requirements marker ends blocked, and goes on after the restore`
    (`change-loop-compozy.test.mjs`) and `stage-marker-missing flow-check: a pinned change whose requirements.md lost its marker ends blocked, marker-missing, naming the file`
    (`flow-check.test.mjs`), which hold a change's reply and readout (AC-4); `project-loop status: one line per stage with passed, not applicable, ready and blocked, and nothing after the five`,
    `project-loop status: the line after the five names the ADR review, the pull request or delivered`,
    `project-loop archive: it is refused while a stage is unsettled and leaves the folder active`,
    `project-loop archive: with every stage settled it archives the folder on the branch` (`project-loop-rounds.test.mjs`)
    and `project-loop next: S10 a clean slice with no current verdict hands the review to the ADR reviewer`,
    `project-loop next: S11 a settled review archives the slice` (`project-loop-next.test.mjs`), which hold a
    readable slice (AC-5).
- **The selection, read from `scripts/test-map.json`.** The own files are the four product and test files above
  and the change folder. `node scripts/test-suite.mjs --own-files` selects, at `483dca17`, 79 test files: the
  `plugins/openspec/hooks/project-loop.mjs` entry (63 files) and the `plugins/openspec/hooks/change-loop.mjs` entry
  (57 files), 74 together, which hold both changed test files (rule S1 adds nothing new); the six `scanners`
  (rule S8: `git-seam`, `guard`, `test-map-documents`, `test-suite`, `test-tmp`, `unnumbered-adr-citations`), of
  which `test-map-documents.test.mjs`, `test-suite.test.mjs`, `test-tmp.test.mjs` and
  `unnumbered-adr-citations.test.mjs` are not in the two entries; and `specs-strict.test.mjs`, selected by the change
  folder's files. The gate's own `selected` lines are the proof, and a base merge may move the count. Per
  `docs/conventions.md`, a devkit-lite plan has this one selective gate; `--own-files --direct` (35 files here)
  belongs to the full script and is not run.
- **The test table, one row per variant of each criterion.**

  | AC | Variant | Proof |
  | --- | --- | --- |
  | AC-1 | lost marker, with the machine line, en and pt-BR | T-1; real run `status` (task 1.9) |
  | AC-1 | read as previous script, with the machine line, en and pt-BR | T-2; real run `status` (task 1.9) |
  | AC-1 | no machine line | T-3 (lost marker, both languages) |
  | AC-2 | lost marker: `next` exits 2, blocked, not `unknown-step` | T-4; real run `next` (task 1.9) |
  | AC-2 | read as previous script: `next` exits 2, blocked, does not fail | T-5; real run `next` (task 1.9) |
  | AC-2 | `wait --slice` follows it | T-6 asserts each of the two slices; real run `wait` (task 1.9) |
  | AC-3 | `next` reply, both reasons, en and pt-BR | T-4 and T-5, each asserting both languages |
  | AC-3 | `archive` reply, both reasons, en and pt-BR | the two edited `null-stages AC-2 archive` tests (`refusedWith` asserts both languages); real run `archive` (task 1.9) |
  | AC-3 | the words: the file, the line to restore, `/devkit project`, no `/ship-change`, no git | T-7 (both keys, both languages); `change-loop replies: no internal term in either language` with H-8 |
  | AC-4 | a change's texts | T-8 (four literals) |
  | AC-4 | a change's `next` and readout | `version-pin AC-6 flow: ...`, `stage-marker-missing change-loop: ...`, `stage-marker-missing flow-check: ...`, unedited, green in the gate; task 1.10 (the diff of `change-loop.mjs` is the four added lines) |
  | AC-4 | a change's `open` | `change-loop-open.test.mjs`, unedited, in the gate's selection; task 1.10 |
  | AC-5 | readable `status`, `next`, `archive` | T-9 (M-3 turns it red, task 1.8); the unedited `project-loop status:`, `project-loop archive:` and S10, S11 tests; real run on a readable slice (task 1.9) |
  | AC-6 | one test per reason and for the readable slice | T-1, T-4 (lost marker), T-2, T-5 (previous script), T-9 (readable); M-1, M-2, M-3 (task 1.8) |
  | AC-6 | a real run of `status`, `next`, `archive` on an unreadable slice | task 1.9, `proof/real-runs.txt`, with the base run of task 1.4 |

Risks: (1) A sibling session edits the message tables of `change-loop.mjs` or `change-loop-next.test.mjs` before
this change merges (MEDIUM × LOW): the four lines are placed by key name next to the slice keys and the two test
lines are whole-line edits; a join conflict is resolved at the base merge and the gate runs after it. (2) The
re-read through `computeFlow` ties the previous-script file to `computeFlow`'s lost-marker rule (LOW × LOW): that is
the point, one mechanism; T-2 and T-5 pin the file. (3) The spec overlap with train 141's requirement (HIGH × LOW):
the Known overlap revision before the approval. (4) A real run reaches the real `gh` (LOW × LOW): an active slice's
`status`, `next` and `archive` ask GitHub nothing (`facts.delivery` is replaced, and `collectFlow` returns before
`deliveryOf` for these slices); a run whose output names a gh failure is reported, never counted. (5) The guard
refuses the conducting session's edit of product code for a mutation (LOW × LOW): the tdd-implementer applies and
restores each scratch edit, and the session only runs the tests. Estimate: 3 / 4 / 7 hours.

## 1. The slice commands (one phase)

- [ ] 1.1 Conductor: merge `origin/main` (at `7f88c314` or later) into the branch before the tdd-implementer starts, and make the Known overlap revision with it if the plan is not approved yet; check: `git merge-base --is-ancestor origin/main HEAD` exits 0, `git status --porcelain` prints nothing, and `openspec validate slice-unreadable-commands --type change --strict` exits 0 (AC-3)
- [ ] 1.2 Write H-7's edits and new tests T-1 to T-9 in `plugins/openspec/hooks/project-loop-rounds.test.mjs` and H-8's two lines in `plugins/openspec/hooks/change-loop-next.test.mjs`, before H-1 to H-6 are made; check: `grep -c "^test('slice-unreadable AC-" plugins/openspec/hooks/project-loop-rounds.test.mjs` prints 9, `grep -c "^test(" plugins/openspec/hooks/project-loop-rounds.test.mjs` prints 41, `grep -c "why: 'previous-script'\|why: 'marker-missing'" plugins/openspec/hooks/project-loop-rounds.test.mjs` prints 0 (T-8 reads the keys as `MESSAGES[lang]['blocked-why...']`, never in that form), `grep -c "^test(" plugins/openspec/hooks/change-loop-next.test.mjs` prints 127, and `git diff origin/main --numstat -- plugins/openspec/hooks/change-loop-next.test.mjs` prints 2 added and 2 removed lines (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6)
- [ ] 1.3 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^(slice-unreadable|null-stages AC-2|project-loop start: every new message key)"` before H-1 to H-6; check (red, expected to fail): it exits 1 with T-1 to T-7, the two `null-stages AC-2 archive` tests and `project-loop start: every new message key renders in both languages with no internal term` failing, and T-8 and T-9 passing (green at the base: the rules they pin hold there), the failing names, the `suite:` line and the exit line in `proof/red.txt`; its `evidence.md` row reads "pass: red on the base as the plan expects" with the measured numbers (AC-1, AC-2, AC-3, AC-6)
- [ ] 1.4 Conductor: write the real-run driver `<scratchpad>/slice-unreadable-run.mjs` in the session's scratchpad, outside the repository: it sets the fixtures' `IDENT` in `process.env`, never calls `fakeGitFile` (real git), imports `loopProject`, `readySlice`, `verdictFor`, `lp`, `put`, `commitAll`, `headOf2` and `ENV` from the worktree's `plugins/openspec/hooks/project-loop-fixtures.mjs`, and builds three scratch projects: lost marker (the review recorded, then `business.md` rewritten to `# business` and committed), previous script (the same with the `x-devkit-flow:` line dropped), readable (the review recorded); for each it spawns the command line `node <worktree>/plugins/openspec/hooks/project-loop.mjs` with `env: ENV`, the slice's worktree as cwd, and, on the two unreadable slices, `status billing --lang en`, `status billing --lang pt-BR`, `next --slice billing --lang en`, `next --slice billing --lang pt-BR`, `wait --slice billing --lang en --interval 5`, `archive billing --lang en`, `archive billing --lang pt-BR`, on the readable one `status billing --lang en`, `next --slice billing --lang en`, `archive billing --lang en`; it prints for each the command (arguments only), the exit code, the `status` lines, and from a JSON body `kind`, `end`, `stage`, `step`, `result`, `reply` and `error`, with every scratch path replaced by `<scratch>`. Run it once now, at the base; check: its output is saved as `proof/real-runs-base.txt` and shows the defect (`status` exit 3 with `reading 'id'` in `error` on both unreadable slices, `next` `unknown-step` on the lost marker and exit 3 on the previous script, `archive` naming `/ship-change`) (AC-6)
- [ ] 1.5 Make H-1 to H-5 in `plugins/openspec/hooks/project-loop.mjs`; check: `grep -c "^export function unreadableOf(report, facts, flow) {$" plugins/openspec/hooks/project-loop.mjs` prints 1, `grep -c "unreadableOf(report, facts, flow)" plugins/openspec/hooks/project-loop.mjs` prints 3 (the definition, `readFacts`, `archiveCommand`), `grep -c "blocked('slice-marker-missing'" plugins/openspec/hooks/project-loop.mjs` prints 1, `grep -c "say('slice-unreadable'" plugins/openspec/hooks/project-loop.mjs` prints 1, `grep -c "why: 'slice-marker-missing'" plugins/openspec/hooks/project-loop.mjs` prints 1, `grep -c "report.script === 'previous'\|why: 'previous-script'\|why: 'marker-missing'" plugins/openspec/hooks/project-loop.mjs` prints 0, and `git diff --stat origin/main -- plugins/openspec/hooks/flow-check.mjs plugins/openspec/hooks/guard.mjs plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/deliver-check.mjs scripts/test-map.json` prints nothing (AC-1, AC-2, AC-3, AC-5)
- [ ] 1.6 Make H-6 in `plugins/openspec/hooks/change-loop.mjs`; check: `grep -c "'slice-unreadable':\|'blocked-why.slice-marker-missing':" plugins/openspec/hooks/change-loop.mjs` prints 4, each of the four texts of H-6 is found once by `grep -cF` in the file, and `git diff origin/main --numstat -- plugins/openspec/hooks/change-loop.mjs` prints 4 added and 0 removed lines (AC-3, AC-4)
- [ ] 1.7 Conductor: run `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs plugins/openspec/hooks/change-loop-next.test.mjs`; check: it exits 0, its `selected` lines, `suite:` line and exit line in `proof/green.txt` (AC-1 to AC-6)
- [ ] 1.8 Conductor: mutations M-1, M-2 and M-3, each alone. Save `git diff origin/main -- plugins/openspec/hooks/project-loop.mjs | shasum -a 256`; for each, the tdd-implementer makes the scratch edit in `unreadableOf`, the session runs `node scripts/test-suite.mjs plugins/openspec/hooks/project-loop-rounds.test.mjs --test-name-pattern="^slice-unreadable"`, the tdd-implementer puts the line back by an edit. M-1: `if (report.end?.reasonCode === 'marker-missing') return` becomes `if (false) return`; expected red: T-1 and T-4 among the failing names. M-2: `if (report.script !== 'previous') return null;` becomes `if (true) return null;`; expected red: T-2 and T-5 among the failing names. M-3: the same line becomes `if (false) return null;`; expected red: T-9 among the failing names. Check (red, expected to fail): each run exits 1 with its tests among the failing names, the failing names, the `suite:` line and the exit line of each in `proof/mutations.txt`, and the sha256 after the last restore equals the saved one; each `evidence.md` row reads "pass: red under the mutation as the plan expects" with the measured numbers (AC-6)
- [ ] 1.9 Conductor: run the driver of task 1.4 again after task 1.7; check: its output is saved as `proof/real-runs.txt`; on both unreadable slices `status` exits 0 with three lines, the third the `slice-unreadable` line naming `openspec/changes/billing/business.md` in each language; `next` exits 2 with `kind` `end`, `end` `{ state: blocked, why: slice-marker-missing }`, `stage` `business` and a reply naming the file and `/devkit project billing` and not `/ship-change`; `wait` exits 2 with the same end; `archive` exits 2 with `archive-refused` and the same reply as `next` in its language; on the readable slice `status` lists the five stages and `next: the pull request`, `next` exits 0 with `step` `archive`, `archive` exits 0 with `archived`; and `grep -rn "/Users/\|/home/\|-home-\|/private/\|/var/folders/" openspec/changes/slice-unreadable-commands/proof/` prints nothing (AC-1, AC-2, AC-3, AC-5, AC-6)
- [ ] 1.10 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only the four files listed at the top of this file and files under `openspec/changes/slice-unreadable-commands/`, and `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs | grep -c "^-[^-]"` prints 0 (AC-4)
- [ ] 1.11 Check the release note written with the plan; check: `openspec/changes/slice-unreadable-commands/release.md` has `packs:` followed by the one line `- devkit-openspec: patch`, no `marketplace:` or `release:` line, one `## ` title line and no code fence, and `git diff --stat origin/main -- plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md docs/adr` prints nothing (AC-1 to AC-5)
- [ ] 1.12 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session after the last merge of the base (the evidence gate; run again after any later merge that stales it), with `env TMPDIR=/var/tmp/su` and `--concurrency=3` written in the result column; its `selected` lines, `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6
- [ ] 1.13 Gate: `python3 scripts/check.py` exits 0 with `all checks passed`, its own `pass` row; covers AC-3, AC-6
- [ ] 1.14 Gate: `python3 scripts/gen-catalog.py --check` exits 0, its own `pass` row; covers AC-4
- [ ] 1.15 Gate: `openspec validate slice-unreadable-commands --type change --strict` exits 0, its own `pass` row; covers AC-1, AC-2, AC-3

## Workflow follow-up

- The archive commit ticks, by hand, the line `slice-unreadable-commands` of `openspec/roadmaps/coordinator.md`
  (on `origin/main` since train 141), appending ` (delivered by slice-unreadable-commands)` to its end.
- At the retro: `status` of a slice whose folder lacks its `.openspec.yaml` (the not-opened case of `readFacts`)
  still reads `facts.report.stages` with no report and fails; it is outside this line (requirements, Out of scope:
  only the unreadable stage check), and the owner decides whether it is fixed with the next change on
  `project-loop.mjs` or noted.
