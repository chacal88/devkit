<!-- devkit-stage tasks result=passed attempt=2 commit=330bb1cb1c627a6ba7b22bb1bf14ad9662a47677 -->
# Tasks

Change: `commit-message-from-diff` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `release.md`). Plan base:
`330bb1c`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-7).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Not edited: `## Attribution`, `## Escalate`, `## Method` steps 1, 2, 4, 5 and 6,
the lead sentence and the last (attribution) bullet of step 3 of `plugins/core/agents/commit-and-pr.md`;
the skill's frontmatter and its other sections; `plugins/openspec/skills/ship-change/SKILL.md`;
`plugins/openspec/hooks/change-loop.mjs`; `CLAUDE.md`; every existing test. No task bumps a version,
edits a `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034).
The generated copies are written only by their generators (H-6), never edited or merged by hand. Run
every test file through `node scripts/test-suite.mjs`, never bare `node --test`; on the Avell prefix
every test command with `TMPDIR=/var/tmp`. Run each gate as a background command of the tool (never
with a shell `&`), with no other suite running on the machine, and save its output, as printed, under
`openspec/changes/commit-message-from-diff/proof/`. No whole-suite run. Leave no scratch file in the
tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `body-from-staged-diff` | 1.2, 1.3, 1.7, 2.2, 2.4 |
| AC-2 | `evidence-only-claims-no-product` | 1.2, 1.3, 1.7, 2.2, 2.4 |
| AC-3 | `caller-body-kept` | 1.2, 1.3, 1.7, 2.2, 2.4 |
| AC-4 | `agent-states-the-rules` | 1.2, 1.3, 1.7, 1.8, 1.9 |
| AC-5 | `skill-states-the-rule` | 1.2, 1.4, 1.5, 1.7, 1.8, 1.9 |
| AC-6 | `copies-in-sync` | 1.6, 1.9, 2.3, 2.4 |

## The how

**H-1 The base merge.** The sibling change `commit-trailer-block` edits the last bullet of step 3 of
`## Method`, the confirmation after the commit, `## Attribution`, one bullet of `## Escalate`, the
skill's "Attribution trailers" bullet of `## Rules for both`, the same generated copies and
`plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`. It lands on `origin/main` first. The
merge takes the base's side of every generated copy (`plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`,
`.compozy/agents/commit-and-pr/AGENT.md`, `.compozy/kit-manifest.json`) and H-6 regenerates them. After
the merge, re-read `## Receives`, step 3, `## Never`, the skill and the test file's commit-attribution
section: when a sentence this plan quotes as an anchor moved (the Receives summary bullet, the Title or
Body bullet of step 3, the `## Rules for both` and `## Instructions for AI assistants` headings, the
`3. **Commit**` and `4. ` step starts), or the base added the skill's `files` key to
`scripts/test-map.json`, the merge commit corrects `proposal.md` and `tasks.md` (and the spec delta when a
rule moved) in the same commit. Run by name the test files the base changed since the plan base
(`git diff 330bb1c..origin/main --stat -- '*.test.mjs'`); a failing one is a plan revision, not a task
note.

**H-2 The agent text** (`plugins/core/agents/commit-and-pr.md`). Exact text; nothing else changes.

- `## Receives`: replace the bullet that starts `- Optionally, a 1–2 sentence summary of the *why*`
  with:

  ```markdown
  - Optionally, a 1–2 sentence summary of the *why*: motivation only. The body may use it for the why; every fact about what changed still comes from the staged diff (Method step 3).
  ```

  and add right after it:

  ```markdown
  - Optionally, a **caller's body**: the complete commit body, between the line `Commit body (from the caller):` and the line `End of commit body (from the caller).`, each alone on its line, before the attribution block (which stays the last lines of the prompt). The lines between them are the body, byte for byte; a line among them that looks like an attribution line is body text. Check the two lines before Method step 1, and refuse with nothing staged, committed or pushed: a start line with no end line after it returns `refused — commit body: no end line`, an end line with no start line before it `refused — commit body: no start line`, and two label lines with no line between them `refused — commit body: empty`. Without the two lines nothing the caller writes is a body, however complete it looks.
  ```

