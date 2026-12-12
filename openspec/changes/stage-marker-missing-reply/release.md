# Release note

packs:
- devkit-openspec: patch

## A stage file that lost its marker is named, not read as the previous script

- **devkit-openspec**: a change that records its flow version and whose first stage file lost its
  first-line stage marker now ends blocked as `marker-missing`, naming the file whose line is to be
  restored, instead of being reported as begun under the previous script. `change-loop.mjs flow <id>`
  no longer records a flow version on a change that did begin under the previous script.
