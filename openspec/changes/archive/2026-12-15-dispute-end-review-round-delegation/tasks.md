<!-- devkit-stage tasks result=passed attempt=1 commit=800ff7047058068774d337e019eb69bacefef83d -->
# Tasks

Change: `dispute-end-review-round-delegation` · Script: `devkit-lite` (no `design.md`: the how is
below, H-1 to H-5) · Date: 2026-12-15 · Owner: the project owner · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `release.md`, ADR 0044). Plan base: `800ff704` on `main` `0935ed3a`.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

The plan files (`proposal.md`, `tasks.md`, `release.md`, `.openspec.yaml`) are not edited after the
plan approval but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the
loop reads the ticks here, and a tick does not make the approval stale, while any other edit of a plan
file does.

Work only in this change's worktree, on its branch. Outside `openspec/changes/dispute-end-review-round-delegation/`
the files edited are `docs/openspec-flow.md` (H-1) and two existing test files (H-2):
`plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`.
Not edited, at the end of the work: `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/standing-answers.mjs`,
`plugins/openspec/hooks/change-loop.mjs`, `openspec/standing-answers.md`, `docs/adr/` and
`scripts/test-map.json` (H-4). Task 1.3 edits the three hook files only for the time of a red run. The
mutation is a line edit by the tdd-implementer, and the tdd-implementer puts the line back by another
edit, never by a `git restore` or `git checkout`. No version, `CHANGELOG.md` line, catalog line or CI pin is
written and no ADR is written or numbered (ADR 0034: the delivery reads `release.md`).

Test runs. Every task whose check runs a test (1.4, 1.6, 1.8, 1.11, 1.15) is the conducting session's
(`Conductor:`). The tdd-implementer runs no test. A run of a test file alone, as much as a gate, needs
the machine's whole-suite slot. The session asks the coordinator for the slot before each run and
gives it back after the run; it runs nothing while another session holds the slot. Before the first
run, `mkdir -p /var/tmp/d`. Every run is `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs ...`, a
background command of the tool, never a shell `&`, never bare `node --test`. A run's output saved
under `proof/` keeps the extracted lines only: each `selected` line, each test's name with its pass or
fail mark, the `suite:` line and the exit line. The raw log is never saved. Before the first commit of a
proof file, `grep -rn "/Users/\|/home/\|-home-" openspec/changes/dispute-end-review-round-delegation/proof/`
prints nothing: every home path is written `<home>`.

No test was run while this plan was written, and no test is claimed red or green at the base. T-1,
T-2, T-3 and T-5 pin behaviour the base already has, so they pass once they are written. Their red half
is the mutations of H-5. T-6 is red until H-1's paragraph is written, and task 1.4 runs it red then.

## How

