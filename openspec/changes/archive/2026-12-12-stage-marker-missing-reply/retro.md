<!-- devkit-stage retro result=passed attempt=1 commit=fdc8897b -->
## Retro: stage-marker-missing-reply

**What went wrong.** Round 1 rejected the change for what the plan had not searched: it added a block reason and did not look for the specs and the docs that enumerate the sibling one (`previous-script`), so `change-state` (the `stages: null` cases) and two sentences of `docs/openspec-flow.md` were left stale, and one side of the joined guard of `flow <id>` had no test. The session was isolated in another worktree than the change's, so Write refused the change's files and a review writer stopped until the owner's standing allowance reached it.

**What went well.** The pin `x-devkit-flow` was already the fact that separates the two cases, so the fix added no Git or GitHub read and left `isPreviousScript` as it was. Tests came first, each new condition has a mutation that fails it, and the real run proved the restore path as well as the block. Round 2 passed with no new finding.

**What to remember.** A plan that adds a state, an end or a reason searches the specs and docs for the sibling one it splits from, not only the tests that pin the message tables.

The roadmap lines of the proposals land with the archive pull request of `plan-short-tmpdir`, which carries every round of this train (the coordinator's order); this change's archive edits no round block.

## Proposed updates

### Proposal 1: a slice's archive reads an empty stage list on a lost marker

Add to `openspec/roadmaps/coordinator.md`, in Round 79:
`- [ ] slice-archive-lost-marker (after: stage-marker-missing-reply) — found by stage-marker-missing-reply's retro (2026-12-12): archiveCommand in plugins/openspec/hooks/project-loop.mjs reads a slice's open stages from report.stages, which is empty when the checker ends marker-missing (as it was for previous-script), so from the code such a slice is not refused; prove it with a run and refuse it with the reason the checker gives.`
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
- The line above is handed, verbatim, to the archive pull request of `plan-short-tmpdir` and is not in this branch.
- Applied: yes

### Proposal 2: the panel's sentence for a change with no stage list

Add to `openspec/roadmaps/panels.md`, in Round 79:
`- [ ] panel-null-stages-sentence (after: stage-marker-missing-reply) — found by stage-marker-missing-reply's retro (2026-12-12): a change that ends marker-missing, or began under the previous script, has stages null, and the change panel explains it as "its worktree's branch is not its id" (noStages in plugins/panel/hooks/text.ts); give a sentence that fits each cause, in both languages.`
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
- The line above is handed, verbatim, to the archive pull request of `plan-short-tmpdir` and is not in this branch.
- Applied: yes

### Proposal 3: remember to search the specs and docs that enumerate a sibling reason

Save to the session memory of this repository: a plan that adds a state, an end or a reason greps `openspec/specs/` and `docs/` for the sibling one before its approval.
- Answer: approved
- Delegated to the coordinator session by `openspec/standing-answers.md` (Delegations, retro); not typed by the owner.
- Saved to the session memory as `plan-greps-sibling-reason`.
- Applied: yes
