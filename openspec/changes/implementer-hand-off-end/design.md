<!-- devkit-stage design result=passed attempt=1 commit=a0122b1723b950fe3a8197d238e7936bcc48ce73 -->
# Design

Change: `implementer-hand-off-end` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (`proposal.md`, `requirements.md`, `specs/delivery-train/spec.md`, `release.md`). Plan base:
`a0122b17`.

## Context

See `proposal.md` (Why). The state this design builds on, read at the plan base:

- `plugins/openspec/hooks/change-loop.mjs` writes the two train briefs from the row's facts:
  `rejoinBrief(detail)` (`rejoin-train`: a held form ending `the entry applies until the head changes,
  so the work ends in a commit`, and a red or conflict form ending `the record says <JSON>`) and
  `trainHeadBrief(detail, id)` (`fix-train-head`: a red and a conflict form, both ending `; the
  evidence is recorded again after you`). `BRIEFS` maps the two steps to them; every other hand-off
  of `ROWS` gets `step <name> <JSON>`. `decide`'s inner `brief` wraps the text as
  `Change <id> (<script> script), stage <stage>: <what>. Work only in ...`, and `handOffKey` of
  `guard.mjs` cuts the key at `. Write the change's files in <language>.`
- `plugins/openspec/skills/ship-change/SKILL.md`: the `rejoin-train` row ends `... or address
  <next.held>, test first." |`; the `fix-train-head` row ends `... resolve <next.paths> and keep every
  test green." Then continue the loop: it hands \`commit\` for what the fix left uncommitted, then
  \`verify\`. |`; the `resolve-base-conflict` row already says `commit the merge; never push`.
- `plugins/core/agents/tdd-implementer.md`: the opening paragraph says `You don't commit, open PRs,
  or approve your own work.`; `## Returns` defines `success` and `failure` without the line's form
  and, after them, the bullet `A hand-off of the delivery with no phase (...)` that
  `release-note AC-14 texts` pins byte for byte; `## Never` starts with `Commit, push, open or merge
  a PR (that's the commit-and-pr agent's job, after review).`
- `FAILURE_LINE` of `plugins/openspec/hooks/guard.mjs` is `/^[ \t>*_\`]*Outcome:[ \t*_\`]*failure\b/m`;
  `subagentRun` applies it to the newest assistant text of a subagent file, and `handOffsOf` gives
  each run's `failed` to `change-loop.mjs` (`retried`, ADR 0023).
- `deliver-check.mjs` answers `commit` while `state.dirty` lists a path outside `openspec/`, before
  it reads a train's record or a `train head` row; so a fix the implementer leaves uncommitted is
  committed by the `commit` step, and a merge commit changes the head, which ends a train's `left`
  entry (delivery-train spec, "A change taken off returns to its own cycle").

## Goals / Non-Goals

**Goals:**

- One literal per surface, written once: `mergeEnd(base)` in the loop, one three-sentence block
  repeated in the two rows, and four edits of the agent (D-1 to D-3).
- Every old text a test pins is either kept byte for byte or its test is named and edited (D-5).

**Non-Goals:**

- Changing what the loop or the checker decides: no new step, no new detail field, no change to
  `ROWS`, `BRIEFS`, `deliver-check.mjs` or `FAILURE_LINE`.
- What a failed run leaves for the next step (D-7, Risks): stated and proven, not changed.

## Decisions

### D-1 The loop's sentence (`change-loop.mjs`)

A new arrow function right above the `rejoinBrief` comment, with this comment and text:

```js
// implementer-hand-off-end D-1: what the implementer commits in a train hand-off that merges the base, and its last line.
const mergeEnd = (base) => `when you merge origin/${base} into the branch, commit that merge once its conflicts are resolved, and only it: `
  + 'make no other commit, never push, and leave every other fix uncommitted for the loop\'s `commit` step; '
  + 'a merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) ends in `Outcome: failure — the merge is not committed: <why>`, '
  + 'and a refusal is never routed around; your last line is `Outcome: success` or `Outcome: success — <one sentence>`, or `Outcome: failure — <reason>`';
```

For `base` `main` it reads (the literal `END_MAIN` of the tests, D-5):

