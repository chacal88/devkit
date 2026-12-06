<!-- devkit-stage requirements result=passed attempt=1 commit=e143d53b0b37d14975aad1bbaf699cfe8bd6ee72 -->
# Requirements

## Request

> tick-firing-in-another-folder (after: helper-conductor) — found by helper-conductor's real run, round 5 (2026-11-30): a scheduled task runs in the folder of the session that created it, and a firing whose prompt names another project's root passes `tick-gate.mjs` silently (`sameFolder` false gives no output), so a task created from a session opened elsewhere fires every five minutes and does nothing, with no line saying why. Block such a firing with a reason that names both folders and says to type `/devkit roadmap` in the project's own session, with a `tick-gate.test.mjs` row.

## Assumptions

- The coordinator answered the grill for the owner (2026-12-06): the hook is `plugins/openspec/hooks/tick-gate.mjs`, function `gate`; the rule changes at its line `if (found === null || !sameFolder(found, root) || !optedIn(root)) return null`.
- A firing blocks when its prompt names a root that is opted in and the session's folder is not that root; the session's folder counts as not that root when it lies in no project at all (`found` is null).
- A prompt naming a root that is not opted in stays silent.
- Both prompt forms (the scheduler's envelope and the bare stored prompt) follow the same rule; the branch of a tag whose name is no task id of the root (D-33, reason `task-id-unread`) is unchanged.
- The block is `{decision: 'block', reason}` with one line naming both folders, the session's and the prompt's root, and saying to type `/devkit roadmap` in the project's own session; the decision log records `block` with the reason `folder-mismatch` when decisions are logged.
- The test that pins the old behaviour (`a first line naming another root, or a project that is not opted in, prints nothing`) is rewritten, one test per condition, negatives included, in `tick-gate.test.mjs` only.
- The spec `roadmap-conductor` describes D-33, so it gets one added requirement; `docs/openspec-flow.md` gets one line.

## Acceptance criteria

- AC-1: a firing whose prompt names an opted-in root, fired from a folder inside another project, prints a block whose reason contains both folders and `/devkit roadmap`.
- AC-2: the same firing fired from a folder in no project prints that block too, naming the folder it fired in.
- AC-3: the block is the same for the envelope form and the bare form of the prompt.
- AC-4: a prompt naming a root that is not opted in prints nothing, from any folder.
- AC-5: with `DEVKIT_HOOK_LOG` set, the block writes one line with decision `block` and reason `folder-mismatch`.
- AC-6: a firing from the project's own folder, and a firing of a tag whose name is no task id of the root, behave as before.

## Out of scope

- The scheduled task's creation, its stored prompt and the task id rules.
- Any other hook, `guard.mjs`, `run-file.mjs` and the project's `CLAUDE.md`.
