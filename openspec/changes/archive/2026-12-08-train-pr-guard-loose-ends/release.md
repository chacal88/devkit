# Release note

packs:
- devkit-openspec: patch

## the train's pull request hook exits on its verdict, and its last two refusals are pinned

- **devkit-openspec**: the `bash` hook of `guard.mjs` now waits for the train record's verdict on a
  `gh pr create --head train/<n>` command and exits explicitly after it, as the `ci` mode already did,
  instead of relying on a pending import to keep the process alive. No verdict, message or exit code
  changes. A new test pins the refusal of a train's pull request from a project folder with no readable
  `.git` (the branch holds no record), and the `roadmap-conductor` spec now states the refusal given
  when `deliver-check.mjs`, which reads the record, cannot be loaded beside `guard.mjs`.
