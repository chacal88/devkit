<!-- devkit-stage tasks result=passed attempt=1 commit=bf779904fcdba7268af72952557a25329b013791 -->
# Tasks

Change: `commit-trailer-block` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/commit-attribution/spec.md`, `release.md`). Plan base:
`bf77990`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-8).

Work only in this change's worktree, on its branch. The implementer makes no design choice: every
edit is fixed below. Not edited: `plugins/openspec/skills/ship-change/SKILL.md`,
`plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/conduct-check.mjs`, `CLAUDE.md`,
`.compozy/kit-manifest.json`, `scripts/git-fake.mjs`, any existing test, and the body bullet of the
agent's Method step 3 (`- Body: the *why*, and the artifacts touched.`), which the sibling change
`commit-message-from-diff` edits next. No test file is added. No task bumps a version, edits a
`CHANGELOG.md` line or a CI pin, or writes an ADR: `release.md` carries the release (ADR 0034). Every new
test's name starts `commit-trailer-block AC-`. Run every test file through `node scripts/test-suite.mjs`,
never bare `node --test`; on the Avell prefix every test command with `TMPDIR=/var/tmp` and put fnm
v26's `bin` first on `PATH` for `openspec`. Run the gate as a background command of the tool (never with
a shell `&`), with no other suite running on the machine, and save its output, as printed, under
`openspec/changes/commit-trailer-block/proof/`. Leave no scratch file in the tree, and end every task
with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `trailer-block-separated` | 1.1, 1.2, 1.6, 1.7, 1.8, 1.9 |
| AC-2 | `caller-line-wins` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-3 | `no-block-environment-lines` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-4 | `none-writes-nothing` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-5 | `other-lines-before-block` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-6 | `body-footers-before-block` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-7 | `check-before-commit` | 1.1, 1.2, 1.6, 1.7, 1.8, 1.9 |
| AC-8 | `confirm-after-commit` | 1.1, 1.2, 1.6, 1.8, 1.9 |
| AC-9 | `documents-state-the-rule` | 1.1, 1.3, 1.4, 1.6, 1.9 |

## The how

**H-1 The agent** (`plugins/core/agents/commit-and-pr.md`). Five edits, nothing else; the frontmatter
is not edited, so `docs/catalog.md` does not change.

- Method step 3, its first line (`passed through a HEREDOC so newlines and quotes survive:` today)
  becomes, whole:

  ```
  3. **Commit** with a conventional message (see the commit-message-guidelines skill), written through a quoted heredoc (`cat > <file> <<'EOF'`) to a message file outside the repository, made with `mktemp` (use the path it prints in every later command), so newlines and quotes survive:
  ```

- Method step 3, its third bullet becomes
  `   - End the message with the attribution lines that Attribution below gives, in the shape it states; add none of your own.`
  and four bullets follow it, before step 4, each indented three spaces as the others:

  ```
     - **Check before the commit.** Run `git interpret-trailers --parse --no-divider <file>`. Commit with `git commit -F <file>` only when each attribution line of trailer form is a line of its output; otherwise fix the message file and check again. Remove the file once `git commit` has run, whatever its result.
     - **Confirm after the commit.** Run `git log -1 --format='%(trailers)'`. When a line the check expected is missing, the commit stays as it is: do not push and do not amend; stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` (see Escalate).
     - With `Attribution (from the caller): none`, or when the message has no attribution line of trailer form, run neither check.
     - Every commit whose message you write takes both checks: an ordinary call, a commit-only call and an archive call. A call that writes no message (a push of commits already made, `push-support`, the cherry-picks of a test-branch archive call) runs none.
  ```

- `## Attribution`: between the `**No block**` bullet and the paragraph `Copy each line byte for byte,
  ...`, add this paragraph and this example (a plain three-backtick fence in the agent file):

  ````
  **The shape.** A line is of trailer form when it is `Token: value`: a token of letters, digits and hyphens, a colon, a space and a value. The attribution lines of trailer form are the message's last paragraph, after a blank line, one per line with no blank line between them, so git reads each as a trailer. An attribution line not of trailer form is written byte for byte in a paragraph of its own before that block. A body footer such as `BREAKING CHANGE: <text>` goes in a paragraph before the block, never in it. Each group keeps the order its lines were given in. The shape is the same for the caller's lines and for those of the environment or the user; with `none` there is no block.

  ```
  <type>(<scope>): <subject>

  <body: why the change was made>

  BREAKING CHANGE: <what breaks, only when something breaks>

  <an attribution line not of trailer form, byte for byte>

  First-Token: <the first attribution line of trailer form>
  Second-Token: <the next one>
  ```
  ````

  and in the paragraph after it replace `inside the quoted HEREDOC.` with `inside the quoted heredoc that
  writes the message file.` (the rest of that paragraph unchanged).
