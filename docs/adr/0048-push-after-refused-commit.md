# ADR 0048: A commit the commit agent refused leaves a marker in the git common directory, and the loop holds blocked before any step while that commit is unpushed on the branch it judges

- Status: accepted
- Accepted by: the owner, on 2026-12-05, in the approval of the plan of change push-after-refused-commit (openspec/changes/push-after-refused-commit/approval.md)
- Amended by ADR 0055 (0055-refused-marker-unwritable.md) (the owner, 2026-12-07: `Aceito a ADR e as edições na 0048`)
- Amended by change refused-commit-auto-merge-on (the owner, 2026-12-08: `aprovo a emenda como proposta`)
- Date: 2026-12-05
- Change: push-after-refused-commit
- Relies on: ADR 0010 (0010-openspec-as-the-harness.md), decision 3 (the loop's ends, each with its
  reason); ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1 (the state is
  derived on every read by the code that decides the loop's next action) and its note of
  post-merge-validate (a fact record in the git common directory is an input, not stored state);
  ADR 0041 (0041-git-seam-tests.md), decision 1 (the hooks reach git through one seam)
- Amends: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1: the derivation gains
  one input, the refusal marker `<git common dir>/devkit-refused/<full sha>`, from which the blocked
  reason of decision 2 below comes. The rest of the record is unchanged.

## Context

Note (refused-commit-auto-merge-on, 2026-12-08): decision 2's hold has one step ahead of it: while the
pull request the loop judges (the change's, or the archive's after the merge) is open with
auto-merge on, the next step is the existing `disable-auto-merge`, naming the refused commit; once
it is off, the hold answers `blocked` as before. Decisions 1, 3 and 4 are unchanged.

The change commit-trailer-block taught `devkit-core:commit-and-pr` to confirm, after its own commit,
that git reads every trailer line the call asked for, and to answer `refused` when one is missing. Its
accepted gap: the answer lives only in the agent's reply. The loop's next step after a commit is
`push`, and `nextStep` in `plugins/openspec/hooks/deliver-check.mjs` decides it from git and the
change's files, never from an agent's Outcome line, so it would push the commit the agent refused.

The commit agent belongs to the core pack and the loop to the openspec pack; they share no file today
but the repository and git. The loop's state is derived in one place on every read (ADR 0017), and an
earlier fact record already sits in the git common directory beside the change's files
(`<git common dir>/devkit/merge-check/<id>.json`). `deliver-check.mjs` is one of the three files
consumer CI downloads on their own (`guard.mjs`, `deliver-check.mjs`, `merge-setup.mjs`), so what it
reads must come from those three files and from git.

The requirements of `push-after-refused-commit`, answered on the owner's delegation, fix the marker,
where it lives, when it holds, the step it uses and how the hold ends.

## Decision

1. **A refusal leaves a marker; the marker is the contract between the two packs.** When its
   confirmation after a commit misses a trailer line, the commit agent writes
   `<git common dir>/devkit-refused/<full sha>`, one missing line per line, and neither pushes nor
   amends. The git common directory is shared by every worktree of the clone, so the loop reads the
   marker whatever worktree the agent ran in, and nothing under it is committed.
2. **The loop holds blocked, before any other step.** A function `refusedCommits` in
   `deliver-check.mjs` reads the markers; while one names a commit that is not yet on a remote and is
   reachable from the HEAD of the branch the loop judges, the next step is the existing `blocked`,
   with a `why` and a message key of its own, ahead of every other step, `verify` and `review`
   included. It applies to the change branch, the archive branch and, in a `two-prs` project, the
   support branch before `push-support`. The reading goes through the hooks' git seam (ADR 0041) and
   imports nothing outside the three files consumer CI downloads.
3. **A stale marker holds nothing.** A marker whose commit is already on a remote, was rewritten
   away, or belongs to another branch is ignored, so the marker is a fact read on every pass, never a
   state the loop has to clear.
4. **Only the owner lifts the hold, and the loop never rewrites.** The hold ends when the commit leaves
   the unpushed range (the owner rewrites it or pushes it by hand) or the owner deletes the marker.
   The loop never amends, resets or deletes the marker. The blocked reply says in one plain line, in
   `pt-BR` and `en`, what happened and which commit, with no recipe of commands.

## Consequences

- Positive: a commit the agent refused no longer reaches a remote through the loop; the hold is on the
  same path in the change, the archive and the support branch.
- Positive: the marker is read as a fact on every pass (ADR 0017), so a marker left behind by a pushed,
  rewritten or foreign commit costs nothing and needs no cleanup to keep the loop moving.
- Negative (known limit): a refusal whose marker the agent could write neither in the git common
  directory nor, as ADR 0055 adds, under `.claude/devkit-refused/` of the working
  tree it committed in still lives only in its reply, as before; the loop reads no marker, so its next
  step may push the refused commit (Accepted: declared in the plan's `## Workflow follow-up`; a roadmap
  line at the retro).
- Negative: the hold stops only what the loop hands, and an auto-merge already enabled on the pull
  request the loop judges could let GitHub merge the head it already has (Mitigated: while the
  commit is held and that pull request, the change's or the archive's, is open with auto-merge on,
  the loop's first step is `disable-auto-merge`; a pull request whose auto-merge the checker does
  not read, a change's in `pr` mode without a train, keeps the limit).
- Negative: the core agent and the openspec loop now share a path and a file format; a change to
  either side is a change to both (Mitigated: one marker per full sha, one missing line per line,
  pinned by the tests of both sides).
- Negative: a blocked state with no command recipe leaves the owner to choose how to rewrite the
  commit (Accepted: the loop never rewrites history; the reply names the commit).
- Neutral: an accepted commit with no marker gets the same steps as before; consumer CI sees no new
  file to download.
- Neutral: markers accumulate in the git common directory until the owner deletes them; they are a
  few bytes each and hold nothing once their commit is pushed.

### Review trigger

The loop pushes a commit whose marker exists and holds; a marker holds on a commit already pushed or
on another branch; the commit agent gains another reason to refuse that the loop should hold on;
consumer CI fails to run `deliver-check.mjs` alone.

## Alternatives

| Alternative | Gain | Cost | Weight |
| --- | --- | --- | --- |
| The loop reads the agent's Outcome line | No new file | The loop decides from git and files, never from a reply; the conducting session would have to relay it, and a lost reply pushes | high |
| The agent amends or resets the refused commit itself | No hold needed | Rewrites history behind the owner; out of the requirements' scope | high |
| Marker inside the change folder, committed | Visible in the diff | A commit about a refused commit; the archive and support branches have no change folder of their own; it would reach the remote | medium |
| Marker under the worktree's own git dir | Scoped to one worktree | The agent and the loop can run in different worktrees of the clone; the loop would miss it | medium |
| Hold only before `push` | Verify and review still run | Reviews and evidence would judge a commit the owner must rewrite, and be staled by the rewrite | medium |
| A new step name instead of `blocked` | A distinct end | Every reader of the loop's ends (state, panels, CompozyOS driver) learns a new step; `blocked` already carries a `why` | low |
