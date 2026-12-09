<!-- devkit-stage retro result=passed attempt=1 commit=0de2563f055e9e7f3531da5320a123d0949ea901 -->
## Retro: lite-skip-specs-upfront

1. Went wrong: the roadmap line said the `devkit-lite` proposal instructions should tell the planner about `skip_specs: true`, but they already did, in the Capabilities bullet and after the Sections list. The real gap was placement: the planner met the text after it had begun drafting. The plan was only right because the schema was read at open. The review's one important finding (the test pins one schema copy) was refuted by an existing byte-identity test, at the cost of a verify stage.
2. Better next time: a roadmap line that quotes an instruction text says whether the text exists today and where the gap is (position, wording or absence). The same gap holds in the `devkit` schema, which was left as it was on the coordinator's word.
3. Remember: check what a roadmap line claims is missing before planning to add it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The `devkit` schema's proposal instruction buries `skip_specs` the same way | doc-gap | followup | project |
| 2 | A roadmap line that quotes an instruction text should say if it exists and where the gap is | process-friction | doc-update | project |

## Proposed updates

### `openspec/roadmaps/train.md` (followup)
Add under `## Round 100: follow-ups of lite-skip-specs-upfront` the line `devkit-skip-specs-upfront`: the `proposal` instruction of the `devkit` schema names `skip_specs: true` only inside the Capabilities bullet and after its Sections list; add the same sentence before its Sections list in both schema copies, pinned by a test beside T-1 in `plugins/openspec/hooks/validate-type.test.mjs`, with a devkit-openspec patch release.
- before: no follow-up line for the `devkit` schema
+ after: `- [ ] devkit-skip-specs-upfront (after: lite-skip-specs-upfront) - declared by the retro of lite-skip-specs-upfront (2026-12-09): ...`
- Answer: approved
- Applied: yes

### `docs/openspec-flow.md` (doc-update)
One sentence in the roadmap section (`## Grouping changes: the roadmap`, the paragraph on a change line's description; `docs/conventions.md` holds no paragraph on how a roadmap line is written): a line that quotes an instruction text says whether the text already exists and where the gap is (position, wording or absence).
- before: the paragraph does not say what a quoted text must state
+ after: the paragraph ends with that sentence
- Answer: approved
- Applied: yes
