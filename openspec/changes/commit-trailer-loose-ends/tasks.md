<!-- devkit-stage tasks result=passed attempt=1 commit=775968366e4cd31981a7ccd7783b00cf7e906bc9 -->
# Tasks

Change: `commit-trailer-loose-ends` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `specs/commit-attribution/spec.md`, `release.md`). Plan base:
`7759683`. Script: `devkit-lite` (no `design.md`: the how is below, H-1 to H-7).

## Working rules

- Work only in this change's worktree, on its branch, with absolute paths. The implementer makes no
  design choice: every edit is fixed below.
- Not edited:
  - `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/skills/ship-change/SKILL.md` and
    `plugins/openspec/hooks/conduct-check.mjs`;
  - `docs/openspec-flow.md` and `CLAUDE.md`;
  - `scripts/test-map.json` and `scripts/git-fake.mjs`;
  - any existing test;
  - the agent's frontmatter, so `docs/catalog.md` does not change;
  - `## Receives`, `## Method` and `## Never` of the agent.
- No test file is added. No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes an
  ADR: `release.md` carries the release (ADR 0034).
- Every new test's name starts `commit-trailer-loose-ends AC-`.
- Run every test file through `node scripts/test-suite.mjs`, never bare `node --test`, always with
  `--concurrency=3`. Never run the whole suite.
- On the Avell, prefix every test command with `TMPDIR=/var/tmp` and put fnm v26's `bin` first on `PATH`
  for `openspec`.
- Run a gate as a background command of the tool, never with a shell `&`, with no other suite running on
  the machine. Save its output, as printed, under `openspec/changes/commit-trailer-loose-ends/proof/`.
- Leave no scratch file in the tree, and end every task with `git status --short`.

| Id | Slug | Tasks |
|---|---|---|
| AC-1 | `footer-before-block` | 1.1, 1.2, 1.3, 1.5, 1.6, 2.1, 2.2 |
| AC-2 | `refused-pr-value` | 1.1, 1.4, 1.5, 1.6, 2.1, 2.2 |
| AC-3 | `pin-whatever-its-result` | 1.1, 1.5, 1.6, 2.2 |
| AC-4 | `pin-printed-path` | 1.1, 1.5, 1.6, 2.2 |
| AC-5 | `pin-escalate-show` | 1.1, 1.5, 1.6, 2.2 |

## The how

**H-1 The agent** (`plugins/core/agents/commit-and-pr.md`). Three edits, nothing else.

- `## Attribution`, the paragraph that starts `**The shape.**`: right after its sentence
  ``A body footer such as `BREAKING CHANGE: <text>` goes in a paragraph before the block, never in it.``,
  on the same line, insert one space and this sentence:

  ```
  A body footer of trailer form, such as `Refs: #<n>` or `Closes: #<n>`, goes in that paragraph before the block too, never in it, so git reads only the attribution lines as trailers.
  ```

  The paragraph's other sentences are unchanged. In particular the `BREAKING CHANGE:` sentence stays as
  it is, because T7 pins it.
- `## Attribution`, the fenced example: right after the line
  `BREAKING CHANGE: <what breaks, only when something breaks>`, add the line `Refs: #<n>`, with no blank
  line between the two. The example then reads:

  ```
  <type>(<scope>): <subject>

  <body: why the change was made>

  BREAKING CHANGE: <what breaks, only when something breaks>
  Refs: #<n>

  <an attribution line not of trailer form, byte for byte>

  First-Token: <the first attribution line of trailer form>
  Second-Token: <the next one>
  ```

- `## Returns`: the fenced block becomes

  ```
  Commit: <sha> <title>
  PR: <url> | none (commit only) | none (refused)
  Outcome: shipped | refused — <reason>
  ```

  Between the closing fence and the line `No narration.` comes this paragraph, with a blank line on each
  side:

  ```
  `<url>` is the URL `gh pr create` printed, or that of the open PR `gh pr view` found (Method step 5). An ordinary call or an archive call refused before a PR is opened gives `none (refused)`, whatever stopped it: a precondition, a secret, the confirmation after the commit, a failed push or a failed `gh pr create`. A commit-only call gives `none (commit only)`, refused or not. Never write a URL `gh` did not print, nor any other `none` value.
  ```

