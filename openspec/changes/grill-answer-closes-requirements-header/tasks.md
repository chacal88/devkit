<!-- devkit-stage tasks result=passed attempt=1 commit=ca841bd6f77622159f9e1042b4093452ae3bf07f -->
# Tasks

Change: `grill-answer-closes-requirements-header` · Date: 2026-12-08 · Owner: the devkit owner · PRD / tech spec: n/a ·
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-5) · Requirements: [requirements.md](requirements.md)
attempt 1 · Proposal: [proposal.md](proposal.md) · Spec delta: [specs/compozy-driver/spec.md](specs/compozy-driver/spec.md) ·
Release note: [release.md](release.md) · Plan base: the branch at `ca841bd6` on `main` `39107512`. One phase.

Work only in this change's worktree, on its branch. Edited: `plugins/openspec/hooks/change-loop.mjs` (`recordAnswer`,
a new exported `closeRequirementsHeader`, `changeOptions`, the `record-answer` branch of `runRecord`, `USAGE`),
`plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (new cases, one import line),
`plugins/core/skills/requirements-grill/SKILL.md` (one bullet of step 2b), `docs/openspec-flow.md` (one paragraph).
Not edited: `applyAnswer`, `stateFor`, `headOf`, `parseStageHeader` (`guard.mjs`), `plugins/compozy/kit/` (its
`devkit-change` loop keeps calling `record-answer` without `--close`), `scripts/test-map.json` (task 1.7 checks it),
every other test file, ADR and `openspec/specs/`. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin,
or numbers an ADR: `release.md` carries the release (ADR 0034 decision 2).

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`. In a conducted roadmap run (a run file that records a task) every
test command, the red run included, takes the machine's test slot:
`node plugins/openspec/hooks/roadmap-loop.mjs test-run --change grill-answer-closes-requirements-header --kind gate -- '<command>'`;
outside one, the command runs as written. Before each run check `pgrep -fa "[s]cripts/test-suite.mjs"`: while
another suite runs, start nothing. A machine whose `/tmp` is short of room runs with `env TMPDIR=/var/tmp/ds`
(after `mkdir -p /var/tmp/ds`) and `--concurrency=3`. Record `/proc/loadavg` next to each run. Save each run's
output under `openspec/changes/grill-answer-closes-requirements-header/proof/`, every home path written `$HOME`
and the scratch folder `<scratch>`. End every task with `git status --short`.

| Id | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.3, 1.4, 1.8, 2.2 |
| AC-2 | 1.1, 1.4, 1.8 |
| AC-3 | 1.1, 1.2, 1.3, 1.4, 1.8, 2.2 |
| AC-4 | 1.1, 1.2, 1.3, 1.4, 1.8 |
| AC-5 | 1.5, 1.6, 1.8 |

## The how

**H-1 `closeRequirementsHeader(text, commit)`** (new, exported, pure, next to `recordAnswer` in
`plugins/openspec/hooks/change-loop.mjs`). `const header = parseStageHeader(text)`:
- `!header || header.malformed || header.stage !== 'requirements'` → `throw refusal('requirements.md has no valid requirements stage header')`;
- `header.result === 'passed'` → `return { text, closed: false }` (the same string);
- `header.result !== 'pending'` (`failed`, `not-applicable`) → `throw refusal(\`requirements.md is result=${header.result}, which --close does not close\`)`;
- `pending` → line 1 is the text up to the first `\n` (all of it when there is none); a `\r` ending it is kept;
  it becomes `` `<!-- devkit-stage requirements result=passed attempt=${header.attempt} commit=${commit} -->` ``,
  and the rest of the text (from that `\n` on) is appended unchanged: `return { text: <new>, closed: true }`.
`refusal` is the existing helper (`LoopUsageError`, message ending `: nothing was written or run`, exit 3).

