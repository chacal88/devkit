<!-- devkit-stage requirements result=passed attempt=1 commit=6d689fbd -->
# Requirements

## Request

> refused-marker-unwritable — declared limit of push-after-refused-commit (2026-12-06): when the git common folder is not writable the commit agent answers `refused` with `marker not written`, and the loop's next `push` is not held; the hold is made to survive an unwritable folder, by a fact the loop reads that the agent can always leave.

## Assumptions

Classification: domain=process type=bug flags=[] (confirmed by the coordinator on the owner's delegation, 2026-12-07)

- The fact the agent can always leave is a second marker in the working tree where it ran `git commit`: `<git toplevel>/.claude/devkit-refused/<full sha>`, same format as the first (one missing line per line). The agent just ran `git commit` there, so the folder is writable; untracked paths under `.claude/` are already ignored by `dirtyPaths` (`plugins/openspec/hooks/deliver-check.mjs`), so the marker raises no `commit` step, and it is never staged (the agent stages files by name).
- The agent writes the fallback marker only when the write to `<git common dir>/devkit-refused/<full sha>` fails; its reply still adds ` (marker not written: <the error>)` only when neither marker was written.
- `refusedCommits` in `plugins/openspec/hooks/deliver-check.mjs` reads both folders (the common dir's and `<root>/.claude/devkit-refused`), with the same reachable-from-HEAD-and-on-no-remote judgement and the same `{ sha, lines }` result, a sha named in both counted once.
- The hold itself (`blocked`, `why: refused-commit`, ahead of every row) is unchanged; ADR 0048 gets an `Amended by` line and its first known-limit line is reworded, as the owner decided (see the last section).
- The agent's command, the marker format and the reading code stay inside the `plugins/core` and `plugins/openspec` file pair that ADR 0048 already ties together; `deliver-check.mjs` keeps its imports (AC-8 of push-after-refused-commit).
- A real run of the commit agent proves the change (it alters what an agent writes, `CLAUDE.md`): one refusal with the common dir's `devkit-refused/` made unwritable, one with it writable.

## Acceptance criteria

- AC-1 `fallback-marker-read` — With no marker in the git common directory and a marker `<root>/.claude/devkit-refused/<sha>` for a commit reachable from `HEAD` and on no remote, `deliver-check` reads `blocked` with `why: refused-commit` naming the commit and its missing lines, in the change phase and in the archive phase.
- AC-2 `fallback-marker-ignored-when-pushed` — A fallback marker of a commit already on a remote-tracking ref, rewritten away or on another branch holds nothing, as the common dir's marker does; a sha in both folders is listed once.
- AC-3 `agent-leaves-fallback` — The commit agent's refusal command writes the fallback marker when the common-dir write fails, and `Outcome: refused` carries `marker not written` only when both writes fail; the commit agent's text and its pinned test say so.
- AC-4 `fallback-not-dirty` — A fallback marker alone does not make the loop read `commit` for uncommitted files, and the agent's staging never takes it.
- AC-5 `existing-hold-unchanged` — With only the common dir's marker, every judgement of `push-after-refused-commit` is unchanged (its tests stay green), and with no marker the state carries no new key.
- AC-6 `real-run` — `evidence.md` holds a real run of the commit agent that refuses a commit with the common dir's marker folder unwritable (the loop then reads `blocked`) and one with it writable.

## Out of scope

- An auto-merge already enabled on the pull request (`refused-commit-auto-merge-on`); the agent amending or resetting the commit; deleting stale markers; a marker for any refusal other than missing trailers.

## Answered by triage

1. [project rules] Does the hold's design allow another fact beside the common dir's marker? → ADR 0048 names the marker's path and the loop's reading of it; the limit it declares is this change's request. (source: `docs/adr/0048-push-after-refused-commit.md`)
2. [edges] Would a file in the working tree be taken for dirty files? → Untracked paths under `.claude/` are skipped. (source: `plugins/openspec/hooks/deliver-check.mjs:316`)
3. [project rules] Is a real-run proof required? → Yes: the change alters what an agent writes. (source: `CLAUDE.md`, working rules)

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-07.

1. [scope] Which fact does the agent leave when the common dir is unwritable? → A marker under the working tree's `.claude/devkit-refused/`, the one place the agent just wrote to.

## Owner's decision on the record

The owner accepted the proposed ADR `docs/adr/0055-refused-marker-unwritable.md` and the two edits to ADR 0048 (an `Amended by` status line and the reworded first known-limit line), in this session, 2026-12-07. The change stays on the short script by the coordinator's ruling (a coordinated change, owner's delegation).
