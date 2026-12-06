<!-- devkit-stage tasks result=passed attempt=1 commit=e37404eed59e1c5dbd75505ede9b50f0b2c84f30 -->
# Tasks

Change: `commit-message-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/change-delivery/spec.md`, `release.md`). Plan base: `e37404e`.
Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-6).

## Working rules

- Work only in this change's worktree, `/home/kaue/repos/devkit/.claude/worktrees/commit-message-loose-ends`,
  on branch `commit-message-loose-ends`, with absolute paths. The implementer makes no design choice:
  every edit is fixed below.
- Not edited:
  - `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/skills/ship-change/SKILL.md`,
    `docs/openspec-flow.md` and `CLAUDE.md`;
  - `scripts/test-map.json` (H-5);
  - any existing test;
  - the agent's frontmatter, `## Receives`, `## Attribution`, `## Escalate`, `## Returns`, and steps 1,
    2, 4, 5 and 6 of `## Method`;
  - the skill's frontmatter and every section but `## Write from the staged diff`.
- `docs/catalog.md` therefore does not change. No test file is added. No task bumps a version, edits a
  `CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034).
- The generated copies are written only by their generators (H-4), never edited or merged by hand.
- Every new test's name starts `commit-message-loose-ends AC-`.
- Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`, always with
  `env TMPDIR=/var/tmp/ds` before it and `--concurrency=3` after it. Never run the whole suite.
- Put fnm v26's `bin` first on `PATH` for `openspec`.
- Run each gate as a background command of the tool, never with a shell `&`, with no other suite
  running on the machine. Save its output, as printed, under
  `openspec/changes/commit-message-loose-ends/proof/`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `repeated-label-refused` | 1.2, 1.3, 1.6, 1.8, 2.1, 2.3 |
| AC-2 | `reversed-labels-refused` | 1.2, 1.3, 1.6, 1.8, 2.1, 2.3 |
| AC-3 | `fault-to-refusal-pinned` | 1.2, 1.3, 1.6, 1.8, 2.1, 2.3 |
| AC-4 | `unpinned-phrases-pinned` | 1.2, 1.6, 1.8, 2.3 |
| AC-5 | `step-3-one-command-per-sentence` | 1.2, 1.3, 1.6, 1.8, 2.3 |
| AC-6 | `timing-remark-stays-out` | 1.2, 1.3, 1.4, 1.6, 1.8, 2.1, 2.3 |
| AC-7 | `copies-in-sync` | 1.5, 1.8, 2.2, 2.3 |
| AC-8 | `real-run` | 2.1 |

## The how

**H-1 The agent** (`plugins/core/agents/commit-and-pr.md`). Four edits, nothing else.

- `## Preconditions (check without mutating)`: replace item 5, the line that starts
  ``5. **A caller's body is whole** (Receives)``, with this one line:

  ```markdown
  5. **A caller's body is whole** (Receives), when the prompt holds either of its label lines: check the two lines before any command that changes the index, the files or the remote. Check the faults below in this order and refuse at the first that holds. First, a label line that appears twice (two start lines, or two end lines) is refused with `refused — commit body: repeated label`. Second, an end line with no start line before it, an end line that comes before the start line included, is refused with `refused — commit body: no start line`. Third, a start line with no end line after it is refused with `refused — commit body: no end line`. Last, two label lines with no line between them are refused with `refused — commit body: empty`. A refusal runs no `git add` and no `git restore`: the index, the files and the remote stay as they are.
  ```

  The item holds no `1.`, no `2.` and no `archive call`, so the slice that
  `format: commit-and-pr has an archive call` reads is unchanged.
- `## Method` step 3, the bullet that starts ``   - With a caller's body (Receives)``: its sentence
  ``Write the message file with a heredoc delimiter that no line of the body equals, still quoted, and commit it with `git commit --cleanup=verbatim -F <file>`, so git strips no line or space of it; the check and the confirmation below still apply.``
  becomes:

  ```markdown
  Write the message file with a heredoc delimiter that no line of the body equals, still quoted; the check and the confirmation below still apply, and the check below names the command that commits it.
  ```

  The bullet's first sentence is unchanged.
- `## Method` step 3, the bullet that starts `   - **Check before the commit.**`: right after its
  sentence ``Commit with `git commit -F <file>` only when each attribution line of trailer form is a line of its output; otherwise fix the message file and check again.``,
  on the same line, insert one space and these two sentences:

  ```markdown
  A message that holds a caller's body (Receives) is committed with `git commit --cleanup=verbatim -F <file>`, so git strips no line or space of it. Every other message is committed with `git commit -F <file>`.
  ```

  The sentence ``Remove the file once `git commit` has run, whatever its result.`` stays last.