- **H-1 The paragraph, in `docs/openspec-flow.md`.** In the section whose heading starts
  `## The roadmap coordinator:`, between the paragraph that starts `**Where you answer.**` (whose
  sentence `Only your own edit changes that file.` stays where it is) and the paragraph that starts
  `**The end of the run and the cleanup.**`, one new paragraph and its blank line, nothing else. The
  paragraph is this one line, exactly:

  ```text
  **A dispute is never delegated.** An end of `stop-review-deadlock` (`waiting-review-dispute`, gate `dispute`) is always a line for you: `## Delegations` names no `dispute` gate (a `- dispute:` line there is not read), and a `review-round` delegation is not applied to it; that delegation applies only to a request written with `--gate review-round`.
  ```

  The new paragraph follows "Where you answer" and is not a sentence inside it. This keeps AC-1's "one
  short paragraph", and no existing line of the file is edited, because a sibling change edits two
  other lines of this file. The diff of the file is two added lines and no removed line. The last clause
  is true at the plan base: `requestCmd` is the only reader of the delegations besides `helperEnd`, and
  it looks the delegation up by the request's own gate.
- **H-2 The tests, five new, none edited.** Every name starts with `dispute-end AC-`, a prefix no test
  uses at the plan base (`grep -rn "dispute-end AC-" --include='*.test.mjs' plugins scripts` prints
  nothing).
  - `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`. Invariant: a conducted drive's end
    waiting on a review dispute is a line for the owner whatever `## Delegations` holds, and a
    `review-round` delegation still serves a request of that gate. Layer: `helperEnd` and the `request`
    command of `roadmap-loop.mjs`, with `readStandingAnswers` and the two gate tables. Suite: this file.
    Each new test carries that `// Invariant ... Layer ... Suite` comment, as the file's other tests do.
    One new import line, `import { readStandingAnswers, GATE_IDS } from './standing-answers.mjs';`.
    `GATE_OF_WHY` is read as `CHANGE_LOOP_MODULE.GATE_OF_WHY` (the namespace import the file has), so the
    `./change-loop.mjs` import lines are not edited. A helper `standingOf(text)` is written beside the
    new tests. It makes a folder with `tmpFolder('devkit-conductor-standing-')`, writes `text` to its
    `openspec/standing-answers.md` and returns `readStandingAnswers` of that folder. The other helpers
    are the file's own: `endOf`, `claimedChange`, `requestOf`, `draftOf`, `REQUEST`, `fileOf`, `jsonOf`,
    and `ownerAct` of `test-fixtures.mjs`. The end is built as `ownerAct('a', 'waiting-review-dispute')`,
    with the literal why.
    - After `conductor AC-7 helperEnd: an owner gate is one line and the owner hold; a delegated gate is the delegated hold with its quote and no line`:
      - T-1 `dispute-end AC-2 helperEnd: a waiting-review-dispute end with a review-round delegation read from the standing answers is the owner hold and one owner line of gate dispute, and prints no delegated field`:
        `standing = standingOf('## Delegations\n- review-round: delegated to the owner: "one more round"\n')`.
        Its `delegations` deep-equals `{ 'review-round': { line: 2, who: 'the owner', quote: 'one more round' } }`,
        so the delegation is read. Then `endOf(ownerAct('a', 'waiting-review-dispute'), { standing })`.
        `run.holds.a.kind` is `owner`, `run.ownerWaits.a.gate` is `dispute`, `Object.keys(run.ownerWaits)`
        is `['a']`, `run.claims.a` is undefined, `printed.gate` is `dispute` and
        `Object.hasOwn(printed, 'delegated')` is false. It asserts each of AC-2's three outcomes.
      - T-2 `dispute-end AC-3 helperEnd: a dispute line under Delegations is not read, and the same end is held for the owner`:
        `standing = standingOf('## Delegations\n- dispute: delegated to the owner: "settle disputes"\n- approval: delegated to the owner: "approve plans"\n')`.
        `Object.keys(standing.delegations)` deep-equals `['approval']`: the section is read, and the
        `dispute` line gives nothing. Then the same end as T-1 gives `holds.a.kind` `owner`,
        `ownerWaits.a.gate` `dispute` and no `delegated` field. It asserts both halves of AC-3.
      - T-5 `dispute-end AC-2 AC-3 gates: no owner wait has gate review-round and no delegation may name dispute`:
        `CHANGE_LOOP_MODULE.GATE_OF_WHY['waiting-review-dispute']` is `dispute`, and
        `Object.values(CHANGE_LOOP_MODULE.GATE_OF_WHY)` does not include `review-round`.
        `GATE_IDS` includes `review-round` and does not include `dispute`. The rule holds by
        construction of the two tables, and this test fails when either side changes (H-5, M1 and M2).
    - After `owner-line-by-hand AC-3 request: dispute, stage, by-hand, pause and draft stay lines for the owner when the standing answers list each under Delegations`:
      - T-3 `dispute-end AC-4 request: a review-round request with the review-round delegation present is the delegated hold with delegated true and no owner line`:
        `root = claimedChange({ files: { 'openspec/standing-answers.md': '## Delegations\n- review-round: delegated to the owner: "one more round"\n' } })`.
        `requestOf(root, 'review-round', draftOf(REQUEST()))` exits 0. Its JSON deep-equals
        `{ version: 1, change: 'a', gate: 'review-round', request: '1-review-round', delegated: true }`.
        `fileOf(root)` has `ownerWaits.a` undefined and `holds.a` with kind `delegated` and params
        `{ gate: 'review-round', quote: 'one more round', line: 2, who: 'the owner', request: '1-review-round' }`.
        It asserts both outcomes of AC-4's first half.
    - AC-4's second half, an `approval` end with an `approval` delegation, is pinned by two existing tests
      of this file, not edited and not copied: `conductor AC-7 helperEnd: an owner gate is one line and the owner hold; a delegated gate is the delegated hold with its quote and no line`
      (the delegated hold and the printed `delegated` field) and `conductor AC-7 helper-next: a gate the standing answers delegate ends with the delegated hold and writes no gate file`
      (the same through `helper-next`, with the delegation read from the file). Both run in the gate.
  - `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`. Invariant: the flow page says, right after
    "Where you answer", that a dispute is never delegated. Layer: documents. Suite: this file. No import
    changes. It uses the file's `docOf`. It goes after `sessions T-40 roles, README and the capability Purpose name the item sessions`:
    - T-6 `dispute-end AC-1 flow page: the paragraph after Where you answer says a dispute is never delegated`:
      `paragraphs = docOf('docs', 'openspec-flow.md').split('\n\n')`. `at` is the index of the paragraph
      that starts with `**Where you answer.**`, and that paragraph still holds `Only your own edit changes that file.`.
      `paragraphs[at + 1]` starts with `**A dispute is never delegated.**` and holds each of
      `` `stop-review-deadlock` ``, `is always a line for you`, `` `## Delegations` names no `dispute` gate ``,
      `` a `- dispute:` line there is not read `` and `` a `review-round` delegation is not applied to it ``.
      The failure message names the missing words. It asserts each part of AC-1.
  - Counts after H-2 (`grep -c "^test("`): `roadmap-loop-conductor.test.mjs` 144 → 148,
    `roadmap-loop-sessions.test.mjs` 224 → 225; `grep -c "^test('dispute-end AC-"` prints 4 and 1.
