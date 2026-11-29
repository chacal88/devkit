<!-- devkit-stage requirements result=passed attempt=1 commit=none -->
# Requirements

## Request

> Split the open items of `openspec/roadmap.md` into named roadmaps by front, as files under `openspec/roadmaps/<name>.md`, each with its rounds and items, using what `multi-roadmaps` builds: the coordinator and its loop, the delivery train and the release, the suite and its gates, project setup and intake, the panels and the status bar, the CompozyOS driver, and the loose items; the done rounds stay in the default roadmap as history, and the "Order of the remaining work" note at the top of that file goes away. Constraints learned today: suite tests read the LIVE `openspec/roadmap.md` (`change-loop-remote-state.test.mjs`, "jira-entry AC-10 ...", needs the `jira-entry-live` line under "Round 20b" after "Round 20"): before moving any line, search every test under `plugins/` that reads the live roadmap or a roadmap line by id, list them in the plan, and keep each pinned line where its test reads it (or move the test's invariant with it, naming the invariant); run those tests in the gate. Read the open items from origin/main's roadmap at the time you write the files; items already ticked today stay ticked in the default roadmap.

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- The change edits only roadmap documents: `openspec/roadmap.md` and new files `openspec/roadmaps/<name>.md`; no code under `plugins/` or `scripts/` changes, and no test changes.
- The branch carries `origin/multi-roadmaps` (named roadmaps, `listRoadmaps`, bare `after:` ids resolved in every roadmap, an id on two roadmaps blocked on both); the pull request opens only after `multi-roadmaps` is on `main`.
- The named roadmaps and their fronts are: `coordinator` (the coordinator and its loop), `train` (the delivery train and the release), `suite` (the suite and its gates), `setup` (project setup and intake), `panels` (the panels and the status bar), `compozy` (the CompozyOS driver) and `loose` (the loose items). A file is written only for a front that receives at least one line.
- The open lines are read from `origin/main`'s `openspec/roadmap.md` at the time the files are written, and again at each merge of the base: a line ticked on `main` stays ticked in the default roadmap.
- A moved line keeps its text and its `after:` list byte for byte, under a heading copied from the round it came from (`## Round <label>: <title>`), in the order of the default file.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: Every open line (`- [ ]`) of the default roadmap at the final base merge moves to exactly one named roadmap, except the two kept lines of AC-3; `listRoadmaps` on the repository root reports no invalid roadmap and no id on two roadmaps.
- AC-2: Each moved line is byte-identical to its line on the base, sits under a copy of its source round's heading, and its named file follows the default file's round order.
- AC-3: `jira-entry-live` stays in the default roadmap under `## Round 20b: live proof of the Jira entry`, after `## Round 20: the Jira entry` (the test of the Jira entry's live-proof follow-up in `change-loop-remote-state.test.mjs`, line 381), and `split-roadmaps` stays in the default roadmap's Round 29, so its own archive ticks it there.
- AC-4: Every ticked line and every round that keeps a ticked line stays in `openspec/roadmap.md` unchanged; a round heading whose every line moved is removed from it; headings that were already empty before the change stay.
- AC-5: The "Order of the remaining work" note at the top of `openspec/roadmap.md` is gone; in its place one sentence says the open work lives in the named roadmaps under `openspec/roadmaps/` and this file keeps the done rounds.
- AC-6: The tests that read the live roadmap pass on the branch: `change-loop-remote-state.test.mjs`, `change-loop-compozy.test.mjs`, `change-loop.test.mjs`, `guard.test.mjs` and `change-loop-declared.test.mjs`, run by name in the gate.
- AC-7: `node plugins/openspec/hooks/roadmap-loop.mjs status` on the branch lists the default roadmap and each named roadmap with its done and total counts.

## Questions asked

- Q1 (scope): Which open lines move? Answer: every open line moves to the roadmap of its front, lines of changes already under way included (their archive ticks the line where it is, and `tick-roadmap` reads every roadmap once `multi-roadmaps` is on `main`); only `jira-entry-live` (pinned by a test) and `split-roadmaps` (this change's own line) stay. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q2 (scope): Which tests read the live roadmap? Answered by triage: `change-loop-remote-state.test.mjs:377-396` pins the open `jira-entry-live` line under Round 20b; `change-loop-compozy.test.mjs:382` and `:1138-1157`, `change-loop.test.mjs:3314` and `guard.test.mjs:1376-1384` pin ticked lines or done rounds; `change-loop-declared.test.mjs:1306` quotes the rule. `scripts/test-map.json:126` maps `openspec/roadmap.md` to `guard.test.mjs` only, so the gate runs the others by name.
- Q3 (format): What does a named file hold? Answered by triage: the default file's format; bare `after:` ids resolve in every roadmap; round labels are read per roadmap (`multi-roadmaps` spec, roadmap-coordination, lines 7, 31, 150). Answer for the layout: a `# Roadmap: <front>` title, then the copied round headings and lines. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q4 (edges): Which line goes to which front? Answer: by the subject of the line: `helper-conductor`, `coordination-cleanup` to `coordinator`; `fast-suite`, `own-files-by-content`, `test-private-tmpdir`, `own-files-scan-tests` to `suite`; `coordination-panels` to `panels`; `compozy-driver-gaps` to `compozy`; a line opened on `main` before the final merge is placed by the same rule, `loose` when no front fits. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q5 (edges): A front with no line, a round left empty? Answer: no file for a front with no line; a round emptied by the move is removed from the default file; an id on two roadmaps is blocked on both (triage: spec lines 166-173), so a moved line leaves the default file. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q6 (edges): Does an empty set of open lines in the default roadmap break a reader? Answered by triage: no; the session-start line, the draft and `compozy-start` stay on the default roadmap (`multi-roadmaps` proposal, non-goals) and print "all rounds done" (`guard.mjs:1673`); no test pins it.
- Q7 (conflict): Does a doc or rule name the top note or a single work list? Answered by triage: no; `CONTRIBUTING.md:5`, `docs/openspec-flow.md:187-201` and `openspec/config.yaml:75` describe the format and the tick, which `multi-roadmaps` already rewords. The live-check rule of the note ("A live check of a feature is not a change") goes away with the note. (answered by the coordinator's session on the owner's delegation of 2026-11-28)
- Q8 (conflict): Where are later follow-up lines written? Answer: no rule changes here; the slice check of `multi-roadmaps` R-6 stays out of this change. (answered by the coordinator's session on the owner's delegation of 2026-11-28)

## Out of scope

- Any code, test or skill change; the check that a project slice's ids are not on a named roadmap (`multi-roadmaps` R-6).
- Moving ticked lines or done rounds; editing ADRs or `docs/coordination-design.md`.
- Files for fronts with no open line; rules on where future follow-up lines are written.
