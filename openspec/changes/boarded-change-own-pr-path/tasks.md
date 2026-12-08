<!-- devkit-stage tasks result=passed attempt=1 commit=6a8341b33794849a7d34037d2a4fe8efebbbf28d -->
# Tasks

Change: `boarded-change-own-pr-path` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, `specs/delivery-train/spec.md`). Plan base: the branch
at `6a8341b3` (`origin/main` at `9d6ed0cc`). Script: `devkit-lite` (no `design.md`: the how is below,
H-1 to H-7).

## Working rules

- Work only in this change's worktree, on branch `boarded-change-own-pr-path`, with absolute paths. The
  implementer makes no design choice: every text and test is fixed below; a case the plan does not settle
  stops the task and goes to the coordinator.
- Not edited: every step name, field, row order and route of `deliver-check.mjs`; `describeNext`,
  `renderHuman`, the archive branch of `summaryOf`; every other key of the message tables of
  `change-loop.mjs` and `flow-check.mjs`; `train-loop.mjs`, `delivery-row.mjs`,
  `scripts/test-map.json`, `openspec/specs/`, `docs/adr/`.
- No test file or script is added or moved. No task bumps a version, edits a `CHANGELOG.md` line or a CI
  pin: `release.md` carries the release (ADR 0034).
- Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`, with
  `TMPDIR=/var/tmp/devkit-suite` in the environment (`mkdir -p /var/tmp/devkit-suite` first; macOS
  socket paths) and `--concurrency=3`. Never run the whole suite, and run nothing while a whole-suite
  lock is held.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine, and save its output as printed under
  `openspec/changes/boarded-change-own-pr-path/proof/`. Each gate part is its own `pass` row of
  `evidence.md` whose command column is the gate's command as written below (the environment goes in
  the result column), its summary copying the run's `selected` lines and its `suite:` line (or naming
  the `proof/` file that holds them); a run that selected nothing reads
  `pass: selected no test file (<n> own files)`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `reason-names-departure` | 1.1, 1.2, 1.3, 1.4, 1.6, 1.9, 2.4 |
| AC-2 | `readout-names-departure` | 1.1, 1.2, 1.9, 2.4 |
| AC-3 | `no-routing-change` | 1.1, 1.2, 1.5, 1.9, 2.4 |
| AC-4 | `spec-states-it` | 2.1, 2.2, 2.3, 2.4 |

## The how

**H-1 The checker's texts** (`plugins/openspec/hooks/deliver-check.mjs`). One private constant, placed
right above `function archiveNext(state)` with a one-line comment (who departs a train: ADR 0022, ADR
0044 decision 12), written with double quotes because it holds an apostrophe:

- `const TRAIN_WAIT = "the owner's train, departed by /devkit train typed by the owner or, in a conducted run, by the conductor's tick";`

The three texts become (nothing else of their lines changes):

| Where | Old text | New text |
|---|---|---|
| `archiveNext`, the last row of the `if (train)` block | `` `the archive PR #${pr.number} is ready; it leaves with the next train` `` | `` `the archive PR #${pr.number} is ready; it waits for ${TRAIN_WAIT}` `` |
| `nextStep`, the `if (train) return step('boarded', ...)` row | `'every item of the contract is met; the change leaves with the next train'` | `` `every item of the contract is met; the change waits for ${TRAIN_WAIT}` `` |
| `summaryOf`, the `next.step === 'boarded'` line | `'boarded: waiting for the next train'` | `` `boarded: waiting for ${TRAIN_WAIT}` `` |

The third argument of both `step('boarded', ...)` calls (`{ number: ... }`) is unchanged.

**H-2 The loop's reply** (`plugins/openspec/hooks/change-loop.mjs`, the `waiting-train` key; the reply
speaks to the owner, as its neighbours do):

- `en`: `{id} is boarded: it waits for your train, departed by /devkit train when you type it or, in a conducted run, by the conductor's tick.`
- `pt-BR`: `{id} está embarcada: ela espera o seu trem, despachado pelo /devkit train quando você o digita ou, numa execução conduzida, pelo tick do condutor.`