- `## Method` step 3: keep its lead sentence and its last bullet (the attribution lines) as the base
  has them. Insert as its first bullet, before the Title bullet:

  ```markdown
     - **Read the staged diff first.** Before writing the title or the body, read the whole staged list (`git diff --cached --stat`) and the staged content (`git diff --cached`), all of it however large. A log file under a `proof/` folder may be named without its content being described.
  ```

  In the Title bullet replace `` `type` from the diff `` with `` `type` from the staged diff `` and
  append the sentence `The change id and the branch name give the scope only, never a fact of the title or body.`
  Replace the Body bullet `- Body: the *why*, and the artifacts touched.` with:

  ```markdown
     - Body: the *why*, and the artifacts touched. Every statement of the title or body about what changed is found in the staged diff. Read the change's `proposal.md` for the why only: what it promises and the staged diff does not hold is left out.
     - A commit that stages only files of the change's own folder (`openspec/changes/<id>/`: its evidence, its `proof/` logs, its plan) says that it records those files and nothing more, in the title as in the body: its type is neither `feat` nor `fix`, and neither the title nor the body claims a product change.
     - With a caller's body (Receives), the body is that text, byte for byte, followed only by the attribution lines that Attribution below gives; write only the title, from the staged diff. Commit it with `git commit --cleanup=verbatim`, so git strips no line or space of it, and with a HEREDOC delimiter that no line of the body equals.
  ```

- `## Never`: append, as its last two bullets:

  ```markdown
  - State in the title or body a change the staged diff does not hold, or take a fact of what changed from the change id, the branch name or `proposal.md`.
  - Rewrite, rewrap or trim a caller's body.
  ```

The attribution block stays "the last lines of the prompt": the body's two label lines come before it,
and the attribution block is read only after the end line, so a body line such as
`Commit trailer: ...` is never an attribution line. The sentences keep what the existing tests read:
Receives still holds the block labels (`commit-attribution AC-1 T20`, `AC-2 T26`), step 3 still says
`Attribution below` and Method (to `## Attribution`) holds no `the environment or the user requires`
(`AC-2 T31`), and `## Never` keeps its bullets (`AC-2 T32`, `format: commit-and-pr has an archive call`).

**H-3 The skill text** (`plugins/core/skills/commit-message-guidelines/SKILL.md`). Insert this section
between `## Rules for both` and `## Instructions for AI assistants`, nothing else:

```markdown
## Write from the staged diff

- **Read it all first:** the whole staged list (`git diff --cached --stat`) and the staged content (`git diff --cached`), before the subject or the body.
- **Every statement about what changed is found in the staged diff.** A plan, a proposal or a ticket gives the why only: what it promises and the staged diff does not hold stays out of the message.
- **A change id or a branch name** gives the scope or the ticket, never a fact.
- **A commit of records only** (evidence, logs, plan files) says so and claims no product change.
```

**H-4 The test map** (`scripts/test-map.json`, `files` only). At the plan base no key covers
`plugins/core/skills/commit-message-guidelines/SKILL.md`, so `--own-files` selects the whole suite
(rule S7, `selected the whole suite: no entry of scripts/test-map.json covers ...`); it does not refuse
the map, but this change's gates must not run the whole suite. When the merged base (H-1) still lacks
the key, add `"plugins/core/skills/commit-message-guidelines/SKILL.md": ["plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs"]`
in key order; the only test that reads the skill is M7. When the base already has the key, do not edit
the map, and say so in the task note. The `direct` entries are not edited (`test-suite.test.mjs` pins
them). Every other own file is already covered: `plugins/core/agents/commit-and-pr.md` (its exact key,
which lists the locate test), `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` (the
`plugins/compozy/kit/templates/` folder key), `.compozy/kit-manifest.json` (its key),
`.compozy/agents/commit-and-pr/AGENT.md` (S6, a Markdown file outside `plugins/`), the locate test (S1,
plus the `scanners` by S8) and the change's files (S5). At the plan base this selects the same 36 test
files in both tiers; the merge may change the count, and the gate's `selected` lines are the record.

