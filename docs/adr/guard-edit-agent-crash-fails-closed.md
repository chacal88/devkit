# ADR [guard-edit-agent-crash-fails-closed]: A crash of the guard's edit or agent mode blocks the call as a crash of its bash mode does; its ask mode keeps letting the question through

- Status: accepted
- Accepted by: the owner, on 2026-12-13, in the approval of the plan of change guard-other-modes-crash (openspec/changes/guard-other-modes-crash/approval.md)
- Date: 2026-12-13
- Change: guard-other-modes-crash
- Relies on: ADR 0058 (0058-guard-bash-crash-fails-closed.md), the rule that a crash of the `bash`
  mode exits 2 in a session's project that adopted devkit or whose adoption cannot be told and 1
  where it clearly did not; this record applies that rule to two more modes and does not reverse or
  amend it (ADR 0058 left the other modes outside its scope, as a statement of scope, not a decision)
- Relies on: ADR 0004 (0004-devkit-per-project.md), the decision that the devkit-openspec hooks
  block nothing outside a project whose `openspec/config.yaml` selects the `devkit` or `devkit-lite`
  schema; this record keeps it unchanged and does not amend it
- Relates to: ADR 0011 (0011-the-change-coordinator-is-the-owners-session.md), the consequence that
  the locks let an action through when they cannot read the transcript, the checker, git or GitHub;
  this record leaves those locks and their fail-open reads unchanged
- Owner's word: recorded in `openspec/changes/guard-other-modes-crash/requirements.md`, relayed by
  the coordinator on 2026-12-13: to the question "The guard crashing in the other modes: (a) yes, the
  same rule as the shell for file edits and agent calls, with a new ADR that comes to you to read
  before the implementation (recommended); (b) leave it for later." the owner answered
  `vou pelo que voce recomenda`. That answer chose the direction; the acceptance of this record is
  the owner's own words on its text, in the plan approval.

## Context

`plugins/openspec/hooks/guard.mjs` is the PreToolUse hook of several tools, one mode each: `edit` on
`Edit|Write|MultiEdit|NotebookEdit`, `bash` on `Bash`, `agent` on `Agent`, `ask` on
`AskUserQuestion`. Claude Code treats a PreToolUse hook's exit 2 as a refusal and its exit 1 as a
non-blocking error: on exit 1 the tool call runs unguarded.

ADR 0058 decided what a crash of the `bash` mode does: the dispatch catches the error, writes the
single line `devkit guard: <err>` and exits 2 when the session's project (`findRoot(input.cwd)` then
`optedIn(root)`) adopted devkit or asking that threw, 1 when it clearly did not. It stated that the
other modes were outside its scope and kept what they did on a crash.

What they do today, in the `isMain()` dispatch:

- `edit` runs `guardEdit(readStdin())` with no catch. An error it throws is an uncaught exception:
  Node prints a stack trace and exits 1, so the file write that hit the crash runs unguarded.
