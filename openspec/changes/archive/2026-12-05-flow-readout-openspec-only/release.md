# Release note

packs:
- devkit-openspec: patch

## the flow readout follows the checker for a pull request of openspec files only

- **devkit-openspec**: in a conducted run of a project with a delivery train, `flow-check` no longer
  reads a pull request whose every file is under `openspec/` as boarded, a draft waiting for you, on a
  train or taken off one: it reads the path of a project with no train, draft or not, as the delivery
  checker already did. The checker and the readout now ask one shared predicate.