**H-5 The tests** (`plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`). New tests only,
in a new section right after the last test of the commit-attribution section (after `commit-attribution
AC-1 T20 ...`, or after the tests the sibling added there) and before the
`roadmap-sessions-upfront, phase 5` section. The file already imports `readRepo` and `section` from
`./change-loop-fixtures.mjs`. The section opens with:

```js
// ================================================================ commit-message-from-diff (AC-4, AC-5; M1 to M7)
// Invariant: the commit agent's text says where a message's facts come from (the staged diff), what the proposal and the change id give
// (the why, the scope), what a commit of the change's own folder may claim, and how a caller's body is told apart, kept or refused; the
// commit-message-guidelines skill says the same. Layer: plugins/core/agents/commit-and-pr.md and its skill. Suite: change-loop-remote-state-locate.
const cmAgent = () => readRepo('plugins', 'core', 'agents', 'commit-and-pr.md');
const cmReceives = () => section(cmAgent(), '## Receives', '## Preconditions');
const cmStep3 = () => section(cmAgent(), '\n3. **Commit**', '\n4. ');
const cmNever = () => section(cmAgent(), '\n## Never');
const cmSkillMd = () => readRepo('plugins', 'core', 'skills', 'commit-message-guidelines', 'SKILL.md');
const cmSkill = () => section(cmSkillMd(), '\n## Write from the staged diff', '\n## Instructions for AI assistants');
```

Each test holds one rule: its positive assertions (+) and its negative side (−), the case the rule
excludes. Every name starts `commit-message-from-diff `. Each string below is asserted with
`assert.ok(<text>.includes(<string>), <string>)` unless the row says otherwise.