- `agent` runs `lock('agent', readStdin())`, an async function, with no catch. `lock` catches the
  errors of its decision (the transcript read, the loop import, the loop's decision) and lets the
  hand-off through, as ADR 0011 accepted; its own adoption test (`findRoot`, `optedIn`), which comes
  before that catch, and anything after it are not caught. Such an error is an unhandled rejection:
  Node prints a stack trace and exits 1, so the hand-off runs unguarded.
- `ask` runs `ask(readStdin())`, whose catch wraps the adoption test and the decision and lets the
  question through (`why: 'error'`). The `ask` mode exists so that a roadmap tick's session and a
  roadmap item's session never ask the owner; they write the question as a line instead.

The retro of `guard-failure-blocks-or-opens` (2026-12-12) declared that only `bash` blocks on its own
crash and asked for a decision for each of `edit`, `agent` and `ask`.

`DEVKIT_BYPASS=1` exits 0 before the dispatch reaches any of these branches.

Scope, not a decision of this record: it covers an error that reaches the dispatch of the `edit` and
`agent` modes, and the `ask` mode's own catch. The `session`, `stop`, `subagent-stop` and `ci` modes
are outside it and keep what they do on a crash today; `stop` and `subagent-stop` share the `lock`
function with `agent` and are not changed by it. A verdict a mode reaches the normal way (its own
refusal with exit 2, or exit 0) is outside it too, and so are a hook timeout and a `guard.mjs` that
fails to load.

## Decision

1. **A crash of the `edit` mode follows ADR 0058's rule**: an error `guardEdit` throws that nothing
   inside it caught exits 2, which blocks the write, when the session's project adopted devkit or
   adoption cannot be told because asking it threw, and exits 1 when that project clearly did not.
2. **A crash of the `agent` mode follows the same rule**, a rejection of `lock('agent', ...)`
   included. An error the lock catches itself (ADR 0011's fail-open reads) still lets the hand-off
   through, as today.
3. **The message is the single line `devkit guard: <err>`** in every one of these cases, with no stack
   trace and no added text about the bypass, as ADR 0058 decided for `bash`.
4. **`DEVKIT_BYPASS=1` stays the way out**: it exits 0 before the `edit` and `agent` branches, crash
   or not.
5. **The `ask` mode stays as it is**: it catches its own error and lets the question through (exit 0),
   logged as `why: 'error'`. A question that should have been a line reaches the owner, who sees it
   and can answer or refuse it; no file and no hand-off moves because of it. Failing closed there
   would stop every question to the owner in every devkit session, the plan approval's question
   included, on a bug in a lock that only exists for roadmap runs.
6. **ADR 0011's fail-open reads inside the locks stay**: this record changes only what happens to an
   error that reaches the dispatch.
7. **Declared limit:** the adoption test of the crash is the session's project (`input.cwd`), as in
   ADR 0058. The `agent` mode judges that same project on its normal path. The `edit` mode, on its
   normal path, judges the target file's own project (`findRoot` of the file's folder); on a crash it
   does not, so a crash in a session outside a devkit project that is editing a file inside one is not
   blocked (exit 1), and a crash in a devkit session editing a file of a project that did not adopt
   devkit is blocked.

## Consequences

- Positive: in a devkit project a defect in the guard no longer lets the file write or the agent
  hand-off it was judging run unguarded; with ADR 0058, the three modes that gate a change's work
  (shell, file edits, hand-offs) now fail the same way.
- Positive: the crash's message is one line naming the error instead of a stack trace, the same in
  all three modes.
- Positive: a project that did not adopt devkit sees no change, so ADR 0004 holds without amendment.
- Negative (the cost of failing closed): a bug in the guard that throws on every call stops every
  file edit, or every agent hand-off, of every session in a devkit project, in a `/devkit change` run
  or not, until the owner starts Claude Code with `DEVKIT_BYPASS=1` or the guard is fixed. With ADR
  0058, a single defect in a helper the three modes share can stop all three at once. (Mitigated: the
  message names the error, and the bypass exits before the branches that block.)
- Negative: where adoption cannot be told the guard blocks, so a crash while asking about a project
  that in fact did not adopt devkit blocks there too (Mitigated: the bypass is the way out).
- Negative (known limit): the declared limit of decision 7. A crash in a session outside devkit that
  edits into a devkit project is not blocked, and the `edit` mode's crash rule reads a different
  project than its normal path does. It is the same shape as ADR 0058's limit and ADR 0004's accepted
  negative for a command that reaches an opted-in project from outside (this record's reading of why
  the limit exists, not a reason the owner stated: judging the target's root would need the parts
  that crash).
- Neutral: the `ask` mode keeps failing open, so a defect in its lock lets a roadmap tick or item
  session ask the owner a question it should have written as a line; the owner sees the question.
- Neutral: this record does not touch ADR 0011's locks or ADR 0058's rule for `bash`. A session in a
  devkit project is now trapped by an uncaught crash of the `edit` or `agent` mode too, which ADR
  0011's rejected alternative (a hook that fails closed) did not weigh: that alternative was about the
  locks' own reads, which still fail open.

### Review trigger

Claude Code changes what a PreToolUse hook's exit 1 or exit 2 means; a crash of the `edit` or `agent`
mode blocks a session in the field; the `ask` mode, or `session`, `stop`, `subagent-stop` or `ci`, is
asked to fail closed; ADR 0058 is amended or superseded; ADR 0004's adoption test changes its inputs;
the `edit` mode's crash is asked to judge the target file's own project.

## Alternatives

| Alternative | Gain | Cost | Weight |
| --- | --- | --- | --- |
| Keep failing open (exit 1) in `edit` and `agent` | No session is ever stopped by a guard bug in those modes | The write or hand-off that hit the crash runs unguarded in a devkit project, the gap the retro declared | high |
| Leave the question for later (the owner's option (b)) | No change now | The gap stays open and undecided; the owner chose the recommended direction | high |
| Block on a crash in `edit` and `agent` whatever the project (exit 2 everywhere) | One rule, no adoption question at the crash | A project that never chose devkit is stopped by its hook, against ADR 0004's decision, which would need amending | high |
| Make `ask` fail closed as well | One rule for every PreToolUse mode | A lock bug stops every question to the owner in a devkit session, the plan approval's included, to guard against a question that the owner sees anyway | medium |
| Judge the target file's own project on an `edit` crash, not the session's | Closes the declared limit and matches the normal path of `edit` | Needs the path resolution and root finding that are part of what can crash; the decision would rest on the failing code | medium |
| Make the locks' caught reads fail closed too | A stronger refusal | Reverses ADR 0011's accepted consequence and its rejected alternative; a session with an unreadable transcript could not hand off at all | low |
