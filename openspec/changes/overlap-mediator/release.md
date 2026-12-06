# Release note

packs:
- devkit-openspec: minor

## changes of a roadmap run that edit the same function, requirement, test file or message key get one read-only mediator per group

- **devkit-openspec**: `roadmap-loop.mjs` reads each queued plan's edit sets (functions, spec
  requirements, test files and message keys, beside the paths) through one reader, which `siblings`
  and the new overlap check share. `siblings` now also lists a queued change that shares a function,
  a requirement, a test file or a message key, and its `- Siblings:` line names the first shared path
  or item. The new verb `overlaps --change <id>` gives the groups of changes that share an edit and
  says which one needs a mediator; `overlap-record --change <id> --group <key> --file <text>` keeps the
  mediator's map in the run file's new `overlaps` field, one entry per group, removed when a member
  merges and fewer than two remain. The new agent `overlap-mediator` (haiku; Read, Glob and Grep only)
  proposes a landing order, the shared helper one member owns and what moved when a plan changed; it
  writes no file, and no approval, retro answer or order is ever taken from it. A tick's session runs
  the check at the start of a drive and after each planner hand-off, and its hand-off lock lets the
  mediator through for the claimed change only.
- Repository: `docs/roles.md` gains the `overlap-mediator` role; the flow page, the pack README and
  the catalog name the new verbs and the agent.