- **H-3 The existing tests that read what changes.** `grep -rn "Where you answer\|Only your own edit" --include='*.test.mjs' --include='*.py' plugins scripts`
  prints nothing at the plan base: no test reads the paragraph H-1 follows. The tests that split the
  flow page into paragraphs find theirs by their first words or by place in other sections. The one that
  counts places in the roadmap section, `sessions T-40 flow page: the roadmap section cites the new ADR, has the item sessions paragraph and says a typed run holds no scheduled task; the conductor paragraph is gone`,
  reads paragraphs 1 and 2. The new paragraph is the ninth (index 8, after "Where you answer" at index
  7), so that test is unchanged. `grep -rn "waiting-review-dispute\|'dispute'" --include='*.test.mjs' plugins`
  finds gate tables and request tests that this change does not alter, since no product line changes.
  Who reads the new rule: no file at the plan base. The texts that state nearby rules agree with it and
  are not edited: the "Where you answer" paragraph; the `roadmap-conductor` requirement "Every owner
  wait's gate can be asked as a request"; ADR 0044 decision 6; the comment above `REQUEST_GATE_IDS` in
  `plugins/openspec/hooks/request-file.mjs`; the drive's end row, step 3, of `plugins/openspec/skills/devkit/SKILL.md`.
- **H-4 The map and the selection.** `scripts/test-map.json` is not edited. Both test files are in the
  map already. `roadmap-loop-conductor.test.mjs` is listed under the `roadmap-loop.mjs` and
  `standing-answers.mjs` keys and in `slow`. `roadmap-loop-sessions.test.mjs` is listed under the
  `docs/openspec-flow.md` key. No new test file is added or moved. The `change-loop.mjs` key is not
  given the conductor test: its readers are pinned exactly by `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs to exactly its kept readers`.
  The `docs/openspec-flow.md` key lists no slow test (`test-map-hub-links AC-1`), so the doc pin T-6 is
  in the sessions file, which that key lists, so a later edit of the page selects it. The gate selects,
  by `selectTests` of `scripts/test-suite.mjs`: each edited test file (rule S1); the seven tests of the
  `docs/openspec-flow.md` key (rule S4); the six `scanners` (rule S8, for a test file under `plugins/`);
  the change's own folder runs none (rule S5). These are thirteen files:
  `plugins/core/skills/review-change/scripts/review-round.test.mjs` and, under `plugins/openspec/hooks/`,
  `git-seam`, `guard`, `refused-commit`, `removed-reader-prose`, `roadmap-loop-conductor`,
  `roadmap-loop-sessions`, `status-line`, `test-map-documents`, `test-suite`, `test-tmp`, `train-head-gate`
  and `unnumbered-adr-citations` (each `.test.mjs`). The gate's own `selected` lines are the proof.
