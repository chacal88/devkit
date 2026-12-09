<!-- devkit-stage retro result=passed attempt=1 commit=68a56f0f584c995e23717c89a24966e78133bad7 -->
## Retro: check-py-home-path-in-changes

1. Went wrong: the new rule refused a fragment in the quality reviewer's own verdict file (a mid-path
   `/home/` followed by one letter, quoted in a nit about the pattern), so the first CI `check` run failed
   after the first review round had approved both reviewers. The fix cost a quoted-literal-free rewrite of
   the verdict, three verifiers, a second round and two more commits. The plan also went through two
   digests, because its first draft had a `--direct` gate row and one joined `&&` gate row. Last, the gate
   selected 21 files while the plan's H-7 expected 20 (`CONTRIBUTING.md` maps `forced-failure-recipe.test.mjs`).
2. Better next time: a review preamble that tells reviewers the new rule applies to the files they write
   into the change's folder, from the first round; run `python3 scripts/check.py` after every verdict
   file is written and before it is committed; write the one-phase plan with a single selective gate and
   one literal command per gate row from the start; count a gate's selection with a mapped-file search of
   every changed path, documents included.
3. Remember: a rule on the files of `openspec/changes/` also binds the review files; the archive holds
   537 files with a home path, which the rule leaves alone for now.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The home-path rule binds the reviewers' own verdict files; name it in the review preamble | process-friction | memory-only | project |
| 2 | 537 archived files hold a home path, the real owner name among them; scrub them, then the archive exclusion can go | tech-debt | followup | project |
| 3 | `HOME_PATH` is case-sensitive and unanchored (reviewer nit F2) | tech-debt | followup | project |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
Two lines of the next free round (after reading `origin/main`, round 100 at the time of this retro): `archive-home-path-scrub (after: check-py-home-path-in-changes)` for the 537 files under `openspec/changes/archive/` that hold a home path, and `check-py-home-path-boundary (after: check-py-home-path-in-changes)` for the case and boundary nit of `HOME_PATH`; the archive commit ticks `check-py-home-path-in-changes` in the same commit.
- before: the file ends with `## Round 99: follow-ups of refused-marker-bare-repo-test` and its line.
+ after: a section `## Round 100: follow-ups of check-py-home-path-in-changes` with the two lines.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 2 is a set of notes in the coordinator's memory; none changes a repository file: tell the review bench's preamble about the home-path rule on the files it writes, and run `python3 scripts/check.py` after the stage-3 writers, before a commit of `reviews/`.
- Answer: approved
- Scope: memory scope, no repository file
- Applied: yes
