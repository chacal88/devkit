# Release note

packs:
- devkit-core: patch

## The review round writes the agents path's inputs from the stage-1 answer files

- **devkit-core**: `review-round.mjs inputs --input <json>` with `{ stage, args, answerDir, votes? }` writes the
  inputs a round on the `agents` path of `review-change` used to build by hand, under `<answerDir>/inputs/`, from
  the stage-1 answer files: `verify.json` for `stage: "verify"`, `outcomes.json` for `stage: "outcomes"`, and one
  `check-file-<reviewer>.json` per reviewer with an outcome and `consolidate.json` for `stage: "finish"`. It prints
  `{ files }` and refuses, with nothing written, another stage and a missing or relative `answerDir`. A missing
  answer file is not refused: as `verify` and `outcomes` do, the written inputs keep that reviewer, who counts as a
  failed review, and `inputs` prints one warning line on stderr naming it. The skill passes those files to `verify`, `outcomes`, `check-file` and `consolidate`; the session
  builds only `args`, the `stage1` input and the verifiers' votes. The existing commands are unchanged.
- Repository: `review-round.test.mjs` adds seven tests (each written file equals the hand-built input and its command
  prints the same on both, the refusals, the missing answer file mirrored, the skill's text); `docs/openspec-flow.md` names the `inputs` command.
