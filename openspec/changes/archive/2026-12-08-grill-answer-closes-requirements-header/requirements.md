<!-- devkit-stage requirements result=passed attempt=1 commit=ca841bd6f77622159f9e1042b4093452ae3bf07f -->
# Requirements

## Request

> found by the retro of nested-line-main-tests (2026-12-07): `record-answer --gate grill` records the answer but leaves the requirements stage header at `result=pending` when the grill is resolved from the project's files, so the loop stays on waiting-for-owner until the header is edited by hand; the fix closes the header from the answer; its tests: the change-loop tests of record-answer, red when the header stays pending

- Classification: script=devkit-lite flags=[]

### Answered by triage

1. [Scope] Which command changes? → `recordAnswer` of `plugins/openspec/hooks/change-loop.mjs` (the `record-answer` command) and its usage line; no other gate changes. (source: `plugins/openspec/hooks/change-loop.mjs:3428`)
2. [End effect] What closes the header? → the stage header of `requirements.md` is a line of the form `<!-- devkit-stage requirements result=<r> attempt=<n> commit=<sha|none> -->`; closing sets `result=passed` and `commit=<HEAD of the change's worktree>`, keeps `attempt`, as the archived requirements of earlier changes show. (source: `plugins/openspec/hooks/guard.mjs:373`)
3. [Edges] Where else does the header matter? → `recordMockup` already refuses a missing or malformed stage header; the same reading is used. (source: `plugins/openspec/hooks/change-loop.mjs:3396`)

## Assumptions

- Decided by the coordinator (owner-delegated): `record-answer --gate grill` closes the header only when given the new flag `--close`; without it nothing in the header changes. Closing on any `--source` answer is rejected, because an answer from the project's files can still leave questions for the owner.
- `--close` is accepted only with `--gate grill` (a usage error with the other gates, as `--source` is).
- Header cases with `--close`: `result=pending` becomes `passed` (same attempt, HEAD commit); `result=passed` is left as it is (the answer is still recorded); `failed`, `not-applicable`, a malformed header, a missing header or a stage other than `requirements` refuse before anything is recorded. The body of `requirements.md` is never touched; the run record is written exactly as without the flag.
- The caller that passes `--close`: the `requirements-grill` skill (`plugins/core/skills/requirements-grill/SKILL.md`, step 2b) tells a session whose triage settled every question to record the last answer with `--close`; `docs/openspec-flow.md` names the flag where it says `record-answer` writes only the run record. The CompozyOS loop template is not changed (the coordinator there sets the header itself).

## Acceptance criteria

- AC-1: `record-answer --gate grill --close` on a change whose `requirements.md` header is `result=pending` rewrites line 1 to `result=passed`, same `attempt`, `commit=` the worktree's HEAD, leaves every other line of the file byte for byte, and records the answer in the run record; the loop's `next` then no longer asks for the grill. Red when the header stays pending.
- AC-2: without `--close` the header and the file are unchanged, whatever `--source` says.
- AC-3: with `--close` and a header already `passed` the file is unchanged and the answer is recorded; with `failed`, `not-applicable`, malformed or missing header the command refuses and records nothing.
- AC-4: `--close` with `--gate approval` or `retro` is a usage error; the usage line names the flag.
- AC-5: the `requirements-grill` skill and `docs/openspec-flow.md` name `--close` and when a session passes it.

## Out of scope

- The CompozyOS loop templates and `plugins/compozy/kit`; any other gate of `record-answer`; closing the header from `--source` alone.