- **H-5 The mutations, and the red runs.** Each mutation is a scratch edit by the tdd-implementer of one
  line, made only for its run and put back by another edit. Each run uses the pattern
  `--test-name-pattern="^dispute-end AC-"` and its expected result is stated by test names and the
  `suite:` line only.
  - Run A (task 1.4), before H-1 is written, with M1 applied. M1 is in `plugins/openspec/hooks/change-loop.mjs#GATE_OF_WHY`:
    `'waiting-review-dispute': 'dispute',` becomes `'waiting-review-dispute': 'review-round',`.
    Expected: T-1, T-2, T-5 and T-6 fail, T-3 passes. Proof: `proof/red-m1.txt`.
  - Run B (task 1.6), M2 only. M2 is in `plugins/openspec/hooks/standing-answers.mjs#GATE_IDS`:
    `'decision', 'budget', 'task-left'];` becomes `'decision', 'budget', 'task-left', 'dispute'];`.
    Expected: T-2 and T-5 fail, T-1 and T-3 pass. Proof: `proof/red-m2.txt`.
  - Run C (task 1.8), M3 only. M3 is in `plugins/openspec/hooks/roadmap-loop.mjs#requestCmd`:
    `const delegation = readStandingAnswers(mainRoot(start)).delegations[gate];` becomes
    `const delegation = gate === 'review-round' ? undefined : readStandingAnswers(mainRoot(start)).delegations[gate];`.
    Expected: T-3 fails, T-1, T-2 and T-5 pass. Proof: `proof/red-m3.txt`.
  - This list is a floor (docs/conventions.md). The implementer may add a mutation per guard it finds,
    and the evidence row lists the mutations actually run.

**The test table, one row per variant of each criterion.**

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | the paragraph follows "Where you answer" and that paragraph keeps `Only your own edit changes that file.` | T-6 asserts both |
| AC-1 | an end of `stop-review-deadlock` is always a line for the owner | T-6 (the words `stop-review-deadlock` and `is always a line for you`) |
| AC-1 | `## Delegations` names no `dispute` gate, and a `- dispute:` line there is not read | T-6 (both phrases) |
| AC-1 | a `review-round` delegation is not applied to it | T-6 (the phrase); red in Run A before H-1 |
| AC-2 | the `owner` hold | T-1 asserts each of the three outcomes; red under M1 |
| AC-2 | one owner line of gate `dispute` | T-1 (the one key `a`, gate `dispute`) |
| AC-2 | the printed end has no `delegated` field | T-1 (`Object.hasOwn`) |
| AC-2 | the standing answers read from a file naming `review-round` | T-1 (`standingOf` with `readStandingAnswers`, its `delegations` asserted) |
| AC-3 | `readStandingAnswers` gives no delegation for a `- dispute:` line | T-2 asserts both halves; red under M2 |
| AC-3 | the same end is still held for the owner | T-2 |
| AC-2, AC-3 | no gate table change joins `dispute` and `review-round` | T-5; red under M1 and under M2 |
| AC-4 | `request --gate review-round` gives `delegated: true` | T-3 asserts both outcomes; red under M3 |
| AC-4 | and the `delegated` hold, with no owner line | T-3 |
| AC-4 | an `approval` end with an `approval` delegation still delegates | existing `conductor AC-7 helperEnd: an owner gate is one line and the owner hold; a delegated gate is the delegated hold with its quote and no line` and `conductor AC-7 helper-next: a gate the standing answers delegate ends with the delegated hold and writes no gate file`, unchanged, both in the gate |
| AC-5 | `helperEnd`, `readStandingAnswers`, `GATE_OF_WHY`, `GATE_IDS` not edited | task 1.12 (the named command) |

