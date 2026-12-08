# Release note

packs:
- devkit-openspec: patch

## the train's body reason guards a step with no missing list

- **devkit-openspec**: the departure's `skipped` entry for a pull request kept off by its body now reads the step's
  `missing` list with the same guard the delivery check uses, so a step with no list still gives
  `its next step is edit-pr-body: its body is missing ` instead of showing the pull request as unreadable. A step that
  carries the list reads as before. A test now pins that an archive pull request with an incomplete body still boards:
  the delivery check never judges an archive's body.
