<!-- devkit-stage tasks result=passed attempt=1 commit=3f87ee7d45b0b933292c3f13a9fb80d31b18de5b -->
# Tasks

Change: `review-round-agents-path-input-helper` · Date: 2026-12-09 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/review-round/spec.md](specs/review-round/spec.md),
[release.md](release.md)). Plan base: `3f87ee7d`, cut from `origin/main` at `9b2e752c` (train 108). Script:
`devkit-lite` (no `design.md`: the how is H-1 to H-4 below). H-1 and H-3 describe the code and texts as the sibling
change `review-writer-prompt-by-file` leaves them (its approved plan, `tasks.md` H-1 and H-3); task 1.1 merges it
first.

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** In `plugins/core/skills/review-change/scripts/review-round.mjs` (after the sibling: `node:fs`
  imports `mkdirSync` and `writeFileSync`; `checkAnswerDir(answerDir)` refuses a given `answerDir` that is not a
  non-blank absolute string with `invalid('answerDir must be an absolute folder')`; `outcomesCommand` takes
  `answerDir` and passes `writeJobs(...)` through `withPromptFiles`):
  - One helper, `answerFileOf(answerDir, reviewer)`, returns ``join(answerDir, `${reviewer}.json`)``;
    `stage1Command` calls it where it joins the `answerFile` today (line 108 at the plan base), so `stage1` and
    `inputs` name the same file by one rule.
  - One helper, `verdictFileOf(args, reviewer)`, returns
    `` `${args.changeDir}/${args.verdictDir || 'reviews'}/${reviewer}.md` ``, the expression `writerPrompt` uses for
    the verdict path (`review-round.workflow.js` line 378 at the plan base; that file is not edited, and T-C holds
    the two equal through the writer prompt's text).
  - `const INPUT_STAGES = ['verify', 'outcomes', 'finish'];` and `inputsCommand({ stage, args, answerDir, votes })`,
    checking in this order, each before any file is read or written: `stage` in `INPUT_STAGES`, else
    `invalid('stage must be verify, outcomes or finish')`; `validateArgs(args)`; `answerDir === undefined` refused
    with `invalid('answerDir must be an absolute folder')`, then `checkAnswerDir(answerDir)`; `stage1Files` built
    as `Object.fromEntries(a.bench.map((e) => [e.reviewer, answerFileOf(answerDir, e.reviewer)]))`, every bench
    reviewer kept whether or not its file exists (the mirror of AC-7: `verify` and `outcomes` read a missing file
    as a failed review, so `inputs` neither refuses it nor drops it); the reviewers whose path `existsSync` does not
    find are kept in a list `missing` for the warning below. For
    `outcomes` and `finish` it then calls `outcomesCommand({ args, stage1Files, votes })` with no `answerDir`, so
    the votes are refused as `outcomes` refuses them and no prompt file is written; an answer file that exists but
    does not parse stays a failed review, as `readStage1Files` reads it.
  - The values, built before anything is written: `verify` gives `{ verify: { args, stage1Files } }`; `outcomes`
    gives `{ outcomes: { args, stage1Files, votes: votes ?? {}, answerDir } }`; `finish` gives one
    `` `check-file-${o.reviewer}` `` entry `{ file: verdictFileOf(args, o.reviewer), outcome: o }` per entry `o` of
    the computed `outcomes`, in their order, and `consolidate: { args, outcomes, failed, notes: [] }` with the
    computed `failed`. `args` is the input's own object (`validateArgs` returns it unchanged).
  - Then `mkdirSync(join(answerDir, 'inputs'), { recursive: true })` and, per entry, ``writeFileSync(path,
    `${JSON.stringify(value, null, 2)}\n`)`` to ``join(answerDir, 'inputs', `${name}.json`)``, overwriting a file of
    the same name; it returns `{ files: { <name>: <path> } }`. A file of an earlier call that this call does not
    name is left as it is; the printed `files` is the list the session uses.
  - When `missing` is not empty, after the writes, the command prints one line on stderr (stdout keeps the
    `{ files }` JSON alone; the exit code stays 0): ``review inputs warning: no stage-1 answer file for
    ${names} (${paths}); verify and outcomes count it as a failed review``, `names` and `paths` the missing
    reviewers and their answer paths joined with `, `, so several missing reviewers still give one line.
  - `SUBCOMMANDS` gains `'inputs'` at its end and `COMMANDS` gains `inputs: inputsCommand`. The CLI's header
    comment gains: `inputs: { stage: verify|outcomes|finish, args, answerDir, votes? } -> { files: { <name>:
    <absolute path> } }`, the input files of `verify` (`verify.json`), `outcomes` (`outcomes.json`, with
    `answerDir`), `check-file` (`check-file-<reviewer>.json`, one per reviewer with an outcome) and `consolidate`
    (`consolidate.json`, `notes: []`), written under `<answerDir>/inputs/` from the answer files
    `<answerDir>/<reviewer>.json`; refused (exit 3, nothing written) for another stage or a missing or relative
    `answerDir`; a missing answer file keeps its reviewer (a failed review for `verify` and `outcomes`) and gives
    one `review inputs warning:` line on stderr.
  - `review-round.workflow.js`, `writeJobs`, `writerPrompt`, `verifyCommand`, `outcomesCommand`,
    `checkFileCommand` and `consolidateCommand` stay byte for byte; `stage1Command` changes only by the helper call.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`, line 5 imports
  `existsSync` and `readdirSync` if the sibling has not already added them. A new section
  `// ---- review-round-agents-path-input-helper: the agents path inputs written by the script (AC-1 to AC-7) ----`
  goes at the end of the file, after every section the base holds at task 1.1, with one helper
  `runOn(sub, file)` (the `cli` helper's spawn, `--input file` as given, returning `{ status, stdout, stderr, json }`)
  and seven tests, each with its `// Invariant: ... Layer: ... Suite: review-round.` comment, built with the file's
  helpers (`baseArgs`, `bench`, `cq`, `tc`, `stage1Of`, `finding`, `mixed`, `keep`, `refute`, `fenced`, `cli`,
  `answerFolder`, `answerFiles`, `readRoot`, `tmpFolder`). Each of T-A to T-D compares the written file, read and
  parsed, with the hand-built input the skill describes (`assert.deepEqual`), so a dropped write fails at the read:
  - **T-A** `review-round-agents-path-input-helper AC-1 inputs verify writes verify.json, the input verify takes by
    hand`. Bench `cq`, `tc`; `answerDir = answerFolder()` with `answerFiles` holding `stage1Of(cq, mixed())` and the
    `fenced` text of `stage1Of(tc, [finding()])`. `cli('inputs', { stage: 'verify', args, answerDir })` exits 0 and
    prints `files` equal to `{ verify: join(answerDir, 'inputs', 'verify.json') }`; the parsed file equals
    `{ args, stage1Files }` with `stage1Files` mapping `cq` and `tc` to their `answerFiles` paths;
    `runOn('verify', files.verify).json` equals `cli('verify', <that hand-built object>).json`.
  - **T-B** `review-round-agents-path-input-helper AC-2 inputs outcomes writes outcomes.json with the votes given or
    {}`. The same folder; `votes` three votes on `cq#F1` and `cq#F2` and `tc#F1` (`keep`, `refute`). With `votes`:
    the parsed file equals `{ args, stage1Files, votes, answerDir }`, and `runOn('outcomes', file).json` equals
    `cli('outcomes', <the hand-built object>).json`. Without `votes`: the file holds `votes: {}`, and the outputs
    are equal the same way.
  - **T-C** `review-round-agents-path-input-helper AC-3 inputs finish writes one check-file input per reviewer that
    accepts the verdict the writer prompt asks for`. `args.changeDir` an absolute folder `tmpFolder(...)`, bench
    `cq`, `tc`, the T-B votes. `inputs` with `stage: 'finish'` exits 0; `files` names `check-file-<cq>`,
    `check-file-<tc>` and `consolidate` and nothing else; each parsed `check-file-<r>.json` equals
    `{ file: <changeDir>/reviews/<r>.md, outcome: <r's entry of cli('outcomes', hand-built).json.outcomes> }`, and
    that job's writer prompt holds `Write your verdict file <file>, overwriting it`. A verdict file written at
    `file` from the outcome (line 1, line 2, heading, `### Findings`, the lines, the sections, as
    `writeVerdictFile` writes it) makes `runOn('check-file', ...)` exit 0; the same file with its `Verdict:` line
    flipped makes it exit 2 with `review file mismatch:`. A second run with `args.verdictDir: 'reviews/resolution'`
    names `<changeDir>/reviews/resolution/<r>.md`. No `*.prompt.md` file is added to the answer folder by `inputs`.
  - **T-D** `review-round-agents-path-input-helper AC-4 inputs finish writes consolidate.json, the input consolidate
    takes by hand`. Bench `cq`, `tc`, `ar`, with `ar`'s answer file holding `not json at all`. The parsed
    `consolidate.json` equals `{ args, outcomes, failed, notes: [] }` from `cli('outcomes', hand-built)`, with `ar`
    in `failed` as `review stage failed: architecture-reviewer review` and no `check-file-architecture-reviewer`
    in `files`; `runOn('consolidate', file).json` equals `cli('consolidate', <that object>).json`, the `text` too.
  - **T-E** `review-round-agents-path-input-helper AC-5 inputs refuses an unknown stage and a bad answerDir, and
    writes nothing`. Cases, each with `cwd` a fresh empty folder and a valid answer folder unless the case breaks
    it: `stage` `'write'`, absent and `7` (`/^review input invalid: stage must be verify, outcomes or finish/`);
    `answerDir` `'answers'`, `''`, absent (`/^review input invalid: answerDir must be an absolute folder/`);
    `stage: 'outcomes'` with `votes: []` (`/^review input invalid: votes must be an object/`). Each exits 3; after
    each, `existsSync(join(answerDir, 'inputs'))` is false and `readdirSync(cwd)` is empty.
  - **T-G** `review-round-agents-path-input-helper AC-7 inputs keeps a reviewer whose answer file is missing, as
    verify and outcomes do, with one warning line`. Bench `cq`, `tc`; the folder holds only `cq.json`
    (`stage1Of(cq, mixed())`); the T-B votes for `cq`. For each of the three stages: exit 0; stderr, split into
    non-empty lines, is exactly one line matching
    `/^review inputs warning: no stage-1 answer file for test-coverage-reviewer \(.*test-coverage-reviewer\.json\)/`;
    each written file, parsed, equals the hand-built input with `stage1Files` naming both answer paths (for
    `finish`, `consolidate.json` equals `{ args, outcomes, failed, notes: [] }` of `cli('outcomes', hand-built)`);
    `runOn` of `verify`, `outcomes` and `consolidate` on the written file equals the same command on the hand-built
    input, `tc` in `failed` as `review stage failed: test-coverage-reviewer review`; `files` of `finish` names no
    `check-file-test-coverage-reviewer`. A refusal, a dropped reviewer or a dropped warning each fail it.
  - **T-F** `review-round-agents-path-input-helper AC-6 text the agents path names the inputs command and its three
    stages` (marks, not sentences, as `helper-conductor-nits AC-3` asks). `SKILL.md` includes
    `review-round.mjs inputs --input <json>`, `stage: "verify"`, `stage: "outcomes"`, `stage: "finish"`,
    `review inputs warning:` and ``run `inputs` as is``, and not `answer file missing`; the line starting `` 2. `node <skill-dir>/scripts/review-round.mjs verify `` includes
    `verify.json`; the line starting `` 3. `node <skill-dir>/scripts/review-round.mjs outcomes `` includes
    `outcomes.json`; `docs/openspec-flow.md`'s line starting `` - the `agents` path runs `` includes
    `` `review-round.mjs inputs` ``.
- **H-3, the texts** (as the sibling leaves them; every string H-4 lists stays).
  - `plugins/core/skills/review-change/SKILL.md`, the `**The `agents` path.**` paragraph (line 94 at the plan base)
    ends with: "`node <skill-dir>/scripts/review-round.mjs inputs --input <json>` with
    `{ stage, args, answerDir, votes? }` writes the round's later inputs from that folder's answer files, under
    `<answerDir>/inputs/`, and prints `{ files: { <name>: <path> } }`: pass each file it names as `--input`, and
    build by hand only `args`, the `stage1` input and the verifiers' votes. When a bench reviewer left no answer
    file, `inputs` still writes the files, keeping that reviewer so `verify` and `outcomes` count it as a failed
    review, and prints one `review inputs warning:` line naming it: redo that reviewer's stage 1 once if you want
    its verdict, else run `inputs` as is."
  - Step 2 (line 97): "with `{ args, stage1Files: { <reviewer>: <its answerFile> } }`" becomes "with the file
    `inputs` writes for `stage: "verify"` (`verify.json`, `{ args, stage1Files: { <reviewer>: <its answerFile> } }`)";
    the rest stays.
  - Step 3 (line 98): the input the sibling leaves (`{ args, stage1Files, votes: { "<reviewer>#<id>": [vote, vote,
    vote] }, answerDir }`) is introduced as "the file `inputs` writes for `stage: "outcomes"` with the votes
    (`outcomes.json`, ...)"; the output string `{ outcomes, failed, verifiersFailed, jobs: [{ reviewer, agentType,
    prompt }] }`, the sibling's `promptFile` words and "never build ... a writer prompt by hand" stay.
  - The sentence after the steps (line 100): "Then check every file and consolidate (Output below)." becomes "Then
    run `inputs` with `stage: "finish"` and the same votes, and check every file and consolidate (Output below)
    with the files it writes: one `check-file-<reviewer>.json` per reviewer with an outcome and `consolidate.json`;
    a note of the round (`Workflow result invalid: ...`, `Workflow lost: ...`) goes into that file's `notes` list."
    The rest of the paragraph stays.
  - The Output bullets (lines 180 and 181): after `with { file, outcome }` add "(on the `agents` path, the
    `check-file-<reviewer>.json` that `inputs` writes)"; after `with { args, outcomes, failed, notes }` add "(on
    the `agents` path, the `consolidate.json` that `inputs` writes)". Both pinned substrings stay whole.
  - `docs/openspec-flow.md` line 406 (`git grep -n answerDir docs/` at the plan base finds this line only): after
    the sibling's "(`promptFile`), never pasted by hand" it adds "; `review-round.mjs inputs` writes the round's later
    inputs (`verify`, `outcomes`, `check-file`, `consolidate`) from those answer files". The words "the stage-1
    answers are files" and "one message per stage" stay.
- **H-4, pins and files checked** (`git grep` at the plan base of `review-round.mjs <sub>`, `answerDir`,
  `stage1Files`, `{ file, outcome }`, `{ args, outcomes, failed, notes }`, `Then check every file`,
  `Inputs are JSON`, `expected one of` and `SUBCOMMANDS` in the test files and docs, outside
  `openspec/changes/archive/`; to be run again after task 1.1, since the sibling adds pins):
  - `review-round.test.mjs` pins in `SKILL.md`: `review round: text review-change names the script, the two paths
    and check-file` (`` `agents` path ``, `subagent_type: devkit-core:<reviewer>`, `one message per stage`,
    `check-file`, each `review-round.mjs <sub>` of `stage1`, `verify`, `outcomes`, `consolidate`);
    `review-writer-prompt AC-1 text the review skill agents path sends the jobs of the outcomes command` (step 3's
    output regex, the words `never`, `writer`, `prompt`, `hand`, and the line holding
    `review-round.mjs check-file --input <json>`); `loop-place-and-evidence-followups AC-7 text SKILL.md names
    answerDir, answerFile and stage1Files ...` (the three words, the `1. **review**:` line, and in
    `docs/openspec-flow.md` the stage-1 answer sentence and `stage-1 answers? (are|as) files`); the sibling's
    `review-writer-prompt-by-file AC-4` test (steps 1 and 3 and the flow line name `promptFile`,
    `Read this file and follow it exactly`, `answerDir`). H-3 keeps every pinned string; none of these tests is
    edited.
  - `plugins/openspec/hooks/validate-type.test.mjs` pins the line `` - OpenSpec repo with a change id: `...` `` of
    `SKILL.md`, which H-3 does not touch. No test pins the usage line `expected one of ...` of `review-round.mjs`,
    so appending `inputs` to `SUBCOMMANDS` breaks no assertion.
  - The other tests the map gives `docs/openspec-flow.md` (`guard.test.mjs`, `refused-commit.test.mjs`,
    `status-line.test.mjs`, `train-head-gate.test.mjs`) and `review-round.mjs` (`devkit-kit.test.mjs`,
    `deliver-check-items.test.mjs`, `deliver-check-merge-mode.test.mjs`, `deliver-check-records.test.mjs`,
    `git-seam.test.mjs`) pin none of the edited words; they run at the evidence gate.
  - `scripts/test-map.json`: no script or test file is added or moved, so it is not edited; `files` maps
    `review-round.mjs`, `SKILL.md` and `docs/openspec-flow.md` as listed above, and `direct` has no entry for any.
  - Other docs: `git grep -n answerDir docs/` finds line 406 only; `docs/compozy-kit.md` names `review-round.mjs`
    for the `devkit-review` loop, which builds its own inputs and is out of scope; neither it nor
    `plugins/compozy/kit/templates/loops/devkit-review/loop.yaml` is edited.
  - The catalog and the CompozyOS agents: no skill description or agent changes, so nothing regenerates.

Every suite run below holds the coordinator's machine slot and runs with `env TMPDIR=/var/tmp/devkit-suite`; proof
files hold extracted lines only (the `tier:`, `selected`, `suite:`, `# pass`/`# fail` and failing assertion lines),
with home paths redacted before the first commit.

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-A (new) | `verify.json` equals the hand-built verify input, and `verify` prints the same on both | the `inputs` and `verify` CLIs, real process | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-B (new) | `outcomes.json` equals the hand-built outcomes input, `votes` given or `{}`, and `outcomes` prints the same on both | the `inputs` and `outcomes` CLIs | same | AC-2 |
| T-C (new) | one `check-file-<r>.json` per reviewer with an outcome, naming the writer prompt's path (`verdictDir` too); `check-file` on it accepts the asked-for file and refuses a flipped verdict | the `inputs` and `check-file` CLIs | same | AC-3 |
| T-D (new) | `consolidate.json` equals the hand-built input, a failed reviewer included, and `consolidate` prints the same text | the `inputs` and `consolidate` CLIs | same | AC-4 |
| T-E (new) | each refusal exits 3 and leaves no `inputs` folder and no file in the cwd | the `inputs` CLI | same | AC-5 |
| T-F (new) | `SKILL.md` and the flow page name `inputs`, its three stages and the warning, and no hand-built fallback | the skill's text, the flow page | same | AC-6 |
| T-G (new) | a missing answer file keeps its reviewer in every written file, the existing commands print the same as on the hand-built input (the reviewer failed), exit 0, one stderr warning line | the `inputs`, `verify`, `outcomes` and `consolidate` CLIs | same | AC-7 |
| The pins of H-4 (existing) | the pinned strings of `SKILL.md` and the flow page stay | the texts | `review-round.test.mjs`, `validate-type.test.mjs` | AC-6 |
| The `stage1` tests `loop-place-and-evidence-followups AC-7 cli stage1 ...` (existing) | `answerFile` stays `<answerDir>/<reviewer>.json` after the `answerFileOf` refactor | the `stage1` CLI | `review-round.test.mjs` | AC-1 |
| Run 1.3, the seven tests on the base | all seven fail (`inputs` is an unknown subcommand; the texts lack it) | the base | real run, `proof/red.txt` | AC-1 to AC-7 (red before the code) |
| Run 1.8, the write dropped | T-A to T-D and T-G fail at the read of the written file; T-E and T-F pass | `inputsCommand`, scratch edit | real run, `proof/mutation-no-write.txt` | AC-1 to AC-4, AC-7 (red when the write is dropped) |
| Run 1.8, the mirror dropped | T-G fails (exit 3 in place of 0); T-A to T-F pass | `inputsCommand`, scratch edit | real run, `proof/mutation-no-mirror.txt` | AC-7 (red when the mirror is dropped) |
| Run 2.1, a scratch round on real agents | each written file, fed to its command, gives that command's normal result; a missing answer file is mirrored with one warning | all five CLIs, real agents | real run, `proof/real-run-inputs.txt` | AC-1 to AC-5, AC-7 |

