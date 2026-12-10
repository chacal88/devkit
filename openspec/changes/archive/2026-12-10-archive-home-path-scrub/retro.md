<!-- devkit-stage retro result=passed attempt=1 commit=200540164c54fe276afba4d49ee9610c301ce10f -->
## Retro: archive-home-path-scrub

1. Went wrong: the roadmap line said the scrub should leave zero occurrences of the owner's name; after
   the home-path rule 960 lines in the archive still name the owner in other forms (431 dashed Claude
   project-folder names, 445 the text name of which 438 are the owner line of every change, 84 bare).
   The brief also said all 2087 stack-trace lines held a Users folder; the plan recounted them as 811
   and 1276 for the two prefixes. Compound shell lines and a `source` word in a command were refused in
   the isolated worktree, so each step ran as its own command from a script file.
2. Better next time: a roadmap line that promises a count of zero names the form it counts; a bulk text
   rewrite has a collateral search (what precedes every match) and a script that proves each changed
   line differs only by the replacement, kept in separate commits from the code.
3. Remember: the check does not flag the dashed project-folder form; the archive keeps it until a
   follow-up change rewrites it and extends the check.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The dashed project-folder names still hold the owner's login in 431 lines | tech-debt | followup | project |
| 2 | A bulk rewrite is safe by its collateral search and its per-line proof | process-friction | memory-only | project |

## Proposed updates

### `openspec/roadmaps/train.md` (follow-up)
One line under the next free round of `openspec/roadmaps/train.md` (read from `origin/main` at archive time): `archive-project-slug-scrub (after: archive-home-path-scrub)`, the 431 archive lines that hold the owner's login in a dashed Claude project-folder name (`-home-<user>-repos-...`, `-Users-<owner>-...`) are rewritten to a neutral slug and the home-path check is extended to flag the dashed form; its test: an archive file holding a dashed slug fails the check, red when the extension is removed; the 84 bare lines are reviewed in the same change and rewritten only where they name the owner.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
Proposal 2 is a note in the coordinator's memory; no repository file changes: the collateral search used before this scrub is the template for any bulk text rewrite.
- Answer: approved
- Scope: memory scope, no repository file
- Applied: yes
