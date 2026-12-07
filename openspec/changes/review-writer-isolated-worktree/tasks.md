<!-- devkit-stage tasks result=passed attempt=1 commit=5a03b62ec4ecb08490543c3675b1536dc015cb0a -->
# Tasks

Change: `review-writer-isolated-worktree` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [specs/review-round/spec.md](specs/review-round/spec.md),
[release.md](release.md)). Plan base: `5a03b62e`, cut from `origin/main` at `1faf5682` (train 80). Script:
`devkit-lite` (no `design.md`: the how is H-1 to H-4 below).

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

## How (H-1 to H-4)

- **H-1, the one place.** The stage-3 writer prompt is built once, by `writerPrompt` in
  `plugins/core/skills/review-change/scripts/review-round.workflow.js` (about line 372), inside the section
  between the `// ---- rules: begin` and `// ---- rules: end` markers. `review-round.mjs` loads that section
  (`loadRules`) and re-exports `writerPrompt` and `writeJobs`. Its callers, none of which changes:
  `writeJobs` (same file, about line 214), which the Workflow script's write stage (about line 471) and
  `outcomesCommand` of `review-round.mjs` (its `jobs`, about line 159) both call; the CompozyOS
  `devkit-review` loop (`.compozy/loops/devkit-review/loop.yaml` and its template
  `plugins/compozy/kit/templates/loops/devkit-review/loop.yaml`), which writes each job's prompt to a file
  from `.compozy/bin/devkit-kit review-round outcomes`, and that binary resolves `review-round.mjs` in
  devkit-core, never a copy. So one edit of `writerPrompt` reaches the `workflow` path, the `agents` path
  and the CompozyOS driver.
- **H-2, the line.** `writerPrompt` names the path once, as a local (`file = args.changeDir + '/' +
  (args.verdictDir || 'reviews') + '/' + outcome.reviewer + '.md'`), uses it in the existing `Write your
  verdict file ...` line unchanged, and adds right after that line this one line, ending in `\n`, with
  `<file>` the same path:

  `If the Write tool refuses that path, write the same file, with the same content, through the Bash tool: one quoted heredoc to that same path, cat > <file> <<'DEVKIT_VERDICT_EOF', then the file's lines, then DEVKIT_VERDICT_EOF alone on its line; never write it to another folder.`

  The JavaScript string holds single quotes, so it is written as a double-quoted string or with escaped
  quotes; the text above is the contract, and the tests compare it byte for byte. The path is written
  unquoted on purpose: the guard (`bashWrites` in `plugins/openspec/hooks/guard.mjs`) skips a redirection
  target in quotes ("A target built from a variable or a quoted string can't be resolved ... skip it"),
  and an unquoted one is judged by the same writer rule as an edit tool's write, so a reviewer can write
  its own `reviews/<reviewer>.md` this way and nothing else. The quoted delimiter keeps `$` and backticks of
  the findings literal, and `withoutHeredocs` drops the body, so no finding line is read as a command. The
  line names neither `Verdict:` nor `Commit:`, starts with neither `line 2:` nor `- [` (the test
  responder's patterns), and holds none of the words the script test refuses (`import `, `require(`,
  `process.`, `fs.`).
- **H-3, what does not change.** The prompt's other lines (the stage line, `Write your verdict file`, the
  `line 1:` and `line 2:` instructions, the heading, `### Findings`, the lines, the sections, `### Summary`
  and the summary line, the `End your reply` line) keep their text and order; `check-file`,
  `WRITE_SCHEMA`, the writer's JSON reply and the stage-1 `answerLine` of `review-round.mjs` do not change.
  A writer that writes no file at the path still fails as today: `check-file` gives `review file
  mismatch:` and stage 3 runs again once (the table of `SKILL.md` step 4).