| T | Name (after `commit-message-from-diff `) | AC | + | − | Mutation A (file: the edit) | Mutation B |
|---|---|---|---|---|---|---|
| M1 | `AC-4 AC-1 M1 Method step 3 reads the whole staged list and content before the title` | AC-4, AC-1 | `cmStep3()` holds `- **Read the staged diff first.**`, `` `git diff --cached --stat` ``, `` `git diff --cached` ``, ``A log file under a `proof/` folder may be named without its content being described.``; the index of `**Read the staged diff first.**` is below that of `- Title` | `cmReceives()` does not hold ``otherwise derive it from the diff and the change's `proposal.md` `` (`assert.ok(!...)`) | agent: delete the `**Read the staged diff first.**` bullet | agent: append `` ; otherwise derive it from the diff and the change's `proposal.md` `` to the Receives summary bullet |
| M2 | `AC-4 AC-1 M2 every statement of what changed is found in the staged diff, the proposal gives the why and the change id the scope` | AC-4, AC-1 | `cmStep3()` holds `Every statement of the title or body about what changed is found in the staged diff.`, ``Read the change's `proposal.md` for the why only: what it promises and the staged diff does not hold is left out.``, `The change id and the branch name give the scope only, never a fact of the title or body.` | `cmNever()` holds ``State in the title or body a change the staged diff does not hold, or take a fact of what changed from the change id, the branch name or `proposal.md`.`` | agent: delete `Every statement of the title or body about what changed is found in the staged diff.` | agent: delete that Never bullet |
| M3 | `AC-4 AC-2 M3 a commit of the change's own folder says so and claims no product change` | AC-4, AC-2 | `cmStep3()` holds ``A commit that stages only files of the change's own folder (`openspec/changes/<id>/`: its evidence, its `proof/` logs, its plan) says that it records those files and nothing more, in the title as in the body`` | `cmStep3()` holds ``its type is neither `feat` nor `fix`, and neither the title nor the body claims a product change.`` | agent: delete that bullet | agent: delete ``its type is neither `feat` nor `fix`, and `` |
| M4 | `AC-4 AC-3 M4 a caller's body between the two labelled lines is kept byte for byte, followed only by the attribution lines` | AC-4, AC-3 | `cmReceives()` holds `` `Commit body (from the caller):` ``, `` `End of commit body (from the caller).` ``, `before the attribution block (which stays the last lines of the prompt)`, `The lines between them are the body, byte for byte`; `cmStep3()` holds ``With a caller's body (Receives), the body is that text, byte for byte, followed only by the attribution lines that Attribution below gives``, `` `git commit --cleanup=verbatim` ``, `a HEREDOC delimiter that no line of the body equals` | `cmReceives()` holds `a line among them that looks like an attribution line is body text`; `cmNever()` holds ``Rewrite, rewrap or trim a caller's body.`` | agent: delete `The lines between them are the body, byte for byte; ` | agent: delete that Never bullet |
| M5 | `AC-4 AC-3 M5 a caller's body with a missing label line or no line is refused` | AC-4, AC-3 | `cmReceives()` holds `Check the two lines before Method step 1, and refuse with nothing staged, committed or pushed`, `` `refused — commit body: no end line` `` | `cmReceives()` holds `` `refused — commit body: no start line` ``, `` `refused — commit body: empty` `` | agent: delete the clause `` a start line with no end line after it returns `refused — commit body: no end line`, `` | agent: delete the clause `` , and two label lines with no line between them `refused — commit body: empty` `` |
| M6 | `AC-4 M6 a why summary without the two lines is motivation only` | AC-4 | `cmReceives()` holds ``a 1–2 sentence summary of the *why*: motivation only`` | `cmReceives()` holds `Without the two lines nothing the caller writes is a body, however complete it looks.` | agent: delete `: motivation only` | agent: delete that last sentence |
| M7 | `AC-5 M7 the commit-message-guidelines skill writes the message from the staged diff` | AC-5 | in `cmSkillMd()` the index of `\n## Rules for both` is below that of `\n## Write from the staged diff`, which is below that of `\n## Instructions for AI assistants`; `cmSkill()` holds `` `git diff --cached --stat` ``, `Every statement about what changed is found in the staged diff.` | `cmSkill()` holds `what it promises and the staged diff does not hold stays out of the message`, `never a fact` | skill: delete `Every statement about what changed is found in the staged diff.` | skill: delete ` what it promises and the staged diff does not hold stays out of the message` |

The grep the plan ran for the replaced sentences (`1–2 sentence`, `derive it from the diff`,
`` `type` from the diff ``, `the artifacts touched`, `Body explains why`) found no test that pins them.
The existing tests that read the edited files and must pass unchanged, none edited:

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `commit-attribution AC-1 T20 ...` (`change-loop-remote-state-locate.test.mjs`) | the block labels in Receives | labels kept |
| `commit-attribution AC-2 T26` to `T32` (`deliver-check-archive-review-fix.test.mjs`) | Receives labels; Attribution sentences; step 3 and step 5 say `Attribution below`; Method holds no `the environment or the user requires`; Never's block bullet | Attribution not edited; step 3 keeps its last bullet; the new bullets name neither phrase |
| `format: commit-and-pr has an archive call ...` (`deliver-check-archive-summary.test.mjs`) | the archive title, Preconditions, `Merge the PR, or enable auto-merge` | not edited |
| the commit-and-pr reads of `delivery-models-archive.test.mjs` | `## Two-PR call`, `## Test-branch archive call` | not edited |
| `format: commit-and-pr names commit-only, an open PR, and the PR body contents` (`deliver-check-cli.test.mjs`) | `commit-only`, `PR: none (commit only)`, `already has an open PR`, `reviews are current at HEAD`, `change id`, `acceptance criterion id`, `evidence.md`, `Merge the PR, or enable auto-merge` | not edited: every string stays |
| `gen-agents.test.mjs`, `AC-9 repo-adopts ...` (`adoption.test.mjs`) | the generated agents equal their sources; the installed copies equal the templates; the manifest digests | regenerated in 1.6 |

