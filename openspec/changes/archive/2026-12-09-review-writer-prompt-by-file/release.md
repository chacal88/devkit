# Release note

packs:
- devkit-core: patch

## The review round writes each agent's prompt to a file on the agents path

- **devkit-core**: on the `agents` path of `review-change`, `review-round.mjs stage1` and `review-round.mjs
  outcomes`, given the round's `answerDir`, write each job's prompt to `<answerDir>/<reviewer>.stage1.prompt.md` or
  `<answerDir>/<reviewer>.stage3.prompt.md`, byte for byte, and print its path as the job's `promptFile`;
  `outcomes` takes `answerDir` and refuses a relative one as `stage1` does. The skill now hands each reviewer and
  each writer the line `Read this file and follow it exactly: <promptFile>` instead of a prompt copied by hand, so
  no retyped word reaches a verdict file. Without `answerDir` both commands print and write what they did before.
- Repository: `review-round.test.mjs` adds five tests (the stage-1 and stage-3 files equal the printed prompts, no
  file without `answerDir`, the relative folder refused on `outcomes`, the skill's text); `docs/openspec-flow.md`
  names the prompt files.