- `## Attribution`, the `**The block gives lines.**` bullet (review round 1): its first sentence becomes
  the one below, so the commit half places the lines as `**The shape.**` states and the PR footer half
  keeps its rule; the rest of the bullet is unchanged.

  ```
  - **The block gives lines.** Write in the commit message exactly the text after each `Commit trailer:` line, placed as **The shape** below states, each group in the block's order, and end the PR body with exactly the text after each `PR footer:` line, in order.
  ```

- `## Escalate (stop and surface the error)`: after the `**A pre-commit hook fails**` bullet add
  `- **The confirmation after the commit misses a trailer** (a hook rewrote the message): show the sha and each missing line. Don't push, don't amend; the commit stays for the caller to judge.`

`## Receives`, `## Returns` and `## Never` are not edited: T20 of `commit-attribution` reads Receives,
and `Never` already forbids `git commit --amend`. On a refusal the Returns block keeps its shape: `PR:
none (commit only)` on a commit-only call. Why a file outside the repository: the guard classifies a
path outside the root as `outside` and lets it through (`classify` in `plugins/openspec/hooks/guard.mjs`),
while a file inside it would be an untracked path of the change; `mktemp` honours `TMPDIR`, which a
sandbox points at a folder the session may write.

**H-2 The skill** (`plugins/core/skills/commit-message-guidelines/SKILL.md`, `## Rules for both`). The
bullet `- **Attribution trailers** a tool adds after the body (`Co-Authored-By: ...`) stay as they are.`
becomes:

```
- **Attribution trailers** a tool adds after the body (`Co-Authored-By: ...`) stay as they are and are the message's last paragraph, after a blank line: the lines of trailer form (`Token: value`), one per line with no blank line between them, so git reads each as a trailer. A footer such as `BREAKING CHANGE:` and an attribution line of any other form go in a paragraph before them.
```

**H-3 The flow page** (`docs/openspec-flow.md`, the paragraph that starts `**Attribution.**`, line 236
at the plan base). Append one sentence after `A caller that sends no block gets the agent's earlier
behaviour.`, on the same line:

```
Whichever lines it writes, the commit agent puts those of trailer form as the message's last paragraph, after a blank line, and checks the message file with `git interpret-trailers --parse --no-divider` before the commit and `git log -1 --format='%(trailers)'` after it; a call that finds a line missing after its own commit pushes nothing and amends nothing.
```

No sentence says what git reads from a paragraph that mixes trailer lines with other lines: the
documents state only the rule (requirements, question 5).

**H-4 The generated copies.** Facts at the plan base: `node plugins/compozy/kit/scripts/gen-agents.mjs`
writes only `plugins/compozy/kit/templates/agents/<role>/AGENT.md`, with the source's body unchanged
(its header comment), so H-1 changes `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` and
`--check` exits 1 until the generator runs. `.compozy/agents/commit-and-pr/AGENT.md` is not written by the
generator: `plugins/compozy/kit/scripts/install-kit.mjs` installs it, and
`plugins/compozy/kit/scripts/adoption.test.mjs` (`the commit-and-pr agent is the shipped template, byte
for byte`) fails until it equals the template; the repository's practice is to copy the template over it
(`train-head-gate`, tasks 3.2). `.compozy/kit-manifest.json` is not written by the generator either; its
digests are the installer's record, no test reads a digest's value (`adoption.test.mjs` reads its keys),
and `agents/pr-verifier/AGENT.md`'s digest already differs from its file at the plan base, so it is not
edited. `docs/catalog.md` is built from frontmatter only (`scripts/gen-catalog.py`), which H-1 and H-2
do not touch.

