## Retro: refused-marker-unwritable

1. Went wrong: round 1 found one important gap: the record declared it amended ADR 0017, but ADR 0017 had no `Amended by` header line, which ADR 0048 had added for its own amendment. The fix edited an accepted record's header and needed the owner's word first; round 2 (adr-reviewer only) approved. Three nits of round 1 were left as follow-up lines.
2. Better next time: a plan that amends an earlier ADR lists every record it amends in its header at the plan stage, so the `Amended by` lines are in the first commit and no review round is spent on them.
3. Remember: the fallback marker is read only where the agent committed; the three loose ends below stay open until their roadmap lines land.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `refusedCommits` shares one `rev-parse` between `--git-common-dir` and `--show-toplevel`, so a failing `--show-toplevel` (bare repository) drops the common directory's marker too, with no test | test-gap | roadmap line | project |
| 2 | `.claude/devkit-refused/` is not ignored and only the commit agent is told never to stage it | hardening | roadmap line | project |
| 3 | The `ship-change` `## Stops` bullet and the flow-page sentence sit outside any spec requirement | docs | none | project |
| 4 | A review fix that adds an `Amended by` line to an older ADR needs the owner's word first | process | none (covered by an existing memory) | user |

## Proposed updates

### roadmap line (openspec/roadmaps/train.md, Round 70)
Line `refused-marker-bare-repo-test`: pin that a failing `--show-toplevel` keeps the common directory's marker.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### roadmap line (openspec/roadmaps/train.md, Round 70)
Line `refused-folder-not-staged`: the fallback folder is ignored or guarded, so no agent stages it.
- Answer: approved
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes

### spec-less docs sentences (no update)
- Answer: rejected
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: no

### rule for `Amended by` fixes (no update)
- Answer: rejected
  - Delegation: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: no