Risks: (1) the sibling change that edits two other lines of `docs/openspec-flow.md` merges first and
moves the paragraphs around "Where you answer" (LOW × LOW). H-1 and T-6 find the place by the
paragraph's first words, never by a line number, and a base merge re-reads H-1's anchors. (2) A scratch
mutation is left in a hook file (LOW × HIGH). Task 1.9 checks that the three hook files are unchanged
against `origin/main` before the paragraph is written, and task 1.12 checks it again. (3) The slot is
held by another session's suite for long (MEDIUM × LOW). The runs of H-5 are short, being only five
tests of two files, and the session waits for the coordinator's word; it never runs a test beside a
held slot. Estimate: 2 / 3 / 5 hours (optimistic / likely / pessimistic), most of it waiting for slots.

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-1, T-2, T-3, T-5 in the conductor file | 1 | Testing | LOW |
| T-6 in the sessions file | 0.5 | Testing | LOW |
| The three mutations and four runs | 1 | Testing | MEDIUM (slots) |
| The paragraph of H-1 | 0.25 | Documentation | LOW |
| The checks and the gate | 0.25 | Testing | LOW |

Assumptions: the end of `stop-review-deadlock` is `waiting-review-dispute` (`change-loop.mjs`, the
table of ends by step); `helperEnd` reads its delegation from `gateOf(action)` through `safeGate`
(`roadmap-loop.mjs#helperEnd`); `requestCmd` reads its delegation by the request's own gate
(`roadmap-loop.mjs#requestCmd`). If a base merge changes one of these before the work, the plan goes
back to the owner instead of being fixed in the code here.

## 1. The pins and the paragraph (one phase)

