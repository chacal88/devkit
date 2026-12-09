<!-- devkit-stage retro result=passed attempt=1 commit=172af9c79bfadb5a5fe85e2ebfe69f0925f9e822 -->
## Retro: refused-commit-auto-merge-test-archive-pr

1. Went wrong: the first plan had a phase-1 gate and gate rows joining two commands with `&&`, so the plan
   went through two digests before approval. Three scratch mutations (M3, M4, M5) killed more tests than the
   plan listed, so the evidence rows differ from the plan's claim. The pull request then conflicted twice with
   sibling changes ticking lines of the same roadmap block in `openspec/roadmaps/train.md`.
2. Better next time: one selective gate and one literal command per gate row from the first draft (the
   convention now exists); state a plan's mutation list as a floor; on a `train.md` join conflict keep every tick.
3. Remember: sibling lines of one roadmap block ticked by parallel changes always conflict on `train.md`;
   the resolution is mechanical.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A join conflict between sibling roadmap ticks keeps every tick | process-friction | doc-update | project |
| 2 | A plan's list of scratch mutations is a floor, not an exact set | process-friction | doc-update | project |

## Proposed updates

### `docs/conventions.md` (base-merge rules)
One sentence: "A change that ticks a roadmap line of a block a sibling change also ticks resolves a join conflict by keeping every tick; no tick is ever dropped."
- Answer: approved
- Applied: yes

### `docs/conventions.md` (planning rules)
One sentence: "A plan's list of scratch mutations is a floor, not an exact set; the implementer may add one per guard it finds, and the evidence row lists the mutations actually run."
- Answer: approved
- Applied: yes