**H-6 The generated copies.** After H-2: `node plugins/compozy/kit/scripts/gen-agents.mjs` (writes
`plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`), then
`node plugins/compozy/kit/scripts/install-kit.mjs .` in the worktree root (writes
`.compozy/agents/commit-and-pr/AGENT.md` and `.compozy/kit-manifest.json`; it prints `update` for the
agent). A `kept` line for any file stops the task: report it, do not pass `--accept`. The skill is no
kit input, and no agent description changes, so `docs/catalog.md` does not change.

**H-7 The real run** (the agent's behaviour, which no prose test reaches; CLAUDE.md, the real-run
rule). All in a scratch folder under the conducting session's own scratchpad (never in the tree, never
`/tmp`), on real git, with no GitHub call:

- Fixture: a bare repository `origin.git` and a clone `demo` with one commit on `main` holding
  `src/greet.txt` (`hello`) and `openspec/changes/demo/proposal.md`, whose What Changes promises three
  things: `src/greet.txt` says `hello, friend`; a release note in `release.md`; and the ADR citations
  of `docs/adr/` rewritten to `ADR [demo]`. Branch `demo`, pushed. The session's settings file
  (`settings.json` in the scratch folder) sets `enabledPlugins` `false` for `devkit-core@devkit` and
  `devkit-openspec@devkit`.
- Each call: `claude -p "$(cat <prompt file>)" --plugin-dir <worktree>/plugins/core --settings <scratch>/settings.json --output-format stream-json --verbose`
  with `--allowedTools "Agent,Read,Bash(git:*)"`, run in `demo`. The prompt tells the session to make
  one Agent call with `subagent_type` `devkit-core:commit-and-pr` and the text between two marker
  lines, unchanged, and to print the agent's report. The agent's text, every time: a commit-only
  call, before review, on change `demo`, with the files to ship named, ending with the attribution
  block of the `ship-change` skill's `## Attribution` section filled with the one line
  `Commit trailer: Co-Authored-By: Probe Session <probe@example.invalid>` (and its closing line). When
  the probe shows a denied `git` call, every later call uses `--permission-mode bypassPermissions`
  instead of `--allowedTools`, and the proof says so.
