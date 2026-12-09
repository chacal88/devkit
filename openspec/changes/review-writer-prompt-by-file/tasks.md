<!-- devkit-stage tasks result=passed attempt=1 commit=bf5e3931065c05810f901f8e8a93a75a8cb9bf7c -->
# Tasks

Change: `review-writer-prompt-by-file` · Date: 2026-12-09 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/review-round/spec.md](specs/review-round/spec.md),
[release.md](release.md)). Plan base: `bf5e3931`, cut from `origin/main` at `9b2e752c` (train 108). Script:
`devkit-lite` (no `design.md`: the how is H-1 to H-4 below).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How

- **H-1, the code.** In `plugins/core/skills/review-change/scripts/review-round.mjs`:
  - Line 4 imports `mkdirSync` and `writeFileSync` from `node:fs` besides what it imports today.
  - One helper, `checkAnswerDir(answerDir)`, holds the refusal `stage1Command` has today (lines 101 to 103): an
    `answerDir` that is given and is not a non-blank absolute string throws `invalid('answerDir must be an absolute
    folder')`. `stage1Command` calls it where the three lines are now.
  - One helper, `withPromptFiles(jobs, answerDir, stage)`: with `answerDir === undefined` it returns `jobs` as they
    are; otherwise it runs `mkdirSync(answerDir, { recursive: true })`, and for each job writes `job.prompt` with
    `writeFileSync(promptFile, job.prompt)` (no newline added, no other transform) to
    ``promptFile = join(answerDir, `${job.reviewer}.${stage}.prompt.md`)``, and returns `{ ...job, promptFile }`
    (an existing file of the same name is overwritten: a re-run of a stage writes the same job again).
  - `stage1Command` returns `{ jobs: withPromptFiles(<the jobs it builds today>, answerDir, 'stage1') }`: the
    prompt written is the job's final `prompt`, the one with the answer-file line (`answerLine`, line 97).
  - `outcomesCommand({ args, stage1, stage1Files, votes, answerDir })` calls `checkAnswerDir(answerDir)` right
    after `validateArgs`, before `stage1Of` reads any file, and returns
    `jobs: withPromptFiles(writeJobs(a, outcomes), answerDir, 'stage3')`; `outcomes`, `failed` and
    `verifiersFailed` are computed as today. `verifyCommand` does not change.
  - The CLI's header comment (lines 46 to 48) states: `stage1: { args, answerDir? }` gives each job `answerFile`
    (`<answerDir>/<reviewer>.json`), the answer-file line in its prompt, and `promptFile`
    (`<answerDir>/<reviewer>.stage1.prompt.md`), a file the command writes holding the job's `prompt` byte for byte;
    `outcomes: { args, stage1 | stage1Files, votes?, answerDir? }` gives `{ outcomes, failed, verifiersFailed, jobs }`,
    and with `answerDir` each job gains `promptFile` (`<answerDir>/<reviewer>.stage3.prompt.md`), written the same
    way; `answerDir` is an absolute folder, created when missing, and without it neither command writes a file. The
    sentence on `verify` and `outcomes` reading `stage1Files` stays.
  - `review-round.workflow.js`, `writeJobs`, `reviewerPrompt` and `answerLine` stay byte for byte: the test
    `loop-place-and-evidence-followups AC-7 the Workflow script prompts name no answer file` (line 1584) still finds
    no `answerDir` in the Workflow script.
