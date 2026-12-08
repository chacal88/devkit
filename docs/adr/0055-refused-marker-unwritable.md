# ADR 0055: A refusal whose common-directory marker cannot be written leaves a fallback marker in the working tree, and the loop reads both

- Status: accepted
- Accepted by: the owner, on 2026-12-07 (his words: `Aceito a ADR e as edições na 0048`), in the approval of the plan of change refused-marker-unwritable (openspec/changes/refused-marker-unwritable/approval.md)
- Date: 2026-12-07
- Change: refused-marker-unwritable
- Number: 0055, given by the delivery train at the join of change refused-marker-unwritable,
  in commit 61d38866 (2026-12-07)
- Relies on: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1 (the state is
  derived on every read); ADR 0041 (0041-git-seam-tests.md), decision 1 (the hooks reach git through
  one seam); ADR 0048 (0048-push-after-refused-commit.md), decisions 2 to 4 (the hold, stale markers,
  only the owner lifts the hold), which this record keeps unchanged
- Amends: ADR 0048 (0048-push-after-refused-commit.md), decision 1 (the marker is the contract
  between the two packs): the contract gains a second path, `<git toplevel>/.claude/devkit-refused/<full sha>`,
  in the same format, written only when the common directory's marker cannot be written. It also
  narrows ADR 0048's first "Negative (known limit)" consequence: a refusal lives only in the agent's
  reply when neither marker could be written, not whenever the first one could not. The owner decided
  on 2026-12-07 that this change edits ADR 0048: an `Amended by` status line and the reworded
  known-limit line.
- Amends: ADR 0017 (0017-a-change-state-is-derived-in-one-place.md), decision 1, as ADR 0048 did:
  the derivation gains one more input, the fallback marker folder of the working tree the loop judges.

## Context

ADR 0048 made the commit agent (`devkit-core:commit-and-pr`) write `<git common dir>/devkit-refused/<full sha>`
when its confirmation after a commit misses a trailer line, and made `refusedCommits` in
`plugins/openspec/hooks/deliver-check.mjs` hold the loop `blocked` while that commit is unpushed on
the branch it judges. It declared a known limit: when the agent cannot write that marker (the git
common directory is not writable, as in a sandbox that grants only the working tree), the refusal
lives only in the agent's reply, and the loop's next `push` is not held.

The requirements of `refused-marker-unwritable`, answered on the owner's delegation, ask for a fact
the agent can always leave. The one place the agent has just proved it can write is the working tree
where it ran `git commit`. Untracked paths under `.claude/` are already skipped by `dirtyPaths` in
`deliver-check.mjs`, so a file there raises no `commit` step, and the agent stages files by name, so
it never commits the file.

ADR 0048 rejected "Marker under the worktree's own git dir" because the agent and the loop can run in
different worktrees of the clone and the loop would miss it. A fallback in the working tree has that
same weakness; this record takes it only for the case where the shared marker cannot be written at
all, where the alternative is no marker.

## Decision

1. **The common directory stays the first place.** The commit agent writes
   `<git common dir>/devkit-refused/<full sha>` as ADR 0048 decision 1 says. Only when that write
   fails does it write `<git toplevel>/.claude/devkit-refused/<full sha>` in the working tree where it
   ran `git commit`, same format: one missing line per line. It never stages that file.
2. **The reply names an unwritten marker only when neither was written.** `Outcome: refused` adds
   ` (marker not written: <the error>)` only when both writes failed.
3. **The loop reads both folders as one set of facts.** `refusedCommits` reads the common directory's
   folder and `<root>/.claude/devkit-refused`, with the same judgement (reachable from the refs the
   loop judges, on no remote-tracking ref) and the same `{ sha, lines }` result; a sha named in both
   is listed once. The hold, its `why: refused-commit`, its place ahead of every step, its message and
   the rule that only the owner lifts it are those of ADR 0048, unchanged. The reading goes through
   the hooks' git seam and adds no import to `deliver-check.mjs`.
   Amended by ADR 0048 (2026-12-08): the hold now lives in the Note of ADR 0048 dated 2026-12-08, where the disable-auto-merge step comes ahead of it for an open pull request with auto-merge on.
4. **A stale fallback marker holds nothing**, as ADR 0048 decision 3 says of the first one; the loop
   never deletes either.

## Consequences

- Positive: a refusal in a working tree whose git common directory is not writable now holds the
  loop's next `push`; ADR 0048's first known limit shrinks to the case where the working tree itself
  cannot be written, which the agent's own commit there makes unlikely.
- Positive: every judgement of ADR 0048 with only the common directory's marker is unchanged, and a
  state with no marker carries no new key.
- Negative (known limit): the fallback marker is per working tree. When the loop judges the branch
  from another worktree of the clone than the one the agent committed in, it does not see the
  fallback and the hold is missed, as ADR 0048's rejected alternative said (Accepted: the fallback is
  written only when the shared marker cannot be; the loop of a change runs in that change's own
  worktree, where its commit agent runs).
- Negative: the contract between the core agent and the openspec loop now has two paths; a change to
  either side is a change to both (Mitigated: one format for both, pinned by the tests of both sides).
- Negative: a file under `.claude/` in the working tree is skipped by `dirtyPaths` only while that
  rule stays; a change to it would turn the fallback marker into an uncommitted file (Mitigated: a
  test pins that a fallback marker alone raises no `commit` step).
- Neutral: fallback markers stay in the working tree until the owner deletes them or the worktree is
  removed; they hold nothing once their commit is pushed.

### Review trigger

The loop pushes a commit with a fallback marker that holds; a fallback marker gets staged or
committed; `dirtyPaths` stops skipping untracked `.claude/` paths; the loop and the commit agent of a
change start running in different worktrees.

## Alternatives

| Alternative | Gain | Cost | Weight |
| --- | --- | --- | --- |
| Always write both markers | One rule for the agent | Two facts for every refusal; a fallback left in a worktree after the shared one was written adds nothing | medium |
| Fallback under the worktree's own git dir (`git rev-parse --git-dir`) | Outside the working tree | In a linked worktree it sits under the common directory, the folder that could not be written | high |
| Fallback in the system temporary folder | Always writable | Not tied to the clone; the loop could not tell which repository it belongs to, and the temporary folder is cleared | high |
| The loop reads the agent's Outcome line | No second file | Rejected by ADR 0048: the loop decides from git and files, never from a reply | high |
| Keep the limit as declared | No change | A sandboxed refusal pushes the refused commit | high |