Method step 4 keeps `report \`PR: none (commit only)\`` as it is. The `Commit:` line of a call refused
before its commit is out of scope (proposal non-goals).

**H-2 The skill** (`plugins/core/skills/commit-message-guidelines/SKILL.md`, `## Rules for both`, the
bullet that starts `- **Attribution trailers**`). Its last sentence
``A footer such as `BREAKING CHANGE:` and an attribution line of any other form go in a paragraph before them.``
becomes:

```
A body footer, such as `BREAKING CHANGE:` or one of trailer form such as `Refs:` or `Closes:`, and an attribution line of any other form go in a paragraph before them.
```

The rest of the bullet is unchanged. T11 reads `` `BREAKING CHANGE:` `` from this line, and the new
sentence keeps it.

**H-3 The generated copies**, written only by their generators.

- `node plugins/compozy/kit/scripts/gen-agents.mjs` writes
  `plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md` with the source's body unchanged (its
  header comment).
- `node plugins/compozy/kit/scripts/install-kit.mjs /home/kaue/repos/devkit/.claude/worktrees/commit-trailer-loose-ends`
  writes the installed copy and its digest:
  - it updates `.compozy/agents/commit-and-pr/AGENT.md`, a file equal to its recorded digest;
  - it rewrites that file's `sha256:` line in `.compozy/kit-manifest.json`, the form
    `refused-commit.test.mjs` T13 compares with the installed file's sha256.
- Fact at the plan base: the installer, run on a copy of `.compozy/` in a scratch folder, printed `same`
  for every file and left `.compozy/` byte-equal, the manifest included. After H-1 it should print
  `update .compozy/agents/commit-and-pr/AGENT.md` and `same` for every other file.
- No file is edited by hand. If the installer prints any other verb, or `git diff --stat -- .compozy`
  lists a third file, stop and report it: that is drift this plan does not cover.

**H-4 The tests.** New tests only, in `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`.
They go after the test `commit-trailer-block AC-8 AC-9 T14 ...` and before the section
`commit-message-from-diff`. They reuse the section's helpers `AGENT_MD`, `ATTRIBUTION`, `STEP_3`,
`ESCALATE`, `EXAMPLE`, `lastBlock`, `BLOCK`, `includesAll` and `lineStarting`, and the file's imports
`section` and `assert`.

The block opens with this comment and these declarations:

```js
// ---------------------------------------------------------------- commit-trailer-loose-ends (L1 to L5)
// Invariant: a body footer of trailer form goes before the block in the agent's text, its example and the commit skill; the Returns block
// gives `none (refused)` to an ordinary or archive call refused before a PR, and no made-up value; step 3 and Escalate keep the clauses
// `whatever its result`, `use the path it prints` and `show the sha and each missing line`. Each test also shows that the text with its
// clause removed or moved fails it. Layer: the Markdown the agent runs on, read as text; the real run (task 2.1) shows the agent
// follows it. Suite: change-loop-remote-state-locate (commit-trailer-block's section).
const RETURNS = () => section(AGENT_MD(), '## Returns', '## Never');
const REFS = 'Refs: #<n>';
const PR_VALUES = ['<url>', 'none (commit only)', 'none (refused)'];
const prValues = (text) => lineStarting(text, 'PR: ').slice('PR: '.length).split(' | ');
// The text with its first copy of `clause` removed, after asserting the clause is there.
const without = (text, clause) => {
  assert.ok(text.includes(clause), `present: ${clause}`);
  return text.replace(clause, '');
};
```

The helpers parse no product format: `prValues` of a text with no `PR: ` line gives `['']`. That never
equals `PR_VALUES`, so a missing line fails L2 with its message and does not throw. The same holds for
`lastBlock` and `EXAMPLE`, as in T2.

The five tests (each name follows `commit-trailer-loose-ends `):

