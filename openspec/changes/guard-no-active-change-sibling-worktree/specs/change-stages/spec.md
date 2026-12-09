<!-- devkit-stage specs result=passed attempt=1 commit=b0955e54343418f458167de7f3bccaadc5914966 -->
## ADDED Requirements

### Requirement: The product-code gate looks at the sibling worktrees
When the checkout a write targets holds no active change, the product-code gate SHALL look at the
other worktrees of the repository and refuse a write to product code, a test file included, while a
sibling's single `devkit-lite` change on flow 3 has no approved `approval.md`; the reason SHALL name the
missing plan approval and the sibling. Planning paths and the ADR author's decision records SHALL stay
open, and a write SHALL stay open when no sibling asks for an approval.

#### Scenario: A sibling's change before its plan approval
- **WHEN** a checkout holds no active change, a sibling worktree holds a `devkit-lite` change on flow 3 with no `approval.md` or one not APPROVED, and the main session, an agent or a shell command writes product code or a test file in the first checkout
- **THEN** the write is refused, and the reason names the missing plan approval and the sibling worktree

#### Scenario: A sibling's change after its plan approval
- **WHEN** the sibling's `approval.md` says `- Status: APPROVED` and the same write is made
- **THEN** the write is allowed

#### Scenario: Nothing in a sibling asks for an approval
- **WHEN** the repository has no other worktree, or the sibling has no change, a `devkit` change, a change on flow 1 or 2, or several changes
- **THEN** the write is allowed, as before

#### Scenario: Planning paths stay open
- **WHEN** the sibling's change has no approval and the write targets a path under `openspec/` or `.claude/`, or a decision record written by the ADR author
- **THEN** the write is allowed