**H-2 `recordAnswer(cwd, id, { gate, answer, question, source, close = false, lang, env, openspec, gh })`.** In
this order: the three existing usage checks; then
`if (close && gate !== 'grill') throw new LoopUsageError('record-answer takes --close only with --gate grill')`;
then `stateFor` (unchanged); then, only with `close`: `file = join(changeFolder(st.action, id), 'requirements.md')`,
read it (`catch` → `throw refusal('requirements.md cannot be read')`), `const done = closeRequirementsHeader(current, headOf(st.action.root))`,
and `if (done.closed) writeFileSync(file, done.text)`. Every refusal happens before `updateRunRecord`, so a refused
call records nothing. Then `updateRunRecord` exactly as today, and the return value
`{ version: 1, change: id, recorded: gate }`, with `closed: done.closed` added only when `close` is set. Without
`close` no line of the function's path changes (the output stays byte-identical, AC-2). The comment above the
function says what `close` does, in one sentence.

**H-3 The command line.** `changeOptions(args, values, flags = [])` passes `flags` to `parseArgs` (which already
reads boolean flags). The `record-answer` branch of `runRecord` calls
`changeOptions(args, ['--gate', '--answer', '--question', '--source'], ['--close'])` and passes
`close: opts.close === true`. In `USAGE` the record-answer part becomes
`record-answer --change <id> --gate <grill|approval|retro> --answer <text> [--question <text>] [--source <text>] [--close] --lang <l>`.
No other subcommand takes the flag: `--close` elsewhere stays `unknown option --close`.