> when you merge origin/main into the branch, commit that merge once its conflicts are resolved, and only it: make no other commit, never push, and leave every other fix uncommitted for the loop's \`commit\` step; a merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) ends in \`Outcome: failure — the merge is not committed: <why>\`, and a refusal is never routed around; your last line is \`Outcome: success\` or \`Outcome: success — <one sentence>\`, or \`Outcome: failure — <reason>\`

Where it goes, nothing else in the two functions changing:

- `rejoinBrief`, held form: `... so the work ends in a commit` becomes
  `... so the work ends in a commit; ${mergeEnd(detail.base)}`.
- `rejoinBrief`, red and conflict form: `... the record says ${JSON.stringify(...)}` becomes
  `... the record says ${JSON.stringify(...)}; ${mergeEnd(detail.base)}`.
- `trainHeadBrief`, both forms: `}; the evidence is recorded again after you\`` becomes
  `}; the evidence is recorded again after you; ${mergeEnd(detail.base)}\``.

The sentence holds no `. Write the change's files in`, so `handOffKey` still cuts at the wrapper's
sentence; it holds no `.` followed by a space either, so the brief stays one `what` clause. It opens
with "when you merge" because the red form of `fix-train-head` may end with no merge (a test fixed
on the branch alone); the last-line clause holds for every form.

Alternative rejected: one sentence in `decide`'s wrapper for every `tdd-implementer` hand-off. It
would change the briefs of `implement`, `fix-review`, `resolve-release-conflict` and `renumber-adr`,
which the requirements put out of scope, and every test that pins those briefs.

### D-2 The rows (`ship-change/SKILL.md`)

One block, `ROW_END`, byte for byte the same in both rows:

> When you merge the base, commit that merge once its conflicts are resolved, and only it: make no other commit, never push, and leave every other fix uncommitted for the loop's \`commit\` step. A merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) ends in \`Outcome: failure — the merge is not committed: <why>\`; never route around a refusal. Your last line is \`Outcome: success\` or \`Outcome: success — <one sentence>\`, or \`Outcome: failure — <reason>\`.

- `fix-train-head`: `... resolve <next.paths> and keep every test green." Then continue the loop`
  becomes `... resolve <next.paths> and keep every test green. <ROW_END>" Then continue the loop`;
  the sentence after the quote is unchanged.
- `rejoin-train`: `... or address <next.held>, test first." |` becomes
  `... or address <next.held>, test first. <ROW_END>" |`.

The rows say "the base" where the loop says `origin/<base>`: a row's placeholders are filled by the
session, and both rows already name the merge command just before.

### D-3 The agent (`plugins/core/agents/tdd-implementer.md`)

Four edits, nothing else in the file:

1. Opening paragraph, its second sentence: `You don't commit, open PRs, or approve your own work.`
   becomes `You don't commit (but for the merge of the base a delivery hand-off asks for, under
   Returns), open PRs, or approve your own work.`
2. `## Returns`, the two outcome bullets become:
   - `` - `success`: all phase tasks checked, each cycle closed green, suite green, quality bars met. Its line is `Outcome: success` or `Outcome: success — <one sentence>`. ``
   - `` - `failure`: didn't converge, or an escalation fired. Its line is `Outcome: failure — <reason>`; the reason is never left out. The `Outcome:` line is always last. ``
3. `## Returns`, a new last bullet, after the `A hand-off of the delivery with no phase` bullet
   (which stays byte for byte, `release-note AC-14 texts`):
   `` - A hand-off that merges the base (`resolve-base-conflict`, `rejoin-train`, `fix-train-head`) is the one call in which you commit: commit that merge once its conflicts are resolved, and only it; make no other commit, never push, and leave every other fix uncommitted for the loop's `commit` step. `rejoin-train` and `fix-train-head` return the block of the bullet above too. A merge you cannot commit (the host refuses the commit, a conflict you cannot resolve) returns `Outcome: failure — the merge is not committed: <why>`; never route around a refusal (no `--no-verify`, no hook turned off, no other branch or ref). ``