- **H-4, files checked and left as they are.** `plugins/core/skills/review-change/SKILL.md`: the session
  never builds a writer prompt by hand (step 3 of the `agents` path sends each job's prompt as given), its
  line 119 states only what the prompt leaves out and the summary line it asks for, and line 178 ("Each
  reviewer writes its own verdict ... by its own agent type") stays true; no sentence becomes false, so it
  is not edited. `openspec/specs/review-round/spec.md`: changed only through this change's delta (an ADDED
  requirement); its scenario "The prompt names no second header line" still holds. `scripts/test-map.json`:
  no script or test is added or moved; `files` of `review-round.workflow.js` already lists
  `review-round.test.mjs` (with `deliver-check-items.test.mjs`, `deliver-check-merge-mode.test.mjs` and
  `git-seam.test.mjs`), and it has no `direct` entry, so it is not edited. The reviewer agents
  (`plugins/core/agents/*-reviewer.md`, all with `Bash` in `tools`) and their CompozyOS copies are not
  edited, so `scripts/gen-catalog.py` and `gen-agents.mjs` have nothing to regenerate (AC-5).

## Tests

The grep of the test files for `writerPrompt(`, `phase === 'write'`, the `jobs` of `outcomes`, `Write your
verdict file`, `overwriting it` and `write nothing else` finds only
`plugins/core/skills/review-change/scripts/review-round.test.mjs`; no other test file (the CompozyOS kit's
`devkit-kit.test.mjs` and `loop-templates.test.mjs` included) asserts the writer prompt's text. Each test of
that file that reads a writer prompt is a row below; none asserts a line count or the line after the path,
so each stays unchanged and green.

| Test (in `plugins/core/skills/review-change/scripts/review-round.test.mjs`) | Invariant | Layer | Suite | AC |
| --- | --- | --- | --- | --- |
| `review-writer-isolated-worktree AC-1 AC-3 the writer prompt gives the heredoc route right after the verdict path, for every outcome` (new, beside the `review-writer-prompt AC-6` tests) | for an `approved`, a `rejected` and a `declined` outcome (the `security-reviewer` declined fixture, as line 138 builds it), and for `verdictDir: 'reviews/resolution'`, the line after the `Write your verdict file <file>, ...` line equals the H-2 line for that `<file>`, appears once, and names neither `Verdict:` nor `Commit:`; with that line taken out, the prompt of the fixed outcome `outcomeOf(baseArgs(), validateStage1(cq, stage1Of(cq, [finding({ severity: 'nit' })]), SHA), {})` equals a constant held in the test (the prompt before this change, built once from the plan base and pasted as a literal), and a file written from it by `writeVerdictFile` passes `cli('check-file', ...)` with exit 0 | the rules' `writerPrompt`, `outcomeOf` and the `check-file` subcommand, loaded through `review-round.mjs` | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-1, AC-3, AC-4 |
| `review-writer-isolated-worktree AC-2 the workflow write stage and the outcomes jobs carry the same heredoc route, with and without a preamble` (new) | with `preamble: ''` and `preamble: 'PRE'`, a two-reviewer bench (`cq`, `tc`) run through `harness` (the `workflow` path) and through `cli('outcomes', ...)` with `path: 'agents'`: every write call and every job holds the H-2 line for its own reviewer's path right after its verdict path line, the two paths' route lines are equal reviewer by reviewer, and with `PRE` every prompt starts with `PRE\n\n` | the Workflow script under the test harness and the `outcomes` CLI of `review-round.mjs` | `review-round.test.mjs`, run by `node scripts/test-suite.mjs` | AC-2, AC-4 |
| `review round: every prompt starts with the worktree preamble and stage 1 says to write no file` (existing, line 192) | a preamble leads the writer prompt | `writerPrompt` | same | AC-2 |
| `review round: writerPrompt holds every line verbatim and the commit line` and `review round: writerPrompt names the verdict the round computed on line 1` (existing, lines 226 and 236) | the lines, the `Commit:` line and line 1 are unchanged | `writerPrompt` | same | AC-3 |
| `delivery-models P15 review round: the writer is told reviews/resolution/<reviewer>.md with a verdictDir, and reviews/<reviewer>.md without one` (existing, line 247) | the route line repeats the same path, so the plain path is still not named in a resolution round | `writerPrompt` | same | AC-1, AC-3 |
| `review round: the script holds no module loading, clock, randomness, process or fs use, and a literal meta` (existing, line 292) | the new text holds no refused token | the script's source | same | AC-3 |
| `review round: workflow writes one prompt per reviewer with its own agent type, the lines and the commit (AC-3)` (existing, line 402) | the write calls keep their lines and line 1 | the Workflow script under the harness | same | AC-3 |
| `review-writer-prompt AC-6 the writer prompt names Verdict only on line 1 and Commit only on line 2` and `... a file written from the writer prompt has one of each line and passes check-file` (existing, about lines 924 and 932) | the route line adds no `Verdict:` or `Commit:` | `writerPrompt`, `check-file` | same | AC-3 |
| `review-writer-prompt AC-1 cli outcomes gives one writer job per outcome, in order, equal to the workflow write calls`, `... the other keys of cli outcomes keep their shape`, `... writeJobs maps outcomes to jobs and gives none for none` (existing, lines 983, 1006, 1013) | the jobs equal `writerPrompt` and the workflow calls | `outcomes`, `writeJobs` | same | AC-2 |
| `jira-entry-followups AC-1` and `AC-2` (existing, lines 1253 and 1274) | line 2 of the prompt on both paths | `writerPrompt`, the harness | same | AC-3 |
| `coordinator-loop-fixes AC-7 T43 ...` (existing, line 1350) | the round count in the prompt | `writerPrompt` | same | AC-3 |
| `review-writer-text AC-1` to `AC-5` and `review-owner-rounds with review-writer-text: ...` (existing, lines 1664 to 1771) | the lines whole, the sections verbatim, the summary last, both paths | `writerPrompt`, the harness, `outcomes` | same | AC-3 |

## 1. The writer prompt's heredoc route (one phase; its gate is the evidence gate)

- [x] 1.1 Write the two new tests of the table above in
  `plugins/core/skills/review-change/scripts/review-round.test.mjs`, each test name starting
  `review-writer-isolated-worktree` and carrying the `// Invariant: ... Layer: ... Suite: ...` comment of the
  table's row; before writing the AC-3 constant, build the prompt of the fixed outcome at the plan base and
  paste it as a literal (AC-1, AC-2, AC-3, AC-4). This red run is expected to fail and is no gate. Check:
  `node scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs`, output saved
  as `openspec/changes/review-writer-isolated-worktree/proof/red.txt`, fails exactly the two new tests (the
  route line is missing on both paths) and passes every other test of the file.
- [x] 1.2 Add the H-2 line to `writerPrompt` in `plugins/core/skills/review-change/scripts/review-round.workflow.js`,
  inside the rules section, with the path held once as a local (AC-1, AC-2, AC-3). Check: `node
  scripts/test-suite.mjs plugins/core/skills/review-change/scripts/review-round.test.mjs`, output saved as
  `openspec/changes/review-writer-isolated-worktree/proof/green.txt`, passes every test of the file, the
  two new ones and every existing row of the table included.
- [x] 1.3 Scope check (H-3, H-4; AC-5). Check: `git diff --name-only origin/main` and `git status --short`
  list no file outside `plugins/core/skills/review-change/scripts/review-round.workflow.js`,
  `plugins/core/skills/review-change/scripts/review-round.test.mjs` and
  `openspec/changes/review-writer-isolated-worktree/` (a file a later merge of `origin/main` brought is
  read from that merge, not from this change); `git diff origin/main --
  plugins/core/skills/review-change/scripts/review-round.workflow.js` changes only `writerPrompt`.
- [x] 1.4 Conductor: real run of the `agents` path from a session isolated in another worktree, on the
  worktree's own `node plugins/core/skills/review-change/scripts/review-round.mjs outcomes`, with fixture
  `args`, stage-1 answers and votes for a two-reviewer bench (`code-quality-reviewer` approved,
  `test-coverage-reviewer` rejected), each job sent with the Agent tool to its `agentType` unchanged. Two
  cases, each with its own `changeDir` holding a scratch change folder made for the run: case A, the target
  in a scratch worktree of the clone outside the session's own worktree (`git worktree add --detach
  <path> HEAD`, the condition of the incident), with `preamble: ''`; case B, the target inside the
  session's own worktree, with a non-empty preamble. Before creating them, check the session can remove
  them, and remove them after the run. For each case and writer, record the tool the writer used (Write, or
  Bash with the heredoc), the `check-file` exit code at the named path, and that `git status --short` of
  the session's own worktree shows no verdict file outside the named path (AC-1, AC-2, AC-3). Check:
  `openspec/changes/review-writer-isolated-worktree/proof/real-run.md` holds the four rows, each with exit 0
  from `check-file`, before the first review round; a case whose host did not refuse the Write tool says
  so in its row.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && python3 scripts/gen-catalog.py --check && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green, output saved as `openspec/changes/review-writer-isolated-worktree/proof/evidence-gate-own-files.txt`; covers AC-1, AC-2, AC-3, AC-4 and AC-5.

## Estimate and risks

Estimate: optimistic 1.5 h, likely 2.5 h, pessimistic 4 h (the real run and the gate's runs on the Avell
included).

| Deliverable | Hours | Type | Risk |
| --- | --- | --- | --- |
| The two tests, red first, with the AC-3 constant (1.1) | 0.75 | Testing | LOW |
| The H-2 line in `writerPrompt` (1.2) | 0.25 | Core | LOW |
| Scope check (1.3) | 0.1 | Testing | LOW |
| Real run, two cases (1.4) | 1 | Integration | MEDIUM |
| Gate runs and proof files (1.5) | 0.4 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
| --- | --- | --- |
| A finding or section line equals `DEVKIT_VERDICT_EOF` and ends the heredoc early | LOW × MEDIUM | the delimiter is a name no finding format produces; a cut file fails `check-file` (`review file mismatch:`) and stage 3 runs again once, as today (H-3) |
| A `changeDir` with a space breaks the unquoted redirection | LOW × LOW | change ids are kebab-case and the worktrees live under `.claude/worktrees/`; a broken write fails `check-file` as above; quoting the path would hide it from the guard (H-2), which is worse |
| `args.changeDir` is relative, so the heredoc lands under the writer's working folder | LOW × MEDIUM | the route says "that same path", the one the Write line names; `check-file` reads the file at that path and fails otherwise; the caller's `changeDir` is outside this change (requirements' out of scope), and 1.4 runs with the absolute paths the skill passes |
| The host does not refuse the Write tool in case A of the real run | MEDIUM × LOW | the row records which tool wrote the file; the route is a prompt line both paths carry byte for byte (AC-2 test), and `push-after-refused-commit`'s review shows the Bash route writing at the named path (its `review.md`) |
| The base moves after `5a03b62e` | MEDIUM × LOW | the local `origin/main` (`ea12f76e`, train-head-selection-nits) touches none of this change's files; a later merge that touches `review-round.workflow.js`, `review-round.test.mjs` or `scripts/test-map.json` runs 1.5 again on the merged head |

Assumptions: the reviewer agents have `Bash` (`plugins/core/agents/*-reviewer.md`, `tools: Read, Glob, Grep,
Bash, Write`); the guard judges an unquoted redirection target by `writerViolation` and `writeViolation`, as it
judges an edit tool's write (`judgeTarget` in `plugins/openspec/hooks/guard.mjs`), so the change needs no
guard edit; the skill passes an absolute `changeDir` (as the writers of `push-after-refused-commit` were
refused for the change worktree's absolute path); the test map needs no edit (`scripts/test-map.json`, read
at the plan base).

## Workflow follow-up

- Merge `origin/main` (now `ea12f76e` on the local ref) before the owner's plan approval; it touches none of
  this change's files. A later merge that touches one runs 1.5 again on the merged head.
- The pr-verifier writes `evidence.md`: the selective gate part (`--own-files`) is its own `pass` row with its
  `selected` lines and `suite:` line; the real run of 1.4 is in `proof/real-run.md` before the first review
  round.
- The delivery reads `release.md` (`devkit-core: patch`): the version, the `CHANGELOG.md` entry and the pins
  are written at the merge; no task bumps them. The train runs the whole suite on real git.