**H-4 The tests** (`plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, one block appended after the last
test, plus `actionOf` added to the existing `./test-fixtures.mjs` import line). Each test's name starts
`grill-answer-closes-requirements-header T<n>`, with a comment above naming its invariant, its layer
(`change-loop.mjs#recordAnswer` through `main`, on the fake git; T5: `closeRequirementsHeader`, pure) and its suite
(this file, in the `slow` list of `scripts/test-map.json`). Helpers already in the file: `planChange`, `head`, `put`,
`commitAll`, `git`, `step`, `viewOf`, `readRec`, `recFile`, `treeOf`, `approvalPlan`, `changeFile`, `main`,
`changeLoopModule`.
- T1 (AC-1): `planChange({ have: ['requirements'], results: { requirements: 'pending' }, attempts: { requirements: 2 } })`;
  the view is `grill`. `record-answer --change feat --gate grill --question 'Who uses it?' --answer 'The admins' --close`
  exits 0 and prints `closed: true`; line 1 of `requirements.md` equals
  `<!-- devkit-stage requirements result=passed attempt=2 commit=<git rev-parse HEAD> -->`; the text after line 1
  equals the text before the call after its line 1; `readRec(root).answers.grill` holds `['Who uses it?', 'The admins']`.
  Then `viewOf(root)` and `actionOf(main(['next', '--change', 'feat', '--lang', 'en'], { cwd: root, env: cleanEnv }).stdout)`
  are both of a kind other than `grill` and a stage other than `requirements`. Red today: `--close` is an unknown option.
- T2 (AC-2): the same pending fixture; `record-answer ... --gate grill --answer a` and then
  `... --answer b --source docs/adr/0001-a.md:3`, both without `--close`, exit 0; `requirements.md` is byte-identical
  to before, and the view is still `grill`. Green before and after the change (a guard, not a red test).
- T3 (AC-3, passed): `planChange({ have: ['requirements', 'decisions'] })`, then `requirements.md` rewritten with its
  passed header and a `### Answered by triage` item without a source (`1. [scope] May it use a cron? → yes`),
  committed, as `upfront AC-6 triage` in `change-loop-compozy-triage.test.mjs` does, so the view is `grill`.
  `record-answer ... --gate grill --answer yes --close` exits 0 and prints `closed: false`; `requirements.md` is
  byte-identical; the answer is in the run record. Red today.
- T4 (AC-3, refusals through the command): four fixtures, each fresh: `results: { requirements: 'failed' }`,
  `results: { requirements: 'not-applicable' }`, `headerless: true` with `have: ['requirements']`, and a
  `requirements.md` whose line 1 is `<!-- devkit-stage requirements result=bogus attempt=1 commit=none -->`. For each:
  `record-answer ... --gate grill --answer x --close` exits 3; `treeOf(root)` is unchanged; `existsSync(recFile(root))`
  is false. Where `viewOf` reads `grill` for the fixture, the message also matches the H-1 reason; where it does
  not (the checker moves past a `not-applicable` stage), the view check's refusal is the expected one and the test
  says so in its assertion label. Red today for the cases whose view is `grill` only through the message.
- T5 (AC-3, pure): `changeLoopModule.closeRequirementsHeader` on: a pending header with attempt 3 and a
  `\r\n` line end (line 1 rewritten, `\r` kept, rest byte-equal); a pending header with no line after it; a passed
  header (`closed: false`, same string); and, each throwing a `LoopUsageError` whose message ends
  `nothing was written or run`: `failed`, `not-applicable`, malformed (`result=bogus`), no header line, and a
  `<!-- devkit-stage proposal result=pending attempt=1 commit=none -->` header. Red today: the export is missing.
- T6 (AC-4): on `approvalPlan()`, `record-answer --gate approval --answer x --close` exits 3 with
  `record-answer takes --close only with --gate grill`, `treeOf` unchanged and no run record; the same for
  `--gate retro`. `main(['teleport', '--lang', 'en'], ...)`'s usage error includes `[--source <text>] [--close]`.
  Red today.

**H-5 Effort and risks.** One phase, about 3 h (optimistic 2, pessimistic 5), of which the selective gates take
about 15 min on the machine. Risk (LOW x MEDIUM): a fixture of T4 reaches the view check before the header check,
so the header reason is never asserted for it; mitigated by T5, which covers every header case on the pure
helper. Risk (LOW x LOW): the new step-2b bullet breaks the slice `upfront AC-5 skill` takes
(`change-loop-compozy-triage.test.mjs`, from `### 2b. Triage first` to `### 2c. A conducted grill`) or the parts
`guard.test.mjs` (`the grill skill holds: ...`) pins; mitigated by keeping every pinned phrase and running both
files at the gate (task 1.8). Assumption: `headOf` reads the change worktree, as `recordMockup` uses it
(`change-loop.mjs:3421`); if a fixture's HEAD cannot be read it writes `commit=none`, which the guard's
`STAGE_HEADER` (`guard.mjs:369`) accepts.

## 1. The grill answer closes its header (one phase, test first)

- [x] 1.1 Write T1 to T6 of H-4 in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (and add `actionOf`
  to its `./test-fixtures.mjs` import). Check: the file parses (`node --check` is not a test run) and
  `git diff origin/main --stat` lists only that file among the code files.
- [x] 1.2 The red run, before any code: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs --test-name-pattern="^grill-answer-closes-requirements-header "`
  through the machine slot. Check: it exits non-zero with T1, T3, T4 (the cases whose view is `grill`), T5 and T6
  failing and T2 passing; the output is `proof/red.txt` with its load line.
- [x] 1.3 Implement H-1, H-2 and H-3 in `plugins/openspec/hooks/change-loop.mjs`. Check: the run of 1.2 exits 0
  (`proof/green.txt`), and the whole file `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` passes,
  its existing `record-answer`, `record steps` and `usage` tests unedited.
- [x] 1.4 The tests that read the record step's command or output pass unedited:
  `node scripts/test-suite.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs plugins/openspec/hooks/change-loop-compozy.test.mjs plugins/openspec/hooks/change-loop-compozy-triage.test.mjs`
  (the kit's `record_grill` checks, which pin the command without `--close`; the grill view). Check: exit 0, saved
  as `proof/neighbours.txt`.
- [x] 1.5 AC-5, the skill. In `plugins/core/skills/requirements-grill/SKILL.md`, step 2b, add one bullet after the
  bullet that starts `- Ask the owner, one at a time,`: when the triage settled every question (no `owner`
  question and none answered without a source) and `requirements.md` holds the request, the assumptions and the
  criteria, the session records the last answer with
  `change-loop.mjs record-answer --change <id> --gate grill --answer <text> --source <path> --close --lang <l>`,
  which sets the header from `result=pending` to `result=passed`; while any question waits for the owner it never
  passes `--close`, and the header passes only after the owner's answer. Keep every phrase the tests pin: the
  `upfront AC-5 skill` test of `change-loop-compozy-triage.test.mjs` (step 2b's slice: `` `helpers`[^.]*`requirements-triage` ``,
  `every question goes to the owner, one at a time`, `the action \`next\` printed`, `` `helper-next` printed, in a roadmap tick ``,
  and no `session-next` or `ask.action`) and the skill parts of `guard.test.mjs` (`### 2b. Triage first`,
  `devkit-core:requirements-triage`, the triage prompt's first line, `### Answered by triage`, the item form,
  step 2b between steps 2 and 3). Check: both files pass
  (`node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-triage.test.mjs plugins/openspec/hooks/guard.test.mjs`)
  and `python3 scripts/check.py` passes.
