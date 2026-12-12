# ADR [guard-bash-crash-fails-closed]: A crash of the guard's bash mode blocks the command in a project that adopted devkit or whose adoption cannot be told

- Status: accepted
- Accepted by: the owner, on 2026-12-12, in the approval of the plan of change guard-failure-blocks-or-opens (openspec/changes/guard-failure-blocks-or-opens/approval.md)
- Date: 2026-12-12
- Change: guard-failure-blocks-or-opens
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decisions 1 and 3): the change carries a release note (`release.md`), so the delivery numbers this
  record once, at the merge, and rewrites its citations
- Relies on: ADR 0004 (0004-devkit-per-project.md), the decision that the devkit-openspec
  hooks act only in a project whose `openspec/config.yaml` selects the `devkit` or `devkit-lite`
  schema; this record keeps it unchanged and does not amend it
- Relates to: ADR 0011 (0011-the-change-coordinator-is-the-owners-session.md), the consequence that
  the locks let an edit through when they cannot read the transcript, the checker, git or GitHub;
  this record leaves those locks and their fail-open reads unchanged
- Owner's word: recorded in `openspec/changes/guard-failure-blocks-or-opens/requirements.md`, relayed
  by the coordinator on 2026-12-12: to the question
  `Aceita as três recomendações (guarda bloqueia, mapa fica como está, sessão solta o trem)?`
  the owner answered `Aceito as três`. The conditions on
  adoption and the declared limit below are the coordinator's answer of the same day, recorded in the
  same file.

## Context

`plugins/openspec/hooks/guard.mjs bash` is the PreToolUse hook on the shell tool. Its dispatch runs
`guardBash(readStdin())` and, when that throws or rejects, prints `devkit guard: <err>` on one line
and exits 1. Claude Code treats a PreToolUse hook's exit 1 as a non-blocking error: the command that
hit the crash runs unguarded. The retro of `guard-bash-dispatch-rejection-message` (2026-12-10)
declared that the choice between failing open (exit 1) and failing closed (exit 2) for the `bash`
mode had never been decided.

ADR 0004 makes every devkit-openspec hook block nothing outside a project that adopted devkit.
`guardBash` already asks that question of the session's project: `findRoot(input.cwd)` and then
`optedIn(root)`. The question has three answers: the project adopted devkit; it clearly did not (no
project root, or a root that is not opted in); or the asking itself throws, and adoption cannot be
told.

ADR 0011 accepted that the change coordinator's locks fail open when their own reads fail, so they
never trap a session, and rejected a lock that fails closed. Those reads are caught inside the locks
and never reach the dispatch's catch; the `bash` mode's crash is a different failure: an error
nothing inside the guard caught.

`DEVKIT_BYPASS=1` exits 0 before the dispatch reaches the `bash` branch, so it is a way out whatever
the branch does on a crash.

Scope, not a decision of this record: it covers only a crash in the `bash` mode. The other modes
(`edit`, `agent`, `ask`, `session`, `stop`, `subagent-stop`, `ci`) are outside it and keep what they
do on a crash today, and a verdict the guard reaches the normal way (its own refusal with exit 2, or
exit 0) is outside it too.

## Decision

1. **In `bash` mode, a crash of `guardBash` blocks the command (exit 2)** when the session's project
   adopted devkit, or when adoption cannot be told because asking it threw.
2. **In a project that clearly did not adopt devkit, a crash stays exit 1**, as today: ADR 0004's rule
   that the hooks block nothing there stands.
3. **The message stays the single line `devkit guard: <err>`**, with no stack trace and no added text
   about the bypass, in every one of these cases.
4. **`DEVKIT_BYPASS=1` stays the way out**: it exits 0 before the `bash` branch, crash or not.
5. **Declared limit:** a crash in a session outside a devkit project that is writing into a devkit
   project is not blocked (exit 1). The adoption test is the session's project, as for the git rules
   of `guardBash`; a target's own root is judged only after the parts that can crash.

## Consequences

- Positive: in a devkit project a defect in the guard no longer lets the very command it was judging
  run unguarded; the gates of ADR 0001 hold even when the code that enforces them fails.
- Positive: a project that did not adopt devkit sees no change, so ADR 0004 holds without amendment.
- Negative (the cost of failing closed): a bug in the guard that throws on every command stops every
  shell command of every session in a devkit project, in a `/devkit change` run or not, until the
  owner starts Claude Code with `DEVKIT_BYPASS=1` or the guard is fixed (Mitigated: the message
  names the error, and the bypass exits before the branch that blocks).
- Negative: where adoption cannot be told the guard blocks, so a crash while asking about a project
  that in fact did not adopt devkit blocks there too (the guard cannot tell that project from a
  devkit one; Mitigated: the bypass is the way out).
- Negative (known limit): the declared limit of decision 5. It is the same shape as ADR 0004's
  accepted negative for a command that `cd`s into an opted-in project from outside (this record's
  reading of why the limit exists, not a reason the owner stated: judging the target's root would
  need the parts that crash).
- Neutral: this record does not touch ADR 0011's locks; they still fail open on their own failed
  reads, which never reach the dispatch's catch. A session in a devkit project is now trapped by an
  uncaught crash of the `bash` mode, which ADR 0011's rejected alternative did not weigh.
- Neutral: a hook timeout, or a `guard.mjs` that fails to load, never reaches the dispatch's catch
  and is not covered by this record. A stdin payload that is not valid JSON is read as `{}` and does
  not crash.

### Review trigger

Claude Code changes what a PreToolUse hook's exit 1 or exit 2 means; a crash of the `bash` mode
blocks a session in the field; another mode is asked to fail closed; ADR 0004's adoption test changes
its inputs; a caller of `guard.mjs bash` other than the hook and its tests starts reading its exit code.

## Alternatives

| Alternative | Gain | Cost | Weight |
| --- | --- | --- | --- |
| Keep failing open (exit 1) everywhere | No session is ever stopped by a guard bug | The command that hit the crash runs unguarded in a devkit project, the gap the retro declared | high |
| Block on a crash everywhere (exit 2 whatever the project) | One rule, no adoption question at the crash | A project that never chose devkit is stopped by its hook, against ADR 0004's decision, which would need amending | high |
| Block only when the project is known to have adopted devkit, exit 1 when adoption cannot be told | No block in a project that might not be a devkit one | A crash in the adoption test itself, the case the request's own payload shows, would run unguarded in a devkit project | medium |
| Judge each write target's root on a crash, not only the session's project | Closes the declared limit | Needs the target parsing that is part of what can crash; the decision would rest on the failing code | medium |
