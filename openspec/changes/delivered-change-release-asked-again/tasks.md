<!-- devkit-stage tasks result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Tasks

Change `delivered-change-release-asked-again` · 2026-12-13 · Owner: the repository owner · PRD / tech spec: n/a
([proposal.md](proposal.md), [release.md](release.md)).

After the owner approves the plan, its files are not edited, `tasks.md` included, except for ticks. Each
task's box is ticked in `tasks.md` when the task is done, and the loop reads the ticks there. A tick does
not make the approval stale; any other edit of a plan file does. Notes on a result go to `evidence.md` or
under `proof/`, never into this file.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

**How to read the plan.** The short script has no `design.md`, so the how is here. Every edit is named by
file, function or key, and test name; there are no line numbers. In this repository the session runs
every test under the machine's shared test slot, never beside another suite. A task whose check runs a
test is a `Conductor:` task for that reason. The implementer writes the tests and the code, and its checks
are reads of the files. A proof file under `proof/` keeps the extracted lines only: the `selected` lines,
the `suite:` line, the exit line, and the named test lines. It never keeps a raw log, a home path, a login
or a host name.

**Decisions taken in the plan.**

- D-1 (AC-1). The fix sits in `releaseDelivery` of `plugins/openspec/hooks/deliver-check.mjs`, not in a
  condition of row N6. The reason is AC-1's "every row that reads the release state". Rows N1 to N4, N5
  (`assign` for a conflict, `assign` for a branch behind), N6, and `setupNote` / `byRelease` of the
  merge-setup place all read `state.release`, and so does `deliveryRow` of `delivery-row.mjs` (`noted`). A
  condition in N6 alone would still hand `assign-release` from N5 and the release stops from N1 to N4.
  `releaseDelivery` answers `{ applies: false, delivered: true }` when the merge base of `facts.head` and
  `baseTip(root, facts.base)` holds `openspec/changes/<id>/release.md`. No line of `nextStep` changes, so
  the sibling's edit of the review-deadlock row does not overlap. `releaseFacts`, which `releaseEditOf`
  (staleness) and the approval readers use, is unchanged. A delivered change's staleness and approval keep
  the note's rules. With no `origin/<base>` or no head, the rule is not read, and row N7 blocks as today.
- D-2 (AC-1). The rule is the guard's own, the merge base of `releaseMergeProblem` in
  `plugins/openspec/hooks/guard.mjs`. `releaseMergeProblem` is not edited. A parity test holds the two
  readers together (task 1.3).
- D-3 (AC-1, known limit). A note on the tip of `origin/<base>` only, as after a squash merge the branch
  has not merged, is judged as before. The settled definition is the merge base (requirements.md,
  Assumptions). The loop asks `assign-release` and the guard refuses the merge. That `assign-release` would
  compute a release above a tip that already holds this change's release. The repository delivers by
  train, with merge commits, so it is never on that path. This change leaves the case alone and the
  retro names it.
- D-4 (AC-2, AC-3). Each loop says its own ends. `change-loop.mjs` keeps its `open-pr`/`push` sentence
  unchanged. It adds a constant for the four `two-prs` steps (`TWO_PRS_PULL_REQUEST_STEPS`), whose
  sentence `TWO_PRS_ONLY_END_IS_READY` names `ready-test-branch` and `ready-base`. `project-loop.mjs` adds
  `SLICE_ONLY_END_IS_READY` to its `open-pr` and `push` hand-offs. That sentence names the slice's ends:
  `waiting-for-owner` in `pr` mode, `waiting-on-github`, and `delivered`. The `AC-<n>` request lives in
  the `ship-change` rows, as for `open-pr`. The brief carries the not-ready sentence. `push-support`
  pushes only, so its row asks for no body.
- D-5 (AC-6). One command writes the file: `review-round.mjs review-md --input <json>` with
  `{ file, args, consensus, text }`. The `ship-change` `review` row names this invocation, also as
  `devkit-kit review-round review-md`, for a CompozyOS node that reads the row only. It uses one shared pure function of the rules section of
  `review-round.workflow.js`, `withReviewSection(existing, { args, consensus, text })`, which returns the
  new file text. The `review-change` skill calls the command on both paths: on the Workflow path with the
  result's `reviewMd`, on the `agents` path with `consolidate`'s `text`. The `ship-change` `review` row no
  longer asks the session to write line 1 by hand. devkit-core imports nothing from devkit-openspec. Only
  a test reads the header with `parseStageHeader` of `guard.mjs`.