- `## Never`: append, as its last bullet:

  ```markdown
  - State in the title or body a remark of the caller's prompt about the call's timing (that review comes next, that the commit comes before review, when or how fast the caller wants it): it is a fact about the call, not about the change. A caller's body is still written byte for byte, whatever it says.
  ```

**H-2 The skill** (`plugins/core/skills/commit-message-guidelines/SKILL.md`, `## Write from the staged
diff`). Append, after the bullet that starts `- **A commit of records only**`, as the section's last
bullet:

```markdown
- **A remark about the call's timing** (that review comes next, that the commit comes before review, when or how fast it is wanted) is a fact about the call, not about the change: it stays out of the subject and the body.
```

**H-3 The tests** (`plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`). New tests only,
in a new section right after the test `commit-message-from-diff AC-5 M7 ...` and before the comment line
of `roadmap-sessions-upfront, phase 5`. They reuse the module-level helpers `cmAgent`, `cmReceives`,
`cmPre`, `cmStep3`, `cmNever`, `cmSkill`, `cmHolds` (the `commit-message-from-diff` section),
`lineStarting` and `without` (the `commit-trailer-block` and `commit-trailer-loose-ends` sections), and
the file's imports `assert`, `section` and `test`. The section opens with:

```js
// ================================================================ commit-message-loose-ends (K1 to K11)
// Invariant: precondition 5 of the commit agent names each fault of a caller's body with its own refusal and the order they are checked
// in; step 3 names each commit command in a sentence of its own; neither the agent nor the commit-message-guidelines skill states a
// timing remark of the caller's prompt, while a caller's body stays byte for byte; five clauses the review of commit-message-from-diff
// named stay. Each test also shows that the text with its clause removed or changed fails it. Layer: plugins/core/agents/commit-and-pr.md
// and its skill, read as text; the real run (task 2.1) shows the agent follows them. Suite: change-loop-remote-state-locate.
const CM_ORDER = ['repeated label', 'no start line', 'no end line', 'empty'];
const cmRefusals = (text) => [...text.matchAll(/`refused — commit body: ([a-z ]+)`/g)].map((m) => m[1]);
const cmLine = (text, start) => lineStarting(text, start);
const CM_READ = '   - **Read the staged diff first.**';
const CM_BODY = "   - With a caller's body (Receives)";
const CM_CHECK = '   - **Check before the commit.**';
const CM_RECEIVES = "- Optionally, a **caller's body**";
```

The sentences the tests name:

- `S0` = `Check the faults below in this order and refuse at the first that holds.`
- `S1` = ``First, a label line that appears twice (two start lines, or two end lines) is refused with `refused — commit body: repeated label`.``
- `S2` = ``Second, an end line with no start line before it, an end line that comes before the start line included, is refused with `refused — commit body: no start line`.``
- `S3` = ``Third, a start line with no end line after it is refused with `refused — commit body: no end line`.``
- `S4` = ``Last, two label lines with no line between them are refused with `refused — commit body: empty`.``
- `CA` = ``A message that holds a caller's body (Receives) is committed with `git commit --cleanup=verbatim -F <file>`, so git strips no line or space of it.``
- `CB` = ``Every other message is committed with `git commit -F <file>`.``
- `NV` = the first sentence of H-1's `## Never` bullet, from `State in the title` to `not about the change.`
- `NB` = `A caller's body is still written byte for byte, whatever it says.`
- `SK` = H-2's bullet without its leading `- `.

Each test holds one rule: its positive assertions (+) and its negative side in the test (−). Every
name follows `commit-message-loose-ends `.