Both hold no backtick, no hyphenated step or stage id and no file name, as
`change-loop-next.test.mjs` "change-loop replies: no internal term in either language" asks; both keep
`/devkit train`, and the `en` one keeps `boarded`, as `delivery-train-archives.test.mjs` "delivery-train
loop: a boarded change ends waiting for the owner with the waiting-train reply, in both languages"
asserts.

**H-3 The flow readout** (`plugins/openspec/hooks/flow-check.mjs`, the `boarded` key of `TEXT`):

- `en`: `every check of the contract is met; the change waits for the owner's train, departed by /devkit train typed by the owner or, in a conducted run, by the conductor's tick`
- `pt-BR`: `todos os itens do contrato estão cumpridos; a change espera o trem do dono, despachado pelo /devkit train digitado pelo dono ou, numa execução conduzida, pelo tick do condutor`

**H-4 The documents.**

- `docs/openspec-flow.md`, the `**Boarding.**` paragraph: the sentence
  `A change that is boarded ends its run waiting for the owner, saying it leaves with the next train;`
  becomes
  ``A change that is boarded ends its run waiting for the owner's train, saying it is departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick (ADR 0044);``.
  The rest of the paragraph is unchanged.
- `plugins/openspec/skills/ship-change/SKILL.md`, the `` | `boarded` | `` row: the words
  ``the change leaves with the next train, which `/devkit train` departs.``
  become
  ``the change waits for the owner's train, departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick.``.
  The rest of the row is unchanged.

**H-5 The tests.** Invariant: in a train project the `boarded` step of a change and of an archive, the
loop's end on it and the flow readout name who departs the train, with no step or field changed; in a
project with no train no text names it. Layers: the delivery checker's report (`collectState`,
`nextStep`, `buildReport`, `renderHuman`) on the fake git and the simulated GitHub of
`delivery-train-fixtures.mjs`; the loop's message table (`render`); the flow readout's table
(`reasonText`). Suites: `delivery-train-next.test.mjs` (T1 to T4, a new last section
`// ---- boarded-change-own-pr-path: a boarded change names who departs its train` with the invariant,
layer and suite comment above its first test) and `flow-check.test.mjs` (T5, right after
"flow-check readout: both languages cover every reason code"). Names start
`delivery-train boarded-change-own-pr-path T<n>:` (T1 to T4: the file's header says every test name
starts `delivery-train `) and `flow-check boarded-change-own-pr-path T5:`. The tests write each
expected text as a literal (they do not import `TRAIN_WAIT`, which is not exported). `TAIL` below is the
value of H-1's constant.

| Test | What it holds | AC |
|---|---|---|
| T1 | `project()` (trunk-auto, train on), `addChange(p, 'feat')`; `report = deliver.buildReport(p.state('feat'), p.env)`: `next.step` `boarded`, `next.reason` equals `every item of the contract is met; the change waits for TAIL`, `next.number` equals the change's pull request number, `summary` equals `boarded: waiting for TAIL`; `deliver.renderHuman(report)` holds the lines `${report.met}/8 met: boarded: waiting for TAIL` and `next: boarded: every item of the contract is met; the change waits for TAIL`. Then `conduct(p)` (the file's helper; the change has a file outside `openspec/`, so it still boards): the same `next.step`, `next.reason`, `next.number` and `summary` (the conducted run reads the same text) | AC-1, AC-2 |
| T2 | `project()`, `addArchive(p, 'gamma')`; `report = deliver.buildReport(deliver.collectState(p.archives.gamma.wt, 'gamma', { env: p.env }), p.env)`: `next.step` `boarded`, `next.reason` equals `the archive PR #<n> is ready; it waits for TAIL` with `<n>` = `p.archives.gamma.number`, `next.number` equals that number; `summary` equals `merged: archive step boarded` (unchanged); `renderHuman(report)` holds `next: boarded: the archive PR #<n> is ready; it waits for TAIL` | AC-1, AC-2 |
| T3 | negatives, `project({ train: null })`: `addChange(p, 'feat')` gives `next.step` `enable-auto-merge` and `addArchive(p, 'gamma')` gives `next.step` `enable-auto-merge` (the steps `delivery-train-archives.test.mjs` "delivery-train AC-1: without the key ..." and the `trunk-auto` case of "train AC-22 openspec-only: an archive pull request ..." pin); for each, `next.reason`, `summary` and `renderHuman(report)` hold neither `owner's train` nor `conductor's tick` | AC-1, AC-3 |
| T4 | `render('en', 'waiting-train', { id: 'feat' })` and `render('pt-BR', 'waiting-train', { id: 'feat' })` equal H-2's texts with `{id}` = `feat` | AC-1 |
| T5 | `reasonText('en', 'boarded')` and `reasonText('pt-BR', 'boarded')` equal H-3's texts | AC-1 |

