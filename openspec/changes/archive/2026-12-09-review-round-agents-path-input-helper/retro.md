# Retro: review-round-agents-path-input-helper

PR 548 merged through train 114 (merge e9fa9e1f). Built on `review-writer-prompt-by-file` after it landed: the base merge changed no name the plan states, so the plan digest held. The change ran in one pass: seven tests red then green, two mutations, a scratch round on real agents (two reviewers and two writers handed their prompt files), both gates 1331/1331, and review round 1 approved 4/4. The round itself, and its stage-3 inputs, ran through the new `inputs` subcommand.

## What went wrong

- The plan's gate rows named `TMPDIR=/var/tmp/devkit-suite` again, although the retro of the sibling change had just said `/var/tmp/ds`; the implementer and the conductor used the short folder and the proof rows say so. The plan was approved before that answer existed.
- A review-round note (`Workflow result invalid: ...`) still has to be added by hand: `inputs` writes `consolidate.json` with an empty `notes` list.
- `verdictFileOf` copies the verdict-path rule of the workflow's `writerPrompt`, held equal only by a test (code-quality F2).

## What to do better

- Check a plan's `TMPDIR` against the retros that landed after its approval before the gates run.

## Proposed updates

### openspec/roadmaps/train.md (roadmap)

- Before: no line for the empty `notes` of `consolidate.json`.
- After: a line `review-round-inputs-notes`: `review-round.mjs inputs` takes an optional `notes` list for `stage: "finish"` and writes it into `consolidate.json`, so a round's note needs no hand edit; test: the written file holds the notes given.
- Answer: approved
- Applied: yes

### openspec/roadmaps/train.md (roadmap)

- Before: no line for the duplicated verdict-path rule.
- After: a line `review-round-verdict-path-one-source`: `verdictFileOf` in `review-round.mjs` and the verdict path of the workflow's `writerPrompt` read one exported rule; test: both paths come from it, the existing equality test stays.
- Answer: approved
- Applied: yes