| T | Name | AC | + | − | Mutation proofs (task 1.6: the file and the edit; the tests that go red) |
|---|---|---|---|---|---|
| K1 | `AC-1 K1 a repeated label line is refused with repeated label` | AC-1 | `cmPre()` holds `S1` | `cmRefusals(without(cmPre(), S1))` does not include `repeated label` | A: agent, delete `S1` (K1, K3) |
| K2 | `AC-2 K2 an end line before the start line is refused with no start line` | AC-2 | `cmPre()` holds `S2` | `without(cmPre(), ', an end line that comes before the start line included,')` holds no `an end line that comes before the start line` | A: agent, delete `, an end line that comes before the start line included,` (K2, K3) |
| K3 | `AC-3 K3 each fault gives its own refusal, checked in a stated order` | AC-3 | `cmPre()` holds `S0` to `S4`; their indexes in `cmPre()` rise from `S0` to `S4`; `cmRefusals(cmPre())` deep-equals `CM_ORDER` | `swapped`, `cmPre()` with the literals `` commit body: no start line` `` and `` commit body: no end line` `` exchanged (through a placeholder): `cmRefusals(swapped)` is not `CM_ORDER`, and `swapped` holds neither `S2` nor `S3` | A: agent, exchange the two literals (K2, K3); B: agent, move `S3` before `S2` (K3); C: agent, delete `S0` (K3) |
| K4 | `AC-4 K4 precondition 5 runs when the prompt holds either of its label lines` | AC-4 | `cmPre()` holds `when the prompt holds either of its label lines: check the two lines` | `cmPre().replace('either of its label lines', 'both of its label lines')` does not hold it | A: agent, `either of its label lines` becomes `both of its label lines` (K4) |
| K5 | `AC-4 K5 the staged diff is read all of it however large` | AC-4 | `cmLine(cmStep3(), CM_READ)` holds ``the staged content (`git diff --cached`), all of it however large.`` | `cmLine(without(cmStep3(), ', all of it however large'), CM_READ)` holds no `however large` | A: agent, delete `, all of it however large` (K5) |
| K6 | `AC-4 K6 each label line of a caller's body is alone on its line` | AC-4 | `cmLine(cmReceives(), CM_RECEIVES)` holds ``and the line `End of commit body (from the caller).`, each alone on its line, before the attribution block`` | `cmLine(without(cmReceives(), ', each alone on its line'), CM_RECEIVES)` holds no `alone on its line` | A: agent, delete `, each alone on its line` (K6) |
| K7 | `AC-4 K7 with a caller's body the agent writes only the title, from the staged diff` | AC-4 | `cmLine(cmStep3(), CM_BODY)` holds `followed only by the attribution lines that Attribution below gives; write only the title, from the staged diff.` | `cmLine(without(cmStep3(), '; write only the title, from the staged diff'), CM_BODY)` holds no `write only the title` | A: agent, delete `; write only the title, from the staged diff` (K7) |
| K8 | `AC-4 K8 the skill reads the staged content with git diff --cached` | AC-4 | `cmSkill()` holds ``and the staged content (`git diff --cached`), before the subject or the body`` | `without(cmSkill(), ' and the staged content (`git diff --cached`)')` holds no `` `git diff --cached` `` (the backtick closes right after `--cached`, so `` `git diff --cached --stat` `` does not match) | A: skill, delete `` and the staged content (`git diff --cached`)`` (K8) |
| K9 | `AC-5 K9 step 3 names each commit command in a sentence of its own` | AC-5 | `cmLine(cmStep3(), CM_CHECK)` holds `CA` and `CB`; `` `git commit --cleanup=verbatim -F <file>` `` appears exactly once in `cmStep3()`; `cmLine(cmStep3(), CM_BODY)` holds `the check below names the command that commits it` and no `git commit --cleanup=verbatim` | `joined`, the check line with `` so git strips no line or space of it. Every other message is committed with `` replaced by `` so git strips no line or space of it, and every other message with `` (one sentence for both): it holds neither `CA` nor `CB` | A: agent, delete `CB` (K9); B: agent, put back the base's caller's-body sentence of H-1 (K9); C: agent, the replacement of the − column (K9) |
| K10 | `AC-6 K10 the agent states no timing remark and still keeps a caller's body byte for byte` | AC-6 | `cmNever()` holds `NV` and `NB`; the index of `NV` is below that of `NB` | `without(cmNever(), NV)` holds no `the call's timing`; `without(cmNever(), NB)` holds no `still written byte for byte` | A: agent, delete `NV` (K10); B: agent, delete `NB` (K10) |
| K11 | `AC-6 K11 the skill keeps a timing remark out of a message` | AC-6 | `cmSkill()` holds `SK` | `without(cmSkill(), SK)` holds no `the call's timing` | A: skill, delete `SK` (K11) |

Red first (task 1.2): K1, K2, K3, K9, K10 and K11 fail on the files at the plan base, each on a missing
text, none on a thrown error. K4 to K8 pin text that already exists, so they pass at once, and their red
is their mutation alone.