T1 to T5 fail before H-1 to H-3 (each asserts the new text) except T3, which passes before and after.

**H-6 Tests that pin the replaced texts or the `boarded` row** (grep of every test file under `plugins/`
and `scripts/` at the plan base for `leaves with the next train`, `waiting for the next train`,
`next train`, `next delivery train`, `próximo trem`, `embarcada`, `waiting-train`, `'boarded'`,
`boarded:` and `Report boarded`; and by key: the message-table tests of `change-loop.mjs` and
`flow-check.mjs`, the roadmap conductor's and the CompozyOS templates' tests of the `boarded` kind).
No test asserts any old text literally, so none is edited. Each one below reads a text or a key this
change touches and stays green; the gate that runs it is named.

| Test file | Test | What it pins | Run by |
|---|---|---|---|
| `delivery-train-archives.test.mjs` | "delivery-train loop: a boarded change ends waiting for the owner with the waiting-train reply, in both languages" | the reply equals `render(lang, 'waiting-train', ...)`, holds `/devkit train` in both languages and `boarded` in `en` | 1.5, 2.4 |
| `change-loop-next.test.mjs` | "change-loop replies: no internal term in either language" | every message of both languages: same keys, no backtick, no file name, no hyphenated id | 1.9, 2.4 |
| `flow-check.test.mjs` | "flow-check readout: both languages cover every reason code" | the `boarded` reason is non-empty and differs between `en` and `pt-BR` | 1.9, 2.4 |
| `flow-check.test.mjs` | "flow-check delivery train: a draft change waits for the owner, and a draft carried by an open train reads on that train" | the end `waiting-for-owner` / `boarded` by its reason code | 1.9, 2.4 |
| `change-loop-compozy-triage.test.mjs` | "compozy-driver-gaps AC-1 view: a waiting-train end is the boarded kind with the reply as its question ..." | the view's question is the action's reply, by reference | 1.9, 2.4 |
| `delivery-train-boarding.test.mjs` | every P3 test that asserts `next.step` `boarded` (T1, T5, T9 and the base-merge tests among them) | the step name only | 1.5, 2.4 |
| `delivery-train-archives.test.mjs` | the A5, draft and `merge-setup-at-base T17` tests | the step name and `number` | 1.5, 2.4 |
| `delivery-train-next.test.mjs` | "train AC-22 openspec-only: ..." (the five tests) | the step name in and outside a conducted run | 1.9, 2.4 |
| `roadmap-loop.test.mjs` | the gate table with `'waiting-train': 'train'` | the key only | 2.4 |
| `roadmap-loop-conductor.test.mjs` | "conductor AC-18 helperEnd: ..." and "conductor AC-18 tick: ..." | `end.why` `waiting-train` and the `boarded` hold, by key | none: pins keys only; not selected by the map for these files |
| `plugins/compozy/kit/scripts/loop-templates.test.mjs` | the `boarded` kind and `end_boarded` node tests | the kind and node names | none: pins names only; not selected by the map for these files |

**H-7 Estimate and risks.** Optimistic 1.5 h, likely 2.5 h, pessimistic 4 h.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-5 T1 to T5, red | 0.75 | Testing | LOW |
| H-1 to H-3 texts, green | 0.5 | Core | LOW |
| H-6 pins run (1.5) | 0.5 | Testing | LOW |
| H-4 documents | 0.25 | Documentation | LOW |
| Gates and proof | 0.5 | Testing | LOW |