- [x] 1.1 Write T-1, T-2, T-3 and T-5 of H-2, the `standingOf` helper and the one import line in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`; these pin existing behaviour and pass once written (their red half is H-5); check: `grep -c "^test('dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints 4, `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints 148, `grep -c "^import { readStandingAnswers, GATE_IDS } from './standing-answers.mjs';$" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` prints 1, and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` removes no line (AC-2, AC-3, AC-4)
- [x] 1.2 Write T-6 of H-2 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`, before H-1's paragraph exists; check: `grep -c "^test('dispute-end AC-" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 1, `grep -c "^test(" plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` prints 225, `git diff origin/main -- plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` removes no line, and `git diff origin/main -- docs/openspec-flow.md` prints nothing (AC-1)
- [x] 1.3 Apply M1 of H-5 in `plugins/openspec/hooks/change-loop.mjs#GATE_OF_WHY` (the tdd-implementer's scratch edit); check: `grep -c "'waiting-review-dispute': 'review-round'," plugins/openspec/hooks/change-loop.mjs` prints 1 and `git diff --numstat origin/main -- plugins/openspec/hooks/change-loop.mjs` prints 1 added and 1 removed line (AC-2, AC-3)
- [x] 1.4 Conductor: Run A of H-5, under the slot, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: it exits 1, the failing tests are T-1, T-2, T-5 and T-6 and the passing one is T-3, the extracted lines in `proof/red-m1.txt` (AC-1, AC-2, AC-3)
- [x] 1.5 Put M1 back and apply M2 of H-5 in `plugins/openspec/hooks/standing-answers.mjs#GATE_IDS`, each by an edit; check: `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` prints nothing, `grep -c "'decision', 'budget', 'task-left', 'dispute'\];" plugins/openspec/hooks/standing-answers.mjs` prints 1 (AC-3)
- [x] 1.6 Conductor: Run B of H-5, under the slot, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`; check: it exits 1, the failing tests are T-2 and T-5 and the passing ones T-1 and T-3, the extracted lines in `proof/red-m2.txt` (AC-2, AC-3)
- [x] 1.7 Put M2 back and apply M3 of H-5 in `plugins/openspec/hooks/roadmap-loop.mjs#requestCmd`, each by an edit; check: `git diff origin/main -- plugins/openspec/hooks/standing-answers.mjs` prints nothing, `grep -c "const delegation = gate === 'review-round' ? undefined : readStandingAnswers" plugins/openspec/hooks/roadmap-loop.mjs` prints 1 (AC-4)
- [x] 1.8 Conductor: Run C of H-5, under the slot, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`; check: it exits 1, the failing test is T-3 and the passing ones T-1, T-2 and T-5, the extracted lines in `proof/red-m3.txt` (AC-4)
- [x] 1.9 Put M3 back by an edit; check: `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/standing-answers.mjs plugins/openspec/hooks/change-loop.mjs` prints nothing (AC-5)
- [x] 1.10 Write H-1's paragraph in `docs/openspec-flow.md`; check: `grep -c "^\*\*A dispute is never delegated\.\*\* " docs/openspec-flow.md` prints 1, `git diff --numstat origin/main -- docs/openspec-flow.md` prints 2 added and 0 removed lines, and `grep -rln "A dispute is never delegated" docs plugins scripts openspec/specs` lists exactly `docs/openspec-flow.md` and `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` (T-6's own words) (AC-1)
- [x] 1.11 Conductor: the green run, under the slot, `env TMPDIR=/var/tmp/d node scripts/test-suite.mjs --test-name-pattern="^dispute-end AC-" plugins/openspec/hooks/roadmap-loop-conductor.test.mjs plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`; check: it exits 0 with T-1, T-2, T-3, T-5 and T-6 passing, the extracted lines in `proof/green.txt` (AC-1, AC-2, AC-3, AC-4)
- [x] 1.12 Check the changed paths; check: `git diff --name-only origin/main` and `git status --porcelain` name only `docs/openspec-flow.md`, the two test files of H-2 and files under `openspec/changes/dispute-end-review-round-delegation/`, and `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs plugins/openspec/hooks/standing-answers.mjs plugins/openspec/hooks/change-loop.mjs openspec/standing-answers.md docs/adr scripts/test-map.json` prints nothing (AC-5)
- [x] 1.13 Check the release note written with the plan and the proof folder; check: `openspec/changes/dispute-end-review-round-delegation/release.md` has the line `packs: []`, no `marketplace:` or `release:` line, one `## ` title line and no code fence; `git diff --stat origin/main -- plugins/openspec/.claude-plugin/plugin.json .claude-plugin/marketplace.json CHANGELOG.md` prints nothing; `grep -rn "/Users/\|/home/\|-home-" openspec/changes/dispute-end-review-round-delegation/proof/` prints nothing; `ls openspec/changes/dispute-end-review-round-delegation/proof/` lists `red-m1.txt`, `red-m2.txt`, `red-m3.txt` and `green.txt` (`own-files.txt` after 1.15) (AC-5)
- [x] 1.14 Run `python3 scripts/check.py` and `openspec validate dispute-end-review-round-delegation --type change --strict`; check: each exits 0, each its own `pass` row of `evidence.md` (AC-1, AC-5)
- [x] 1.15 Gate: `node scripts/test-suite.mjs --own-files` green, run by the session under the slot after the last merge of the base, as `env TMPDIR=/var/tmp/d` (the evidence gate; run again after any later merge that stales it); its `selected` lines (the thirteen files of H-4), `suite:` line and exit line saved in `proof/own-files.txt` and copied into its own `pass` row of `evidence.md`, the `env` prefix in the result column; covers AC-1, AC-2, AC-3, AC-4, AC-5

## Workflow follow-up

- ADR 0044 decision 7 (the request file of a delegated dispute) stays with the owner, as
  `requirements.md` says; the roadmap line `item-sessions-other-machines` is left open and unticked.
- Archive the change after the review bench and the merge, then tick
  `dispute-end-review-round-delegation` in `openspec/roadmaps/coordinator.md`.