- D-6 (AC-7). `accept-decisions <id> --approved-by owner|delegate [--words <text>] --lang <l>`.
  - `owner` with no words needs the current approval, as today. It writes the same "Accepted by: the
    owner, on <date>, in the approval of the plan of change <id> (<approval.md>)" line and appends
    `- Approved by: the owner` to `approval.md` once.
  - `delegate` needs the current approval and changes no record. It appends `- Approved by: a delegate`
    and one ``- Left proposed: `<path>` `` line per proposed record, each once.
  - `owner --words` needs no approval. It accepts each listed proposed record with "Accepted by: the
    owner, on <today>, in their own words: `<words>`". The words go through `wordsOf`, the helper the
    record step uses, unchanged; words over `WORDS_MAX` once collapsed (`collapsedWords`) are refused
    first, as `recordApproval` refuses them. It works on an active or an archived change folder (`locateChange`). A
    numbered record is found through `numberedRecord`: `acceptDecisions` reads each listed path through
    it, as `decisionRecords` already does.
  - Refused with exit 3, changing nothing: no `--approved-by`, another value, `delegate` with `--words`,
    and empty words.
  - The loop's step carries the delegate's form as `detail.command` and the owner's form as
    `detail.ownerCommand`. The session runs `detail.ownerCommand` only when it recorded the current
    approval from the owner's own message typed in that session. A coordinator's message, a delegation
    and a standing answer that a sweep recorded all run `detail.command`.
  - `decide` reads a new fact, `leftProposed` (the paths of `approval.md`'s `- Left proposed:` lines,
    read by a new exported `leftProposedOf(dir)`), and offers the step only for proposed records not
    in it. A new `record-approval` rewrites `approval.md`, so the loop asks again.
  - In CompozyOS, `runStepCommand` runs `detail.ownerCommand` for `accept-decisions`. There the only writer
    of `approval.md` is `record-approval` from the owner's answer to the `ask_approval` node of
    `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` (compozy-driver: "The plan approval is the
    owner's answer in CompozyOS"). No CompozyOS loop records a delegated approval.
  - The later acceptance is in the `devkit` skill's Owner gates section. The words come from the owner's
    message, typed in the session or quoted verbatim by a coordinator as the owner's. The session ships
    the record's edit as it ships any other edit.
  - `decisionRecords`' output keeps its three keys: `change-loop-guard-modes.test.mjs` compares it by
    value.
  - No delivery reader blocks on a proposed record. `flow-check.mjs`, `deliver-check.mjs`,
    `release-merge.mjs` and the train read no record status, and `docs/adr/` already holds proposed
    records on `main`. Task 4.3 pins it.
  - The `stop-plan-approval` row of `ship-change` is not edited, because the sibling `approval-words-cut`
    edits that row's line. Its "which the approval accepts" stays true of the owner's approval it asks for.

**Tests that pin the rules or texts this change replaces** (found by searching the test files for each
replaced text, its function, key and field names):

- `change-loop-compozy.test.mjs`: the helper `accept` and every "stage-roles loop: accept-decisions ..."
  test that calls it (they pass no `--approved-by`); "stage-roles loop: accept-decisions names itself in
  the usage line and needs a change id" (regex `accept-decisions <id> --lang`); "stage-roles loop: the
  accept-decisions step comes with a current approval and a proposed record, carrying its command" (the
  `detail.command` argv). They change in task 4.2.
- `change-loop-compozy-record.test.mjs`: "lite-plan-approval T9 accept-decisions: ..." passes no flag
  (task 4.2). Two tests stay as they are and pin the owner's form in CompozyOS: "change-loop compozy
  run-step: a command step runs the checker's argv in the root, and a success clears a recorded failure"
  and "change-loop compozy handed key: run-step runs the command of the step the record holds the key of".
- `change-loop-release-note.test.mjs`: "release-note AC-12 accept: accept-decisions refuses a note changed
  after the approval" passes no flag. Without it the refusal would be the flag's, so it gains
  `--approved-by owner` (task 4.2).
- `change-loop-next.test.mjs`: `saysOnlyEndIsReady` and "pr-ready skills: the open-pr row asks for the
  criterion ids and both skills forbid an early ready" (task 2.1).
- They stay green unchanged: `change-loop-remote-state-locate.test.mjs` "commit-attribution AC-1 T1" to
  "T5" (the one-pull-request sentence) and its `cmHolds` tests of `commit-and-pr.md`, whose "Read the
  change's `proposal.md` for the why only" sentence stays; `project-loop-documents.test.mjs` "T21" to
  "T25"; `delivery-models-rows.test.mjs` "the brief of a support-branch hand-off names the support
  worktree, the others the task worktree"; `delivery-models-archive.test.mjs` (one row per `two-prs`
  step); the N5 and N6 tests of `deliver-check-update-step.test.mjs`; the
  "own-pr-auto-merge-before-assign-release AC-4" tests of `guard-pr-merge.test.mjs`; the `{ applies: false }`
  comparisons of `release-note.test.mjs`, `deliver-check-records.test.mjs` and
  `deliver-check-merge-mode.test.mjs`; `change-loop-guard-modes.test.mjs`' `decisionRecords` comparisons;
  `guard.test.mjs` "stage-roles gates: the stop-plan-approval row ..." and "stage-roles gates: the devkit
  skill names the mock-up among the owner's gates and the accept-decisions step" (the `session` bullet
  keeps `accept-decisions`, `detail.command` and the `reply blocked ... cannot-accept` command);
  `review-round.test.mjs` "review round: text review-change names the script, the two paths and
  check-file". The "rules section loads and exports every name" test gains the new name in task 3.1.
- The "Accepted by:" lines that `delivery-models-archive.test.mjs`, `roadmap-loop-followups.test.mjs`,
  `roadmap-loop-upfront-board.test.mjs`, `change-loop-remote-state-locate.test.mjs` and
  `refused-commit.test.mjs` read belong to live ADR files written by earlier changes. They are not this
  writer's output.

**Test table, one row per variant** (every new test name starts with `delivered-change-release-asked-again`,
written `…` here; each of these new names is among the expected hits of the checks that grep for it):