- T3's archive in a project with no train reads a step other than `enable-auto-merge` (LOW × LOW): the
  `trunk-auto` case of "train AC-22 openspec-only: an archive pull request ..." already reads
  `enable-auto-merge` for an archive with no train facts; if T3 reads another step, the task stops and
  goes to the coordinator (the assertion that matters is that no text names the train).
- A sibling in flight edits one of these strings or rows (LOW × MEDIUM): the change that lands second
  merges the base and re-runs its evidence gate.
- Assumption: the one-line readout is `report.summary` (`summaryOf`, via `buildReport`), printed by
  `renderHuman` as `<met>/8 met: <summary>`; source `deliver-check.mjs` `buildReport` and `renderHuman`.

## 1. The texts and their tests (phase 1)

- [ ] 1.1 Write T1 to T4 of H-5 at the end of `plugins/openspec/hooks/delivery-train-next.test.mjs` (with its section line and comment), add to the file's header comment one line saying the file also holds the section `boarded-change-own-pr-path` (T1 to T4), and write T5 in `plugins/openspec/hooks/flow-check.test.mjs`. Check: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/delivery-train-next.test.mjs plugins/openspec/hooks/flow-check.test.mjs` fails T1, T2, T4 and T5 on the new texts and passes T3 and every other test of both files; output saved as `proof/1.1-red.txt`. (AC-1, AC-2, AC-3)
- [ ] 1.2 Implement H-1 in `plugins/openspec/hooks/deliver-check.mjs`. Check: the command of 1.1 passes T1, T2 and T3; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` adds only the constant and its comment and changes only the three lines of H-1's table. (AC-1, AC-2, AC-3)
- [ ] 1.3 Implement H-2 in `plugins/openspec/hooks/change-loop.mjs` (both languages). Check: T4 passes with the command of 1.1; `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` changes only the two `waiting-train` lines. (AC-1)
- [ ] 1.4 Implement H-3 in `plugins/openspec/hooks/flow-check.mjs` (both languages). Check: T5 passes with the command of 1.1; `git diff origin/main -- plugins/openspec/hooks/flow-check.mjs` changes only the two `boarded` lines; output of the 1.1 command, now all green, saved as `proof/1.4-green.txt`. (AC-1)
- [ ] 1.5 Run the pins of H-6 that the direct tier does not select. Check: `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/delivery-train-boarding.test.mjs` passes; output saved as `proof/1.5-pins.txt`. (AC-3)
- [ ] 1.6 Check: `python3 scripts/check.py` exits 0; output saved as `proof/1.6-check.txt`. (AC-1)
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green (AC-1, AC-2, AC-3), with no `selected the whole suite` line; output saved as `proof/gate-1.txt`.

## 2. The documents and the evidence gate (phase 2)

- [ ] 2.1 Edit `docs/openspec-flow.md` as H-4 says. Check: `git diff origin/main -- docs/openspec-flow.md` changes only the `**Boarding.**` line, and the new sentence is in it. (AC-4)
- [ ] 2.2 Edit `plugins/openspec/skills/ship-change/SKILL.md` as H-4 says. Check: `git diff origin/main -- plugins/openspec/skills/ship-change/SKILL.md` changes only the `boarded` row. (AC-4)
- [ ] 2.3 Check the spec delta and the language. Check: `openspec validate boarded-change-own-pr-path --type change --strict` and `python3 scripts/check.py` exit 0; outputs saved as `proof/2.3-validate.txt` and `proof/2.3-check.txt`. (AC-4)
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1, AC-2, AC-3, AC-4), with no `selected the whole suite` line. This is the evidence gate, run after the loop's merge of the base if one is due; output saved as `proof/gate-2.txt`.

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge (ADR 0034).
- Archive the change after the train that carries it merges; the archive syncs the delta into
  `openspec/specs/delivery-train/spec.md`.
- Kept as it is, for the retro: the archive's summary line stays `merged: archive step boarded` (only
  its `next:` line names who departs the train), and `openspec/specs/roadmap-conductor/spec.md` still
  says "the change loop ends waiting for the next train", which stays true.