## 1. The agents path inputs written by the script, under tests (phase 1)

- [ ] 1.1 Conductor: merge `origin/main` once `review-writer-prompt-by-file` has landed (AC-1 to AC-7). Check before the merge: `git fetch origin main` and `git grep -c withPromptFiles origin/main -- plugins/core/skills/review-change/scripts/review-round.mjs` prints at least `1` (else stop and wait for the sibling); after `git merge origin/main`, `grep -c "checkAnswerDir\|withPromptFiles" plugins/core/skills/review-change/scripts/review-round.mjs` prints at least `2`. When the merged code or texts differ from what H-1 and H-3 say of the sibling (a helper's name, a step's words), the same commit edits `proposal.md` and `tasks.md` to match, and the greps of H-4 run again.
- [ ] 1.2 Add `runOn` and T-A to T-G, as H-2 says (AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7). Check: `grep -c "^test('review-round-agents-path-input-helper" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `7`.
- [ ] 1.3 Red run of the seven tests on the merged base, before 1.4 to 1.6 (AC-1 to AC-7). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-round-agents-path-input-helper" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with all seven failing; the extracted lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/red.txt`.
- [ ] 1.4 Add `inputs` to `review-round.mjs` as H-1 says: the two helpers, `inputsCommand`, `SUBCOMMANDS`, `COMMANDS` and the header comment (AC-1, AC-2, AC-3, AC-4, AC-5, AC-7). Check: `git diff --name-only origin/main -- plugins/core/skills/review-change/scripts/` lists `review-round.mjs` and `review-round.test.mjs` only; `grep -c "inputsCommand\|answerFileOf\|verdictFileOf" plugins/core/skills/review-change/scripts/review-round.mjs` prints at least `5`; `git diff --stat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` prints nothing.
- [ ] 1.5 Edit `plugins/core/skills/review-change/SKILL.md` as H-3 says: the `agents` path paragraph, steps 2 and 3, the sentence after them and the two Output bullets, replacing the hand-built JSON of steps 2 and 3 and of the check and the consolidation by the files `inputs` writes, keeping every string H-4 lists as pinned (AC-6). Check: `grep -c 'review-round.mjs inputs --input <json>' plugins/core/skills/review-change/SKILL.md` prints `1`; `grep -c 'review inputs warning:' plugins/core/skills/review-change/SKILL.md` prints `1` and `grep -c 'answer file missing' plugins/core/skills/review-change/SKILL.md` prints `0`; `grep -c "jobs: \[{ reviewer, agentType, prompt }\] }" plugins/core/skills/review-change/SKILL.md` prints `1`; ``grep -cF 'with `{ file, outcome }`' plugins/core/skills/review-change/SKILL.md`` and ``grep -cF 'with `{ args, outcomes, failed, notes }`' plugins/core/skills/review-change/SKILL.md`` each print `1`; `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0.
- [ ] 1.6 Edit line 406 of `docs/openspec-flow.md` as H-3 says, after `git grep -n answerDir docs/` confirms it is still the one docs line on the `agents` path inputs (AC-6). Check: ``grep -c '`review-round.mjs inputs` writes the round' docs/openspec-flow.md`` prints `1`, and `grep -c "the stage-1 answers are files the round reads" docs/openspec-flow.md` prints `1`.
- [ ] 1.7 Green run of the test files that pin the changed files' text and behaviour (AC-1 to AC-7). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs plugins/openspec/hooks/validate-type.test.mjs` exits 0 with no failing test; the extracted lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/green.txt`.
- [ ] 1.8 Conductor: two mutations, the write dropped and the mirror dropped (AC-1, AC-2, AC-3, AC-4, AC-7). Copy `review-round.mjs` to a folder outside the repository under `/var/tmp`. Write dropped: in `inputsCommand` delete the `writeFileSync(...)` call (the `files` paths are still printed); run the command of 1.3: it exits non-zero with T-A, T-B, T-C, T-D and T-G failing at the read of the written file (T-E and T-F pass); copy the saved file back. Mirror dropped: in its place, when `missing` is not empty, throw ``invalid(`answer file missing: ${paths}`)`` before any write; run the command of 1.3: it exits non-zero with T-G failing at its exit-code assertion (T-A to T-F pass); copy the saved file back. Check: the two runs' extracted lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/mutation-no-write.txt` and `openspec/changes/review-round-agents-path-input-helper/proof/mutation-no-mirror.txt`; after the last restore, `cmp` of the saved copy and the file prints nothing and the command of 1.3 exits 0, its lines appended to the same file as the restore check.
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct` green, run with `env TMPDIR=/var/tmp/devkit-suite`, its `tier:`, `selected` and `suite:` lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/phase-1-gate-direct.txt`; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6 and AC-7.

