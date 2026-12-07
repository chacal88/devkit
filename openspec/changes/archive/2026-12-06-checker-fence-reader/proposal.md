<!-- devkit-stage proposal result=passed attempt=1 commit=499c8ab2f0ba32ba7a1af7fc25d37eda250b489f -->
# Proposal

Change: `checker-fence-reader` · Date: 2026-12-06 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`requirements.md`, `design.md`, `release.md`, spec deltas `specs/change-delivery/spec.md` and `specs/devkit-panel/spec.md`). Script:
`devkit-lite`. Base: `origin/main` at `0c9f6b57` (train 64) when the branch was cut; `origin/main` is
now at `a2dc26d0` (train 65), whose only change to a file this plan names is a new `setupStep` in
`deliver-check.mjs` far from the fence code (no line this plan edits moves in meaning). The base is
merged before the first readiness round.

## Why

`fencedLines` of `plugins/openspec/hooks/deliver-check.mjs` decides which lines of `tasks.md`, of the
train record and of the evidence's Gates section are inside a fenced block. It reads an opening line
with no closing line as no fence, accepts any indentation before a fence run and closes a fence on any
later run of the same character that is long enough, text after it included. CommonMark reads all
three differently, so a Markdown viewer and the checkers can disagree on what a file says. The
`train-head-gate` readiness review (2026-12-05) declared the follow-up; `train-loop.mjs` also keeps
its own copy of the pattern (`FENCE_LINE`, `closeOf`), so the record's writer and reader can drift.

This reverses the owner's rule of `review-writer-prompt` D-8 (2026-11-22, "an unclosed fence hides
nothing", spec `change-delivery`), chosen because an unclosed fence that runs to the end hides the
unticked tasks and gates after it. The requirements adopt CommonMark's reading by the coordinator's
delegated answer of 2026-12-06; the plan approval is where the owner confirms the reversal (see
`design.md`, Risks R-1).

## What Changes

- **One fence rule, exported by `deliver-check.mjs`**: an opening line has 0 to 3 spaces of
  indentation and a run of three or more backticks or tildes (a backtick opening holds no backtick in
  its info string); a closing line has 0 to 3 spaces, a run of the opening's character at least as long
  as the opening's, and nothing after it but spaces or tabs. A fence with no closing line runs to the
  end of the text. **BREAKING** for a `tasks.md`, a record or an evidence file with an unclosed fence:
  every later line is now inside it.
- **Every reader takes it**: `fencedLines` (so `parseTasks`, `readPhases`, `tasksItem`, the stage
  checker's `countedTasks`/`pendingTasks` in `flow-check.mjs`, and `gatesSection`/`trainHeadRow`),
  `parseTrainRecord` (its own `FENCE` pattern is dropped), and `train-loop.mjs`'s record reader
  (`FENCE_LINE` and `closeOf` are dropped). The writer's `fenceAround` keeps its length rule; its
  comment is corrected.
- **Tests**: one case per rule in `deliver-check-items.test.mjs`; the seven tests of
  `deliver-check-archive-summary.test.mjs` that pin "an unclosed fence hides nothing" are rewritten to
  the new reading, each naming its invariant; a writer/reader agreement case and a no-own-pattern case
  in `delivery-train-archives.test.mjs`; the T7 cases of `train-head-gate.test.mjs` are unchanged but the assertion at `:164`, which now expects `missing`.

## Non-goals

- Fences nested in a list item or a block quote: only top-level fences are read (`design.md` D-5).
- Any other Markdown rule, and the fence readers that do not use `fencedLines`: `criteriaIds` (item 4's
  acceptance criteria), the release note's `NOTE_FENCE`, `change-loop.mjs`, `request-file.mjs`,
  `standing-answers.mjs`, the review round's `sections`.
- The panel's own copy, `plugins/panel/hooks/phases.ts` (an open decision, `design.md` D-7).
- The record writer's fence length, and every other behaviour of the checkers.

## Acceptance criteria

- AC-1 `unclosed-runs-to-end`: an opening fence with no closing line hides every later line of the text, in `tasks.md` checkboxes, the train record and the Gates section.
- AC-2 `closing-rules`: a closing run followed by text, shorter than the opening, of the other character or indented 4 or more spaces does not close; a longer run of the same character, with 0 to 3 spaces and no text, does.
- AC-3 `opening-rules`: an opening line indented 4 or more spaces opens no fence; a backtick opening with a backtick in its info string opens none; a tilde opening may hold a backtick.
- AC-4 `one-rule`: `train-loop.mjs` holds no fence pattern of its own; its record reader and writer agree with `fencedLines` on the same inputs.
- AC-5 `kept-cases`: the T7 fence cases of `train-head-gate.test.mjs` pass, all unchanged but one assertion (`:164`, an unclosed fence before a Gates table) that pinned the old reading and now expects `missing` and every rule above has its own case in `deliver-check-items.test.mjs`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-delivery`: the requirement "The delivery checker does not count a checkbox inside a fenced
  block" states the CommonMark opening and closing rules and that an unclosed fence runs to the end;
  its three unclosed-fence scenarios change and one scenario per new rule is added.
- `devkit-panel`: the scenario "Tasks inside a fenced block" of the requirement "The stage detail shows the
  current stage" says the panel's counts equal the checker's, except that until the roadmap line
  `panel-fence-reader` lands the panel keeps the previous reading of an unclosed fence and of the CommonMark
  corners (spec delta `specs/devkit-panel/spec.md`, added after round 1 of the review, the coordinator's
  delegated answer of 2026-12-06).

## Impact

- `devkit-openspec` (`plugins/openspec/hooks/`): `deliver-check.mjs` (`fencedLines` and three new
  exports, `parseTrainRecord`), `train-loop.mjs` (`namedChars`, `readFailureDetails`, the `fenceAround`
  comment), three test files edited. Consumer CI downloads `deliver-check.mjs`, which still imports
  only `node:` modules and `merge-setup.mjs`.
- `devkit-panel`: no file changes; its spec's parity clause for an unclosed fence is the open decision
  D-7.
- Docs: no page states the rule (`docs/coordination-design.md:365` and ADR 0010's Note say only that
  fenced lines are not tasks, still true). `scripts/test-map.json`: no new file, no edit.
- Dependencies: `train-head-gate` (archived 2026-12-05, `gatesSection` on `fencedLines`).
- Exit criteria: `openspec validate checker-fence-reader --type change --strict`;
  `node scripts/test-suite.mjs --own-files --direct` and `python3 scripts/check.py` at phase gates;
  `node scripts/test-suite.mjs --own-files` and `python3 scripts/check.py` at the evidence gate.
- Decisions cited: ADR 0010 (fenced lines are not tasks), ADR 0022 (the train record), ADR 0036 and ADR
  0037 (the gates). Open decisions inherited: none in a log; D-7 is decided (option b, roadmap line `panel-fence-reader`) and R-1 (the reversal of `review-writer-prompt` D-8) is covered by the coordinator's delegated answer of 2026-12-06.