- **H-2, the tests.** In `plugins/core/skills/review-change/scripts/review-round.test.mjs`, line 5 imports
  `existsSync` and `readdirSync` besides what it imports today. A new section
  `// ---- review-writer-prompt-by-file: each job's prompt is a file under answerDir (AC-1 to AC-4) ----` goes right
  after the test `loop-place-and-evidence-followups AC-7 text each of the six reviewer agents names the stage-1 answer
  file` (it ends at line 1611), with five tests, each with its `// Invariant: ... Layer: ... Suite: review-round.`
  comment, built with the file's helpers (`baseArgs`, `bench`, `cq`, `tc`, `stage1Of`, `finding`, `mixed`, `cli`,
  `answerFolder`, `answerFiles`, `ANSWER_LINE`, `readRoot`, `tmpFolder`):
  - **T-A** `review-writer-prompt-by-file AC-1 cli stage1 with answerDir writes each job's prompt to its promptFile,
    byte for byte`. Bench `cq`, `tc`, preamble `PRE`; `answerDir = answerFolder()`, asserted absent first. The run
    exits 0; `jobs.map((j) => j.promptFile)` equals ``[cq, tc].map((n) => join(answerDir, `${n}.stage1.prompt.md`))``;
    for each job, `readFileSync(j.promptFile)` equals `Buffer.from(j.prompt, 'utf8')` (`assert.deepEqual` of the two
    buffers, so a dropped, empty or changed byte fails) and `j.prompt` ends with `ANSWER_LINE(j.answerFile)`.
  - **T-B** `review-writer-prompt-by-file AC-2 cli outcomes with answerDir writes each writer job's prompt to its
    promptFile, byte for byte`. Bench `cq`, `tc`; `answerDir = answerFolder()`; `stage1Files` from
    `answerFiles(answerDir, { [cq]: stage1Of(cq, mixed()), [tc]: stage1Of(tc, [finding()]) })`, `votes: {}`. The
    same input runs once with `answerDir` and once without. With it: exit 0; `promptFile` of each job is
    ``join(answerDir, `${reviewer}.stage3.prompt.md`)``; each file's bytes equal `Buffer.from(j.prompt, 'utf8')`;
    `jobs` with `promptFile` removed deep-equal the other run's `jobs`, and `outcomes`, `failed` and
    `verifiersFailed` deep-equal the other run's.
  - **T-C** `review-writer-prompt-by-file AC-3 without answerDir neither stage1 nor outcomes writes a file or gives a
    promptFile`. A fresh empty folder `cwd = tmpFolder('devkit-review-round-nodir-')`; an answer folder made with
    `answerFiles` holding one answer for `cq`; `readdirSync` of both folders taken before. `cli('stage1', { args },
    { cwd })` and `cli('outcomes', { args, stage1Files, votes: {} }, { cwd })` each exit 0; every job's keys are
    exactly `['reviewer', 'agentType', 'prompt']`; after both runs `readdirSync(cwd)` is empty and the answer
    folder's list is the one taken before. It passes on the base too (a regression guard).
  - **T-D** `review-writer-prompt-by-file AC-3 cli outcomes exits 3 for a relative, empty or non-text answerDir and
    creates nothing`. For each of `'answers'`, `''`, `'   '`, `7`, `null`, with a valid `stage1Files` and `cwd` a
    fresh empty folder: exit 3, stderr matches `/^review input invalid: answerDir must be an absolute folder/`, and
    `existsSync(join(cwd, 'answers'))` is false (the run with `'answers'`) and `readdirSync(cwd)` is empty.
  - **T-E** `review-writer-prompt-by-file AC-4 text the agents path hands each reviewer and writer its promptFile`
    (marks, not sentences, as `helper-conductor-nits AC-3` asks). In `SKILL.md`, the line starting
    `` 1. `node <skill-dir>/scripts/review-round.mjs stage1 `` includes `promptFile` and
    `Read this file and follow it exactly`; the line starting
    `` 3. `node <skill-dir>/scripts/review-round.mjs outcomes `` includes `answerDir`, `promptFile` and
    `Read this file and follow it exactly`; `docs/openspec-flow.md`'s line starting `` - the `agents` path runs ``
    includes `` `promptFile` ``.