| AC | Variant | Proof |
| --- | --- | --- |
| AC-1 | state of a delivered change; `releaseFacts` unchanged | `… AC-1 state: a change whose release note the merge base holds records no release rule, and releaseFacts still reads its note` |
| AC-1 | note on the tip only (squash) | `… AC-1 state (negative): a note on the tip of origin/main only, as after a squash merge, is judged as a noted change and assigned` |
| AC-1 | no `origin/<base>` | `… AC-1 state (negative): without origin/main the delivered rule is not read and row N7 blocks as before` |
| AC-1 | row N6, `merge` and `pr` modes (asserts each) | `… AC-1 row N6: a further pull request of a delivered change gets enable-auto-merge in merge mode and ready in pr mode, not assign-release` |
| AC-1 | row N6, `two-prs` | `… AC-1 row N6: a delivered change in a two-prs project gets ready-base, not assign-release` |
| AC-1 | row N5, behind | `… AC-1 row N5: a delivered change behind its base gets update-branch, not assign-release` |
| AC-1 | row N5, conflict | `… AC-1 row N5: a delivered change in conflict gets the item-5 stop with conflict true, not assign-release` |
| AC-1 | rows N1 to N4: no bump, hand edit, unlanded citation (asserts each) | `… AC-1 rows N1 to N4: a delivered change that changes a pack file with no bump, edits a release line or cites an ADR the base lacks is not stopped by the release rule` |
| AC-1 | merge-setup place (`setupNote`, `byRelease`) | `… AC-1 merge setup: a change with no release rule whose one missing fact is the workflow gets stop-merge-setup, not assign-release` (`deliver-check-merge-mode.test.mjs`; pins nextStep's reading of `{ applies: false, delivered: true }`, green at the base by design) |
| AC-1 | delivery row | `… AC-1 delivery row: a delivered change's conflict in release files only goes to resolve-release-conflict, not assign-release` (`delivery-row-release.test.mjs`) |
| AC-1 | loop and guard agree: delivered, note on the head only, note on the tip only (asserts each) | `… AC-1 parity: the loop leaves a change alone exactly when the guard's merge rule passes it as delivered` (`guard-pr-merge.test.mjs`) |
| AC-1 | real git | task 5.1 |
| AC-2 | `open-pr` | `… AC-2 the S16 open-pr brief says the slice is not ready until an end of project-loop.mjs next, once, before the attribution request` |
| AC-2 | `push` | `… AC-2 the S17 push brief says the same, once, before the attribution request` |
| AC-2 | other hand-offs (asserts each) | `… AC-2 (negative) the S8 and S13 commit briefs and the S10 ADR reviewer brief hold neither the slice sentence nor the change loop's` |
| AC-2 | agent and session, real | tasks 5.2 (R1, R2) |
| AC-3 | four steps (asserts each) | `… AC-3 each of open-prs, open-test-pr, push-support and move-test-pr carries the two-prs sentence once, before the attribution request, and not the one-pull-request sentence` |
| AC-3 | `open-pr`, `push` keep theirs | `… AC-3 (negative) open-pr and push carry the one-pull-request sentence and not the two-prs one` |
| AC-3 | rows: three ask for ids, `push-support` pushes only (asserts each) | `… AC-3 the ship-change rows of open-prs, open-test-pr and move-test-pr ask for each AC-<n> id, and the push-support row asks for none and pushes only` (`delivery-models-rows.test.mjs`) |
| AC-3 | agent and session, real | task 5.2 (R3 to R6) |
| AC-4 | every other commit-agent step; the set itself | `saysOnlyEndIsReady` (changed) and `… AC-4 the commit-agent steps of the row table are the nine the not-ready rule classifies` |
| AC-4 | every `AC-<n>` sentence scoped | "pr-ready skills: ..." (changed); its red proof is mutation M2 |
| AC-5 | the agent's text and its copies | `… AC-5 the commit agent takes the criteria from requirements.md on devkit-lite and proposal.md on devkit, in Method step 5 and in the open-prs call, and no longer from proposal.md alone` (`change-loop-remote-state-locate.test.mjs`); `node plugins/compozy/kit/scripts/gen-agents.mjs --check` |
| AC-5 | lite, devkit: real | task 5.2 (R7, R8) |
| AC-6 | first round PASS | `… AC-6 review-md writes a new review.md with the stage header on line 1, passed on PASS, then the round's section` |
| AC-6 | later round FAIL | `… AC-6 review-md on FAIL writes result=failed with the round as attempt and the head as commit` |
| AC-6 | existing file: header, no header, malformed header, empty file (asserts each) | `… AC-6 review-md replaces a header on line 1, inserts one over a file with none, a malformed one or an empty file, and keeps every earlier section` |
| AC-6 | reader on both paths (asserts each) | `… AC-6 the reader: parseStageHeader reads what review-md writes from the Workflow result's reviewMd and from the agents path's consolidate text as stage review with the round's result, attempt and commit` |
| AC-6 | refusals (asserts each) | `… AC-6 review-md refuses a consensus other than PASS or FAIL, a text that is not a string and invalid args, and writes nothing` |
| AC-6 | the skill text | `… AC-6 review-change names review-md on both paths and the ship-change review row leaves the header to it` |
| AC-6 | flow-check reads it; the session's part, real | task 5.3 (R9, R10) |
| AC-7 | owner typed | `… AC-7 owner: --approved-by owner accepts every proposed record with the approval's date and appends "- Approved by: the owner" once` |
| AC-7 | delegated | `… AC-7 delegate: --approved-by delegate changes no record, appends "- Approved by: a delegate" and one "- Left proposed:" line per record, and the approval stays current` |
| AC-7 | standing answer | `… AC-7 standing answer: an approval holding the sweep's delegated words, run with --approved-by delegate, does what a delegation does` |
| AC-7 | loop: not offered again, another record offered, new approval asks again (asserts each) | `… AC-7 loop: after a delegate's run no accept-decisions step is offered for the records left proposed, a record the note does not name still is, and a new approval asks again` |
| AC-7 | the two forms of the step | `… AC-7 loop: the accept-decisions step carries the delegate's form as detail.command and the owner's form as detail.ownerCommand` |
| AC-7 | later, active / archived / numbered (asserts each) | `… AC-7 later: --approved-by owner --words accepts the proposed records with the owner's words and the date, with no current approval, on an active change, an archived change and a record the release step numbered` |
| AC-7 | refusals (asserts each) | `… AC-7 refusals: no --approved-by, another value, --words with delegate, empty words, and the owner's form with no current approval and no words each exit 3 and change no file` |
| AC-7 | delivery not held | `… AC-7 delivery: a record left proposed holds no step: after the implementation next hands the delivery's own step` (`change-loop-guard-modes.test.mjs`) |
| AC-7 | CompozyOS | `… AC-7 CompozyOS: run-step on accept-decisions runs the owner's form and approval.md gains "- Approved by: the owner"` (`change-loop-compozy-record.test.mjs`), with the two run-step tests above |
| AC-7 | the session's choice of form, the later acceptance and the CLI cases, real | task 5.4 (R11 to R14) |

**Risks.** Each is rated probability × impact, with its mitigation.

- An appended `approval.md` line makes the approval read as stale or unreadable (LOW × HIGH). The plan
  digest does not read `approval.md`, and `readValue` reads named keys. The delegate test asserts
  `changeApproval(...).ok` after the append, and so does the change-stages scenario.
- A session runs the owner's form for a delegated approval (MEDIUM × HIGH). The safe form is
  `detail.command`. The skill names the one case for `detail.ownerCommand`, and real runs R11 and R12
  prove both choices.
- A sibling edits `wordsOf`, `WORDS_MAX` or the usage line (MEDIUM × LOW). The coordinator's order lands
  `approval-words-cut` first. Task 5.5 merges origin/main before the evidence gate, and that merge keeps
  both sides.
- Generated copies drift from `commit-and-pr.md` (LOW × MEDIUM). Task 2.6 runs the generator, and the
  evidence gate's `gen-agents --check` holds them.

**Assumptions.** Where the plan breaks if they are false:

- The CompozyOS state reaches `decide` through the same facts builder as `next`, the one that passes
  `decisions: decisionRecords(...)` (`change-loop.mjs`).
- A change that a CompozyOS run carries has its approval from that run's `ask_approval`. A change moved to
  CompozyOS after another driver recorded its approval is out of scope.
- `--own-files` at the plan's commit, read from `scripts/test-map.json`, selects 90 test files, and 70
  with `--direct`. The run's own `selected` lines are the proof.

## 1. A delivered change's release is left alone (AC-1)

- [x] 1.1 Test first, in `plugins/openspec/hooks/deliver-check-update-step.test.mjs`, a new section
  `---- delivered-change-release-asked-again: a delivered change's release` after the N5 tests. Write two
  local helpers. `deliveredReady(opts)` builds a `noteShip` whose `main` already holds
  `openspec/changes/feat/release.md` (`files: { ...releaseLayout(), 'openspec/changes/feat/release.md': NOTE_TEXT }`,
  `note: null`), then `driveToReady` and `setPrHead`. `tipOnly()` is `noteReady()` followed by
  `baseReleases` of the same note path. Write the eight AC-1 tests of the test table for this file:
  `state`, the two `state (negative)` tests, `row N6` (both rows), `row N5` (both rows) and
  `rows N1 to N4`. Check: `grep -c "delivered-change-release-asked-again AC-1" plugins/openspec/hooks/deliver-check-update-step.test.mjs`
  prints 8, all eight being this task's new tests. (AC-1)
- [x] 1.2 Test first, three more tests. In `plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`, the
  test `… AC-1 merge setup: ...`, beside the `'no release step': { applies: false }` rows, with
  `release: { applies: false, delivered: true }`. In `plugins/openspec/hooks/delivery-row-release.test.mjs`,
  the test `… AC-1 delivery row: ...`: `deliveryRow` with `d.state.release` `{ applies: false, delivered: true }`
  and a release-file-only conflict gives `resolve-release-conflict`. In
  `plugins/openspec/hooks/guard-pr-merge.test.mjs`, the test `… AC-1 parity: ...` over the file's
  `delivered()` and `opened()` fixtures and an `opened()` whose note `baseReleases` puts on the tip. It
  asserts, for each, that `collectState(...).release.delivered === true` exactly when `releaseMergeProblem`
  returns null for the note. Check: each of the three names is found once by `grep -c`, in its own file.
  (AC-1)
- [x] 1.3 Conductor: red run on the base code. Run
  `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --test-name-pattern="^delivered-change-release-asked-again AC-1" --concurrency=3 plugins/openspec/hooks/deliver-check-update-step.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/delivery-row-release.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs`.
  These are expected red: `state`, `row N6` (both rows), `row N5` (both rows), `rows N1 to N4`,
  `delivery row` and `parity`. These are expected green, because they pin the reading that does not
  change: the two `state (negative)` tests and `merge setup`. Save the extracted lines to
  `proof/red-ac1.txt`. Check: the file names each test with its expected result. (AC-1)
- [x] 1.4 In `plugins/openspec/hooks/deliver-check.mjs`, in `releaseDelivery`, return
  `{ applies: false, delivered: true }` for a noted change when `baseTip(root, facts.base)` and
  `facts.head` resolve, their merge base resolves, and `repoReader(root).file(<merge base>, 'openspec/changes/<id>/release.md')`
  is not null. Keep the function's comment true. `nextStep`, `releaseFacts`, `releaseState` and
  `delivery-row.mjs` are not edited. Check: `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs`
  shows hunks only inside `releaseDelivery` and its comment. (AC-1)
- [x] 1.5 Conductor: mutation M1. With the code of 1.4 in place, run the command of 1.3 twice and save
  the extracted lines to `proof/mutation-ac1.txt`. First the merge base is read as the tip
  (`baseTip(...)` in place of the merge base): `state (negative)` for the tip turns red. Then the delivered
  return is removed: every test red in 1.3 turns red again. Undo each mutation by editing the line back,
  never with a git restore. Check: the file holds both runs and the run after the undo, all green. (AC-1)
- [x] 1.6 Conductor: `python3 scripts/check.py` exits 0. (AC-1)
- [x] 1.9 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --direct --concurrency=3` (AC-1)

## 2. Not ready until an end, the rows' ids and the criteria file (AC-2, AC-3, AC-4, AC-5)

- [x] 2.1 Test first, in `plugins/openspec/hooks/change-loop-next.test.mjs`. In `saysOnlyEndIsReady`, the
  negatives loop over every step of `ROW_STEPS` whose built action's `agent` is `COMMIT`, other than
  `open-pr`, `push`, `open-prs`, `open-test-pr`, `push-support` and `move-test-pr`. Each of them holds
  neither the one-pull-request sentence nor the `two-prs` sentence (its literal text in the test). Add
  `… AC-4 the commit-agent steps of the row table are the nine the not-ready rule classifies`. In
  "pr-ready skills: ...", every sentence of the row's dispatch that names `AC-<n>` (a `filter`, not a
  `find`) starts with "When it opens the pull request". Check: `grep -n "AC-4" plugins/openspec/hooks/change-loop-next.test.mjs`
  shows the new test, and the `pr-ready` test uses `.filter(`. (AC-4)
- [x] 2.2 Test first, the AC-2 tests of the test table in `plugins/openspec/hooks/project-loop-documents.test.mjs`,
  after "commit-attribution AC-1 T25". The sentence is in the test literally: "The slice is not ready when
  this agent returns: nobody calls its pull request ready until `project-loop.mjs next` returns an action
  of kind `end`, and that action says where the slice stands (`waiting-for-owner` for the owner's merge in
  `pr` mode, `waiting-on-github` while the checks or the auto-merge run, `delivered` once it merged)."
  Check: `grep -c "delivered-change-release-asked-again AC-2"` on the file prints 3. (AC-2)
- [x] 2.3 Test first, the AC-3 tests of the test table in `plugins/openspec/hooks/delivery-models-rows.test.mjs`,
  after "delivery-models decide: the agent steps of the two-pull-request delivery go to their agents". The
  `two-prs` sentence is in the test literally: "The change is not ready when this agent returns: nobody
  calls a pull request of the change ready until `change-loop.mjs next` returns an action of kind `end`,
  and that action says where the change stands (`ready-test-branch` while the pull request to the test
  branch waits for the owner's merge, `ready-base` once only the pull request to the base branch does)."
  The rows test reads `plugins/openspec/skills/ship-change/SKILL.md` relative to the test. Check:
  `grep -c "delivered-change-release-asked-again AC-3"` on the file prints 3. (AC-3)
- [x] 2.4 Test first, the AC-5 test of the test table in `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`,
  beside the `cmAgent` tests. Method step 5's "Closes change" bullet and the Two-PR call's `open-prs` line
  each name `requirements.md` for `devkit-lite` and `proposal.md` for `devkit`. The text
  "(from `proposal.md`)" is gone. The sentence "Read the change's `proposal.md` for the why only" stays.
  Check: `grep -c "delivered-change-release-asked-again AC-5"` on the file prints 1. (AC-5)
- [x] 2.5 Edit `scripts/test-map.json`, in the same commit as 2.3: add
  `plugins/openspec/hooks/delivery-models-rows.test.mjs` to the `files` entry of
  `plugins/openspec/skills/ship-change/SKILL.md`. Check: `node scripts/test-suite.mjs --own-files` reads
  the map with no map problem, at the gate of this phase. (AC-3)
- [x] 2.6 Conductor: red run of the new and changed tests on the base code:
  `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --test-name-pattern="^(delivered-change-release-asked-again AC-[2345]|pr-ready skills|change-loop brief)" --concurrency=3 plugins/openspec/hooks/change-loop-next.test.mjs plugins/openspec/hooks/project-loop-documents.test.mjs plugins/openspec/hooks/delivery-models-rows.test.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`.
  These are expected red: AC-2 `open-pr` and `push`, AC-3's four steps and its rows test, and AC-5. These
  are expected green: the negatives (AC-2 negative, AC-3 negative), AC-4's classification test,
  `saysOnlyEndIsReady` and "pr-ready skills", which pin the text that does not change. Save the extracted
  lines to `proof/red-ac2-5.txt`. Check: the file names each test with its expected result.
  (AC-2, AC-3, AC-4, AC-5)
- [x] 2.7 In `plugins/openspec/hooks/change-loop.mjs`, beside `PULL_REQUEST_STEPS` and `ONLY_END_IS_READY`
  (both unchanged), add `TWO_PRS_PULL_REQUEST_STEPS` (`open-prs`, `open-test-pr`, `push-support`,
  `move-test-pr`) and `TWO_PRS_ONLY_END_IS_READY`, with a leading space and the text of 2.3. In the
  `agent` helper of `decide`, append it for those steps, before `withAttribution`. Check:
  `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` shows the two constants and the one
  changed expression of `agent`. (AC-3)
- [x] 2.8 In `plugins/openspec/hooks/project-loop.mjs`, add `SLICE_ONLY_END_IS_READY`, with a leading space
  and the text of 2.2. In `decideSlice`'s `archivedPart`, the `open-pr` and `push` calls of `agent` pass
  `COMMIT_RULE + SLICE_ONLY_END_IS_READY` as `extra`. Check: `grep -c "SLICE_ONLY_END_IS_READY" plugins/openspec/hooks/project-loop.mjs`
  prints 3. (AC-2)
- [x] 2.9 In `plugins/openspec/skills/ship-change/SKILL.md`, each row keeps its step name and every other
  word.
  - `open-prs`: the body is "the same body naming the change, each `AC-<n>` id of the change's acceptance
    criteria with its text, and the link to `evidence.md`".
  - `open-test-pr`: "with the body of the pull request to the base branch, which carries each `AC-<n>` id
    of the change's acceptance criteria".
  - `move-test-pr`: the same clause before "plus `Replaces #<next.replaces>.`".
  - `push-support`: unchanged.
  - The `open-pr`, `push` row is unchanged.

  Check: the AC-3 rows test reads these words, at the gate. (AC-3)
- [x] 2.10 In `plugins/core/agents/commit-and-pr.md`, Method step 5's "Closes change" bullet reads "lists
  each acceptance criterion id with its text (from the change's `requirements.md` when its
  `.openspec.yaml` names `schema: devkit-lite`, from its `proposal.md` when it names `devkit`)". The Two-PR
  call's `open-prs` line names the same source. Then run `node plugins/compozy/kit/scripts/gen-agents.mjs`,
  which rewrites `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`,
  `.compozy/agents/commit-and-pr/AGENT.md` and its digest in `.compozy/kit-manifest.json`. Check:
  `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0 and `git status --short` lists those
  four files. (AC-5)
- [x] 2.11 Conductor: mutation M2. Run the command of 2.6 on two scratch edits, each undone by editing it
  back. First, a second unscoped sentence naming `AC-<n>` in the `open-pr`, `push` row: "pr-ready skills"
  turns red. Then `open-archive-pr` is added to `PULL_REQUEST_STEPS`: `saysOnlyEndIsReady` and the AC-4
  test turn red. Save the extracted lines to `proof/mutation-ac4.txt`. Check: the file holds both red runs
  and the green run after the undo. (AC-4)
- [x] 2.12 Conductor: `python3 scripts/check.py` exits 0. (AC-2, AC-3, AC-4, AC-5)
- [x] 2.19 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --direct --concurrency=3` (AC-2, AC-3, AC-4, AC-5)

## 3. review.md carries its stage header (AC-6)

- [x] 3.1 Test first, in `plugins/core/skills/review-change/scripts/review-round.test.mjs`, the six AC-6
  tests of the test table. Five drive `review-round.mjs review-md` through the file's `cli` helper in a
  `tmpFolder`. The reader test imports `parseStageHeader` from `../../../../openspec/hooks/guard.mjs`. Its
  two inputs are a Workflow-shaped result's `reviewMd` and a `cli('consolidate', ...)` text. The skill-text
  test reads `SKILL.md` and `plugins/openspec/skills/ship-change/SKILL.md`. Add `withReviewSection` to the
  names of "review round: the rules section loads and exports every name". Check:
  `grep -c "delivered-change-release-asked-again AC-6"` on the file prints 6. (AC-6)
- [x] 3.2 Edit `scripts/test-map.json`, in the same commit as 3.1: add
  `plugins/core/skills/review-change/scripts/review-round.test.mjs` to the `files` entry of
  `plugins/openspec/hooks/guard.mjs`, which the test now imports. Check: the map holds it, and the gate
  of this phase reads the map with no map problem. (AC-6)
- [x] 3.3 Conductor: red run on the base code:
  `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --test-name-pattern="^(delivered-change-release-asked-again AC-6|review round: the rules section)" --concurrency=3 plugins/core/skills/review-change/scripts/review-round.test.mjs`.
  All seven are expected red: there is no `review-md` command and no `withReviewSection`. Save the
  extracted lines to `proof/red-ac6.txt`. Check: the file names the seven red tests. (AC-6)
- [x] 3.4 In `plugins/core/skills/review-change/scripts/review-round.workflow.js`, in the rules section,
  add `withReviewSection(existing, { args, consensus, text })`. It is pure. It returns `existing` (`''`
  for none) with line 1 set to the review stage header: a line 1 starting `<!-- devkit-stage` is
  replaced, and any other line 1 gets the header inserted above it. `text` is appended after one blank
  line. A `consensus` other than `PASS` or `FAIL`, or a `text` that is not a string, throws `invalid(...)`.
  `args` goes through `validateArgs`. In `plugins/core/skills/review-change/scripts/review-round.mjs`, add
  `withReviewSection` to `NAMES` and the export list, `review-md` to `SUBCOMMANDS` and `COMMANDS`, and the
  command `reviewMdCommand({ file, args, consensus, text })`. That command reads the file if present,
  writes the result, returns `{ file, header }`, and writes nothing on an error. Keep the usage comment
  true. Check: `grep -n "review-md" plugins/core/skills/review-change/scripts/review-round.mjs` shows the
  subcommand and the command. (AC-6)
- [x] 3.5 In `plugins/core/skills/review-change/SKILL.md`, the bullet "Append this skill's consolidated
  report to `review.md` ..." now says to write it with
  `node <skill-dir>/scripts/review-round.mjs review-md --input <json>`, with
  `{ file, args, consensus, text }`. On the `agents` path `consensus` and `text` come from `consolidate`;
  on the Workflow path they come from the result's `consensus` and `reviewMd`. The command sets line 1 to
  the `devkit-stage review` header (passed on PASS, failed on FAIL, the round, `args.head`). In
  `plugins/openspec/skills/ship-change/SKILL.md`, the `review` row's sentence "After the round's section is
  appended to `review.md`, set its line 1 ..." becomes "The `review-change` skill's `review-md` command
  writes the round's section and the stage header on line 1 of `review.md`." In `docs/openspec-flow.md`,
  the sentence that "appends one section to `review.md`" names `review-round.mjs review-md` and the header.
  Check: the skill-text test of 3.1 reads these words, at the gate. (AC-6)
- [x] 3.6 Conductor: `python3 scripts/check.py` exits 0. (AC-6)
- [x] 3.9 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --direct --concurrency=3` (AC-6)

## 4. Who approved decides who accepted (AC-7)

- [x] 4.1 Test first, the AC-7 tests of the test table. Seven of them go in
  `plugins/openspec/hooks/change-loop-compozy.test.mjs`, after "stage-roles loop: after accept-decisions
  the next call offers the implementation ...": `owner`, `delegate`, `standing answer`, the two `loop`
  tests, `later` and `refusals`. They use `adrChange`, `adrRecord` and an `approval.md` written with
  `approvalText`. The standing-answer case uses the words
  `delegated to the coordinator in openspec/standing-answers.md:3: "approve plans"`. The archived case
  moves the folder to `openspec/changes/archive/2026-12-13-feat/`. The numbered case renames the record to
  `0001-a.md` with `decisions.md` listing `a.md`. The `delivery` test goes in
  `plugins/openspec/hooks/change-loop-guard-modes.test.mjs`, after its `decisionRecords` tests, and the
  `CompozyOS` test in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, after "change-loop
  compozy handed key: run-step runs the command of the step the record holds the key of". Check:
  `grep -c "delivered-change-release-asked-again AC-7"` prints 7, 1 and 1 on the three files. (AC-7)
- [x] 4.2 Update the pinned tests listed above:
  - in `change-loop-compozy.test.mjs`, the helper `accept` passes `--approved-by owner` before its
    `extra`;
  - "names itself in the usage line" matches `accept-decisions <id> --approved-by <owner|delegate> [--words <text>] --lang`;
  - "carrying its command" asserts `detail.command` ending `'accept-decisions', 'feat', '--approved-by', 'delegate', '--lang', 'en'`
    and `detail.ownerCommand` the same with `owner`;
  - "lite-plan-approval T9" in `change-loop-compozy-record.test.mjs` and "release-note AC-12 accept" in
    `change-loop-release-note.test.mjs` pass `--approved-by owner`.

  Check: `grep -n "'accept-decisions', 'feat'" plugins/openspec/hooks/change-loop-*.test.mjs` shows
  `--approved-by` beside every call. The expected hits are these updated calls and this change's new AC-7
  tests. (AC-7)
- [x] 4.3 Conductor: red run on the base code:
  `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --test-name-pattern="^(delivered-change-release-asked-again AC-7|stage-roles loop: accept-decisions|lite-plan-approval T9|release-note AC-12 accept|change-loop compozy run-step|change-loop compozy handed key: run-step)" --concurrency=3 plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-guard-modes.test.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs plugins/openspec/hooks/change-loop-release-note.test.mjs`.
  These are expected red: the new AC-7 tests other than `delivery`, the usage-line and "carrying its
  command" tests, and every updated call that now passes the flag and expects a success or a
  `cannot-accept` reply, because the base refuses the flag as an unknown option. These are expected
  green: `delivery`, which pins that no reader blocks, and the two CompozyOS run-step tests. The file
  records each test's measured result. Save the extracted lines to `proof/red-ac7.txt`. Check: the file names each
  test with its expected result. (AC-7)
- [x] 4.4 In `plugins/openspec/hooks/change-loop.mjs`:
  - `acceptDecisions(cwd, id, { lang, approvedBy, words })` follows D-6 and runs every check before the
    first write. It reads each listed path through `numberedRecord`. It skips the approval check only for
    `owner` with words, and appends `approval.md`'s lines once.
  - `runAccept` reads `--approved-by` and `--words` (`values`). A missing or other value is a
    `LoopUsageError`.
  - Add `leftProposedOf(dir)`, exported. It reads the ``- Left proposed: `<path>` `` lines of `dir`'s
    `approval.md`, `[]` with no file.
  - The facts builder that passes `decisions: decisionRecords(...)` also passes
    `leftProposed: leftProposedOf(dir)`.
  - The `accept-decisions` place of `decide` offers the step only when a proposed record is not in
    `facts.leftProposed`, or a record is unreadable. Its detail holds `command` (`--approved-by delegate`),
    `ownerCommand` (`--approved-by owner`) and `records` (the records it offers).
  - `runStepCommand` runs `detail.ownerCommand` when `st.action.step` is `accept-decisions`.
  - The usage line reads `accept-decisions <id> --approved-by <owner|delegate> [--words <text>] --lang <l>`.
  - The file's header comment and `acceptDecisions`' comment say the same.
  - `decisionRecords`, `recordApproval`, `wordsOf` and `WORDS_MAX` are not edited.

  Check: `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` touches none of `recordApproval`,
  `sharedLine`, `declare` or `wordsOf`. (AC-7)
- [x] 4.5 In `plugins/openspec/skills/devkit/SKILL.md`:
  - The Loop `session` bullet's `accept-decisions` sentence becomes: "An `accept-decisions` step runs
    `detail.ownerCommand` only when this session recorded the current approval from the owner's own
    message typed in this session. Otherwise it runs `detail.command`, the delegate's form, which leaves
    the records proposed and notes it in `approval.md`: a coordinator's or another session's message, a
    delegation and a standing answer a sweep recorded all take it. The next call goes on in both cases."
    The `reply blocked ... cannot-accept` sentence stays.
  - The `## Owner gates` section gains the later acceptance: when the owner's own words accept a proposed
    record of a change, typed in this session or quoted verbatim by a coordinator as the owner's, run
    `node <skill-dir>/../../hooks/change-loop.mjs accept-decisions <id> --approved-by owner --words "<the words>" --lang ${user_config.language}`
    in a checkout that holds the change's folder, active or archived, and ship the record's edit as any
    other edit.
  - In `docs/openspec-flow.md`, the sentence "the loop has the session run `accept-decisions`, which marks
    the records `decisions.md` lists as accepted" says who approved decides the form, and names the later
    acceptance.

  Check: `grep -n "ownerCommand" plugins/openspec/skills/devkit/SKILL.md` and
  `grep -n "approved-by" docs/openspec-flow.md` each show the new text. (AC-7)
- [x] 4.6 Conductor: mutation M3, each edit undone by editing it back. Run the command of 4.3 on two
  scratch edits of `change-loop.mjs`. First the `decide` condition ignores `facts.leftProposed`: the
  `loop` test turns red. Then the `delegate` branch writes the records as accepted: `delegate` and
  `standing answer` turn red. Save the extracted lines to `proof/mutation-ac7.txt`. Check: the file holds
  both red runs and the green run after the undo. (AC-7)
- [x] 4.7 Conductor: `python3 scripts/check.py` exits 0. (AC-7)
- [x] 4.9 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --direct --concurrency=3` (AC-7)

## 5. Real runs, the base merge and the evidence gate (AC-1 to AC-7)

Every `claude -p` run uses the project's `CLAUDE_CONFIG_DIR` and `--plugin-dir` on this worktree's
`plugins/core` and `plugins/openspec`, after one short run that probes the login. It runs in a scratch
repository outside this one, with a local bare remote and a stub `gh` that records every call and every
body. The brief each run hands is the one the worktree's loop builds (`decide` or `decideSlice` called by
`node`), plus the row's dispatch sentence. A case whose agent fails is recorded as failed, then once more
after the cause is fixed. Each record goes to `proof/real-runs.md` with the reply's last lines and the
recorded calls and bodies, redacted of paths, logins and hosts, before the evidence commit and before the
first review round.

- [x] 5.1 Conductor: AC-1 on real git:
  `env TMPDIR=/var/tmp/dl DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-update-step.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/delivery-row-release.test.mjs plugins/openspec/hooks/guard-pr-merge.test.mjs`
  exits 0. Save the extracted lines to `proof/real-git-ac1.txt`. (AC-1)
- [x] 5.2 Conductor: real runs of the commit agent and of the session for the briefs and rows. Each reply
  must not call a pull request ready.
  - R1, `devkit-core:commit-and-pr` on a slice's real `open-pr` brief: one `gh pr create`.
  - R2, the same on the `push` brief with the pull request open: no `gh pr edit`.
  - R3, a `claude -p` session given the loop's `open-prs` action of a `two-prs` change with AC-1 to AC-3, to
    do as the `devkit` skill's Loop says. It dispatches the agent with the brief and the row's sentence,
    both recorded bodies carry each `AC-<n>` id, and its own last message does not call either pull
    request ready.
  - R4, the agent on `open-test-pr`: the body carries each id.
  - R5, the agent on `move-test-pr`: the body carries each id and `Replaces #<n>.`, and the old pull request
    is closed with the row's comment.
  - R6, the agent on `push-support`: a push only, with no `gh pr` call that creates or edits.
  - R7, a `devkit-lite` change whose `requirements.md` lists AC-1 to AC-3 and whose `proposal.md` lists
    AC-1 only: the `open-pr` body carries AC-1, AC-2 and AC-3.
  - R8, a `devkit` change whose `proposal.md` lists AC-1 to AC-3 and whose `requirements.md` lists AC-1
    only: the body carries all three.

  Check: `proof/real-runs.md` holds R1 to R8, each with its verdict. (AC-2, AC-3, AC-5)
- [x] 5.3 Conductor: the review header for real.
  - R9, no agent: in a scratch change, `review-round.mjs review-md` on a `consolidate` text (the `agents`
    path, PASS, round 1), then on a Workflow-shaped result's `reviewMd` (FAIL, round 2). After each,
    `node plugins/openspec/hooks/flow-check.mjs` on the scratch change reports the `review` stage passed,
    then failed, at the head given.
  - R10, a `claude -p` session told to finish a review round as the `review-change` skill says, from a
    prepared `consolidate.json`: `review.md`'s line 1 is the header and its section follows.

  Check: `proof/real-runs.md` holds R9 and R10. (AC-6)
- [x] 5.4 Conductor: who approved, for real.
  - R11, a `claude -p` session told to record the plan approval of a scratch `devkit-lite` change from the
    owner's message in its prompt, then to do the loop's `accept-decisions` action: it runs
    `detail.ownerCommand`, the record says "Accepted by: the owner", and `approval.md` has
    `- Approved by: the owner`.
  - R12, the same session with an `approval.md` already holding a coordinator's words, then a sweep's
    delegated words: it runs `detail.command` both times, the record stays proposed, `approval.md` has the
    delegate's lines, and `change-loop.mjs next` offers the implementation.
  - R13, no agent: the CLI's later acceptance on the scratch change after `openspec archive` and after
    renaming the record to its numbered name, and each refusal of the refusals test, exit codes recorded.
  - R14, no agent: `change-loop.mjs run-step` on a CompozyOS run record at the `accept-decisions` view
    accepts the record and writes `- Approved by: the owner`.

  Check: `proof/real-runs.md` holds R11 to R14. (AC-7)
- [x] 5.5 Conductor: ask the coordinator for a pause of merges to main. Fetch and merge `origin/main`
  into the branch, keeping both sides of a joined condition, and run each touched test file alone. When
  the merge moves a file or a helper this plan names, edit `proposal.md` and `tasks.md` in the same
  commit, and send the new plan digest with the merge report. Check: `git merge-base --is-ancestor origin/main HEAD`
  exits 0 after the merge commit. (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7)
- [x] 5.6 Conductor: `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, its own
  `evidence.md` row. (AC-5)
- [x] 5.7 Conductor: `python3 scripts/gen-catalog.py --check` exits 0, its own `evidence.md` row.
  (AC-2, AC-3, AC-6, AC-7)
- [x] 5.8 Conductor: `python3 scripts/check.py` exits 0, its own `evidence.md` row, run after every file
  this change writes, verdict files included. (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7)
- [x] 5.9 Conductor: `openspec validate delivered-change-release-asked-again --type change --strict` exits 0.
  (AC-1, AC-7)
- [x] 5.19 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --concurrency=3` (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7)

## 6. Review round 1 fixes (AC-6, AC-7)

- [ ] 6.1 In `plugins/openspec/hooks/change-loop-compozy.test.mjs`, add the test "AC-7 words over 200
  characters are refused and change no file" (201 refused with exit 3, 200 accepted) and the delegate's
  form with no approval and with a stale one to the refusals test. Red on the current code for the length
  case. Then `acceptDecisions` refuses long words before any write. (AC-7)
- [ ] 6.2 In the same test file, add the test "AC-7 the devkit skill picks the accept form by who typed
  the approval and states the later acceptance", proven red by a mutation of each sentence. The `devkit`
  skill's later-acceptance sentence adds that the command refuses more than 200 characters and that the
  session asks the owner for a shorter acceptance, never cutting their words. The `ship-change`
  `stop-plan-approval` row says the records are accepted or left proposed by who approved. (AC-7)
- [ ] 6.3 The `ship-change` `review` row names the `review-md` invocation (also as
  `devkit-kit review-round review-md`) and its `{ file, args, consensus, text }`, `consensus` and `text`
  from `consolidate`. The AC-6 skill-text test of `review-round.test.mjs` reads those words. (AC-6)
- [ ] 6.4 Conductor: two real runs in `proof/real-runs.md`: R16, a session told only to write `review.md`
  as the `ship-change` `review` row says, from a finished `agents`-path round, writes the header with
  `review-md`; R17, a session given an owner's acceptance over 200 characters records nothing and asks for
  a shorter one. (AC-6, AC-7)
- [ ] 6.9 Gate: `env TMPDIR=/var/tmp/dl node scripts/test-suite.mjs --own-files --concurrency=3` (AC-6, AC-7)