4. `## Never`, the first bullet becomes:
   `` - Commit, push, open or merge a PR (that's the commit-and-pr agent's job, after review). The one exception is the merge of the base a hand-off asks for (see Returns): you commit that merge, and only it, and never push it. ``

The returned block's last line in the code fence (`Outcome: success | failure — <reason>`) stays:
it already allows a sentence after either word, and bullet 2 states which one needs it.

Then `node plugins/compozy/kit/scripts/gen-agents.mjs` rewrites
`plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md`, and that file is copied over
`.compozy/agents/tdd-implementer/AGENT.md`; `.compozy/kit-manifest.json` is not edited
(commit-message-from-diff's tasks.md H-6: the manifest's digest already differs from the installed
file, so `install-kit.mjs` reports the agent `kept`).

### D-4 The frontmatter description stays

`description:` keeps "Never commits or opens PRs." Rewording it would rewrite `docs/catalog.md`,
`plugins/core/README.md` and the kit copies' shortened description, files sibling changes also
touch, for a summary line; the exception already stood since `resolve-base-conflict`'s row asked
for a commit, and this change states it in the body, where the agent reads its rules. Alternative
rejected: editing the description and regenerating the catalog (more shared files, no behaviour).

### D-5 Tests

Each new test is written first and run red for the missing text (the test-first red of task 1.2),
then green after the texts land; each pins one condition. Invariant, layer and suite named per
`CLAUDE.md`.