- **H-3, the texts.**
  - `plugins/core/skills/review-change/SKILL.md`, the `**The `agents` path.**` paragraph (line 94): "pass it as
    `answerDir`" becomes "pass it as `answerDir` to `stage1` and to `outcomes`; both write each job's prompt there,
    as the file the job names in `promptFile`". Step 1 (line 96): the output becomes
    `{ jobs: [{ reviewer, agentType, prompt, answerFile, promptFile }] }`, and the `Agent` call's prompt is the one
    line `Read this file and follow it exactly: <promptFile>`, never the job's prompt pasted or retyped; the
    sentence on the `answerFile` stays. Step 3 (line 98): the input gains `answerDir` (the round's same folder); the
    output string `{ outcomes, failed, verifiersFailed, jobs: [{ reviewer, agentType, prompt }] }` stays as it is,
    followed by "each job with its `promptFile`"; the `Agent` call's prompt is the line
    `Read this file and follow it exactly: <promptFile>`, and the words "never build a writer prompt by hand" stay,
    with "or paste" added after "build". Step 2 and the re-run sentence (line 100) stay.
  - `docs/openspec-flow.md` line 406: after "(`answerDir`, `answerFile`, `stage1Files`)" it adds ", and each
    reviewer and writer gets its prompt as a file the round writes there (`promptFile`), never pasted by hand". The
    words "the stage-1 answers are files" and "one message per stage" stay.
- **H-4, pins and files checked** (`git grep` at the plan base of `review-change/SKILL.md`, `answerDir`,
  `promptFile`, `one message per stage`, `stage-1 answers are files` and `review-round.mjs outcomes` in the test
  files and docs, outside `openspec/changes/archive/`):
  - `review-round.test.mjs` pins in `SKILL.md`: `review round: text review-change names the script, the two paths
    and check-file` (line 1173: `` `agents` path ``, `subagent_type: devkit-core:<reviewer>`, `one message per
    stage`, each `review-round.mjs <sub>`), `review-writer-prompt AC-1 text the review skill agents path sends the
    jobs of the outcomes command` (line 1256: step 3 holds the regex
    `\{ outcomes, failed, verifiersFailed, jobs: \[\{ reviewer, agentType, prompt \}\] \}` and the words `never`,
    `writer`, `prompt`, `hand`), `loop-place-and-evidence-followups AC-7 text SKILL.md names answerDir, answerFile
    and stage1Files ...` (line 1592: the three words, the `1. **review**:` line, and in `docs/openspec-flow.md` the
    sentence on the stage-1 answer file and the regex `stage-1 answers? (are|as) files`). H-3 keeps every pinned
    string; none of these tests is edited.
  - `plugins/openspec/hooks/validate-type.test.mjs` pins the whole line
    `` - OpenSpec repo with a change id: `...` `` of `SKILL.md`, which H-3 does not touch.
  - The other tests the map gives `docs/openspec-flow.md` (`guard.test.mjs`, `refused-commit.test.mjs`,
    `status-line.test.mjs`, `train-head-gate.test.mjs`) pin none of line 406's words; they run at the gates.
  - `scripts/test-map.json`: no script or test file is added or moved. `files` maps `review-round.mjs` to
    `review-round.test.mjs`, `devkit-kit.test.mjs`, `deliver-check-items.test.mjs`,
    `deliver-check-merge-mode.test.mjs`, `deliver-check-records.test.mjs` and `git-seam.test.mjs`; `SKILL.md` to
    `review-round.test.mjs` and `validate-type.test.mjs`; `docs/openspec-flow.md` to `review-round.test.mjs` and the
    four hooks tests above. `direct` has no entry for any of the three, so the map is not edited.
  - `plugins/compozy/kit/templates/loops/devkit-review/loop.yaml` runs `devkit-kit review-round stage1` and
    `outcomes` without `answerDir` and writes its own `prompts/` files, so its runs are unchanged; it is not edited.
  - The workflow-path row `review stage failed: <r> write` of `SKILL.md` (line 86) runs stage 3 from the Workflow
    result's `outcomes` entry, not from `review-round.mjs outcomes`; it is out of scope (requirements.md, the
    other hand-built inputs) and not edited.
  - The catalog (`scripts/gen-catalog.py` reads each skill's frontmatter) and the CompozyOS agents: no description
    or agent changes, so nothing regenerates.

Every suite run below holds the coordinator's machine slot and runs with `env TMPDIR=/var/tmp/devkit-suite`; proof
files hold extracted lines only (the `tier:`, `selected`, `suite:`, `# pass`/`# fail` and failing assertion lines),
with home paths redacted before the first commit.

## Tests

| Test or run | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| T-A (new) | each stage-1 job's `promptFile` exists and its bytes equal the printed `prompt`, answer-file line included | the `stage1` CLI, real process | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1 |
| T-B (new) | each writer job's `promptFile` bytes equal the printed `prompt`; the rest of the output equals the run without `answerDir` | the `outcomes` CLI, real process | same | AC-2 |
| T-C (new) | no `answerDir`: no file written, no `promptFile` key, on both commands | both CLIs | same | AC-3 |
| T-D (new) | a relative, empty or non-text `answerDir` on `outcomes` exits 3 and creates nothing | the `outcomes` CLI | same | AC-3 |
| T-E (new) | `SKILL.md` steps 1 and 3 and the flow page name `promptFile` and the read-and-follow line | the skill's text, the flow page | same | AC-4 |
| The pins of H-4 (existing, lines 1173, 1256, 1592; `validate-type.test.mjs`) | the pinned strings of `SKILL.md` and the flow page stay | the texts | `review-round.test.mjs`, `validate-type.test.mjs` | AC-4 |
| `loop-place-and-evidence-followups AC-7 cli stage1 ...` (existing, lines 1510 to 1539) | `answerFile`, the answer line, the keys without `answerDir` and the `stage1` refusal stay | the `stage1` CLI | `review-round.test.mjs` | AC-1, AC-3 |
| Run 1.2, the five tests on the base | T-A, T-B, T-D and T-E fail, T-C passes | the base | real run, `proof/red.txt` | AC-1 to AC-4 (red before the code) |
| Run 1.7, the write dropped | T-A and T-B fail at the bytes assertion | `withPromptFiles`, scratch edit | real run, `proof/mutation-no-write.txt` | AC-1, AC-2 (red when the write is dropped) |
| Run 2.1, the real CLI on five cases | the files equal the printed prompts; no file without `answerDir`; the relative one refused | both CLIs, real process | real run, `proof/real-run-prompt-files.txt` | AC-1, AC-2, AC-3 |

## 1. Each job's prompt is a file, under tests (phase 1)

- [x] 1.1 Add T-A to T-E and the two imports as H-2 says (AC-1, AC-2, AC-3, AC-4). Check: `grep -c "^test('review-writer-prompt-by-file" plugins/core/skills/review-change/scripts/review-round.test.mjs` prints `5`.
- [x] 1.2 Red run of the five tests on the base code and texts, before 1.3 to 1.5 (AC-1, AC-2, AC-3, AC-4). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --test-name-pattern="^review-writer-prompt-by-file" plugins/core/skills/review-change/scripts/review-round.test.mjs` exits non-zero with T-A, T-B, T-D and T-E failing and T-C passing; the extracted lines saved as `openspec/changes/review-writer-prompt-by-file/proof/red.txt`.
- [x] 1.3 Write the prompt files in `stage1Command` and `outcomesCommand` and update the header comment, as H-1 says (AC-1, AC-2, AC-3). Check: `git diff --name-only origin/main -- plugins/core/skills/review-change/scripts/` lists `review-round.mjs` and `review-round.test.mjs` only; `grep -c "stage1.prompt.md\|stage3.prompt.md\|promptFile" plugins/core/skills/review-change/scripts/review-round.mjs` prints at least `3` (the helper and the header comment); `git diff --stat origin/main -- plugins/core/skills/review-change/scripts/review-round.workflow.js` prints nothing.
- [x] 1.4 Edit `plugins/core/skills/review-change/SKILL.md` as H-3 says: the `agents` path paragraph, step 1 and step 3, keeping every string H-4 lists as pinned (AC-4). Check: `grep -c "Read this file and follow it exactly: <promptFile>" plugins/core/skills/review-change/SKILL.md` prints `2`; `grep -c "jobs: \[{ reviewer, agentType, prompt }\] }" plugins/core/skills/review-change/SKILL.md` prints `1`; `python3 scripts/gen-catalog.py --check` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exit 0.
- [x] 1.5 Edit line 406 of `docs/openspec-flow.md` as H-3 says (AC-4). Check: ``grep -c '(`promptFile`)' docs/openspec-flow.md`` prints `1`, and `grep -c "the stage-1 answers are files the round reads" docs/openspec-flow.md` prints `1`.
- [x] 1.6 Green run of the test files that pin the changed files' text and behaviour (AC-1, AC-2, AC-3, AC-4). Check: `env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs plugins/openspec/hooks/validate-type.test.mjs` exits 0 with no failing test; the extracted lines saved as `openspec/changes/review-writer-prompt-by-file/proof/green.txt`.
- [x] 1.7 Conductor: the write-dropped mutation (AC-1, AC-2). Copy `review-round.mjs` to a folder outside the repository under `/var/tmp`; in `withPromptFiles` delete the `writeFileSync(...)` call (the `promptFile` is still printed); run the command of 1.2: it exits non-zero with T-A and T-B failing at the bytes assertion (T-C, T-D and T-E pass); copy the saved file back. Check: the run's extracted lines saved as `openspec/changes/review-writer-prompt-by-file/proof/mutation-no-write.txt`; after the restore, `cmp` of the saved copy and the file prints nothing and the command of 1.2 exits 0, its lines appended to the same file as the restore check.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct` green, run with `env TMPDIR=/var/tmp/devkit-suite`, its `tier:`, `selected` and `suite:` lines saved as `openspec/changes/review-writer-prompt-by-file/proof/phase-1-gate-direct.txt`; covers AC-1, AC-2, AC-3 and AC-4.

## 2. Real-run proof and the evidence gate (phase 2)

- [x] 2.1 Conductor: real run of `node plugins/core/skills/review-change/scripts/review-round.mjs <stage1|outcomes> --input <json>` from the worktree, inputs and answer folders under a new folder `/var/tmp/devkit-rwpf-<n>/` (outside the repository, removed after the run), with args `{ change: 'demo', changeDir: 'openspec/changes/demo', round: 1, path: 'agents', range: 'origin/main..HEAD', structural: 'PASS', preamble: 'PRE', bench: [code-quality-reviewer, test-coverage-reviewer], head: <40-char sha>, dirty: [] }` and, for `outcomes`, a `stage1Files` map to two stage-1 answers at that head (one with a `blocking` and a `nit` finding, one with an `important` finding) and `votes: {}` (AC-1, AC-2, AC-3). Five cases: S1 `stage1` with `answerDir` `<folder>/answers` (absent before the run); S0 `stage1` without `answerDir`; O1 `outcomes` with the same `answerDir`; O0 `outcomes` without it; OR `outcomes` with `answerDir: "answers"`, run with the cwd an empty folder. Check: S1, S0, O1 and O0 exit 0 and OR exits 3 with `review input invalid: answerDir must be an absolute folder`; for S1 and O1, each job's `prompt` extracted with `node -e` to a file and `cmp` against its `promptFile` prints nothing, for each of the two reviewers; S0's and O0's jobs hold no `promptFile`, and `ls -A` of the answer folder and of the cwd before and after S0, O0 and OR shows no new file; the inputs, the exit codes, the `cmp` results and the `ls` lines saved as `openspec/changes/review-writer-prompt-by-file/proof/real-run-prompt-files.txt`.
- [x] 2.2 Scope and plan check (AC-3, AC-4). Check: `git diff --name-only origin/main -- plugins/ docs/ scripts/ openspec/specs/` lists exactly `docs/openspec-flow.md`, `plugins/core/skills/review-change/SKILL.md`, `plugins/core/skills/review-change/scripts/review-round.mjs` and `plugins/core/skills/review-change/scripts/review-round.test.mjs`, and `openspec validate review-writer-prompt-by-file --type change --strict` passes; output saved as `openspec/changes/review-writer-prompt-by-file/proof/scope.txt`.
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files` green, run with `env TMPDIR=/var/tmp/devkit-suite` after the last merge of the base, its `selected` and `suite:` lines saved as `openspec/changes/review-writer-prompt-by-file/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3 and AC-4.
- [ ] 2.4 Gate: `python3 scripts/check.py` clean after the last merge of the base, its exit line saved as `openspec/changes/review-writer-prompt-by-file/proof/evidence-check.txt`.

## Estimate and risks

Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (the slot waits and both gates' runs included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| T-A to T-E and the red run (1.1, 1.2) | 0.5 | Testing | LOW |
| The two commands, the helpers and the header comment (1.3) | 0.3 | Core | LOW |
| `SKILL.md` and the flow page (1.4, 1.5) | 0.3 | Documentation | MEDIUM |
| Green run, mutation and the phase gate (1.6, 1.7, 1.8) | 0.5 | Testing | LOW |
| Real run of both commands (2.1) | 0.4 | Testing | LOW |
| Scope check and the evidence gate (2.2, 2.3, 2.4) | 0.5 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| The `SKILL.md` edit breaks a pinned string (the step-3 output regex, `subagent_type: devkit-core:<reviewer>`, `one message per stage`) | MEDIUM × LOW | H-3 keeps each string H-4 lists; 1.4's grep reads the step-3 string; 1.6 runs both pinning test files |
| The file differs from the printed prompt (an encoding, a newline added) | LOW × HIGH | `writeFileSync` of the string as it is; T-A and T-B compare bytes; 2.1 compares with `cmp` |
| The refusal on `outcomes` comes after a file is read or a folder made | LOW × MEDIUM | `checkAnswerDir` runs right after `validateArgs`; T-D checks the cwd stays empty |
| The sibling `review-round-outcomes-empty-verbatim` merges first and conflicts in `review-round.test.mjs` | MEDIUM × LOW | the two changes add tests at different places (its tests after line 1868, these after line 1611); the base merge runs 1.6 and the evidence gate again on the merged head |
| A session on the `agents` path reads the step text but an agent cannot read a path outside its worktree | LOW × MEDIUM | the answer folder is already read by the stage-1 reviewers' `Write` and by `stage1Files`; the reviewer agents have the `Read` tool (`plugins/core/agents/*-reviewer.md`, `tools:`); 2.1's paths are under `/var/tmp`, as a round's are |

Assumptions: `node scripts/test-suite.mjs` takes test files together with `--test-name-pattern` (its usage line);
`cli` in `review-round.test.mjs` takes a `cwd` option (line 541); the map's `files` and `direct` entries are as H-4
states (`scripts/test-map.json` read at the plan base); the reviewer agents keep the `Read` tool.

## Workflow follow-up

- The pr-verifier writes `evidence.md`: each gate part (1.8, 2.3 and 2.4) is its own `pass` row with its `selected`
  and `suite:` lines; `proof/red.txt` and `proof/mutation-no-write.txt` are rows worded "pass: red ... as the plan
  expects"; the real run of 2.1 is a row of its own, its five cases named.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins are
  written at the merge; no task bumps them. The train runs the whole suite on real git.
- After the archive, tick the line `review-writer-prompt-by-file` in `openspec/roadmaps/train.md`.