- [x] 1.6 AC-5, the flow document. In `docs/openspec-flow.md`, paragraph `**Answering a grill.**`, replace the
  sentence on `change-loop.mjs record-answer` with: without `--close` it writes only the run record
  (`<git common dir>/devkit-compozy/<id>.json`), which the Claude Code tick does not read, so it does not answer a
  grill there; with `--close` (`--gate grill` only) it also closes the grill: a `requirements.md` header at
  `result=pending` becomes `result=passed` with the same attempt and the worktree's `HEAD` as its commit, a header
  already passed is kept, and any other header refuses with nothing recorded. A session passes it with the last
  answer once its triage settled every question (`requirements-grill`, step 2b); in a conducted run
  `roadmap-loop.mjs answered` still clears the owner's wait line. Keep the paragraph on one line. No test pins this
  paragraph (searched for `Answering a grill`, `record-answer` and `writes only the run record` in every
  `*.test.mjs` and `scripts/*.py`). Check: `python3 scripts/check.py` passes.
- [x] 1.7 The test map. Check that `scripts/test-map.json` covers every touched file with no edit:
  `plugins/openspec/hooks/change-loop.mjs` (`files` and `direct`), `plugins/core/skills/requirements-grill/SKILL.md`
  and `docs/openspec-flow.md` (`files`), and the test file (selected by itself). No file is added or moved. Check:
  the `selected` lines of 1.8 name `change-loop-compozy-record.test.mjs`, `change-loop-compozy-triage.test.mjs` and
  `guard.test.mjs`, and the run prints no `no entry of scripts/test-map.json covers` reason.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green (AC-1, AC-2, AC-3, AC-4, AC-5); the run's `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-direct.txt`.

## 2. Evidence

- [x] 2.1 `openspec validate grill-answer-closes-requirements-header --type change --strict` passes on the working tree.
- [ ] 2.2 Real-git run of the new tests:
  `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs --test-name-pattern="^grill-answer-closes-requirements-header "`
  (T1 reads the real `HEAD` into the header). Its `selected` and `suite:` lines go to `proof/real-git.txt` and form
  a row of their own in `evidence.md` (AC-1, AC-3).
- [ ] 2.3 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, after the last merge of `origin/main` (AC-1, AC-2, AC-3, AC-4, AC-5); its `selected` lines and `suite:` line are their own `pass` row in `evidence.md`, saved as `proof/gate-own-files.txt`, handed to the pr-verifier.

## Workflow follow-up

- After the merge, the delivery writes the versions and the `CHANGELOG.md` entry from `release.md`, and tags the
  devkit-openspec release (ADR 0019).