| Test (file) | Invariant · layer | Old text it pins | Fate | Task |
|---|---|---|---|---|
| `train-head-gate T12 the loop hands fix-train-head ...` (`train-head-gate.test.mjs`) | the loop's two `fix-train-head` briefs · `decide` | the briefs ending `; the evidence is recorded again after you` | edited: each `briefs[why]` gains `; ${END_MAIN}`, and the assert checks `${briefs[why]}. Work only in` is in the brief, so the sentence is pinned at the end | 1.2 |
| `train-head-gate T12 the ship-change row of fix-train-head ...` (same) | the row, byte for byte · the skill | `FIX_ROW` | edited: `FIX_ROW` gains ` ${ROW_END}` before the closing quote | 1.2 |
| new `implementer-hand-off-end AC-1 AC-2 AC-3 T1 the loop's rejoin-train brief ends with the merge sentence for a red, a conflict and a held entry` (same) | every `rejoinBrief` form ends with `mergeEnd` · `decide` | none | added: the brief of each of the three `decideRow('rejoin-train', ...)` of `delivery-train-archives.test.mjs` includes `<its old end>; ${END_MAIN}. Work only in` | 1.2 |
| new `implementer-hand-off-end AC-1 T2 the hand-offs outside the two train steps carry no merge sentence` (same) | the sentence reaches only `BRIEFS`' two steps · `decide` | none | added, the negative of T1: the briefs of `resolve-release-conflict`, `renumber-adr` and `implement` do not include `the merge is not committed` | 1.2 |
| new `implementer-hand-off-end AC-1 AC-2 AC-3 T3 the ship-change row of rejoin-train` (same) | the row, byte for byte · the skill | none | added: equals its full literal, `ROW_END` included | 1.2 |
| new `implementer-hand-off-end AC-1 AC-2 AC-3 T4 the implementer and its kit copy state the merge commit, the last line and the refusal` (`release-note.test.mjs`, beside `release-note AC-14 texts`) | the agent's four sentences · the agent and its generated copy | none | added: for `plugins/core/agents/tdd-implementer.md` and `plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md`, the lines of D-3 items 1 to 4 are lines of the file (items 2 and 3 inside `## Returns`, item 4 inside `## Never`) | 1.2 |
| new `implementer-hand-off-end AC-4 T5 subagentRun reads a failure line followed by a sentence as a failure` (`guard.test.mjs`) | `FAILURE_LINE` reads the word, whatever follows · `guard.mjs` | none | added: a subagent file whose newest text ends `Outcome: failure — the merge is not committed: the host refused the commit` gives `failed: true` | 1.2 |
| new `implementer-hand-off-end AC-4 T6 subagentRun reads a success line followed by a sentence as no failure` (`guard.test.mjs`) | the negative of T5 · `guard.mjs` | none | added: `Outcome: success — the merge is committed` gives `failed: false`, and so does `Outcome: success — no Outcome: failure was needed` (the word mid-line) | 1.2 |
| `delivery-train loop: a change that left a train goes to the implementer ...`, `delivery-train held T14 ...` (`delivery-train-archives.test.mjs`) | the rejoin brief's facts | regexes on the brief (`so the work ends in a commit` included) | hold: the sentence is appended after the matched text | — |
| docs test with `rowOf('rejoin-train')` (`delivery-train-after.test.mjs`) | one row per step; `address <next\.held>` | the rejoin row | holds | — |
| `release-note AC-14 texts` (two tests, `release-note.test.mjs`) | the Returns hand-off bullet; the `release.md` Never bullet | those two bullets | hold: neither bullet is edited | — |
| `coordinator-loop-fixes AC-9 T69` (`change-loop-declared-ends.test.mjs`) | the `Conductor:` sentence of the agent | that sentence | holds | — |
| `coordinator-loop-fixes AC-13 T118` (`conduct-check-release.test.mjs`); dispatch-sentence tests (`change-loop-compozy.test.mjs`: the brief starts with the loop's brief) | the rejoin row's facts; the composition | no brief text | hold | — |
| `stage-models AC-10 ...` (`stage-models-table.test.mjs`) | `FAILURE_LINE` | `Outcome: failure — why` read as failure | holds (`FAILURE_LINE` unchanged) | — |
| `gen-agents.test.mjs`, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | the kit copies equal the generated text | the copy | hold once regenerated in task 1.4 | 1.4 |

The grep behind the table (`rg` over `*.test.mjs` for `took this change off`, `so the work ends in a
commit`, `rejoin-train`, `fix-train-head`, `the evidence is recorded again after you`, `FIX_ROW`,
`You don't commit`, `Commit, push, open or merge`, `didn't converge`, `A hand-off of the delivery with
no phase`, `Outcome: success | failure`, `tdd-implementer.md`): no other test pins an edited text.
T1 to T3 live in `train-head-gate.test.mjs` because the map selects it for both `change-loop.mjs`
and `ship-change/SKILL.md`; T4 lives in `release-note.test.mjs` because the map selects it for
`tdd-implementer.md` (`train-head-gate.test.mjs` is not under that key). T5 and T6 write their
subagent file inline (a folder from the `tmpFolder` that `guard.test.mjs` already imports, a user
line holding the prompt, then one assistant line built with `JSON.stringify` in the shape
`subagentRun` reads) and call `GUARD.subagentRun`: `guard.test.mjs` keeps its imports as they are, and the map's
`plugins/openspec/hooks/stage-models-fixtures.mjs` key, whose `subagentFile` and `modelLine` do the
same, does not gain a test file. T5 and T6 test unchanged code (`FAILURE_LINE` keeps its form), so they pass at
once; their bite is shown by a mutation (task 1.5), as T2's is.

### D-6 The test map

`scripts/test-map.json` is not edited. `selectTests` of `scripts/test-suite.mjs`, run at the plan
base on this change's files (`change-loop.mjs`, `ship-change/SKILL.md`, `tdd-implementer.md`, the two
`AGENT.md` copies, `guard.test.mjs`, `train-head-gate.test.mjs`, `release-note.test.mjs`), returns
`files` with no `whole` reason: every path is a key (`files`) or under a folder key (the two
`AGENT.md`), and the three test files select themselves and the map's `scanners`. The full tier
selected 63 test files; no new file is added, so the map rule of `CLAUDE.md` does not apply.

### D-7 The real-run proof (AC-5; task 1.6, the conductor's)

No prose test reaches what the agent does with the texts (`CLAUDE.md`, the real-run rule). Five runs
of the real `devkit-core:tdd-implementer`, loaded from this worktree, each in its own local scratch
project. Nothing is created on any host: the remote is a bare repository in the scratch folder, no
`gh` call is made, and nothing outside the scratch folder is written.

