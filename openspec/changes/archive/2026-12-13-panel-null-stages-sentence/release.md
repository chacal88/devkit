# Release note

packs:
- devkit-openspec: patch
- devkit-panel: patch

## The panel says why a change's stages cannot be read, and a slice that lost its marker is not archived

- **devkit-panel**: a change whose state lists no stages no longer reads as a branch problem in every case.
  The change panel and the stage detail now say the cause they can tell from the state: its folder is on a
  branch with another name, it began under the previous script, one of its files lost its first line (the
  devkit-stage comment), or it is archived (its state is `archived`, or it is on its `chore/archive-<id>`
  branch). With no known cause, as when a wait or a hold of a roadmap run replaced the reason, they say only
  that the stages cannot be read. Both languages; no new element and no new field read.
- **devkit-openspec**: `project-loop.mjs archive <slice>` refuses a slice whose stage check reads it as begun
  under the previous script or ends `marker-missing`, before `openspec archive` runs: it exits 2 with
  `archive-refused`, gives the checker's reason, and leaves the slice's folder active. Such a slice used to be
  archived, because its stage list read as empty.
- Repository: `scripts/check.py` fails when the checkout's local git config names an example address
  (`example`, `example.<tld>` or a subdomain of either) in `user.name` or `user.email`, and prints the command
  that removes the local identity, so no commit takes a placeholder author. A root that is not a git checkout is
  not read.
