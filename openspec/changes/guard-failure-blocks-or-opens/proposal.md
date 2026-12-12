<!-- devkit-stage proposal result=passed attempt=2 commit=a4eaf059995202d8bd6d10736224aba364e3675e -->
# Proposal

Change: `guard-failure-blocks-or-opens` · Script: `devkit-lite` (no `design.md`: the how is in `tasks.md`,
H-1 to H-5) · Date: 2026-12-12 · Owner: the project owner · PRD / tech spec: n/a (`requirements.md`,
`release.md`, `decisions.md`, the ADR below). Plan base: `a4eaf059` on `main` `5728575d`.

## Why

Since `guard-bash-dispatch-rejection-message` (archived 2026-12-10), a crash of the `bash` mode of
`plugins/openspec/hooks/guard.mjs` prints `devkit guard: <err>` and exits 1, and Claude Code reads a
PreToolUse hook's exit 1 as a non-blocking error: the very command the guard failed to judge runs
unguarded. The owner decided on 2026-12-12 that the guard fails closed in `bash` mode, and the
coordinator's answer of the same day bounds it so ADR 0004 stands.

## What Changes

- `plugins/openspec/hooks/guard.mjs`, the `bash` branch of the `isMain()` dispatch (the last block of
  the file): stdin is read once, by `readStdin`, before the promise chain; the chain still runs
  `guardBash(input)` inside its first `.then` and exits with `process.exitCode || 0`; its `.catch` still
  writes the single line `devkit guard: <err>` and now exits with the code a new function returns.
- New function `bashCrashExit(input)` in `guard.mjs`, beside the dispatch, not exported: `2` when
  `findRoot(input?.cwd)` finds a root and `optedIn(root)` is true; `1` when `findRoot` returns `null` or
  `optedIn` is false; `2` when either throws (adoption cannot be told). It calls the same two shared
  functions `guardBash` calls for the session's project (`findRoot`, `optedIn`, through `projectSchema`)
  and edits neither.
- `guard.mjs` header comment (the opt-in paragraph) gains one sentence on the crash exit.
- `plugins/openspec/hooks/guard.test.mjs`: two tests of `guard bash dispatch:` change their exit code
  from 1 to 2, one assertion of a `conductor train pr:` test that pinned "not 2" is removed, and eight
  tests are added (named in `tasks.md`, H-2 and H-3). No test file is added or moved, so
  `scripts/test-map.json` is not edited (`guard.mjs` already maps to `guard.test.mjs`, a `direct` entry).
- `docs/openspec-flow.md`: one sentence in "Where the hooks act" and one Troubleshooting row.
- ADR: ADR [guard-bash-crash-fails-closed], the file `docs/adr/guard-bash-crash-fails-closed.md`,
  drafted as `proposed` and accepted by the owner in the plan approval, unnumbered (ADR 0034: the delivery gives it its number and rewrites its citations
  outside `openspec/changes/` at the merge). The adr-author agent writes it and the change's
  `decisions.md`, not this plan; task 2.1 checks the slug record.

Functions not edited, whose behaviour the tests lean on: `guardBash`, `readStdin`, `findRoot`,
`optedIn`, `projectSchema`, `block`, `judgeTrainHeads`, `trainRecordProblem`, `sanitize`,
`withoutHeredocs`, `gitViolation`, `bashWrites`, `commandSegments`.

Non-goals (from `requirements.md`, Out of scope): the `edit`, `agent`, `ask`, `session`, `stop`,
`subagent-stop` and `ci` modes keep their behaviour on a crash; a hook timeout and a `guard.mjs` that
fails to load never reach the catch; a stdin that is not valid JSON is still read as `{}`; the message
gains no text about the bypass; ADR 0004 is not amended. No refusal and no allowed command changes.

Declared limit, accepted by the coordinator: a crash in a session outside devkit that is writing into a
devkit project is not blocked (exit 1), because the adoption test is the session's project, not the
command's targets.

## Acceptance criteria

- AC-1 `crash-blocks-when-unknown`: `guard.mjs bash` given a payload whose crash leaves adoption untold (`{"cwd":5,"tool_input":{"command":"ls"}}`) exits 2.
- AC-2 `crash-blocks-when-adopted`: a crash or a rejection while judging a command of a session in an adopted project exits 2.
- AC-3 `crash-stays-open-when-not-adopted`: a crash while judging a command of a session in a project that clearly did not adopt exits 1.
- AC-4 `crash-prints-the-error`: in all three cases stderr is one line, `devkit guard: <err>`, with no stack trace.
- AC-5 `bypass-stays-the-way-out`: with `DEVKIT_BYPASS=1` a crashing payload exits 0.
- AC-6 `normal-verdicts-unchanged`: no behaviour changes for a command the guard refuses the normal way (its own message, exit 2) or lets through (exit 0).
- AC-7 `decision-recorded`: an ADR under `docs/adr/`, drafted as `proposed` and accepted by the owner in the plan approval, records the decision for `bash` mode and its declared limit.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shell-writes`: two ADDED requirements on what the hook on shell commands does when it fails on an
  error it did not catch: block (exit 2) in an opted-in project or where adoption cannot be told, exit 1
  where the session's project clearly did not opt in, one line on stderr in every case, the bypass
  unchanged. It is the one capability whose requirements are verdicts of the shell hook as such; its
  Purpose stays as written. The narrower fail-open rules stay true and are named as untouched in the
  delta: `coordination-locks` ("A lock never traps a session": the locks' own failed reads are caught
  inside them), `change-stages` ("An unreadable change flow leaves the product-code gate as it was":
  caught inside the flow read) and `commit-attribution` ("The guard refuses a commit that would take a
  refusal marker": what it cannot read is caught and allowed). None of those reads reaches the
  dispatch's catch.

## Impact

- `devkit-openspec` (pack): `hooks/guard.mjs` (the dispatch, `bashCrashExit`, the header comment) and
  `hooks/guard.test.mjs`. A patch release, through `release.md`.
- Repository: `docs/openspec-flow.md`, the ADR file, this change folder. Other packs, CI, schemas:
  none.
- Sessions in a devkit project: a crash of the `bash` hook now stops the command it was judging;
  `DEVKIT_BYPASS=1` at Claude Code's start is the way out.

Dependencies: `guard-bash-dispatch-rejection-message` (archived 2026-12-10) delivered the catch this
change edits. Open decisions inherited: none.

Decisions cited: ADR [guard-bash-crash-fails-closed] (this change's record, drafted as proposed and accepted by the owner in the plan approval, unnumbered);
ADR 0004 (devkit per project, kept unamended); ADR 0011 (the locks fail open on their own reads,
untouched); ADR 0034 (the delivery writes the version and the changelog from `release.md`); ADR 0036
and ADR 0037 (the selective gate and the map); ADR 0041 (the suite's fake git; every new test reuses
fixtures that already run under it); ADR 0046 (a change that adds an ADR records the `train head` row,
the pr-verifier's).

Exit criteria: the gate of `tasks.md` phase 1 (`env TMPDIR=/var/tmp/ds node scripts/test-suite.mjs
--own-files --concurrency=3`, run after the last merge of the base), `python3 scripts/check.py`, the
mutation runs of task 1.4 under `proof/`, the slug-record check of task 2.1, and `openspec validate
guard-failure-blocks-or-opens --type change --strict`. No whole-suite run.
