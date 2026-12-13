{ 12.20 10.63 8.95 }

Task 1.12: node scripts/test-suite.mjs --own-files, run with TMPDIR=/var/tmp/d7 and --concurrency=3. Its selected lines and suite line, extracted only.
```
nested run root: TMPDIR /private/var/tmp/d7 takes 19 bytes, over 11, so the run roots plugins/openspec/hooks/test-suite.test.mjs makes inside its TMPDIR would put Unix socket paths over 103 bytes; shorten TMPDIR to 11 bytes or fewer
selected plugins/core/skills/review-change/scripts/review-round.test.mjs by docs/openspec-flow.md
selected plugins/openspec/hooks/change-loop-compozy-record.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/change-loop-compozy-triage.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/change-loop-compozy.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/change-loop-declared-ends.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-declared-rounds.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-guard-modes.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-next.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-open.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-post-merge.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-release-note.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-remote-jira.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-loop-remote-worker.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-state-since.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/change-state-stages.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/compozy-driver.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-archive-phase.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-archive-summary.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/deliver-check-cli.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/deliver-check-items.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-merge-mode.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-own-files.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-records.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/deliver-check-update-step.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-models-archive.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-models-rows.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-models-support.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-row-release.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-row.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-after-citations.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-after-real-run.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-after.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-archives.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-boarding.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-depart-failures.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-depart.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/delivery-train-next.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/flow-check.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/git-seam.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs, plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/guard.test.mjs by docs/openspec-flow.md, plugins/openspec/hooks/roadmap-board.test.mjs, plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/merge-setup.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/panel-fence-parity.test.mjs by plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/project-loop-documents.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/project-loop-next.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/project-loop-rounds.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/project-loop-start.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/refused-commit.test.mjs by docs/openspec-flow.md
selected plugins/openspec/hooks/release-merge.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/release-note.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/release-tags.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/removed-reader-prose.test.mjs by docs/openspec-flow.md
selected plugins/openspec/hooks/roadmap-board-gh-once.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-board.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs, plugins/openspec/hooks/roadmap-loop.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/roadmap-loop-conductor.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-loop-followups.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-loop-sessions.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-loop-upfront-board.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-loop-upfront-check.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-loop.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named-command.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named-readers.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named-status-conducted.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named-status-runs.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named-status.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-named.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/roadmap-overlaps.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/stage-models-retry.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/stage-models-roadmap.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/stage-models-spend.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/stage-models-table.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/status-line.test.mjs by docs/openspec-flow.md, plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/test-map-documents.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs
selected plugins/openspec/hooks/test-slots.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/hooks/test-suite.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs, plugins/panel/hooks/fixtures/board.ts, plugins/panel/hooks/model.test.tsx, plugins/panel/hooks/screens.test.tsx
selected plugins/openspec/hooks/test-tmp.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs
selected plugins/openspec/hooks/train-head-gate.test.mjs by docs/openspec-flow.md
selected plugins/openspec/hooks/unnumbered-adr-citations.test.mjs by plugins/openspec/hooks/roadmap-board.test.mjs
selected plugins/openspec/hooks/version-pin.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/skills/devkit/scripts/changes-under-way.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/skills/devkit/scripts/gh-version.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/skills/devkit/scripts/github-setup.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
selected plugins/openspec/skills/devkit/scripts/setup-block.test.mjs by plugins/openspec/hooks/roadmap-loop.mjs
suite: 85 files, 5713 tests, 5713 pass, 0 fail, 1549.4s, concurrency 3
# exit 0
```
