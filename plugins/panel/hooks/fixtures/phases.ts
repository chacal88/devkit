// A real `tasks.md` of this repository (task 2.1): `openspec/changes/compozy-driver-gaps/tasks.md` in its worktree on 2026-11-29, five
// phases, 21 of 23 tasks ticked, phase 5 open (5.1 and 5.2) with its `Gate:` task 5.9 ticked. Written as one template literal with
// its backticks, backslashes and `${` escaped, so the value is the file's text.
// The capture's placeholder citations of that change's record were reworded, so the delivery's citation scan does not read them as this change's.
export const TASKS_TEXT = `<!-- devkit-stage tasks result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Tasks

Change: \`compozy-driver-gaps\` · Date: 2026-11-28 · Owner: Kaue (chacal88) · Base: \`main\` at
\`b8624bb9\` · PRD / tech spec: n/a (\`proposal.md\`, \`design.md\`, \`decisions.md\`, \`release.md\`,
\`specs/compozy-driver/spec.md\`, \`specs/compozy-train/spec.md\`, \`specs/compozy-kit-setup/spec.md\`)

Work only in this change's worktree, on its branch. Every name, text, path and node is in
\`design.md\` (D-1 to D-13, the test table of the implementation plan); the implementer copies them
and makes no design choice. \`plugins/openspec/hooks/roadmap-loop.mjs\` and
\`plugins/openspec/hooks/train-loop.mjs\` are not edited by any task (AC-7).

The release follows the note rule (ADR 0034): \`release.md\` names the packs, and no task bumps a
version, edits a \`CHANGELOG.md\` line or a CI pin line, or numbers an ADR; the record is cited
\`the record of compozy-driver-gaps\`. No script or test file is added or moved under the suite's folders, so
\`scripts/test-map.json\` is not edited; a task that splits a test file adds its map entry in the same
commit (\`CLAUDE.md\`, working rules).

Test first: each task that changes behaviour writes its tests (named \`compozy-driver-gaps AC-<n> …\`)
and sees them red before the code changes; that red run is the task's own check, never a gate.
Before a task changes an existing test, it names the test's invariant, the layer that owns it and its
suite, from the test table of \`design.md\`. A gate is one backticked command, run as written, that
exits 0 when its phase is done; its \`node scripts/test-suite.mjs --own-files\` part is not a part of
the train's command, so it has its own passing row in \`evidence.md\` after the last merge of the base
(\`openspec/config.yaml\`, \`Gates:\`). Commit before each gate: an uncommitted path is not an own file.
Run every suite run as a background command of the tool, never with a shell \`&\`, with no other suite
on the machine; on this machine (Linux host \`avell\`) prefix it with \`TMPDIR=/var/tmp\`.

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 3.1, 5.1 |
| AC-2 | 2.2, 2.3, 5.1 |
| AC-3 | 2.1, 3.3, 3.4, 3.6, 5.1 |
| AC-4 | 1.2, 3.1, 3.2, 5.1 |
| AC-5 | 1.3, 3.1, 5.1 |
| AC-6 | 1.4, 3.1, 5.1 |
| AC-7 | 1.9, 2.9, 3.9, 4.9, 5.3 |
| AC-8 | 5.1, 5.2 |

## 1. The view and the run record (devkit-openspec, \`change-loop.mjs\`)

- [x] 1.1 The \`boarded\` kind (D-1). In \`plugins/openspec/hooks/change-loop.mjs\`, \`buildView\`, add the
  \`waiting-train\` row before the generic \`owner\` row. Tests in
  \`plugins/openspec/hooks/change-loop-compozy.test.mjs\`: a \`waiting-train\` end gives \`boarded\` with
  the action's reply as \`question\`; \`on-train\` and \`wait-train\` (\`waiting-on-github\` ends of those
  steps) give \`github\`; \`afterConfirm\` clears the handed key after a \`boarded\` view. Check:
  \`node scripts/test-suite.mjs --test-name-pattern="^compozy-driver-gaps AC-1"\` passes.
- [x] 1.2 The two fields (D-2, D-3). \`VIEW_FIELDS\` gains \`model\` and \`helpers\`; \`make\` sets \`model: ''\`
  and \`helpers: []\`; the \`agent\` row and the grill row set \`model\` to \`familyOf(action.model)\` (or
  \`''\` when the action has none); the grill row sets \`helpers\` from the action; \`sameView\` compares
  \`helpers\` by its JSON text. Update the pinned tests of the design's table (\`:1544\` constant,
  \`:1550\`, \`:1801\`, \`:1856\`). New tests: an \`agent\` view of the design stage carries \`opus\`; a
  \`sonnet[1m]\` implementation carries \`sonnet\`; the notes revision, \`open\`, \`coordinator\`, \`gate\`,
  \`command\`, \`github\` and owner views carry \`''\`; a confirm with a differing \`helpers\` array exits 1.
  Check: \`node scripts/test-suite.mjs --test-name-pattern="^(compozy-driver-gaps AC-4|change-loop compozy view|change-loop compozy confirm)"\` passes.
- [x] 1.3 The outcome record and the retry (D-7, D-8). \`emptyRecord\`, \`readRunRecord\` (the \`stage\`
  and \`handOffs\` fields), \`afterConfirm\` (\`stage\` for an \`agent\` view), \`compozyState\` (passes
  \`handOffs\`), the new \`recordOutcome\` and its command line \`record-outcome --change <id> --outcome
  <done|failure> --lang <l>\` (in \`USAGE\`, \`RECORD_STEPS\` and the dispatch), \`compozyRetry\` (clears
  \`stage\` and \`handOffs\`). Update \`emptyRec\` (\`:1541\`) and the usage tests (\`:2305\`, \`:2312\`). New
  tests on a fixture change: a failure on a Sonnet stage gives the next view of the same progress key
  with \`model\` \`opus\`; a second failure gives \`blocked\` with the \`role-failed\` reply; a failure on an
  Opus stage gives \`blocked\` at once; \`done\` after a failure resets the count; a stage file written
  \`result=failed\` gives the fix with no retry; \`record-outcome\` with no confirmed \`agent\` hand-off
  exits 3 and writes nothing; \`compozy-retry\` after \`role-failed\` hands the stage on its table model;
  an old record with neither field reads as empty. Check:
  \`node scripts/test-suite.mjs --test-name-pattern="^compozy-driver-gaps AC-5"\` passes.
- [x] 1.4 The triage answers in the record and the grill brief (D-5, D-6's \`--source\`).
  \`record-answer\` gains \`--source\`, refused with any gate but \`grill\`; the grill entry keeps
  \`source\`; the grill brief of a view whose \`helpers\` name \`requirements-triage\` asks for
  \`[<axis>] <question>\` and writes triage answers under \`### Answered by triage\` with their source;
  a flow-1 grill brief is unchanged. Tests: the grill view of a flow-2 change names the helper, of a
  flow-1 change names none; a recorded triage answer appears in the next brief with its source and
  the heading; \`--source\` with \`--gate approval\` exits 3 and writes nothing. Check:
  \`node scripts/test-suite.mjs --test-name-pattern="^(compozy-driver-gaps AC-6|change-loop compozy record-answer)"\` passes.
- [x] 1.9 Gate: \`node scripts/test-suite.mjs --own-files && python3 scripts/check.py\` exits 0
  (AC-1, AC-4, AC-5, AC-6 for the checker's part; AC-7: every existing test of \`next\` without
  \`--view compozy\` passes unchanged).

## 2. The train commands (devkit-openspec, \`compozy-driver.mjs\`)

- [x] 2.1 The train view, confirm, step and retry (D-9). In
  \`plugins/openspec/hooks/compozy-driver.mjs\`: \`TRAIN_LOOP\`, the injectable \`spawn\`, the train
  record at \`<git common dir>/devkit-compozy/train/record.json\` (with \`updateRunRecord\`'s new reader
  argument in \`change-loop.mjs\`), \`trainView\`, \`trainConfirm\`, \`trainStep\`, \`trainRetry\`, and the
  command line (\`train-view\`, \`train-confirm\`, \`train-step\`, \`train-retry\`, run only when the file is
  the main module). Tests in \`plugins/openspec/hooks/compozy-driver.test.mjs\`, with a fake train
  checker given as \`spawn\` and the temporary folders of \`test-tmp.mjs\`: each train action maps to its
  kind (\`session\` → \`step\`, \`train-checks\` → \`github\`, \`train-ready\` → \`owner\`, \`train-nothing\` →
  \`done\`, \`blocked\` → \`blocked\`); confirm records the handed key only for \`step\`; \`train-step\` runs
  \`detail.command\` exactly (the fake records the argv: no added flag, no \`--force\`), refuses a view
  whose key is not the handed one and runs nothing, records the departure's JSON \`reply\` on a non-zero
  exit, and records nothing on a non-zero exit with no JSON; the next view after a step that changed
  nothing is \`blocked\` with the checker's reply; \`train-retry\` clears both fields; nothing is written
  under any checkout. Check: \`node scripts/test-suite.mjs --test-name-pattern="^compozy-driver-gaps AC-3"\` passes.
- [x] 2.2 \`train-start\` and its messages (D-9). \`readiness\` gains its \`loop\` option (the change loop
  by default); \`trainStart\` and its command line \`train-start --lang <l>\`; the keys
  \`compozy-train-started\`, \`compozy-train-started-no-url\` and \`compozy-train-running\` in both
  languages of the table in \`change-loop.mjs\`. Tests in \`compozy-driver.test.mjs\`, with the fake
  \`compozy\` of \`test-fixtures.mjs\`: one boarded change starts one run of \`devkit-train\` and says so;
  \`train-nothing\` starts nothing and says the checker's reply; a blocked train starts nothing and
  says the checker's reason (scenario "A blocked train"); a live
  \`devkit-train\` run answers \`compozy-train-running\`; \`kit-missing\` names the train loop's fix; the
  \`train\` gate of the project refuses as \`start\` does. The message tests of \`change-loop.test.mjs\`
  (\`:96\`, \`:121\`, \`:150\`) pass with the new keys. Check:
  \`node scripts/test-suite.mjs --test-name-pattern="^(compozy-driver-gaps AC-2|compozy-driver readiness)"\` passes.
- [x] 2.3 The skill (D-12). In \`plugins/openspec/skills/devkit/SKILL.md\`, "On the CompozyOS driver",
  add the \`train\` bullet of D-12. Check: \`python3 scripts/check.py\` passes and
  \`grep -n "compozy-driver.mjs train-start" plugins/openspec/skills/devkit/SKILL.md\` prints one line.
- [x] 2.9 Gate: \`node scripts/test-suite.mjs --own-files && python3 scripts/check.py\` exits 0
  (AC-2, AC-3 for the commands; AC-7: \`git diff --stat main -- plugins/openspec/hooks/train-loop.mjs plugins/openspec/hooks/roadmap-loop.mjs\` prints nothing).

## 3. The kit and its docs (devkit-compozy)

- [x] 3.1 The \`devkit-change\` loop (D-1, D-2, D-4, D-6, D-8). In
  \`plugins/compozy/kit/templates/loops/devkit-change/loop.yaml\`: the \`read\` schema (fourteen fields,
  \`boarded\` in the enum), the \`Model:\` line of \`run_role\`, \`after_role\`'s four routes,
  \`record_outcome\`, \`run_triage\`, \`triage_route\`, \`record_triage\`, the two new ask-and-record pairs,
  \`end_boarded\`, and their edges. Update the pinned tests of
  \`plugins/compozy/kit/scripts/loop-templates.test.mjs\` (\`:179\`, \`:248\`, \`:268\`) and add tests: each
  new ask has one predecessor; the triage route reads \`helpers\`; \`record_triage\` passes
  \`--source\`; \`record_outcome\` passes the seat's outcome; every new runtime value is \`shellQuote\`d;
  \`end_boarded\` halts. Check: \`node scripts/test-suite.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs\` passes.
- [x] 3.2 The seat (D-4). In \`plugins/compozy/kit/scripts/gen-agents.mjs\`, the two bullets of
  \`SEAT\`; generate the agents again (\`node plugins/compozy/kit/scripts/gen-agents.mjs\`). Tests in
  \`gen-agents.test.mjs\`: every generated agent holds both bullets; no agent file has a \`model:\` key;
  the outcome mapping is unchanged. Check: \`node plugins/compozy/kit/scripts/gen-agents.mjs --check\`
  exits 0 and \`node scripts/test-suite.mjs plugins/compozy/kit/scripts/gen-agents.test.mjs\` passes.
- [x] 3.3 The \`devkit-train\` loop (D-10). Create
  \`plugins/compozy/kit/templates/loops/devkit-train/loop.yaml\`. Tests in \`loop-templates.test.mjs\`:
  the inputs, the contract and \`stop_when\`; \`read\` runs \`compozy-driver train-view\` through
  \`.compozy/bin/devkit-kit\`; \`by_kind\`'s five kinds; only \`run_step\` runs a step, through
  \`train-step\`; no node is a timer or a cron and no text holds \`--force\`; the kit ships exactly four
  loops (\`:143\`, header \`:3\`). Check:
  \`node scripts/test-suite.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs\` passes.
- [x] 3.4 The resolver and the installer (D-9, D-10). \`plugins/compozy/kit/templates/bin/devkit-kit\`
  resolves \`compozy-driver\` as it resolves \`change-loop\` (its header and its refusal message too);
  \`plugins/compozy/kit/scripts/install-kit.mjs\` \`LOOPS\` and its header comment (\`:8\`). Update
  \`devkit-kit.test.mjs\` (\`:311\`, seven subcommands, and a resolution test for \`compozy-driver\`),
  \`install-kit.test.mjs\` (\`:27\`, \`:324\`) and add the \`compozy-kit-setup\` scenario "a re-run over a kit
  with three loops". Check:
  \`node scripts/test-suite.mjs plugins/compozy/kit/scripts/devkit-kit.test.mjs plugins/compozy/kit/scripts/install-kit.test.mjs\` passes.
- [x] 3.5 The kit's docs and descriptions (D-12). \`docs/compozy-kit.md\` (the four "three loops"
  sentences, the loops table, the seat section, the "Not carried yet" section removed),
  \`plugins/compozy/kit/templates/README.md\` (the \`devkit-train\` row of its loops table),
  \`plugins/compozy/README.md:4\`, \`README.md:15\`, the \`description\` of
  \`plugins/compozy/.claude-plugin/plugin.json\` and of the \`devkit-compozy\` entry of
  \`.claude-plugin/marketplace.json\` (no other field), \`docs/coordination-design.md:22\`, the Setup item 8
  of \`plugins/openspec/skills/devkit/SKILL.md\`; then \`python3 scripts/gen-catalog.py\`. Check:
  \`python3 scripts/gen-catalog.py --check\`, \`python3 scripts/check.py\` and \`claude plugin validate .\`
  pass, and \`git grep -n -i "three loops" -- . ":(exclude)openspec/changes" ":(exclude)CHANGELOG.md" ":(exclude)CLAUDE.md"\` prints nothing.
- [x] 3.6 This repository's kit (D-11). Run
  \`node plugins/compozy/kit/scripts/install-kit.mjs "$(git rev-parse --show-toplevel)"\` from the change's worktree;
  read the difference of any file it reports as edited before accepting it with \`--accept\`. Update
  \`adoption.test.mjs\` (\`:74\`, four loops). Check:
  \`node scripts/test-suite.mjs plugins/compozy/kit/scripts/adoption.test.mjs\` passes, and
  \`.compozy/kit-manifest.json\` lists \`loops/devkit-train/loop.yaml\`.
- [x] 3.9 Gate: \`node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check && claude plugin validate .\`
  exits 0 (AC-1, AC-3, AC-4, AC-5, AC-6 for the kit; AC-7 as in 2.9).

## 4. The records and the config

- [x] 4.1 The ADR list and the headers (D-12). Append the entry of D-12 to the \`ADRs:\` line of
  \`openspec/config.yaml\` after the \`ADR 0036 …\` entry; add the \`Amended by the record of compozy-driver-gaps\`
  line to the headers of \`docs/adr/0023-the-model-is-chosen-by-stage.md\` (after its 0033 line) and
  \`docs/adr/0024-compozy-runs-the-short-loop.md\`. Check:
  \`node scripts/test-suite.mjs --test-name-pattern="^(release-note AC-14 texts|setup AC-2 records)"\` passes,
  and \`git grep -n -F "compozy-driver-gaps" -- docs/adr openspec/config.yaml\` shows the record's own
  file, the two \`Amended by\` lines and the config entry, each in the form \`the record of compozy-driver-gaps\`.
- [x] 4.2 Conductor: at the plan approval, ask the owner whether \`CLAUDE.md:62-63\` ("the three loops
  (\`devkit-change\`, \`devkit-review\`, \`devkit-roadmap\`)") may name the four loops. With the owner's own
  typed yes, edit those two lines only; without it, leave \`CLAUDE.md\` as it is and record in
  \`evidence.md\` that its sentence is stale and that the owner decided it. Check: \`python3 scripts/check.py\`
  passes, and \`git diff main -- CLAUDE.md\` is empty or those two lines only.
- [x] 4.9 Gate: \`node scripts/test-suite.mjs --own-files && python3 scripts/check.py\` exits 0 (AC-7 as in 2.9).

## 5. Validation

- [ ] 5.1 Conductor: real run on CompozyOS. On the owner's Mac (CompozyOS 0.6.2 at
  \`/opt/homebrew/bin/compozy\`), run the six cases of design D-13 on one scratch project with a GitHub
  remote: the grill with one question answered by the triage and one passed on to the owner (AC-6);
  the model of an Opus and a Sonnet stage as the views and the Claude subagent transcripts show it
  (AC-4); the forced failure on a Sonnet stage, its retry on Opus, the second failure and the
  \`role-failed\` end (AC-5); the change's run ending at \`end_boarded\` (AC-1); \`/devkit train\` typed in
  a Claude Code session before the boarding (\`train-nothing\`, no run) and after it
  (\`compozy-train-started\`) (AC-2); the \`devkit-train\` run departing the one boarded change through
  every step to done (AC-3). First check \`gh auth status\` shows \`delete_repo\`; remove the scratch
  repository and the CompozyOS workspace at the end. Write \`proof/real-run.md\` with each case's
  commands, outputs, run ids and node states, and commit it before the first review round. Check: the
  file has one section per case, each with its outputs, and the removal is recorded; a case that did
  not happen as planned is written as not proven and run again.
- [ ] 5.2 Conductor: the evidence. Hand \`evidence.md\` to \`pr-verifier\`, whose rows for AC-2 to AC-6
  cite only \`proof/real-run.md\`, and whose row for the selective gate copies the \`selected\` lines and
  the \`suite:\` line of \`node scripts/test-suite.mjs --own-files\` (or names the file under \`proof/\`
  that holds them) (AC-8). Check: \`evidence.md\` exists with its stage header \`result=passed\`.
- [x] 5.3 The scope and the plan. Run \`git diff --stat main -- plugins/openspec/hooks/train-loop.mjs plugins/openspec/hooks/roadmap-loop.mjs\`
  (empty) and \`openspec validate compozy-driver-gaps --type change --strict\` (valid) (AC-7). Check:
  both outputs are copied into \`evidence.md\`'s scope row.
- [x] 5.9 Gate: \`node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check\`
  exits 0.

## Workflow follow-up

- The review round (\`review-change\`) after the evidence; the delivery numbers the record of compozy-driver-gaps
  and writes the versions from \`release.md\` at the merge.
- If \`helper-conductor\` lands first, merge it, re-run \`change-loop-compozy.test.mjs\`,
  \`change-loop.test.mjs\` and \`compozy-driver.test.mjs\`, and edit \`proposal.md\` and \`tasks.md\` in the
  same commit for any decision the merge supersedes (\`CLAUDE.md\`, working rules).
- The archive ticks the roadmap line \`compozy-driver-gaps\` in \`openspec/roadmap.md\`.
`
