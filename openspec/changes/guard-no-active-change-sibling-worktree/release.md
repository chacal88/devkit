# Release note

packs:
- devkit-openspec: patch

## The guard looks at the sibling worktrees before the plan approval

- **devkit-openspec**: a write to product code or to a test file in a checkout that holds no active
  change, such as an app-made worktree beside the change's own worktree, is now refused while a sibling
  worktree holds a single `devkit-lite` change on flow 3 whose `approval.md` does not say
  `- Status: APPROVED`; the reason names the missing plan approval and the sibling. Before, such a write
  exited 0. Writes under `openspec/` and `.claude/`, the ADR author's decision records, a sibling on
  another schema or flow, a sibling with no change or several, and a repository with no other worktree
  stay open.