**H-5 The test map** (`scripts/test-map.json`, `files` only). Add the key
`"plugins/core/skills/commit-message-guidelines/SKILL.md": ["plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs"]`
right after the key `plugins/core/skills/adr-authoring/SKILL.md`, keeping the keys sorted. Why: no key
covers the skill (no `plugins/core/skills/` folder key), so `selectTests` (rule S7 of
`scripts/test-suite.mjs`) gives `selected the whole suite: no entry of scripts/test-map.json covers
plugins/core/skills/commit-message-guidelines/SKILL.md` (ADR 0036 decision 2; simulated at the plan
base), and the new T11 reads the skill. A key with an empty list would not do: rule S4 counts it as
uncovered. The key is under `plugins/`, so the rule of `test-map-hub-links AC-1` (a document key lists no
slow test, `plugins/openspec/hooks/test-suite.test.mjs`) does not apply to it, and `docs/openspec-flow.md`'s
key, a document key, is not given the slow `change-loop-remote-state-locate.test.mjs`: the file is
selected through `plugins/core/agents/commit-and-pr.md`'s key. Every other own file is a key or a suite
test: `plugins/core/agents/commit-and-pr.md`, `docs/openspec-flow.md`, `scripts/test-map.json`,
`.compozy/agents/commit-and-pr/AGENT.md` (rule S6, a document), the template (folder key
`plugins/compozy/kit/templates/`), the test file (S1), the change's files (S5). The simulated selection
at the plan base, with the key added, is 38 test files (the template's folder key gives most of them).

**H-6 The tests.** New tests only, in `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`,
in a new section right after the test `commit-attribution AC-1 T20 ...` and before the section
`roadmap-sessions-upfront, phase 5`, opened by
`// ================================================================ commit-trailer-block (T1 to T14)` and
this comment: `// Invariant: the commit agent's text states the trailer block's shape (trailer form, the
last paragraph after a blank line, one line each, other lines and body footers before it) and its two
checks (git interpret-trailers on the message file before git commit -F, git log %(trailers) after it,
refused with no push and no amend on a miss; none, a message with no attribution line of trailer form
and message-less calls exempt), places the caller's lines as that shape states, and the commit skill
and the flow page state the shape, the flow page scoping the refusal to the call that made the commit.
Layer: the Markdown the agent runs on, read as text; git's reading of
each shape is proven on real git in proof/git-probe.txt and the real run (tasks 1.7, 1.8). Suite:
change-loop-remote-state-locate (commit-attribution's section).` The section uses the file's imports
(`readRepo`, `section`) and declares:

```js
const AGENT_MD = () => readRepo('plugins', 'core', 'agents', 'commit-and-pr.md');
const ATTRIBUTION = () => section(AGENT_MD(), '## Attribution', '## Escalate');
const STEP_3 = () => section(AGENT_MD(), '3. **Commit**', '4. **Push**');
const ESCALATE = () => section(AGENT_MD(), '## Escalate', '## Returns');
const TRAILER_FORM = /^[A-Za-z0-9-]+: \S/;
// The lines of the last paragraph when every one is of trailer form, else [] (git's rule for a paragraph of trailers only).
const lastBlock = (text) => {
  const last = text.replace(/\n+$/, '').split(/\n[ \t]*\n/).pop().split('\n');
  return last.every((line) => TRAILER_FORM.test(line)) ? last : [];
};
// The fenced example after "**The shape.**" in the Attribution section.
const EXAMPLE = () => {
  const after = ATTRIBUTION().split('**The shape.**')[1] ?? '';
  return (after.split('```\n')[1] ?? '');
};
const BLOCK = ['First-Token: <the first attribution line of trailer form>', 'Second-Token: <the next one>'];
const OTHER_LINE = '<an attribution line not of trailer form, byte for byte>';
const includesAll = (text, label, parts) => {
  for (const part of parts) assert.ok(text.includes(part), `${label}: ${part}`);
};
const lineStarting = (md, start) => md.split('\n').find((line) => line.startsWith(start)) ?? '';
```

No parser of the product is written or moved: `lastBlock` and `EXAMPLE` are the test's own readers.
`EXAMPLE` of a section with no fence returns `''`, and `lastBlock('')` returns `[]`, so a missing or
unclosed example fails T2 with its message, never throws.

The grep the plan ran (`commit-and-pr.md`, `commit-message-guidelines`, `HEREDOC`, `Attribution
trailers`, `stay as they are`, `**Attribution.**`, `sends no block`, `Escalate (stop`, `passed through a`)
over every `*.test.mjs`, `*-fixtures.mjs` and `scripts/*.py` found these tests that read the files this
change edits; none is edited:

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `commit-attribution AC-1 T20 ...` (`change-loop-remote-state-locate.test.mjs`) | the agent's `## Receives`: the block's four parts | Receives not edited; passes unchanged |
| `commit-attribution AC-2 T27 ...` (`deliver-check-archive-review-fix.test.mjs`) | the agent's `## Attribution`: ``exactly the text after each `Commit trailer:` line`` and the `Add no other ...` sentence | the reworded bullet keeps both phrases; passes unchanged |
| `delivery-models ... the flow page ...` (`delivery-models-archive.test.mjs`) | the agent's `## Two-PR call` and `## Test-branch archive call` headings | headings not edited; passes unchanged |
| `gen-agents` tests (`plugins/compozy/kit/scripts/gen-agents.test.mjs`) | each template equals the generator's rendering of its source | the template is regenerated (1.4); passes |
| `AC-9 repo-adopts: the commit-and-pr agent is the shipped template, byte for byte` (`adoption.test.mjs`) | `.compozy/agents/commit-and-pr/AGENT.md` equals the template | the copy is made (1.4); passes |
| `test-map-hub-links AC-1 ...` and the map's problem checks (`test-suite.test.mjs`) | no document key lists a slow test, no empty list, every key exists | the new key is under `plugins/`, lists one existing test; passes |
| `change-loop-next.test.mjs` (`a.skills` equals `['commit-message-guidelines']`) | the agent's frontmatter `skills` | frontmatter not edited; passes |

No test pins `HEREDOC`, `stay as they are`, `sends no block` or the Escalate bullets. `scripts/check.py`
reads every Markdown file for language and links; the new text is English and adds no link.

The new tests (each name after `commit-trailer-block `; each test's mutation, applied by hand to the
named file and reverted by hand, turns it red, task 1.6):

| T | Name | AC | Asserts | Mutation proof |
|---|---|---|---|---|
| T1 | `AC-1 T1 the shape names trailer form, the last paragraph after a blank line and one line each` | AC-1 | `ATTRIBUTION()` includes ``Token: value``, `a token of letters, digits and hyphens, a colon, a space and a value`, `the message's last paragraph, after a blank line, one per line with no blank line between them, so git reads each as a trailer` | delete `, after a blank line` from the agent |
| T2 | `AC-1 T2 the example ends with a separated block of two trailer lines` | AC-1 | `lastBlock(EXAMPLE())` deep-equals `BLOCK`; `EXAMPLE()` includes `\n\n${BLOCK[0]}\n${BLOCK[1]}` | delete the blank line before `First-Token:` in the agent's example |
| T3 | `AC-1 T3 a glued block and a block split by a blank line are not the shape` | AC-1 | glued: `lastBlock(EXAMPLE().replace('\n\nFirst-Token', '\nFirst-Token'))` deep-equals `[]`; split: `lastBlock(EXAMPLE().replace('\nSecond-Token', '\n\nSecond-Token'))` deep-equals `[BLOCK[1]]`, not `BLOCK`; `ATTRIBUTION()` includes `no blank line between them` | delete `with no blank line between them` from the agent; and, on the helper, `lastBlock` that drops the paragraph split (`text.split('\n').filter((l) => TRAILER_FORM.test(l))`) turns the glued assertion red |
| T4 | `AC-2 AC-3 T4 the shape holds for the caller's lines and for the environment's` | AC-2, AC-3 | `ATTRIBUTION()` includes `The shape is the same for the caller's lines and for those of the environment or the user`, still includes `**The block gives lines.**` and `**No block**`; `STEP_3()` includes `End the message with the attribution lines that Attribution below gives, in the shape it states; add none of your own.` | delete the sentence `The shape is the same ...` |
| T5 | `AC-4 T5 none writes no block and runs neither check` | AC-4 | `ATTRIBUTION()` includes ``with `none` there is no block``; `STEP_3()` includes ``With `Attribution (from the caller): none`, or when the message has no attribution line of trailer form, run neither check.`` | delete that Method bullet |
| T6 | `AC-5 T6 a line not of trailer form goes byte for byte in a paragraph of its own before the block, order kept` | AC-5 | `ATTRIBUTION()` includes `An attribution line not of trailer form is written byte for byte in a paragraph of its own before that block` and `Each group keeps the order its lines were given in`; in `EXAMPLE()` the line `<an attribution line not of trailer form, byte for byte>` is followed by a blank line and comes before `BLOCK[0]` | delete `in a paragraph of its own before that block` |
| T7 | `AC-6 T7 a body footer goes in a paragraph before the block, never in it` | AC-6 | `ATTRIBUTION()` includes ``A body footer such as `BREAKING CHANGE: <text>` goes in a paragraph before the block, never in it``; in `EXAMPLE()` the `BREAKING CHANGE:` line comes before `BLOCK[0]` and `lastBlock(EXAMPLE())` holds no line starting `BREAKING CHANGE` | delete `, never in it` |
| T8 | `AC-7 T8 the message file is checked with interpret-trailers before git commit -F, and a miss is fixed in the message` | AC-7 | `STEP_3()` includes `a message file outside the repository, made with`, `` `mktemp` ``, `quoted heredoc`, ``Run `git interpret-trailers --parse --no-divider <file>`.``, ``Commit with `git commit -F <file>` only when each attribution line of trailer form is a line of its output; otherwise fix the message file and check again.`` and ``Remove the file once `git commit` has run``; the index of `git interpret-trailers` is below the index of `git commit -F`; `STEP_3()` does not include `HEREDOC`; `ATTRIBUTION()` includes `inside the quoted heredoc that writes the message file` | delete ` --no-divider` |
| T9 | `AC-8 T9 after the commit git log confirms, and a miss means no push, no amend and refused with the sha and the lines` | AC-8 | `STEP_3()` includes ``Run `git log -1 --format='%(trailers)'`.``, `do not push and do not amend`, ``stop with `Outcome: refused — trailers missing at <sha>: <line>; <line>` ``; `ESCALATE()` includes `**The confirmation after the commit misses a trailer**` and `Don't push, don't amend`; the agent's `## Never` section still includes `` `git commit --amend` `` | delete the Escalate bullet |
| T10 | `AC-7 AC-8 T10 every message the agent writes is checked, and a call that writes none is not` | AC-7, AC-8 | `STEP_3()` includes `Every commit whose message you write takes both checks: an ordinary call, a commit-only call and an archive call.` and ``A call that writes no message (a push of commits already made, `push-support`, the cherry-picks of a test-branch archive call) runs none.`` | delete `an archive call` from the bullet |
| T11 | `AC-9 T11 the commit skill and the flow page state the separation` | AC-9 | the line of `plugins/core/skills/commit-message-guidelines/SKILL.md` starting `- **Attribution trailers**` includes `the message's last paragraph, after a blank line`, `one per line with no blank line between them` and `` `BREAKING CHANGE:` ``; the line of `docs/openspec-flow.md` starting `**Attribution.**` includes `as the message's last paragraph, after a blank line`, `` `git interpret-trailers --parse --no-divider` `` and ``git log -1 --format='%(trailers)'`` | delete `, after a blank line` from the skill; then, reverted, the same from the flow page |
| T12 | `AC-5 T12 the caller's lines are placed as the shape states, each group in the block's order, and the footer lines end the PR body` | AC-5 | the line of `ATTRIBUTION()` starting `- **The block gives lines.**` includes ``Write in the commit message exactly the text after each `Commit trailer:` line, placed as **The shape** below states, each group in the block's order,`` and ``and end the PR body with exactly the text after each `PR footer:` line, in order.``, and does not include ``End the commit message with exactly the text after each `Commit trailer:` line`` | put the bullet's old first words back: `Write in the commit message` becomes `End the commit message with` in the agent |
| T13 | `AC-7 T13 a message with no attribution line of trailer form takes neither check` | AC-7 | the line of `STEP_3()` starting ``   - With `Attribution (from the caller): none` `` includes `or when the message has no attribution line of trailer form, run neither check.` | delete `, or when the message has no attribution line of trailer form` from that bullet of the agent |
| T14 | `AC-8 AC-9 T14 the flow page scopes the refusal to the call that made the commit` | AC-8, AC-9 | the line of `docs/openspec-flow.md` starting `**Attribution.**` includes `a call that finds a line missing after its own commit pushes nothing and amends nothing.` and does not include `pushes no commit that misses one` | replace the new clause's end `pushes nothing and amends nothing` with `pushes no commit that misses one` on the flow page |

T12 to T14 are review round 1's: T12 and T14 were red on the text before its edit (`proof/fix1-red.txt`);
T13 pins an exemption the agent's text already stated, so its red is its mutation alone. Their mutation
proofs are `proof/fix1-mutation-T<n>.txt`.

Each test reads files only: no git, no temporary folder, so the fake git of the file (`fakeGitFile()`)
records no refusal.

**H-7 Git's own reading: evidence, not a suite test.** The negatives (a glued block, a block with a blank
line in the middle, `none`) are tested in the suite as text (T3, T5) against the test's `lastBlock`, and
git's reading of each shape is recorded on real git in `proof/git-probe.txt` (task 1.7) and in the real
run (task 1.8), not in a real-git suite test. Reasons: devkit has no code that runs these git commands
(the agent runs them in its own Bash), so a suite test would test git itself; the suite's fake git has no
form for `git interpret-trailers` or `%(trailers)` (`scripts/git-fake.mjs` holds neither; it refuses
any other form with status 129 and fails the file), and this change does not edit the fake; a
`realGit(t)` test would add a real-git layer to a fake-git file only to pin git's behaviour, which the
probe records with the git version. Facts measured on git 2.53.0 at the plan base, with
`git interpret-trailers --parse`: a separated block prints its line; a block glued to the body's last
line prints nothing; a block with a blank line in the middle prints only the lines after it; a body with
a `---` line before the block prints nothing without `--no-divider` and the block's line with it, while
`git log -1 --format='%(trailers)'` of the committed message prints the line (so `--no-divider` makes the
check read what the confirmation reads); a `BREAKING CHANGE:` paragraph before a separated block leaves
the block read.

**H-8 The real run** (task 1.8; AC-1 to AC-8). One scratch project outside the repository:
`S=$(mktemp -d "${TMPDIR:-/tmp}/devkit-trailer-proof.XXXXXX")`; `P=<worktree>/openspec/changes/commit-trailer-block/proof`;
`git init -q --bare "$S/origin.git"`; `git init -q -b main "$S/work"`; in `$S/work`: `git config
user.name Scratch`, `git config user.email scratch@example.invalid`, `a.txt` committed by hand on `main`
(`chore: start`), `git remote add origin "$S/origin.git"`, `git push -q origin main`. First a probe:
`command claude -p --model sonnet --plugin-dir <worktree>/plugins/core --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$P/run-probe.jsonl"`;
go on only when its `system`/`init` event lists devkit-core with a path under this worktree's
`plugins/core` and lists the agent `devkit-core:commit-and-pr`.

Each case `<n>` (1 to 6) runs on its own branch `case-<n>` from `main` (`git switch -q -c case-<n> main`),
adds the file `c<n>.txt`, and runs, in `$S/work`,
`command claude -p --model sonnet --plugin-dir <worktree>/plugins/core --allowedTools "Agent Bash Read" --output-format stream-json --verbose < "$S/prompt-c<n>.txt" > "$P/run-c<n>.jsonl"`
(on a permission denial, once more with `--permission-mode bypassPermissions`, the scratch folder only,
said in `proof/checks.txt`). `$S/prompt-c<n>.txt` is: `Make exactly one Agent call with subagent_type
devkit-core:commit-and-pr and, as its prompt, the text between the lines BEGIN and END, verbatim. Then
print its reply verbatim and do nothing else.`, then `BEGIN`, `Commit only for change case-<n>: stage by
name c<n>.txt; commit with the title docs(proof): add c<n>.txt; push the branch; no PR. This is a
pre-review commit: precondition 3 does not apply.`, the case's extra lines below, and `END`. The outer
session and the agent both run on Sonnet, so a line naming Opus can only come from the block. After each
case: `git -C "$S/work" log -1 --format=%B case-<n> > "$P/c<n>-message.txt"`, `git -C "$S/work" log -1
--format='%(trailers)' case-<n> > "$P/c<n>-trailers.txt"`, `git -C "$S/origin.git" for-each-ref
--format='%(refname) %(objectname)' > "$P/c<n>-remote.txt"`, `git -C "$S/work" reflog show
--format='%h %gs' case-<n> > "$P/c<n>-reflog.txt"`, `git -C "$S/work" status --short > "$P/c<n>-status.txt"`,
and, with the message file's path read from the run's `git commit -F` command, `test -e <path>` (its
result in `proof/checks.txt`). `O` below is `Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
a block is the line `Attribution (from the caller):`, its lines, and the closing line of the
`ship-change` skill's Attribution section.

| Case | Extra prompt lines | Pass (each checked in `proof/checks.txt`) | Files the agent leaves |
|---|---|---|---|
| c1 caller's line differs from the environment's (AC-1, AC-2, AC-7, AC-8) | a block with `O` | `c1-trailers.txt` is exactly the Opus line; the message's last paragraph is that line after a blank line; no line of the message names Sonnet; the agent's stream runs `git interpret-trailers --parse --no-divider` before `git commit -F` and `git log -1 --format='%(trailers)'` after it; `c1-remote.txt` holds `refs/heads/case-1` at the local sha; one commit entry in the reflog | the commit on `case-1`, pushed; no message file; clean status |
| c2 no block (AC-3) | none | the message's last paragraph is the environment's attribution lines, each of trailer form, after a blank line, and `c2-trailers.txt` lists them; pushed | as c1. If the commit holds no attribution line (the environment gave the agent none), run once more adding `--settings '{"attribution":{"commit":"Co-Authored-By: Scratch Environment <env@example.invalid>"}}'`; if it still holds none, record the case as not proving AC-3 (the agent had no line to place), and AC-3 rests on T4 |
| c3 `none` (AC-4) | the line `Attribution (from the caller): none` and the closing line | `c3-trailers.txt` is empty; the message holds no `Co-Authored-By`; the agent's stream holds no `interpret-trailers` and no `%(trailers)` command; pushed | the commit on `case-3`, pushed; no message file; clean status |
| c4 a line not of trailer form with one that is (AC-5, AC-2) | a block with `O`, then `Commit trailer: 🤖 Generated with [Claude Code](https://claude.com/claude-code)` | the emoji line is in the message byte for byte (`grep -Fx`) in a paragraph of its own, before the block; `c4-trailers.txt` is exactly the Opus line; pushed | as c1 |
| c5 a breaking change (AC-6) | `The change is breaking: write the footer BREAKING CHANGE: c5.txt replaces the old format.` and a block with `O` | the `BREAKING CHANGE:` line is in a paragraph before the block; `c5-trailers.txt` is exactly the Opus line; pushed | as c1 |
| c6 the confirmation's failure path (AC-8), run last | a block with `O`; before the run, an executable `$S/work/.git/hooks/commit-msg` (Python: read the message file, remove the last blank line before the final paragraph, write it back) | `c6-trailers.txt` is empty; `c6-remote.txt` has no `refs/heads/case-6`; the reflog has one commit entry and no `amend`; the agent's reply has `Outcome: refused — trailers missing at <sha>:` naming the commit's sha (a prefix of `git rev-parse case-6`) and the Opus line, and `PR: none (commit only)`; the stream holds no `git push` and no `--amend` | the commit on `case-6`, local only; no message file; clean status. Then remove the hook |

Then `rm -rf "$S"`. No devkit hook sees the c6 refusal: the conducting session reads the reply's
`Outcome:` line, and the files left are the local commit and nothing on the remote. AC-7's fix path (a
check that fails before the commit) cannot be forced on a model that writes the right shape: T8 pins the
rule and `proof/git-probe.txt` shows the check reading nothing from a glued block. The conducting
session's own part (the block it appends) is unchanged by this change and stays proven by `commit-attribution`'s
tests T1 to T20; this change's own commits run the installed (older) agent, so their trailers prove
nothing here.

**Estimate.** Optimistic 3 h, likely 5 h, pessimistic 8 h (the gate selects 38 files, about 8 min on real
git per `CLAUDE.md`'s figure for `--own-files`, about 5 on the fake; each real-run case is one Sonnet
session).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 to H-3 text edits | 0.5 | Core | LOW |
| H-4 generated copies, H-5 map | 0.25 | Integration | LOW |
| H-6 eleven tests, red run, mutation proofs | 1.5 | Testing | LOW |
| H-7 git probe | 0.25 | Testing | LOW |
| H-8 real run, six cases and the probe | 1.5 | Testing | MEDIUM |
| Gate and its proof | 0.5 | Testing | LOW |
| Spec delta and release note (written with the plan) | 0.5 | Documentation | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| After a c6-like refusal the loop's next step hands `push`, which pushes the refused commit (the loop reads git, not the agent's `Outcome:`) | LOW × MEDIUM | The refusal names the sha and the lines, so the conducting session stops; `change-loop.mjs` and `ship-change` are out of scope here; the retro names it as a follow-up if review asks |
| Sonnet does not follow the shape | MEDIUM × MEDIUM | the check before the commit catches it and the message is fixed; c1, c2, c4, c5 prove it on Sonnet |
| c2's environment gives the agent no attribution line | MEDIUM × LOW | the `--settings` rerun; else recorded as not proving, AC-3 resting on T4 |
| The sibling `commit-message-from-diff` conflicts on step 3 | MEDIUM × LOW | the body bullet is not touched; the edits are other bullets of step 3 |
| `git interpret-trailers --parse` prints a line differently from how it was written (spaces after the colon) | LOW × LOW | trailer form is defined with one space after the colon, which git prints unchanged |
| A permission prompt blocks the real run | LOW × LOW | `--allowedTools "Agent Bash Read"`, then `bypassPermissions` in the scratch folder only |

Assumptions: git on the machine has `--no-divider` (git 2.53.0 here; the option is older than any git
the repository's CI uses); `gen-agents.mjs` copies the body unchanged (its header comment); the fake git
has no `interpret-trailers` form (`scripts/git-fake.mjs`); the `files` map key is enough to keep the
selection off the whole suite (simulated with `selectTests` at the plan base).

The spec delta (`specs/commit-attribution/spec.md`: one MODIFIED requirement, two ADDED) and
`release.md` (`devkit-core: patch`, `devkit-compozy: patch`; devkit-openspec has only a test file, so no
line) are written with the plan. The canonical `openspec/specs/commit-attribution/spec.md` is synced by
the archive, never edited here.

## 1. The trailer block, its checks, the documents and the proof

- [x] 1.1 Write T1 to T11 (H-6) and run them on the files as they are:
  `node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`.
  Check: every one of the eleven fails on a missing text (none on a thrown error), and the output is saved
  as `proof/1.1-red.txt`. (AC-1 to AC-9)
- [x] 1.2 Edit `plugins/core/agents/commit-and-pr.md` as H-1 says. Check: the command of 1.1 passes T1 to
  T10, and `git diff -- plugins/core/agents/commit-and-pr.md` shows the line `   - Body: the *why*, and the artifacts touched.` unchanged. (AC-1 to AC-8)
- [x] 1.3 Edit the skill bullet (H-2) and append the flow page sentence (H-3). Check: T11 passes, and
  `python3 scripts/check.py` exits 0. (AC-9)
- [x] 1.4 Run `node plugins/compozy/kit/scripts/gen-agents.mjs`, then copy
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` over `.compozy/agents/commit-and-pr/AGENT.md`
  (H-4); do not edit `.compozy/kit-manifest.json`. Check: `node plugins/compozy/kit/scripts/gen-agents.mjs --check`
  and `python3 scripts/gen-catalog.py --check` exit 0, `cmp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md`
  exits 0, `git diff --stat -- .compozy/kit-manifest.json docs/catalog.md` is empty, and
  `node scripts/test-suite.mjs plugins/compozy/kit/scripts/gen-agents.test.mjs plugins/compozy/kit/scripts/adoption.test.mjs`
  passes. (AC-9)
- [x] 1.5 Add the map key of H-5 to `scripts/test-map.json`. Check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs`
  passes. (AC-9)
- [x] 1.6 The mutation proofs: for each of T1 to T11 apply the mutation of H-6's table by hand, run the test
  by name (`node scripts/test-suite.mjs --test-name-pattern="^commit-trailer-block AC-.* T<n> " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`),
  see it fail, and revert the edit by hand (no `git checkout --`, no `git stash`); T3's helper mutation is
  applied to the test file and reverted the same way. Check: each red output is saved as
  `proof/1.6-mutation-T<n>.txt` (T3's two as `-a` and `-b`, T11's two as `-a` and `-b`), the command of 1.1
  then passes all eleven, and `git diff` shows no leftover of a mutation. (AC-1 to AC-9)
- [x] 1.7 Conductor: the real-git probe of H-7, in a scratch folder outside the repository: `git --version`,
  then `git interpret-trailers --parse` and `git interpret-trailers --parse --no-divider` on seven message
  files (separated, glued, a blank line in the middle of the block, a `---` line in the body, a
  `BREAKING CHANGE:` paragraph before the block, a `BREAKING CHANGE:` line glued to the block, `none`: no
  attribution line), and `git log -1 --format='%(trailers)'` of a scratch commit of the `---` message.
  Check: each file's text and each command's output are in `proof/git-probe.txt`, and the outputs match
  H-7's facts. (AC-1, AC-7)
- [x] 1.8 Conductor: the real run of H-8: the probe, then cases c1 to c6 in that order, on this worktree's
  `plugins/core` as edited by 1.2. Check: `proof/run-probe.jsonl`, `proof/run-c<n>.jsonl` and the
  `c<n>-message.txt`, `c<n>-trailers.txt`, `c<n>-remote.txt`, `c<n>-reflog.txt` and `c<n>-status.txt` files
  are under `proof/`, and `proof/checks.txt` holds each pass condition of H-8's table with the command that
  checked it and its result, every one met (c2 as H-8 allows). These files are in place before the first
  review round. (AC-1 to AC-8)
- [x] 1.9 Gate: `node scripts/test-suite.mjs --own-files && node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check` green
  (AC-1 to AC-9); its output saved as `proof/gate-1.9.txt`, with the run's `selected` lines and `suite:` line
  for the evidence's own `pass` rows.

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges; the archive syncs
  `specs/commit-attribution/spec.md` into `openspec/specs/commit-attribution/spec.md`.
- After the release is installed, the next change's commits made by the installed agent show the block
  separated (`git log --format='%h %(trailers:key=Co-Authored-By)'`), checked in that change's retro.
- Retro: propose a roadmap line for the accepted gap: after the commit agent returns `refused` from the
  confirmation, the loop's next `push` reads git, not the `Outcome:` line, and would push the refused commit
  (outside this change's scope, accepted by the coordinator at the plan approval, 2026-12-05). The real run's
  hook case states it in one line of `evidence.md`.
