# Release note

packs:
- devkit-openspec: patch

## A delivery hand-off no longer lets a pull request be called ready too early

- **devkit-openspec**: the brief that opens or updates a change's pull request now says the change is
  not ready until `next` returns an end, and the `ship-change` row asks for each acceptance criterion id
  in the pull request body. No step or check of the delivery contract changes.
