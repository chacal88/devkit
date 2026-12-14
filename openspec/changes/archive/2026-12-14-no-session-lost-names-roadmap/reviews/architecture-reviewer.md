Verdict: approved
Commit: 5a17841281648ec1500523519a982eccdceeabf0

## Architecture review — no-session-lost-names-roadmap (origin/main...HEAD, round 1)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1551 — friction: the round belongs to the typed run but is copied onto every item record (all kept items hold one value) - why: single owner/leverage: a reader with no item record (a change outside the queue, a later run-level message such as roadmap-ended-stopped) cannot learn the run's round; the plan justifies it by the closed run-file field list (ADR 0013 decision 4), so nothing is violated today - direction: if a second reader needs the run's round, move it to one run-file field through an ADR amending that list instead of adding more per-item copies

Analyzed:

- Owners: the command text stays in `roadmapCommandOf` (`roadmap-loop.mjs`), used by both printers (`stateRow`, `lostCmd`); the round-label rule is reused from its one owner, `isRoundLabel` in `guard.mjs`; the run file's item shape stays in `readSessions` (`run-file.mjs`); the texts stay in `MESSAGES`; `titles` pruning joins the existing prune loop of the typed run.
- Boundaries: `run-file.mjs` already imports from `guard.mjs`, so the added `isRoundLabel` import opens no new seam. `stateRow` reads `stopping` from the row's own run (`f.run`), which is the right source for a row of another named roadmap. The run file's top-level field list is unchanged; `round` is a key inside `items` (ADR 0013 decision 4, ADR 0054 decision 9, ADR 0039 decisions 2 to 4). No new home or sharing mechanism in production code, so no new ADR is needed.
- Contract consumers enumerated: message key `roadmap-no-session-lost` (now takes `{command}`), only `lostCmd`; new key `running.item-stopping`, only `stateRow`; `items[<id>].round`, written by `runCmd`, kept by `readSessions`, read by `stateRow` and `lostCmd`, ignored by `wholeItem`/`conductedOf` in `guard.mjs` (an item with a round stays whole); `stateFactsOf`, the state command and `roadmap-loop.mjs`'s two calls, all through `runIndexOf`, whose list holds the default file and every existing named run file; `releaseTrainClaimOnStop` and `roadmapStopDecision`, the added option is optional and the hook passes none.
- Merge joins named by the caller: `stateRow` (leftover task beside items; stopping run) reads the stopping row in both cases, and `isConducted` no longer looks at the task; `roadmapStopDecision` keeps `current.stopping && !isItem` and only threads the seam into that branch. Both have a test side in `roadmap-loop-sessions.test.mjs`.
- Deletion tests: `title-fixtures.mjs` (`fitTitle`): passes, inlining it would repeat the cut in five test files; its literal 59 is a deliberate independent check, pinned to `sessionTitleOf` by a test. No new production module.

No test was run in this round; gate results were read from `evidence.md` and `proof/`.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 0 praise; open: F1; fixed: none; refuted: none