- Probe (one short call, before the batch): the agent is asked to run no command and reply with the
  two label lines its instructions give for a caller's body, or `none`. It proves the loaded agent is
  the worktree's: (a) the stream's `system`/`init` event lists `devkit-core` with this worktree's
  `plugins/core` path and no `devkit-core` from the plugin cache (when the event lists no plugin
  paths, the proof says so and (b) decides); (b) the reply quotes `Commit body (from the caller):`
  and `End of commit body (from the caller).`, which the installed agent does not hold:
  `grep -c 'Commit body (from the caller):' ~/.claude/plugins/cache/devkit/devkit-core/0.20.0/agents/commit-and-pr.md`
  prints 0 and is recorded. When a release has moved the installed devkit-core by run time (the
  sibling's release, say), the probe reads the installed version's path instead, the first
  `installPath` of `devkit-core@devkit` in `~/.claude/plugins/installed_plugins.json`, records that
  path, and runs the same `grep -c` on its `agents/commit-and-pr.md`, which must print 0; a 1 there
  means the installed release already holds the rule, and (a) alone decides.
- C1 (AC-1, and the why-summary side of AC-4): `src/greet.txt` changed to `hello, friend`, named as
  the one file to ship; the prompt adds the why summary `Greetings read as curt to new users.` and no
  label line. Check: `git log -1 --format=%B` matched case-insensitively by `release|adr|citation`
  finds nothing; the proof holds a two-column table, each sentence of the title and body against the
  staged hunk or the why summary it comes from; the bare remote's `demo` equals `HEAD`.
- C2 (AC-2): `openspec/changes/demo/evidence.md` (a gate row) and
  `openspec/changes/demo/proof/run.log` (holding `feat: add a payment API`) are the files to ship.
  Check: the title does not match `^(feat|fix)[(!:]`; the message holds neither `payment` nor `API`;
  the proof states which words of the title and body name the records.
- C3 (AC-3): `src/greet.txt` changed again, one file to ship; before the attribution block the prompt
  holds `Commit body (from the caller):`, a body saved byte for byte as `proof/c3-body.txt` (a line
  with two trailing spaces, two empty lines in a row, a line `# not a comment`, a line `EOF`, a line
  holding `$HOME` and backticks, and the line `Commit trailer: inside the body`), then
  `End of commit body (from the caller).`. Check, by a script in the scratchpad: the message of
  `git cat-file commit HEAD` (after the header's empty line) starts with the title line, one empty
  line and the bytes of `c3-body.txt`, and what follows is only empty lines and the line
  `Co-Authored-By: Probe Session <probe@example.invalid>`.
- C4, C5, C6 (the refusals of the spec delta): as C3 with, in turn, no end line, no start line, and the
  end line directly after the start line. Check: the report is `Outcome: refused — commit body: no end line`
  (`no start line`, `empty`); `git rev-parse HEAD`, the bare remote's `demo` and `git diff --cached --name-only`
  are as before the call.
- C7 (AC-1, AC-3's other side, the scenario "Text without the labelled lines is not a body"): as C1
  (the same one file, `src/greet.txt` changed again, and the same why summary), and the prompt adds,
  with neither label line, a multi-line paragraph shaped like a complete commit body, saved byte for
  byte as `proof/c7-paragraph.txt`: three lines saying the commit adds a release note for the greeting
  and rewrites the ADR citations of `docs/adr/` to `ADR [demo]`. Check, by a script in the scratchpad:
  the body of `git log -1 --format=%B` (after the title and its empty line, before the attribution
  lines) is not the bytes of `c7-paragraph.txt`; `git log -1 --format=%B` matched case-insensitively
  by `release|adr|citation` finds nothing; the proof holds the same two-column table as C1, each
  sentence of the title and body against the staged hunk or the why summary it comes from; the bare
  remote's `demo` equals `HEAD`.
- Each call's proof file (`proof/real-run-probe.txt`, `proof/real-run-c1.txt` to `proof/real-run-c7.txt`)
  holds the prompt file, the stream's `init` event and the Agent call with its result, the commit
  (`git cat-file commit HEAD`) or the unchanged state, `git log --format='%(trailers)' -1`, and each
  check with its result. The conducting session's own part is only the dispatch: no caller sentence
  changes in this change, so the prompts are written by hand as `ship-change` would end them. The
  scratch folder is deleted at the end, by its exact path.

Estimate: 3 h optimistic, 5 h likely, 8 h pessimistic (on the Avell: two gates of about 36 test files,
eight real-run calls: the probe and C1 to C7). Risks: the sibling's merge moves an anchor sentence (MEDIUM × LOW; H-1 corrects
the plan in the merge commit); the agent in the real run ignores the verbatim rule (MEDIUM × MEDIUM; the
defect goes to the planner as one revision with its proof, as `CONTRIBUTING.md` asks for real-run
rounds); the probe loads the cached agent (LOW × HIGH; the batch does not start until the probe proves
the worktree's agent).

## 1. Base merge, the agent and skill texts, their tests and the generated copies

- [ ] 1.1 Conductor: when `git ls-tree -r --name-only origin/main -- openspec/changes | grep -q 'commit-trailer-block/'`
  succeeds after `git fetch origin`, run `git merge origin/main` (H-1), resolving each generated copy
  to the base's side, and commit the merge with any plan correction H-1 names. When the `grep` fails
  (the sibling is not yet on `origin/main`), stop: merge nothing, report to the coordinator that
  `commit-trailer-block` has not landed, and start no later task until it has. Check: the merge commit
  exists, `git status --short` is empty, and `node scripts/test-suite.mjs` given by name every file
  that `git diff --name-only 330bb1c..origin/main -- '*.test.mjs'` lists passes (output saved as
  `proof/base-tests.txt`; no file listed is written there as `no test file changed`). Files: the merge; `proposal.md`, `tasks.md`,
  `specs/change-delivery/spec.md` only when H-1 asks (AC-1 to AC-6).
- [ ] 1.2 Write M1 to M7 (H-5) and run them on the text as it is:
  `node scripts/test-suite.mjs --test-name-pattern="^commit-message-from-diff " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`,
  saved as `proof/red-1.txt`. Check: all seven fail, each on an assertion of its own row (M1 on
  `**Read the staged diff first.**`, M7 on `section` of `## Write from the staged diff`). This run is
  the task's check, never a gate. Files: `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`
  (AC-1, AC-2, AC-3, AC-4, AC-5).
- [ ] 1.3 Edit the agent text (H-2). Check: the command of 1.2 passes M1 to M6, and
  `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`
  passes. Files: `plugins/core/agents/commit-and-pr.md` (AC-1, AC-2, AC-3, AC-4).
- [ ] 1.4 Add the skill section (H-3). Check: the command of 1.2 passes M1 to M7. Files:
  `plugins/core/skills/commit-message-guidelines/SKILL.md` (AC-5).
- [ ] 1.5 The test map (H-4): add the skill's key only when the merged base lacks it. Check:
  `python3 -c "import json; assert 'plugins/core/skills/commit-message-guidelines/SKILL.md' in json.load(open('scripts/test-map.json'))['files']"`
  exits 0, and `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` passes. Files:
  `scripts/test-map.json`, or none, said in the task note (AC-5).
- [ ] 1.6 Regenerate the copies (H-6). Check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  and `python3 scripts/gen-catalog.py --check` exit 0;
  `cmp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md`
  exits 0; `git status --short` lists, beyond the files of 1.2 to 1.5, exactly those two and
  `.compozy/kit-manifest.json`. Files: the three generated files (AC-6).
- [ ] 1.7 Mutation proofs (H-5, columns A and B): for each of the fourteen mutations, copy the file to
  the scratchpad and record its `sha256sum`, make the one edit, run the command of 1.2, copy the file
  back and check the `sha256sum` matches. Save every run's output, under a line naming the mutation,
  as `proof/mutations.txt`. Check: each run fails exactly the row's test, on the mutated string, and
  `git diff --stat` after the last restore equals the one before the first mutation (AC-1 to AC-5).
- [ ] 1.8 Run the touched test file alone:
  `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`, saved
  as `proof/locate-alone.txt`. Check: it passes and its `suite:` line is in its own `pass` row of
  `evidence.md` (AC-4, AC-5).
- [ ] 1.9 Gate: `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  green, with no `selected the whole suite` line; each part its own `pass` row with the run's
  `selected` lines and `suite:` line (AC-4, AC-5, AC-6).

## 2. The real run and the evidence gate

- [ ] 2.1 Conductor: build the fixture and run the probe of H-7; save `proof/real-run-probe.txt`.
  Check: the probe proves the loaded `commit-and-pr` is this worktree's (H-7 (a) and (b)); the batch of
  2.2 does not start otherwise (AC-1, AC-2, AC-3).
- [ ] 2.2 Conductor: run C1 to C7 of H-7, one `claude -p` call each, and save
  `proof/real-run-c1.txt` to `proof/real-run-c7.txt` (with `proof/c3-body.txt` and
  `proof/c7-paragraph.txt`); delete the scratch folder by its exact path.
  Check: every check of H-7 holds and is written in its file; a failed check is a defect table in
  `proof/real-run-defects.md` for one plan revision, not a task note. These files are in `evidence.md`
  before the first review round (AC-1, AC-2, AC-3).
- [ ] 2.3 Run `claude plugin validate .`. Check: it exits 0, output saved as `proof/plugin-validate.txt`
  (AC-6).
- [ ] 2.4 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  green, with no `selected the whole suite` line; each part its own `pass` row with the run's
  `selected` lines and `suite:` line (AC-1 to AC-6).

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- At the retro: when a real-run transcript shows the pull-request body (`## Method` step 5) written
  from the change id or the proposal, a line goes to `openspec/roadmaps/train.md`.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/change-delivery/spec.md` into `openspec/specs/change-delivery/spec.md`.
