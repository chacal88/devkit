<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> - [ ] push-after-refused-commit (after: commit-trailer-block) — accepted gap of commit-trailer-block (2026-12-05): when devkit-core:commit-and-pr answers `refused` because git reads no trailer after its own commit, the loop's next `push` reads git and not the Outcome line, and would push the refused commit; the loop holds the push while that commit lacks a line the call asked for.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Classification: domain=process type=bug flags=[contract] (confirmed).
- Script `devkit`, reason `contract`: the change adds a state that holds the loop in `nextStep` of
  `plugins/openspec/hooks/deliver-check.mjs`, which the loop, the train and consumer CI depend on.
- The refusal is recorded by `plugins/core/agents/commit-and-pr.md` when its confirmation after the commit misses
  a trailer: the file `<git common dir>/devkit-refused/<full sha>`, one missing line per line. The git common dir
  is shared by every worktree of the clone.
- The loop reads the file in `plugins/openspec/hooks/deliver-check.mjs` with a function `refusedCommits`. It holds
  only while the file's sha is a commit not yet on a remote and reachable from the HEAD of the branch judged; a
  marker of a commit already pushed, rewritten away or of another branch is ignored.
- `plugins/openspec/hooks/deliver-check.mjs` is one of the three files consumer CI downloads on their own
  (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`): the change gives it no import of a file outside those
  three, and the plan proves it.
- The hold uses the existing step `blocked`, with a `why` of its own and a message key of its own; every sample
  table that renders every key is updated.
- The loop never amends and never resets. The hold ends when the sha leaves the unpushed range (the owner
  rewrites the commit, or pushes it by hand) or the owner deletes the file.
- No ordering against `coordination-cleanup`: it edits only comments of `deliver-check.mjs`; the change that
  lands second merges the base.
- Known limit, declared in the plan's `## Workflow follow-up`: when the agent refuses and cannot write the file,
  the refusal exists only in its reply, as before.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: `refusal-leaves-a-marker`: when its confirmation after a commit misses a trailer, the commit agent writes
  `<git common dir>/devkit-refused/<full sha>` with each missing line, and neither pushes nor amends.
- AC-2: `change-held-before-any-step`: while such a commit is unpushed and reachable from the change branch's HEAD,
  the loop's next step is `blocked`, before any other step, `verify` and `review` included.
- AC-3: `archive-held`: the same holds in the archive phase for a refused commit of the archive branch.
- AC-4: `push-support-held`: in a `two-prs` project the same holds for a refused commit of the support branch
  before `push-support`.
- AC-5: `stale-marker-ignored`: a marker whose commit is already on a remote, was rewritten away or belongs to
  another branch holds nothing, with a test for each of the three.
- AC-6: `message-says-what-and-which`: the blocked reply says in one plain line, in `pt-BR` and `en`, what
  happened and which commit, with no recipe of commands.
- AC-7: `accepted-commit-as-today`: a commit the agent accepted, with no marker, gets the same steps as before.
- AC-8: `three-files-alone`: `deliver-check.mjs` imports no file outside `guard.mjs`, `deliver-check.mjs` and
  `merge-setup.mjs` that it did not import before.

## Out of scope

- Detecting a refusal the agent did not record.
- Any other reason the commit agent answers `refused`.
- The train's departure, which does not hand a push to the commit agent.
- Rewriting, amending or resetting a refused commit.

## Questions asked

Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`.
The questions were drafted and answered before the change was opened, so no triage ran.

1. [edges] How does the loop learn of the refusal? → the agent writes a marker under the git common dir; `next`
   holds only for an unpushed commit reachable from the branch's HEAD; the limit of an unwritten marker is declared.
2. [scope] Where does it hold? → before any step.
3. [end effect] How is it lifted? → by the owner rewriting, pushing by hand or deleting the file; the message says
   what happened and which commit, with no command recipe.
4. [project rules] Which step? → `blocked`, with its own `why` and message key.
5. [scope] Which phases? → the change, the archive and `push-support`.