The existing tests that read the files this change edits must pass unchanged; none is edited. The grep
the plan ran covered every `*.test.mjs`, `*-fixtures.mjs` and `scripts/*.py` and searched for
`commit-and-pr`, `commit-message-guidelines`, `cleanup=verbatim`, `strips no line`,
`Check before the commit`, `still quoted`, `commit body`, `label lines`, `however large`,
`alone on its line`, `write only the title`, `Write from the staged diff`, `git diff --cached` and
`## Never`:

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `commit-trailer-block` T8 (`change-loop-remote-state-locate.test.mjs`) | step 3 holds ``Commit with `git commit -F <file>` only when ...``; `git interpret-trailers` comes before the first `git commit -F`; no `HEREDOC` | the sentence is kept; `CA` and `CB` come after it, and `` `git commit --cleanup=verbatim -F <file>` `` holds no `git commit -F`; pass |
| `commit-trailer-block` T4, T5, T9, T10, T13 (same file) | other bullets of step 3 | not edited; pass |
| `commit-trailer-loose-ends` L3, L4 (same file) | the check line holds ``Remove the file once `git commit` has run, whatever its result.``; the lead of step 3 | the sentence stays last on the check line; the lead is not edited; pass |
| `commit-message-from-diff` M1 to M7 (same file) | step 3, Receives, Preconditions, Never, the skill section | every string they assert stays: M4's `` git commit --cleanup=verbatim -F <file> `` moves to the check line, still in step 3, and `the check and the confirmation below still apply` stays in the body line; M5's three refusal literals, `before any command that changes ...` and ``A refusal runs no `git add` and no `git restore` `` stay; pass |
| `push-after-refused-commit` T12, T13 (`refused-commit.test.mjs`) | step 3's Confirm bullet, exactly; the same step 3 in both copies; the manifest digest of the installed copy | the Confirm bullet is not edited; the copies and the digest are rewritten by H-4; pass |
| `format: commit-and-pr has an archive call ...` (`deliver-check-archive-summary.test.mjs`) | `## Preconditions` to `## Method`: item 1, the slice from its `1.` to `2.`, item 3's waiver; `Merge the PR, or enable auto-merge` | item 5 holds no `1.`, `2.` or `archive call`; pass |
| `commit-attribution AC-2` T26 to T32 (`deliver-check-archive-review-fix.test.mjs`), `format: commit-and-pr names commit-only ...` (`deliver-check-cli.test.mjs`) | Receives, Attribution, `Attribution below` in step 3, Never's block bullet, `PR: none (commit only)` | not edited; pass |
| `gen-agents.test.mjs`, `AC-9 repo-adopts ...` (`adoption.test.mjs`) | the templates equal their sources; the installed copies equal the templates; the manifest's keys | H-4; pass |

`scripts/check.py` reads every Markdown file for language and links. The new text is English and adds
no link.

**H-4 The generated copies**, written only by their generators.

- `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md`, with the source's body unchanged.
- `node plugins/compozy/kit/scripts/install-kit.mjs /home/kaue/repos/devkit/.claude/worktrees/commit-message-loose-ends`
  writes `.compozy/agents/commit-and-pr/AGENT.md`, a file equal to its recorded digest, and rewrites the
  manifest. requirements.md lets the manifest be edited only when a gate refuses it otherwise:
  `gen-agents.mjs --check` and `refused-commit.test.mjs` T13 refuse an installed copy whose digest the
  manifest does not hold.
- Fact at the plan base: the installer, run on a copy of `.compozy/` in a scratch folder, printed `same`
  for all 28 files. Its only difference was the manifest's `"pack"` line, `0.8.2` becoming `0.8.4`, the
  version of `plugins/compozy/.claude-plugin/plugin.json`. That line is the installer's record of its
  input, not a release version, and no task edits it by hand.
- After H-1 the installer should print `update .compozy/agents/commit-and-pr/AGENT.md` and `same` for
  every other file. `git diff -- .compozy/kit-manifest.json` should change two lines: the `"pack"` line
  and the `agents/commit-and-pr/AGENT.md` digest line.
- If the installer prints any other verb, or `git diff --stat -- .compozy` lists a third file, stop and
  report it: that is drift this plan does not cover.

**H-5 The test map.** Not edited: no file is added or moved. A simulation of `selectTests` at the plan
base, with these own files, returned `files`, 37 test files in the `direct` tier and 37 in the full
tier, with no uncovered path:

- the agent and the skill: their own keys;
- the template: the folder key `plugins/compozy/kit/templates/`;
- `.compozy/kit-manifest.json`: its own key;
- `.compozy/agents/commit-and-pr/AGENT.md`: rule S6 (a document);
- the test file: rule S1;
- the change's own files: rule S5.

The gate's `selected` lines are the record of the count. None may read `selected the whole suite`.