## 2. Real-run proof and the evidence gate (phase 2)

- [ ] 2.1 Conductor: a scratch round on real agents (AC-1 to AC-5, AC-7). In a new folder `/var/tmp/devkit-rapih-<n>/` (outside the repository, removed after the run): copy this change's folder to `<folder>/openspec/changes/review-round-agents-path-input-helper/`; `args` from the worktree (`tree` for `head` and `dirty`), with `change` this change's id, `changeDir` that absolute scratch copy (so no verdict file lands in the repository), `round: 1`, `path: 'agents'`, `range: 'origin/main..HEAD'`, `structural: 'PASS'`, `preamble` the worktree preamble, `bench` `code-quality-reviewer` and `test-coverage-reviewer`; `answerDir` `<folder>/answers`. Run `stage1` with it and send the two reviewer agents their `promptFile`s, so the answer folder holds two answers written by real reviewers. Then, from the worktree: V `inputs` `stage: "verify"`, then `verify --input <files.verify>`, and the `finding-verifier` agents on its jobs (their replies are the `votes`, keyed `<reviewer>#<id>`, `{}` when there is no job); O `inputs` `stage: "outcomes"` with those votes, then `outcomes --input <files.outcomes>`, and the two writer agents on its jobs' `promptFile`s; F `inputs` `stage: "finish"` with the same votes, then `check-file --input` on each `check-file-<reviewer>.json` and `consolidate --input <files.consolidate>`; R a copy of the answer folder with `test-coverage-reviewer.json` removed, `inputs` `stage: "verify"` on it. Check: V, O and F exit 0 and each command fed a written file exits 0 (`check-file` 0 for both verdict files); the `verify` and `outcomes` outputs equal those of the same commands on inputs built by hand from the same answers and votes (`cmp` of the two outputs prints nothing); `consolidate`'s `text` starts with `# Review: review-round-agents-path-input-helper, round 1`; `ls -A <folder>/answers` before and after each `inputs` run shows only `inputs/` and its files added (no `*.prompt.md` from `inputs`); R exits 0 with one stderr line starting `review inputs warning:` that names `test-coverage-reviewer`, and `verify --input` on R's `verify.json` prints `test-coverage-reviewer` in `failed` as `review stage failed: test-coverage-reviewer review`, the same output as on the hand-built input with both answer paths (`cmp` prints nothing). A refusal case: `inputs` with `stage: "write"` on the folder exits 3 and adds no file. The inputs, exit codes, `cmp` results, `ls` lines and the `consolidate` text's first lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/real-run-inputs.txt`, home paths redacted.
- [ ] 2.2 Scope and plan check (AC-5, AC-6). Check: `git diff --name-only origin/main -- plugins/ docs/ scripts/ openspec/specs/` lists exactly `docs/openspec-flow.md`, `plugins/core/skills/review-change/SKILL.md`, `plugins/core/skills/review-change/scripts/review-round.mjs` and `plugins/core/skills/review-change/scripts/review-round.test.mjs`, and `openspec validate review-round-agents-path-input-helper --type change --strict` passes; output saved as `openspec/changes/review-round-agents-path-input-helper/proof/scope.txt`.
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green, run with `env TMPDIR=/var/tmp/devkit-suite` after the last merge of the base, its `selected` and `suite:` lines saved as `openspec/changes/review-round-agents-path-input-helper/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3, AC-4, AC-5, AC-6 and AC-7.
- [ ] 2.4 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/review-round-agents-path-input-helper/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 2.5 h, likely 4 h, pessimistic 6 h (the wait for the sibling excluded; the slot waits, the
scratch round's agents and both gates' runs included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| Merge after the sibling (1.1) | 0.3 | Integration | MEDIUM |
| T-A to T-G and the red run (1.2, 1.3) | 0.9 | Testing | LOW |
| `inputs`, the helpers and the header comment (1.4) | 0.4 | Core | LOW |
| `SKILL.md` (1.5) | 0.3 | Documentation | MEDIUM |
| The flow page (1.6) | 0.1 | Documentation | LOW |
| Green run, mutation and the phase gate (1.7, 1.8, 1.9) | 0.6 | Testing | LOW |
| Scratch round on real agents (2.1) | 1.0 | Testing | MEDIUM |
| Scope check and the evidence gate (2.2, 2.3, 2.4) | 0.5 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The sibling lands with other names or words than its plan states (`checkAnswerDir`, step 3's input) | MEDIUM × LOW | 1.1 checks the merged code and edits `proposal.md` and `tasks.md` in the same commit before any code task |
| The sibling has not landed when this plan is approved | MEDIUM × MEDIUM | 1.1 stops until `withPromptFiles` is on `origin/main`; no code task runs on the unmerged base |
| The `SKILL.md` edit breaks a pinned string (step 3's output regex, `{ file, outcome }`, the sibling's `promptFile` marks) | MEDIUM × LOW | H-3 keeps each string H-4 lists; 1.5's greps read them; 1.7 runs both pinning test files |
| `verdictFileOf` drifts from the path `writerPrompt` names (the copy in `review-round.mjs`) | LOW × HIGH | T-C asserts each check-file path is the one the job's writer prompt names, with and without `verdictDir` |
| `inputs` and the existing commands read a missing answer file differently | LOW × MEDIUM | `inputs` keeps the reviewer's path and lets `verify` and `outcomes` decide, as they do on a hand-built input; T-G compares the outputs on both inputs and 1.8's mirror mutation turns it red |
| A session misses the warning line and ships a round with a failed reviewer unnoticed | LOW × LOW | the reviewer is in `failed` and in the `review.md` table (`failed (review)`), as today; `SKILL.md` names the warning and the redo |
| A refusal writes a file or a folder first | LOW × MEDIUM | every check runs before `mkdirSync`; T-E checks no `inputs` folder and an empty cwd |
| The scratch round's writers cannot write under `/var/tmp` | LOW × MEDIUM | the writer prompt's route line covers a refused `Write`; the sibling's real run already wrote prompt files there |
| The sibling `review-round-outcomes-empty-verbatim` conflicts in `review-round.test.mjs` | MEDIUM × LOW | this change appends its section at the file's end; whichever merges later re-runs 1.7 and the gates on the merged head |

Assumptions: the sibling lands as its approved `tasks.md` H-1 and H-3 state (source:
`openspec/changes/review-writer-prompt-by-file/tasks.md` on its branch); `validateArgs` returns `args` unchanged
(`review-round.workflow.js`, its `return args;`); `node scripts/test-suite.mjs` takes test files together with
`--test-name-pattern` (its usage line); `cli` in `review-round.test.mjs` takes a `cwd` option (line 541); the map's
`files` and `direct` entries are as H-4 states (`scripts/test-map.json` read at the plan base).

## Workflow follow-up

- The pr-verifier writes `evidence.md`: each gate part (1.9, 2.3 and 2.4) is its own `pass` row with its `selected`
  and `suite:` lines; `proof/red.txt` and `proof/mutation-no-write.txt` are rows worded "pass: red ... as the plan
  expects"; the scratch round of 2.1 is a row of its own, its cases V, O, F and R and the refusal named.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins are
  written at the merge; no task bumps them. The train runs the whole suite on real git.
- The retro records the notes point as a follow-up under `## Round 100: follow-ups of
  review-round-agents-path-input-helper`: `consolidate.json` holds `notes: []`, so a round's note (`verifiers
  failed: N`, `Workflow result invalid: ...`, `Workflow lost: ...`) is still added to that file by hand; an
  optional `notes` input of `inputs` would remove that edit.
- After the archive, tick the line `review-round-agents-path-input-helper` in `openspec/roadmaps/train.md`.
