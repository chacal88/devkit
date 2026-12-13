<!-- devkit-stage retro result=passed attempt=1 commit=724675c50322e42fd70a7f41a529da2896cf9c10 -->
## Retro: panel-null-stages-sentence

1. Went wrong: the first review round failed on two gaps: the archived scenario promised a sentence for an entry that names no worktree, which the panel never draws, and no test ran the identity check in a linked worktree, where every code change is made. Train 138 then left the pull request behind on `scripts/check.py`, which another change of the same train also edited. On the way back, the loop kept answering `rejoin-train` after the merge was done, because the evidence and review commits had been made by hand and never pushed, so the pull request still showed the head the train had left.
2. Better next time: word each scenario's WHEN from the code path that reaches the line, including the lines drawn before it; run a check that reads `.git` once in a linked worktree before the first review round; push after committing records by hand.
3. Remember: a train's "left" mark follows the pull request's head, so a rejoin ends only when the branch is pushed.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A scenario's WHEN names the lines that win over it | bug-class | memory-only | project |
| 2 | A rule that reads `.git` is tested in a linked worktree | bug-class | memory-only | project |
| 3 | Push after committing records by hand, or the rejoin step repeats | process-friction | memory-only | project |
| 4 | Slice commands fail with a null error on an unreadable slice | tooling | followup | project |

### Notes

- Nit left open: the `direct` entry of `scripts/check.py` in `scripts/test-map.json` does not list `check-local-identity.test.mjs`, so only the full `--own-files` gate runs it.
- Test coverage nits left open: the listed-stages guard of `noStagesLine`, the toplevel comparison of `check_local_identity` and the archived entry with no worktree have no test; one panel fixture pairs `archived` with `marker-missing`, which no producer emits.
- Spec nits left open: AC-3 has no spec delta; the other cause scenarios do not name a worktree in their WHEN; `proof/mutations.txt` holds no sha256 of the restored file.
- The placeholder author came from a one-off `git config` run in a linked worktree, which shares the clone's config; the origin of the `proof` value was not found on this machine.

## Proposed updates

### `openspec/roadmaps/coordinator.md` (tooling)
Add one line for what a person who works with a slice hits when the checker cannot read its stages.
- before: (no line for it)
+ after: - [ ] slice-unreadable-commands (after: panel-null-stages-sentence) — found by panel-null-stages-sentence's review (2026-12-13): on a slice whose checker ends `previous-script` or `marker-missing`, `node plugins/openspec/hooks/project-loop.mjs status` fails with "Cannot read properties of null (reading 'id')" and `next` fails or replies 'unknown step', and the refusal `archive` now gives tells the person to finish the slice with `/ship-change`, which finishes a change and not a slice; make `status` and `next` give the checker's reason and give a refused slice reply text of its own, with a real run of each.
- Answer: approved
- Applied: yes
