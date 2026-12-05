# Real run of `devkit-reviews` on a train (task 4.9)

Worktree at `51aaf1fcc9a2f3f4c7a3bceb65acd45e3fcbf9b8` plus the uncommitted work of phase 4. A script outside the tree departs scratch projects with `delivery-train-fixtures.mjs` and this worktree's `train-loop.mjs`, then runs `node plugins/openspec/hooks/deliver-check.mjs --ci --json` in the train worktree with `GITHUB_HEAD_REF=train/1` and `GITHUB_BASE_REF=main`: git and the file system are real, GitHub is the fixtures' stand-in for the departure. (a) to (d) use the project of case (a) of `real-run-departure.md`, (e) the red update of its case (i).

## (a) The record's commit as the departure made it

Exit code: 0

### Commits of the train branch, newest first

~~~~~~~~text
commit 63e9621 chore(train): record train 1

openspec/trains/1.md
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### Output

~~~~~~~~json
{"version":1,"mode":"ci","change":null,"pass":true,"train":{"n":1,"record":"openspec/trains/1.md","base":"main","ranAt":"9831ad9b1d91fc88f5cae24545059078cd1d3a2d","problems":[],"boarded":[{"kind":"change","id":"alpha","number":11,"head":"6ba592e0136397f34517e5bbdf6f3e06278b0062","pass":true,"problems":[]}]}}
~~~~~~~~

## (b) One more commit adding `openspec/trains/0/x.tap`

Exit code: 1

### Commits of the train branch, newest first

~~~~~~~~text
commit da32963 chore: add openspec/trains/0/x.tap

openspec/trains/0/x.tap
commit 63e9621 chore(train): record train 1

openspec/trains/1.md
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### Output

~~~~~~~~json
{"version":1,"mode":"ci","change":null,"pass":false,"train":{"n":1,"record":"openspec/trains/1.md","base":"main","ranAt":"9831ad9b1d91fc88f5cae24545059078cd1d3a2d","problems":["da32963 (chore: add openspec/trains/0/x.tap) changes openspec/trains/0/x.tap: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/1.md, its folder openspec/trains/1/ and the citations of an ADR numbered at the join"],"boarded":[{"kind":"change","id":"alpha","number":11,"head":"6ba592e0136397f34517e5bbdf6f3e06278b0062","pass":true,"problems":[]}]}}
~~~~~~~~

## (c) One more commit adding `openspec/trains/1x/x.tap`

Exit code: 1

### Commits of the train branch, newest first

~~~~~~~~text
commit 9b7c2bd chore: add openspec/trains/1x/x.tap

openspec/trains/1x/x.tap
commit 63e9621 chore(train): record train 1

openspec/trains/1.md
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### Output

~~~~~~~~json
{"version":1,"mode":"ci","change":null,"pass":false,"train":{"n":1,"record":"openspec/trains/1.md","base":"main","ranAt":"9831ad9b1d91fc88f5cae24545059078cd1d3a2d","problems":["9b7c2bd (chore: add openspec/trains/1x/x.tap) changes openspec/trains/1x/x.tap: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/1.md, its folder openspec/trains/1/ and the citations of an ADR numbered at the join"],"boarded":[{"kind":"change","id":"alpha","number":11,"head":"6ba592e0136397f34517e5bbdf6f3e06278b0062","pass":true,"problems":[]}]}}
~~~~~~~~

## (d) One more commit adding `openspec/trains/1.md.bak`

Exit code: 1

### Commits of the train branch, newest first

~~~~~~~~text
commit 337e88c chore: add openspec/trains/1.md.bak

openspec/trains/1.md.bak
commit 63e9621 chore(train): record train 1

openspec/trains/1.md
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### Output

~~~~~~~~json
{"version":1,"mode":"ci","change":null,"pass":false,"train":{"n":1,"record":"openspec/trains/1.md","base":"main","ranAt":"9831ad9b1d91fc88f5cae24545059078cd1d3a2d","problems":["337e88c (chore: add openspec/trains/1.md.bak) changes openspec/trains/1.md.bak: the train's own commits change only release files, the CI pin, the roadmap files, openspec/trains/1.md, its folder openspec/trains/1/ and the citations of an ADR numbered at the join"],"boarded":[{"kind":"change","id":"alpha","number":11,"head":"6ba592e0136397f34517e5bbdf6f3e06278b0062","pass":true,"problems":[]}]}}
~~~~~~~~

## (e) The red update of case (i) of the departure run

Exit code: 1

### Commits of the train branch, newest first

~~~~~~~~text
commit b74b25b chore(train): record train 1 after merging main

openspec/trains/1.md
openspec/trains/1/run-5__plugins.x.hooks.x.test.mjs.tap
commit 2e044f3 chore(train): record train 1

openspec/trains/1.md
openspec/trains/1/change-beta__plugins.x.hooks.x.test.mjs.tap
~~~~~~~~

### Output

~~~~~~~~json
{"version":1,"mode":"ci","change":null,"pass":false,"train":{"n":1,"record":"openspec/trains/1.md","base":"main","ranAt":"7039263ac08a3dec85023e6f6b9fb360f85e4c4a","problems":["the train record did not pass (result failed)"],"boarded":[{"kind":"change","id":"gamma","number":13,"head":"6f2738e27b2a728bd42a4661f09c0108f0ad2b8b","pass":true,"problems":[]}]}}
~~~~~~~~