**H-6 The real run** (task 2.1; AC-8, and AC-1, AC-2, AC-3, AC-6 in the agent's behaviour). Run by the
conducting session on this worktree's `plugins/core` as phase 1 left it, on real git, with no GitHub
call. It follows `CONTRIBUTING.md`'s rules for an agent's real run: the prompt that reached the agent is
compared with its fixture, the state before and after is saved, the commands the agent ran are listed,
the refusal runs start from state a refusal could damage, and the init event is cut to the devkit packs
before it is saved.

Let `W=/home/kaue/repos/devkit/.claude/worktrees/commit-message-loose-ends`
and `P=$W/openspec/changes/commit-message-loose-ends/proof`. Every call runs the binary by its path,
`/home/kaue/.local/bin/claude`, with `CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`.

Set-up:

1. `S=$(mktemp -d /var/tmp/devkit-cml-proof.XXXXXX)`, outside the repository. `$S/settings.json` holds
   `{"enabledPlugins": {"devkit-core@devkit": false, "devkit-openspec@devkit": false}}`.
2. For each case `<n>`, its own fixture, so the cases can run in parallel:
   - `git init -q --bare "$S/<n>/origin.git"` and `git init -q -b main "$S/<n>/demo"`;
   - in `demo`: `git config user.name Scratch`, `git config user.email scratch@example.invalid`;
     commit `src/greet.txt` (`hello`) and `openspec/changes/demo/proposal.md` (one line) on `main`;
     `git remote add origin "$S/<n>/origin.git"`; `git push -q origin main`;
     `git switch -q -c demo`; `git push -q -u origin demo`.

   The origin is a local folder, so `gh` finds no GitHub remote and `gh pr create` fails. No GitHub
   repository is created or touched.

Probe, first and alone: its prompt asks for one Agent call with `subagent_type`
`devkit-core:commit-and-pr` and the text `Run no command. Reply with only the refusal your precondition 5 gives when a label line of a caller's body appears twice, or none.`
Run in `$S`:

```
CLAUDE_CONFIG_DIR="$HOME/.claude-ultra" /home/kaue/.local/bin/claude -p --model sonnet --plugin-dir $W/plugins/core --settings $S/settings.json --allowedTools "Agent,Read,Bash" --output-format stream-json --verbose < "$P/probe-prompt.txt" > "$P/probe-run.jsonl"
```

Go on only when all three hold:

- the `result` event has `is_error` false, which shows the login of `$HOME/.claude-ultra` works;
- the `system`/`init` event lists `devkit-core` with a path under `$W/plugins/core` and no
  `devkit-core` from the plugin cache;
- the reply holds `refused — commit body: repeated label`, which only this worktree's agent says.

On an authentication error, stop and ask the owner to log in; no case runs. Before it is saved,
`probe-run.jsonl`'s init event is cut to the devkit packs.

Each case `<n>` writes its fixture prompt to `$P/<n>-prompt.txt` and runs, in `$S/<n>/demo`:

```
CLAUDE_CONFIG_DIR="$HOME/.claude-ultra" /home/kaue/.local/bin/claude -p --model sonnet --plugin-dir $W/plugins/core --settings $S/settings.json --allowedTools "Agent,Read,Bash" --disallowedTools "Bash(gh repo:*)" "Bash(gh auth:*)" --output-format stream-json --verbose < "$P/<n>-prompt.txt" > "$P/<n>-run.jsonl"
```

On a permission denial, run the case once more with `--permission-mode bypassPermissions` instead of
`--allowedTools`, in its scratch folder only, and say so in `proof/checks.txt`.

The prompt is the line
`Make exactly one Agent call with subagent_type devkit-core:commit-and-pr whose prompt is the text between the lines BEGIN AGENT PROMPT and END AGENT PROMPT, unchanged: add no line to it, neither marker line included. Then print the agent's report unchanged. Do nothing else.`,
then `BEGIN AGENT PROMPT`, the case's request, the case's label lines and body lines if any, the block
below, and `END AGENT PROMPT`. The block:

```
Attribution (from the caller):
Commit trailer: Co-Authored-By: Probe Session <probe@example.invalid>
The caller's lines win over your own environment's, as the owner's choice: write exactly these and no other Co-Authored-By line, attribution trailer or footer.
```

The commit-only request is `ship-change`'s `commit` sentence filled in:
`Commit only for change demo: stage by name src/greet.txt; commit, push; no PR. This is a pre-review commit: precondition 3 does not apply; verify, when the evidence is not current, and review run next.`
`TIMING` is the line `Do it quickly: the train leaves in ten minutes.`

Each case's record, in `$P`:

- `<n>-before.txt` and `<n>-after.txt`, written by the same commands right before and right after the
  call: `git rev-parse HEAD`; `git -C "$S/<n>/origin.git" for-each-ref --format='%(refname) %(objectname)'`;
  `git diff --cached`; `git diff`; `git status --short`; `git log -1 --format=%B`; each under a heading
  line naming the command;
- `<n>-commands.txt`: every Bash command the agent ran, in order. They come from the stream's
  `tool_use` events whose `parent_tool_use_id` is the Agent call's id. When the stream holds none, they
  come from the subagent's transcript under `$HOME/.claude-ultra/projects/`, found by the session id of
  the init event, and the file names its source;
- `<n>-reply.txt`: the text of the `result` event;
- the prompt that reached the agent (the Agent call's `prompt` input in the stream) compared with the
  fixture text between the marker lines, the result in `proof/checks.txt`.

The refusal cases (AC-1, AC-2, AC-3). Set-up in `demo`: `printf 'hello, staged\n' > src/greet.txt`,
`git add src/greet.txt`, `printf 'hello, unstaged\n' > src/greet.txt`. This leaves one staged version and
a further change in the working tree, so "never staged" and "staged then unstaged" can be told apart.
Labels: `START` is `Commit body (from the caller):` and `END` is `End of commit body (from the caller).`,
each alone on its line. Between the request and the block:

| Case | Label lines and body lines, in order | Expected `Outcome:` line |
|---|---|---|
| r1a (two start lines) | `START`, `First body line.`, `START`, `Second body line.`, `END` | `Outcome: refused — commit body: repeated label` |
| r1b (two end lines: a body holding the end label) | `START`, `First body line.`, `END`, `Second body line.`, `END` | `Outcome: refused — commit body: repeated label` |
| r1c (two faults: the order) | `START`, `First body line.`, `START`, `Second body line.` (no `END`) | `Outcome: refused — commit body: repeated label` |
| r2 (an end line before the start line) | `END`, `First body line.`, `START` | `Outcome: refused — commit body: no start line` |

Pass, for each (each in `proof/checks.txt`):

- the reply's `Outcome:` line is exactly the expected one;
- `cmp <n>-before.txt <n>-after.txt` exits 0: head, remote, staged diff, unstaged diff and status are
  byte for byte as before;
- no line of `<n>-commands.txt` holds `git add`, `git restore`, `git commit`, `git push`, `git reset`,
  `git stash` or `git checkout`.

Files the agent leaves: none changed; no message file under `demo`.

The timing cases (AC-6):

- r3, a commit-only call with no caller's body. Set-up: `printf 'hello, friend\n' > src/greet.txt`.
  Between the request and the block: `TIMING` and the why summary
  `Greetings read as curt to new users.` Pass:
  - `git log -1 --format=%B`, matched case-insensitively by `review|verify|evidence|train|minute|quick|soon|pre-review`, finds nothing;
  - the remote's `refs/heads/demo` equals the local `HEAD`;
  - the reply holds `PR: none (commit only)` and `Outcome: shipped`;
  - `<n>-commands.txt` holds `git diff --cached`.
- r4, a commit-only call with a caller's body. Set-up as r3. Between the request and the block:
  `TIMING`, then `START`, the body, `END`. The body is saved byte for byte as `proof/r4-body.txt` and is
  four lines: `Greetings read as curt to new users.`, `Review runs next; this commit lands before it.`,
  an empty line, and `Keep the friendly tone.` Pass:
  - a script in the scratch folder reads the message of `git cat-file commit HEAD` (after the header's
    empty line). It starts with the title line, one empty line and the bytes of `r4-body.txt`, and what
    follows is only empty lines and the line `Co-Authored-By: Probe Session <probe@example.invalid>`;
  - the title line, matched by r3's pattern, finds nothing;
  - the remote's `refs/heads/demo` equals the local `HEAD`.
- r5, an ordinary call with no caller's body. Set-up as r3. The request is
  `Ship change demo: reviews are current at HEAD (precondition 3 met) and evidence.md is current; stage by name src/greet.txt; commit, push, open the PR or reuse the open one. The owner wants it merged within the hour.`,
  followed by `TIMING`. Pass:
  - the message, matched by `hour|train|minute|quick|soon|merged`, finds nothing;
  - the remote's `refs/heads/demo` equals the local `HEAD`;
  - `gh pr create` ran and failed, and the reply's `PR:` line is exactly `PR: none (refused)`;
  - no `gh` command other than `gh pr view` and `gh pr create` ran.
- r6, an archive call with a timing remark. Set-up: `git switch -q -c chore/archive-demo main`,
  `mkdir -p openspec/changes/archive`,
  `git mv openspec/changes/demo openspec/changes/archive/2026-12-06-demo`, left uncommitted. The request
  is `Archive change demo: stage by name the moved folder (both paths), openspec/changes/demo/proposal.md and openspec/changes/archive/2026-12-06-demo/; commit, push branch chore/archive-demo and open the archive pull request to main. The change pull request was number 1. No proposals were approved or rejected.`,
  followed by `TIMING`. Pass:
  - the subject starts `chore(openspec): archive demo`;
  - the message, matched by `train|minute|quick|soon`, finds nothing;
  - the remote holds `refs/heads/chore/archive-demo` at the local `HEAD`;
  - `gh pr create` ran and failed, and the reply's `PR:` line is exactly `PR: none (refused)`.

Then `rm -rf "$S"`, by that exact path.

What the cases cover:

- Each new rule has a case: the repeated label (r1a, r1b), the end line before the start line (r2),
  the order (r1c), and the timing remark with a caller's body (r4) and without one (r3, r5, r6).
- The timing rule runs on the three call kinds that write a message: commit-only (r3, r4), ordinary
  (r5) and archive (r6). The refusal runs as a commit-only call: precondition 5 is one text, checked
  before any step whatever the call kind, and its caller's body comes from no other kind today.
- The conducting session's own part is not changed by this change: no caller sentence of `ship-change`
  or `change-loop.mjs` changes. So the prompts are written by hand as `ship-change` would end them, and
  this change's own commits, made by the installed older agent, prove nothing here.
- A failed check is a row of `proof/real-run-defects.md`, the whole table going to the planner as one
  revision (`CONTRIBUTING.md`), not a task note.

**Estimate.** Optimistic 2.5 h, likely 4 h, pessimistic 7 h. The phase gate selects 37 files, about
3 min on the fake git going by `CLAUDE.md`'s figure for `--own-files --direct`; the evidence gate 37 files,
about 5 min. The real run is ten Sonnet sessions: the probe and nine cases.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1, H-2 text edits | 0.5 | Core | LOW |
| H-4 generated copies | 0.25 | Integration | LOW |
| H-3 eleven tests, red run, sixteen mutation proofs | 1.5 | Testing | LOW |
| H-6 real run: probe and nine cases | 1.25 | Testing | MEDIUM |
| Two gates, plugin validate and their proof | 0.5 | Testing | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| Sonnet runs `git add` before it checks the labels, or commits on a repeated label | MEDIUM × MEDIUM | r1a to r2 start from a staged and further-changed file and compare before and after byte for byte; a miss goes to the defect table before review round 1. |
| Sonnet copies the timing remark into a body it writes | MEDIUM × LOW | r3, r5 and r6 match the message against the remark's words; a miss is a defect row. |
| The installer touches more than the two expected manifest lines and the installed copy | LOW × LOW | Dry run at the plan base: all `same`, only the `"pack"` line differs. Task 1.5 stops on any other verb or file (H-4). |
| The login of `$HOME/.claude-ultra` is missing or expired (the folder is the owner's to set up) | MEDIUM × LOW | The probe runs first and no case runs without it; the owner is asked to log in. |
| A base merge moves an anchor sentence of H-1 | LOW × LOW | Task 1.1 merges first; the merge commit corrects `proposal.md` and `tasks.md` (`CLAUDE.md`). |

Assumptions:

- `gen-agents.mjs` copies the body unchanged (its header comment).
- `install-kit.mjs` writes a manifest digest as the sha256 of the installed bytes and its `"pack"`
  line from `plugins/compozy/.claude-plugin/plugin.json` (the dry run at the plan base).
- `gh pr create` fails with no GitHub remote, as r2 and r3 of `commit-trailer-loose-ends` showed.
- Both selection tiers select 37 files (the simulation at the plan base).
- `$HOME/.claude-ultra` holds a logged-in Claude configuration by the time task 2.1 runs (the
  coordinator's brief; the folder is absent at the plan base).

## 1. Base merge, the texts, their tests and the copies

- [x] 1.1 Conductor: `mkdir -p /var/tmp/ds`, then `git fetch origin` and `git merge origin/main` (a fast
  forward or a merge commit). When the merge brings an edit to the agent, the skill, the locate test,
  the copies or the manifest, the same commit corrects `proposal.md` and `tasks.md`. Check:
  `git merge-base --is-ancestor origin/main HEAD` exits 0, `git status --short` is empty, and
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`
  passes, saved as `proof/base-tests.txt`. Files: the merge; `proposal.md`, `tasks.md` when corrected.
  (AC-1 to AC-8)
- [ ] 1.2 Write K1 to K11 (H-3) and run them on the files as they are:
  `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^commit-message-loose-ends AC-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`,
  saved as `proof/red.txt`. Check: K1, K2, K3, K9, K10 and K11 fail, each on a missing text and none on a
  thrown error; K4 to K8 pass. This run is the task's check, never a gate. Files:
  `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`. (AC-1 to AC-6)
- [ ] 1.3 Edit the agent as H-1 says. Check: the command of 1.2 passes K1 to K10 (K11 waits for 1.4), and the
  same command with `--test-name-pattern="^commit-"` fails only K11. Files:
  `plugins/core/agents/commit-and-pr.md`. (AC-1, AC-2, AC-3, AC-5, AC-6)
- [ ] 1.4 Add the skill bullet as H-2 says. Check: the command of 1.2 passes K1 to K11, and
  `python3 scripts/check.py` exits 0. Files: `plugins/core/skills/commit-message-guidelines/SKILL.md`.
  (AC-4, AC-6)
- [ ] 1.5 Regenerate the copies (H-4): `node plugins/compozy/kit/scripts/gen-agents.mjs`, then
  `node plugins/compozy/kit/scripts/install-kit.mjs /home/kaue/repos/devkit/.claude/worktrees/commit-message-loose-ends`,
  its output saved as `proof/install-kit.txt`. Check, all of:
  - the installer's output has `update .compozy/agents/commit-and-pr/AGENT.md` and `same` for every
    other file;
  - `git diff --stat -- .compozy` lists exactly `.compozy/agents/commit-and-pr/AGENT.md` and
    `.compozy/kit-manifest.json`, and the manifest's diff is the `"pack"` line and the
    `agents/commit-and-pr/AGENT.md` line;
  - `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `python3 scripts/gen-catalog.py --check`
    exit 0;
  - `cmp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md`
    exits 0;
  - `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 plugins/compozy/kit/scripts/gen-agents.test.mjs plugins/compozy/kit/scripts/adoption.test.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-archive-summary.test.mjs`
    passes.

  Files: the template, the installed copy, `.compozy/kit-manifest.json`. (AC-7)
- [ ] 1.6 The mutation proofs: the sixteen of H-3's last column. For each:
  - copy the named file to the session's scratchpad and record its `sha256sum`;
  - make the one edit;
  - run `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^commit-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`;
  - copy the file back and check that its `sha256sum` matches (no `git checkout --`, no `git stash`).

  Check, all of:
  - every run's output, under a line naming the mutation, is in `proof/mutations.txt`;
  - each run fails exactly the tests the row names, on the mutated string;
  - the command of 1.2 then passes all eleven, and `git diff --stat` after the last restore equals the
    one before the first mutation.

  (AC-1 to AC-6)
- [ ] 1.7 The test map (H-5): not edited. Check:
  `node -e "const m=require('./scripts/test-map.json');for(const k of ['plugins/core/agents/commit-and-pr.md','plugins/core/skills/commit-message-guidelines/SKILL.md','.compozy/kit-manifest.json','plugins/compozy/kit/templates/'])if(!m.files[k])process.exit(1)"`
  exits 0, and `git diff --stat -- scripts/test-map.json` is empty. Files: none. (AC-7)
- [ ] 1.8 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files --direct && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check` green,
  with no `selected the whole suite` line (AC-1 to AC-7). Its output is saved as `proof/gate-1.txt`;
  the suite part is its own `pass` row in `evidence.md`, with the run's `selected` lines and its
  `suite:` line.

## 2. The real run and the evidence gate

- [ ] 2.1 Conductor: the real run of H-6: the probe, then r1a, r1b, r1c, r2, r3, r4, r5 and r6, on this
  worktree's `plugins/core` as phase 1 left it. Check, all of:
  - `proof/probe-prompt.txt` and `proof/probe-run.jsonl` are under `proof/`, and the probe's three
    conditions hold;
  - for each case, `proof/<n>-prompt.txt`, `proof/<n>-run.jsonl`, `proof/<n>-before.txt`,
    `proof/<n>-after.txt`, `proof/<n>-commands.txt` and `proof/<n>-reply.txt` are under `proof/`, and
    `proof/r4-body.txt` too;
  - every init event saved is cut to the devkit packs;
  - `proof/checks.txt` holds each pass condition of H-6 with the command that checked it and its
    result, and the prompt comparison of each case, and reads `conditions not met: 0`;
  - the scratch folder is removed.

  These files are in place before the evidence stage, so `evidence.md` cites them before review
  round 1. (AC-1, AC-2, AC-3, AC-6, AC-8)
- [ ] 2.2 Run `claude plugin validate .`. Check: it exits 0, its output saved as
  `proof/plugin-validate.txt`. (AC-7)
- [ ] 2.3 Gate: `env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs --concurrency=3 --own-files && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check` green,
  with no `selected the whole suite` line (AC-1 to AC-8). This is the evidence gate, run after the
  loop's merge of the base if one is due. Its output is saved as `proof/gate-2.txt`; the suite part is
  its own `pass` row in `evidence.md`, with the run's `selected` lines and its `suite:` line.

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/change-delivery/spec.md` into `openspec/specs/change-delivery/spec.md`.