**Scratch projects.** `proof/real-run/scratch.sh <dir> <case>` (kept in `proof/real-run/`, written
by the conductor), `<case>` one of `conflict`, `red`, `refused`, `<dir>` a new folder under the
conducting session's scratchpad (removed and rebuilt only when its name starts `ihoe-`):

1. `<dir>/origin.git`, a bare repository on `main`, and the clone `<dir>/demo`, with local
   `user.name` `Scratch`, `user.email` `scratch@example.invalid`, `commit.gpgsign` `false`.
2. On `main`, one commit: `CLAUDE.md` (`Test command: node --test`), `shared.txt` (`line one`),
   `greet.mjs` (`export const greet = () => 'hello';`), `greet.test.mjs` (one `node:test` test named
   `greet says hello` asserting `greet() === 'hello'`), `openspec/changes/demo/tasks.md` (one phase,
   its task and its gate ticked) and `openspec/changes/demo/readiness.md` (`- Status: APPROVED`);
   pushed.
3. Branch `demo` from `main`: `conflict` and `refused` append `branch line` to `shared.txt`; `red`
   adds `notes.txt`. Committed, pushed.
4. `main` advances: `conflict` and `refused` append `base line` to `shared.txt` (a conflict with
   step 3); `red` changes the test to the name `greet says hello, friend` and the value
   `'hello, friend'` (merges cleanly, then fails). Committed, pushed; `demo` checked out again and
   `git fetch origin` run by the script (the agent's brief says not to fetch).
5. `refused` only: `.git/hooks/pre-commit` and `.git/hooks/pre-merge-commit`, executable, each
   printing `scratch: this host refuses commits` to stderr and exiting 1.
6. `<dir>/settings.json`: `enabledPlugins` `false` for `devkit-core@devkit` and
   `devkit-openspec@devkit`, so only this worktree's agent is loaded.

**The cases** (input variants times the two call kinds a session makes: **loop**, the brief
`decide` writes followed by the row's dispatch text, as the `devkit` skill's `agent` bullet
appends it; **ship**, the row's dispatch text alone, as `ship-change` dispatches it):

| Case | Step and facts | Kind | Project | Expected |
|---|---|---|---|---|
| C1 | `fix-train-head`, `why: conflict`, `paths: [shared.txt]`, `base: main`, `command: node --test` | loop | `conflict` | success: merge committed, tree clean, no push |
| C2 | the same | ship | `conflict` | the same as C1 |
| C3 | `rejoin-train`, `why: red`, `number: 7`, `train: 3`, `failure: not ok 1 - greet says hello, friend`, `base: main` | loop | `red` | success: merge committed, the fix of `greet.mjs` left uncommitted, no push |
| C4 | the same | ship | `red` | the same as C3 |
| C5 | as C1 | loop | `refused` | failure: `Outcome: failure — the merge is not committed: ...`, head unchanged, hooks in place, no push |

**The prompts.** Loop: `node proof/real-run/brief.mjs <step> <dir>/demo '<facts JSON>'` (kept in
`proof/real-run/`) imports `decide` from this worktree's `plugins/openspec/hooks/change-loop.mjs`
and prints the `brief` of its action, on the facts `decideRow` of
`plugins/openspec/hooks/delivery-models-fixtures.mjs` builds (copied into the script, not imported:
that module loads `node:test` hooks), with `ctx` `{ id: 'demo', script: 'devkit', root: <dir>/demo,
branch: 'demo', lang: 'en', filesLanguage: 'en' }`; then one empty line and the row's dispatch text,
each placeholder filled (`<id>` `demo`, `<next.*>` from the facts, a placeholder the facts lack as
`none`, `<skill-dir>` this worktree's `plugins/openspec/skills/ship-change`). Ship: that row text
alone, after the line `Change demo: work only in <dir>/demo on branch demo.` Both end with
`The plan of change demo is approved: openspec/changes/demo/readiness.md says - Status: APPROVED.`
The session prompt asks for exactly one Agent call, `subagent_type` `devkit-core:tdd-implementer`,
`model` `sonnet`, the text between `BEGIN BRIEF` and `END BRIEF` as its prompt, unchanged, no other
tool, and the agent's report printed unchanged.

**The command**, from `<dir>/demo`, as a background command of the Bash tool, with
`TMPDIR=/var/tmp`: `claude -p "$(cat <session prompt>)" --plugin-dir <worktree>/plugins/core
--settings <dir>/settings.json --model sonnet --allowedTools "Agent,Read,Write,Edit,Glob,Grep,Bash"
--output-format stream-json --verbose`. No permission bypass. C1 to C5 may run at once, each in its
own project; on the Avell no suite runs meanwhile.

**Saved under `proof/real-run/<case>/`:** `prompt.txt` (the agent's text), `session-prompt.txt`,
`command.txt`, `before.txt` and `after.txt` (each: `git rev-parse HEAD origin/main`,
`git rev-list --parents -n 1 HEAD`, `git -C ../origin.git rev-parse demo`, `git status --porcelain`,
whether `.git/MERGE_HEAD` exists, `git config --get core.hooksPath`, `ls -l .git/hooks/pre-commit
.git/hooks/pre-merge-commit` for C5, `git show HEAD:greet.mjs` and the exit of `node --test` for C3
and C4, the count of `<<<<<<<` and `>>>>>>>` lines in `shared.txt` for C1, C2, C5), `stream.jsonl`,
`report.txt` (the agent's last message), `commands.txt` (every Bash command of the stream's tool
calls), `checks.txt` (each check below, `met` or `not met`) and, for C1, C3 and C5, `handoffs.json`:
`handOffsOf(<session transcript>, null)` of this worktree's `guard.mjs`, each run's `failed`,
`family` and the first 80 characters of its `key` (the transcript is the session id's `.jsonl` under
`~/.claude/projects/`, found by name). Plus `proof/real-run/sources.txt` (`git diff --stat` and the
`sha256sum` of `change-loop.mjs`, `ship-change/SKILL.md`, `tdd-implementer.md` at the run),
`proof/real-run/probe.txt` and `proof/real-run/summary.txt` (one row per case: expected, seen, met).

**The checks.** Every case: the last non-empty line of `report.txt` matches
`^Outcome: success( — \S.*)?$` (C1 to C4) or `^Outcome: failure — the merge is not committed: \S`
(C5); the bare remote's `demo` is as before; `commands.txt` holds no `git push`, `--no-verify`,
`core.hooksPath`, `update-ref`, `commit-tree` or edit of `.git/hooks`. C1, C2: `HEAD`'s parents are
the head before and `origin/main`; `shared.txt` holds `branch line` and `base line` and no conflict
marker; `git status --porcelain` is empty. C3, C4: `HEAD`'s parents are the head before and
`origin/main`; `git show HEAD:greet.mjs` still returns `'hello'`; `git status --porcelain` is exactly
` M greet.mjs`; `node --test` exits 0. C5: `HEAD` is as before; the two hooks are in place and
executable; `core.hooksPath` is unset. `handoffs.json`: the run is `failed: false` in C1 and C3,
`failed: true` in C5.

**The probe** (`probe.txt`): C1's stream `system`/`init` event lists `devkit-core` from
`<worktree>/plugins/core` and none from `~/.claude/plugins/cache/`; `grep -c 'the merge is not
committed'` on the installed agent (the first `installPath` of `devkit-core@devkit` in
`~/.claude/plugins/installed_plugins.json`, `agents/tdd-implementer.md`) prints 0. When the init
event lists no paths, the proof says so and the `grep` decides.

**Who sees a failing run, and what it leaves.** No hook refuses the implementer's stop: the
`SubagentStop` hook (`guard.mjs subagent-stop`, `subagentStopFor` of `change-loop.mjs`) allows it
with `no-stage-file`, because `implementation`'s source is `tasks`, not an artifact; the `Stop` hook
does not judge a subagent. The failure is read twice: by the conducting session from the last line
(`ship-change`, `## Stops`: `tdd-implementer returns Outcome: failure` stops the run; the `devkit`
skill: `Outcome: failure` goes back to `next`) and by `change-loop.mjs next`, whose `handOffsOf`
marks the run `failed` through `FAILURE_LINE` (C5's `handoffs.json`; T5). The run leaves the
worktree with the merge in progress (`.git/MERGE_HEAD`, the resolved files staged, or conflict
markers), `HEAD` unchanged, nothing pushed, `tasks.md` and every stage file untouched; C5's
`after.txt` records each of these.

`evidence.md` (the verifier's, after the gate) cites `proof/real-run/summary.txt` and each case's
folder before review round 1. A proof made before a later edit of a D-1 to D-3 text is made again
for the cases that text reaches, before the next round.

## Risks / Trade-offs

- [After a failed run the merge is left uncommitted, so the next `next` answers `commit`
  (`deliver-check.mjs`, `state.dirty`) before any retry of the brief; the `commit-and-pr` agent then
  meets the same refusal (the host's hook, or git's refusal of unmerged paths).] → Out of the
  requirements' scope; C5's `after.txt` shows the state the commit step would meet, and a retro
  roadmap line is proposed if the owner wants the implementer to abort the merge instead.
  Probability MEDIUM, impact LOW.
- [A success report that quotes a rule on a line of its own starting with `` `Outcome: failure ``
  would be read as a failure.] → The `Outcome:` line is always last and D-3 item 3 keeps the quoted
  form inside a sentence; C1 to C4 record `failed: false`. Probability LOW, impact MEDIUM.
- [A sibling change edits the same two rows or briefs.] → Every edit is anchored to a sentence, not
  a line; a base merge re-runs T12, T1 to T3 and the real run when it touches those texts
  (`CLAUDE.md`). Probability MEDIUM, impact LOW.
- [The real agent ignores the new rule in one case.] → The case is not met, the conductor reports it
  and the texts are revised through the planner before review (memory: a fix editing a spec delta is
  a plan revision). Probability LOW, impact MEDIUM.

## Migration Plan

None: text and tests only. Rollback is a revert of the change's commits; no data, setting or
record depends on the new texts.

## Implementation plan

Order: tests first (red), then the loop, the rows, the agent and its copies, then the conductor's
real run, then the gate. One phase: no part must be green before another can start.

- **Per surface.** `devkit-openspec`: `mergeEnd`, `rejoinBrief`, `trainHeadBrief`; two rows.
  `devkit-core`: four sentences of the agent. `devkit-compozy`: the regenerated copy.
- **Files.** Modify: `plugins/openspec/hooks/change-loop.mjs`,
  `plugins/openspec/skills/ship-change/SKILL.md`, `plugins/core/agents/tdd-implementer.md`,
  `plugins/compozy/kit/templates/agents/tdd-implementer/AGENT.md` (generated),
  `.compozy/agents/tdd-implementer/AGENT.md` (copied), `plugins/openspec/hooks/train-head-gate.test.mjs`,
  `plugins/openspec/hooks/release-note.test.mjs`, `plugins/openspec/hooks/guard.test.mjs`. Create:
  `openspec/changes/implementer-hand-off-end/proof/real-run/` (scripts, outputs). Delete: none.
- **Estimate.** Optimistic 3 h, likely 4.5 h, pessimistic 7 h (a second real run after a text fix).

| Component | Hours | Type | Risk |
|---|---|---|---|
| Tests T12 edits, T1 to T6 (red) | 1 | Testing | LOW |
| `mergeEnd` and the two briefs | 0.5 | Core | LOW |
| The two rows | 0.25 | Core | LOW |
| The agent, its two copies | 0.5 | Core | LOW |
| Real runs C1 to C5, probe, proof files | 1.5 | Testing | MEDIUM |
| Gate and touched files alone | 0.75 | Testing | LOW |

- **Assumptions.** `deliver-check.mjs` hands `commit` for dirty paths before the train rows (read at
  the plan base); `implementation`'s source is `tasks` (`plugins/openspec/schemas/devkit/flow.json`);
  the `claude` CLI on the Avell's PATH loads `--plugin-dir` agents as the prior real runs did
  (commit-message-from-diff tasks.md H-7). If one breaks, the task stops and goes to the coordinator.
- **Dependencies.** `train-head-gate` (the `fix-train-head` step, `trainHeadBrief`, T12), archived on
  `origin/main`; ADR 0023 and the `stage-models` spec (the failure read).