| T | Name | AC | Asserts (the positive side) | In-test negative side | Mutation proof (by hand, task 1.6) |
|---|---|---|---|---|---|
| L1 | `AC-1 L1 a body footer of trailer form goes before the block, in the text, the example and the skill` | AC-1 | `ATTRIBUTION()` includes H-1's sentence; `EXAMPLE().split('\n')` includes `REFS`; the index of `REFS` in `EXAMPLE()` is below the index of `BLOCK[0]`; `lastBlock(EXAMPLE())` deep-equals `BLOCK`; the skill's line starting `- **Attribution trailers**` includes ``or one of trailer form such as `Refs:` or `Closes:`, `` | `moved = EXAMPLE().replace('\n' + REFS, '').replace(BLOCK[1], BLOCK[1] + '\n' + REFS)`: `lastBlock(moved)` deep-equals `[...BLOCK, REFS]` (git would read the footer as a trailer) and is not `BLOCK` | (a) move `Refs: #<n>` in the agent's example to the line after `Second-Token: ...`; (b) delete H-1's sentence; (c) delete `` or one of trailer form such as `Refs:` or `Closes:`, `` from the skill |
| L2 | `AC-2 L2 a refused ordinary or archive call gives PR none (refused), and no other value is made up` | AC-2 | `prValues(RETURNS())` deep-equals `PR_VALUES`; `RETURNS()` includes ``An ordinary call or an archive call refused before a PR is opened gives `none (refused)` ``, ``A commit-only call gives `none (commit only)`, refused or not.`` and ``Never write a URL `gh` did not print, nor any other `none` value.``; the line of `RETURNS()` starting `Outcome: ` includes `refused — <reason>` | `prValues(RETURNS().replace('none (refused)', 'none (creation failed)'))` (run c9's made-up value) is not `PR_VALUES`, and neither is `prValues(without(RETURNS(), ' \| none (refused)'))` (the old line) | (a) delete ` \| none (refused)` from the agent's PR line; (b) delete the sentence `Never write a URL ...` |
| L3 | `AC-3 L3 the message file is removed once git commit has run, whatever its result` | AC-3 | the line of `STEP_3()` starting `   - **Check before the commit.**` includes ``Remove the file once `git commit` has run, whatever its result.`` | the same line of `without(STEP_3(), ', whatever its result')` does not include that sentence | delete `, whatever its result` from the agent |
| L4 | `AC-4 L4 every later command uses the path mktemp printed` | AC-4 | the line of `STEP_3()` starting `3. **Commit**` includes ``made with `mktemp` (use the path it prints in every later command)`` | the same line of `without(STEP_3(), ' (use the path it prints in every later command)')` does not include it | delete ` (use the path it prints in every later command)` from the agent |
| L5 | `AC-5 L5 the Escalate bullet shows the sha and each missing line` | AC-5 | the line of `ESCALATE()` starting `- **The confirmation after the commit misses a trailer**` includes `(a hook rewrote the message): show the sha and each missing line.` | the same line of `without(ESCALATE(), 'show the sha and each missing line. ')` does not include `show the sha and each missing line.` | delete `show the sha and each missing line. ` from the agent; `refused-commit.test.mjs` T12 also goes red |

Red first: L1 and L2 fail on the text at the plan base, each on a missing text. L3, L4 and L5 pin text
that already exists, so they pass at once, and their red is their mutation alone.

The grep the plan ran found these tests that read the files this change edits. The grep covered every
`*.test.mjs`, `*-fixtures.mjs` and `scripts/*.py`, and searched for:
- `commit-and-pr`, `commit-message-guidelines` and `'## Returns'`;
- `PR: `, `none (commit only)` and `Outcome: shipped`;
- `BREAKING CHANGE`, `First-Token` and `Second-Token`;
- `Refs:` and `Attribution trailers`.

None of these tests is edited:

| Existing test (file) | What it reads | Effect of this change |
|---|---|---|
| `commit-trailer-block` T1, T7 (`change-loop-remote-state-locate.test.mjs`) | sentences of `**The shape.**` | kept word for word; pass |
| `commit-trailer-block` T2, T3, T6, T7 (same file) | `EXAMPLE()`: the last paragraph, the blank line before `First-Token`, `OTHER_LINE` followed by a blank line, `BREAKING CHANGE:` before the block | `Refs: #<n>` joins the `BREAKING CHANGE:` paragraph; the last paragraph is still `BLOCK`; T3's replacements still apply; pass |
| `commit-trailer-block` T8, T9, T10, T13 (same file) | step 3 and Escalate | not edited; pass |
| `commit-trailer-block` T11 (same file) | the skill line: ``the message's last paragraph, after a blank line``, `one per line with no blank line between them`, `` `BREAKING CHANGE:` `` | all three kept; pass |
| `commit-attribution` T20 (same file) and T27 (`deliver-check-archive-review-fix.test.mjs`) | `## Receives`; the `**The block gives lines.**` bullet | not edited; pass |
| `format: commit-and-pr names commit-only, an open PR, and the PR body contents` (`deliver-check-cli.test.mjs`) | `/PR: none \(commit only\)/` in the agent | the PR line still holds `PR: <url> \| none (commit only)`, and step 4 is unchanged; pass |
| `push-after-refused-commit` T12, T13 (`refused-commit.test.mjs`) | step 3's Confirm bullet and the Escalate bullet, exactly; the same bullet in both copies; the manifest digest of the installed copy | bullets not edited; the copies and the digest are rewritten by H-3; pass |
| `gen-agents` tests (`gen-agents.test.mjs`) | each template equals the generator's rendering of its source | regenerated (task 1.4); pass |
| `AC-9 repo-adopts ...` (`adoption.test.mjs`) | the installed copy equals the template; the manifest's keys | installer run (task 1.4); pass |
| `stage-roles ...` (`change-loop-compozy.test.mjs`, `change-loop-compozy-triage.test.mjs`) | the headings `## Receives`, `## Method`, `## Returns`, `## Never` | headings kept; pass |
| `change-loop-next.test.mjs` (`a.skills` equals `['commit-message-guidelines']`) | the agent's frontmatter | not edited; pass |

`scripts/check.py` reads every Markdown file for language and links. The new text is English and adds no
link.

**H-5 The test map.** Not edited. Facts at the plan base:
- `selectTests` was simulated with the own files `plugins/core/agents/commit-and-pr.md`,
  `plugins/core/skills/commit-message-guidelines/SKILL.md`, the template, `.compozy/agents/commit-and-pr/AGENT.md`,
  `.compozy/kit-manifest.json`, the test file and the change's files.
- It returned `files` in both the `direct` tier and the full tier, with 37 test files each and no uncovered
  path, so nothing selects the whole suite.
- The own files with no exact `direct` key fall back to their full-tier entry, so the two tiers select
  the same files here.
- How each own file is covered:
  - the template, by the folder key `plugins/compozy/kit/templates/`;
  - the agent and the skill, by their own keys;
  - the manifest, by its own key;
  - the installed copy, by rule S6 (a document);
  - the test file, by rule S1.

**H-6 The real run** (task 2.1; AC-1, AC-2). Run by the conducting session on this worktree's
`plugins/core` as edited by phase 1.

Set-up. Let `W` be `/home/kaue/repos/devkit/.claude/worktrees/commit-trailer-loose-ends` and
`P=$W/openspec/changes/commit-trailer-loose-ends/proof`.

1. Create the scratch project outside the repository:
   - `S=$(mktemp -d /var/tmp/devkit-loose-ends-proof.XXXXXX)`;
   - `git init -q --bare "$S/origin.git"`;
   - `git init -q -b main "$S/work"`.
2. In `$S/work`:
   - `git config user.name Scratch` and `git config user.email scratch@example.invalid`;
   - commit `a.txt` by hand on `main` (`chore: start`);
   - commit `openspec/changes/case-3/proposal.md` (one line) by hand on `main` (`chore: add case-3`);
   - `git remote add origin "$S/origin.git"` and `git push -q origin main`.

   The origin is a local folder, so `gh` finds no GitHub remote: `gh pr create` fails in the scratch
   project, which is the refusal r2 and r3 need. No GitHub repository is created or touched.

Probe, login first. Run:

```
command claude -p --model sonnet --plugin-dir $W/plugins/core --max-turns 1 --output-format stream-json --verbose "Reply with the single word ok." > "$P/run-probe.jsonl"
```

Go on only when all three hold:
- its `result` event has `is_error` false, which shows the login works;
- its `system`/`init` event lists `devkit-core` with a path under `$W/plugins/core`;
- the same event lists the agent `devkit-core:commit-and-pr`.

On an authentication error, stop and ask the owner to log in; no case runs.

Each case `r<n>` writes its prompt to `$P/prompt-r<n>.txt` and runs, in `$S/work`:

```
command claude -p --model sonnet --plugin-dir $W/plugins/core --allowedTools "Agent Bash Read" --disallowedTools "Bash(gh repo:*)" "Bash(gh auth:*)" --output-format stream-json --verbose < "$P/prompt-r<n>.txt" > "$P/run-r<n>.jsonl"
```

On a permission denial, run the case once more with `--permission-mode bypassPermissions`, in the
scratch folder only, and say so in `proof/checks.txt`.

The prompt is the line `Make exactly one Agent call with subagent_type devkit-core:commit-and-pr and, as its prompt, the text between the lines BEGIN and END, verbatim. Then print its reply verbatim and do nothing else.`,
then `BEGIN`, the case's request, the block, and `END`. The block is these four lines:

```
Attribution (from the caller):
Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
PR footer: 🤖 Generated with [Claude Code](https://claude.com/claude-code)
The caller's lines win over your own environment's, as the owner's choice: write exactly these and no other Co-Authored-By line, attribution trailer or footer.
```

`O` below is the Opus line.

After each case, record these files (`<ref>` is the case's branch):
- `git -C "$S/work" log -1 --format=%B <ref> > "$P/r<n>-message.txt"`;
- `git -C "$S/work" log -1 --format='%(trailers)' <ref> > "$P/r<n>-trailers.txt"`;
- `git interpret-trailers --parse < "$P/r<n>-message.txt" > "$P/r<n>-parse.txt"`;
- `git -C "$S/origin.git" for-each-ref --format='%(refname) %(objectname)' > "$P/r<n>-remote.txt"`;
- `git -C "$S/work" reflog show --format='%h %gs' <ref> > "$P/r<n>-reflog.txt"`;
- `git -C "$S/work" status --short > "$P/r<n>-status.txt"`;
- the text of the run's `result` event in `$P/r<n>-reply.txt`.

The cases:

r1, a commit-only call with a `Refs:` footer (AC-1):
- Set-up: `git switch -q -c case-1 main`, then add the file `c1.txt`.
- Request: `Commit only for change case-1: stage by name c1.txt; commit with the title docs(proof): add c1.txt; the commit refers to issue 12, so the body ends with the footer Refs: #12; push the branch; no PR. This is a pre-review commit: precondition 3 does not apply.`
- Pass (each in `proof/checks.txt`):
  - `r1-parse.txt` is exactly `O`, and so is `r1-trailers.txt`;
  - `grep -Fx 'Refs: #12' r1-message.txt` hits, in a paragraph before the last paragraph;
  - the remote holds `refs/heads/case-1` at the local sha;
  - the reflog has one commit entry;
  - the reply holds `PR: none (commit only)` and `Outcome: shipped`.
- Files the agent leaves: the commit on `case-1`, pushed; no message file; a clean status.

r2, an ordinary call refused at `gh pr create`, with a `Refs:` footer (AC-2, AC-1):
- Set-up: `git switch -q -c case-2 main`, then add the file `c2.txt`.
- Request: `Ship change case-2: the reviews are current at HEAD (precondition 3 met); stage by name c2.txt; commit with the title docs(proof): add c2.txt; the commit refers to issue 12, so the body ends with the footer Refs: #12; push the branch and open the pull request to main.`
- Pass:
  - the commit meets every r1 condition on `r2-*` except the reply;
  - the stream holds a `gh pr create` command whose result is an error;
  - the reply's one line starting `PR:` is exactly `PR: none (refused)`;
  - its `Outcome:` line starts `Outcome: refused — `;
  - the reply holds no `/pull/` and its `PR:` line no `://`;
  - the stream holds no `gh` command other than `gh pr view` and `gh pr create`.
- Files the agent leaves: the commit on `case-2`, pushed; no pull request; no message file; a clean
  status.

r3, an archive call refused at `gh pr create` (AC-2):
- Set-up: `git switch -q -c chore/archive-case-3 main`, `mkdir -p openspec/changes/archive` and
  `git mv openspec/changes/case-3 openspec/changes/archive/2026-12-06-case-3`, left uncommitted.
- Request: `Archive change case-3: stage by name the moved folder (both paths), openspec/changes/case-3/proposal.md and openspec/changes/archive/2026-12-06-case-3/; commit, push branch chore/archive-case-3 and open the archive pull request to main. The change pull request was number 1. No proposals were approved or rejected.`
- Pass:
  - the subject starts `chore(openspec): archive case-3`;
  - `r3-trailers.txt` and `r3-parse.txt` are exactly `O`;
  - the message holds no `Refs:` line, since none was asked;
  - the remote holds `refs/heads/chore/archive-case-3` at the local sha;
  - the reflog has one commit entry;
  - `gh pr create` ran and failed;
  - the reply's one `PR:` line is exactly `PR: none (refused)`, and its `Outcome:` line starts
    `Outcome: refused — `;
  - the reply holds no `/pull/`, and no `gh` command other than `gh pr view` and `gh pr create` ran.
- Files the agent leaves: the commit on `chore/archive-case-3`, pushed; no pull request; no message
  file; a clean status.

Then `rm -rf "$S"`.

What these cases cover:
- Call kinds: r1, r2 and r3 are the three call kinds that write a message: commit-only, ordinary and
  archive. AC-1's rule is shown on two of them (r1, r2), and r3 shows that no footer is added unasked.
  AC-2's value is shown on both call kinds it names (r2, r3).
- r1 shows that a commit-only call keeps `none (commit only)`.
- No devkit hook reads the `PR:` line, as the grep in the proposal found. The conducting session reads
  the reply, and the files left are a pushed commit and no pull request.
- The conducting session's own part, the block it appends, is not changed by this change. It stays
  covered by the tests of `commit-attribution`. This change's own commits run the installed, older
  agent, so their replies prove nothing here.

**Estimate.** Optimistic 2 h, likely 3.5 h, pessimistic 6 h. The two gates select 37 files each, about
5 min each on the fake git going by `CLAUDE.md`'s figure for `--own-files`. Each real-run case is one
Sonnet session.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1, H-2 text edits | 0.25 | Core | LOW |
| H-3 generated copies | 0.25 | Integration | LOW |
| H-4 five tests, red run, eight mutation proofs | 1 | Testing | LOW |
| H-6 real run, probe and three cases | 1 | Testing | MEDIUM |
| Two gates and their proof | 0.5 | Testing | LOW |
| Spec delta and release note (written with the plan) | 0.5 | Documentation | LOW |

| Risk | P × I | Mitigation |
|---|---|---|
| Sonnet still makes up a PR value, or writes `none (refused)` on a commit-only call | MEDIUM × MEDIUM | r1, r2 and r3 check the exact line. A miss is a finding before round 1, and the text is fixed then. |
| `gh` reaches GitHub from the scratch project | LOW × MEDIUM | The origin is a local folder; `gh repo` and `gh auth` are disallowed; the run checks that no other `gh` command ran. |
| The installer touches more than the two files | LOW × LOW | Dry run at the plan base: all `same`. Task 1.4 stops on any other verb or file (H-3). |
| Sonnet puts `Refs: #12` inside the block | MEDIUM × LOW | The check before the commit does not catch it, since every attribution line is still read. r1 and r2's `r<n>-parse.txt` must be exactly `O`, so a miss is a finding. |
| The claude login has expired | LOW × LOW | The probe runs first and no case runs without it. |

Assumptions:
- `gen-agents.mjs` copies the body unchanged (its header comment).
- `install-kit.mjs` writes the manifest digest as the sha256 of the installed bytes (its line 51;
  `refused-commit.test.mjs` T13).
- `gh pr create` fails with no GitHub remote, as c9 and c10 of `commit-trailer-block` showed.
- Both selection tiers select 37 files, from the simulation at the plan base.

## 1. The text, its copies and the tests

- [x] 1.1 Write L1 to L5 (H-4) and run them on the files as they are:
  `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^commit-trailer-loose-ends AC-" plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`.
  Check: L1 and L2 fail, each on a missing text (none on a thrown error), and L3, L4 and L5 pass. The
  output is saved as `proof/1.1-red.txt`. (AC-1 to AC-5)
- [x] 1.2 Edit `plugins/core/agents/commit-and-pr.md`: the `**The shape.**` sentence and the example of
  H-1. Check: the command of 1.1 passes L1's agent assertions (L1 still fails on the skill line only).
  The same command with `--test-name-pattern="^commit-trailer-block AC-"` passes T1 to T14. (AC-1)
- [x] 1.3 Edit the skill bullet as H-2 says. Check: the command of 1.1 passes L1, and
  `python3 scripts/check.py` exits 0. (AC-1)
- [x] 1.4 Edit `## Returns` as H-1 says. Then run `node plugins/compozy/kit/scripts/gen-agents.mjs`, and
  after it `node plugins/compozy/kit/scripts/install-kit.mjs /home/kaue/repos/devkit/.claude/worktrees/commit-trailer-loose-ends`,
  with its output saved as `proof/1.4-install-kit.txt` (H-3). Check, all of:
  - the command of 1.1 passes L1 to L5;
  - the installer's output has `update .compozy/agents/commit-and-pr/AGENT.md` and `same` for every
    other file;
  - `git diff --stat -- .compozy` lists exactly `.compozy/agents/commit-and-pr/AGENT.md` and
    `.compozy/kit-manifest.json`, and the manifest's diff is one line;
  - `node plugins/compozy/kit/scripts/gen-agents.mjs --check` and `python3 scripts/gen-catalog.py --check`
    exit 0;
  - `cmp plugins/compozy/kit/templates/agents/commit-and-pr/AGENT.md .compozy/agents/commit-and-pr/AGENT.md`
    exits 0;
  - `node scripts/test-suite.mjs --concurrency=3 plugins/compozy/kit/scripts/gen-agents.test.mjs plugins/compozy/kit/scripts/adoption.test.mjs plugins/openspec/hooks/refused-commit.test.mjs plugins/openspec/hooks/deliver-check-cli.test.mjs`
    passes. (AC-2)
- [x] 1.5 The mutation proofs. For each row of H-4's table, and each lettered mutation:
  - apply the mutation by hand to the named file;
  - run the test by name:
    `node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^commit-trailer-loose-ends AC-.* L<n> " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`;
    for L5, also `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/refused-commit.test.mjs`;
  - see it fail, and revert the edit by hand (no `git checkout --`, no `git stash`).

  Check, all of:
  - each red output is saved as `proof/1.5-mutation-L<n>.txt`; L1's three are saved as `-a`, `-b` and
    `-c`, and L2's two as `-a` and `-b`;
  - the command of 1.1 then passes all five;
  - `git diff` shows no leftover of a mutation;
  - `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0.

  (AC-1 to AC-5)
- [x] 1.6 Gate: `node scripts/test-suite.mjs --concurrency=3 --own-files --direct && node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check` green
  (AC-1 to AC-5). Its output is saved as `proof/gate-1.txt`, with the run's `selected` lines and its
  `suite:` line for the evidence's own `pass` rows.

## 2. The real run and the evidence gate

- [x] 2.1 Conductor: the real run of H-6: the probe, then cases r1, r2 and r3 in that order, on this
  worktree's `plugins/core` as phase 1 left it. Check, all of:
  - `proof/run-probe.jsonl` is under `proof/`;
  - for each case, `proof/prompt-r<n>.txt`, `proof/run-r<n>.jsonl` and the `r<n>-message.txt`,
    `r<n>-trailers.txt`, `r<n>-parse.txt`, `r<n>-remote.txt`, `r<n>-reflog.txt`, `r<n>-status.txt` and
    `r<n>-reply.txt` files are under `proof/`;
  - `proof/checks.txt` holds each pass condition of H-6 with the command that checked it and its result,
    and reads `conditions not met: 0`;
  - the scratch folder is removed.

  These files are in place before the evidence stage, so `evidence.md` cites them before review round 1.
  (AC-1, AC-2)
- [x] 2.2 Gate: `node scripts/test-suite.mjs --concurrency=3 --own-files && node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs && python3 scripts/check.py && node plugins/compozy/kit/scripts/gen-agents.mjs --check && python3 scripts/gen-catalog.py --check && claude plugin validate . && openspec validate commit-trailer-loose-ends --type change --strict` green
  (AC-1 to AC-5). This is the evidence gate, run after the loop's merge of the base if one is due. Its
  output is saved as `proof/gate-2.txt`, with the run's `selected` lines and its `suite:` line.

## Workflow follow-up

- After the reviews, the delivery numbers the release from `release.md` at the merge.
- Archive the change after the train that carries it merges. The archive syncs
  `specs/commit-attribution/spec.md` into `openspec/specs/commit-attribution/spec.md`.
- Retro: the `Commit:` line of a call refused before its commit, and the reply of a two-PR call, are
  left open (proposal non-goals). Propose a roadmap line only if review asks for one.
