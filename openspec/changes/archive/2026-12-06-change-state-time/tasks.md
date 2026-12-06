<!-- devkit-stage tasks result=passed attempt=1 commit=0a4efc431a1b3e9bce2a6f0700066160d8eea8b0 -->
# Tasks

- Change: `change-state-time`
- Date: 2026-12-06
- Owner: the repository owner
- Links: [proposal.md](proposal.md), [design.md](design.md), [release.md](release.md)

**Run rule** (every task below that runs a test says it applies): check `df -h /` first; run no suite
file while `/var/tmp/devkit-suite/whole-suite.lock` exists, and check again after each run; start a run
only while the 1-minute load is under 8; run the suite as
`env TMPDIR=/var/tmp/devkit-suite node scripts/test-suite.mjs --concurrency=3 <args>` and a lone file as
`env TMPDIR=/var/tmp/devkit-suite node --test <file>`; never run the whole suite (the train runs it).
The panel gate part is `claude plugin test plugins/panel` with the desktop app's bundled binary, as
CONTRIBUTING.md, "Testing a mod pack", says.

## 1. The state's time in the loop (phase 1)

- [x] 1.1 `since` in the state (design D-1 to D-3; AC-1, AC-2, AC-7): in
  `plugins/openspec/hooks/change-loop.mjs` add the exported helper `sinceOf` beside `changeState`, and
  set `since` in each branch of `changeState` as D-1's table says, returned last after `title`.
  `runFactsOf`, `stateEntryOf` and `nextAction` stay as they are. Check: `git diff
  origin/main -- plugins/openspec/hooks/change-loop.mjs` touches only `sinceOf`, `changeState` and their
  comments; no `Date.now()` or `new Date()` without an argument is added.
- [x] 1.2 The state's time tests (AC-1, AC-2, AC-7), in the new file
  `plugins/openspec/hooks/change-state-since.test.mjs` with its own invariant header (layer
  `change-loop.mjs#changeState`, suite change-state-since), and `scripts/test-map.json` edited in the
  same commit (design D-11: `files` and `direct` of `plugins/openspec/hooks/change-loop.mjs` and of
  `plugins/openspec/hooks/roadmap-loop.mjs`, and `files` of each fixture module the file imports). One
  test per row of D-1's table, the negatives included: an in-flight stage, an in-flight wait, an
  in-flight agent while the action waits on GitHub, a declared blocked end, a declared wait for the
  owner, an owner line (S10), a live claim (S11, `null`), each hold kind `place`, `load`, `after` (S13),
  a hold of another kind (`null`), S12 (`null`), a start waiting (`null`), no action and action `none`
  (`null`), no facts for each action kind (`null`), an owner line and a hold in a run with no task (not
  read, `null`), an in-flight entry an `after` hides (`null`); `sinceOf` of an ISO string (unchanged), a
  date-only string, a number, `null`, an absent value and an unreadable string; `runFactsOf` hands each
  record with its `at`; for every case above, the state with each `at` removed equals the state with it
  in every field but `since` (AC-7); `next`'s action carries `state.since` `null`; a held action of
  `sessionDecide` (`sd` of `roadmap-loop-fixtures.mjs`) carries `since` equal to its facts' `now`.
  Check: under the run rule, `env TMPDIR=/var/tmp/devkit-suite node --test
  plugins/openspec/hooks/change-state-since.test.mjs` passes, and `env TMPDIR=/var/tmp/devkit-suite node
  scripts/test-suite.mjs --concurrency=3 --own-files --direct` refuses no map entry.
- [x] 1.3 A declared end records `at` (design D-4; AC-3): in `plugins/openspec/hooks/roadmap-loop.mjs`,
  `replyCmd` adds `at: new Date().toISOString()` to both record shapes, `recordNameInvalid` and the
  base-only stand-in of `helperNext` add `at: now`; the run-file shape comment at the head of the file
  names `at`. Tests in `plugins/openspec/hooks/change-state-since.test.mjs`: `reply blocked --param
  id=a --param why=held` and `reply waiting-pr-decision --param id=b --param url=<url>` each write `at`
  between the command's start and end and print what they printed before, and `change-loop.mjs state
  --change a --lang en` then gives `since` equal to that `at`. Check: under the run rule, the file run
  of 1.2 passes; `git diff origin/main -- plugins/openspec/hooks/roadmap-loop.mjs` touches only the three
  writers and the comment.
- [x] 1.4 The pinned tests and the captures (design, "Existing tests that pin what changes"; AC-3,
  AC-4, AC-7): edit each row of that table, no other assertion: `since: null` in the literal entries of
  `plugins/openspec/hooks/change-loop-remote-state-budget.test.mjs` and
  `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`; `since` in `STATE_PATHS` and in
  the T-26 key list of `plugins/openspec/hooks/roadmap-board.test.mjs`; the declared records of
  `plugins/openspec/hooks/change-loop-declared-ends.test.mjs` (T7, T8, blocked-why-held AC-4),
  `plugins/openspec/hooks/roadmap-loop.test.mjs` (the `reply` test) and
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` (the base-only test and `blockedCannotOpen`)
  compared without `at`, with `at` checked as the design's table says; `"since": null` in both entries
  of `plugins/panel/hooks/fixtures/state.ts` and in the in-progress row's state of
  `plugins/panel/hooks/fixtures/board.ts` (design D-10). Check: `git diff origin/main --stat` lists no
  test file outside the table and the new file; under the run rule,
  `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`
  passes (the direct tier does not select it).
- [x] 1.5 The board and the status line (design D-5; AC-4, AC-7): in
  `plugins/openspec/hooks/roadmap-board.test.mjs`, new tests named `T-27 ...` with their invariant
  header: an in-progress row of a world whose run file holds an in-flight entry with `at` carries
  `state.since` equal to it, a row with no record carries `since` `null`, a row open on another machine
  keeps `state: null`; the text board (`boardOf`) of the plain, conducted and in-flight worlds with
  every record's `at` equals the text of the same worlds with every `at` removed. In
  `plugins/openspec/hooks/status-line.test.mjs`, one test: an entry with a `since` prints the same line
  as with `since` `null`, for a running, a waiting and a blocked entry. Check: under the run rule,
  `env TMPDIR=/var/tmp/devkit-suite node --test plugins/openspec/hooks/status-line.test.mjs` passes.
- [x] 1.6 The flow page (AC-4): the state paragraph of `docs/openspec-flow.md` ("**A change's
  state.**") lists `since` among the entry's fields and says in one sentence where it comes from (the
  run-file record that decided the state, `null` otherwise) and that a declared end records its time;
  the phrases the tests of `plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` ("unlocated
  3", the ADR 0017 test) look for stay. Check: `python3 scripts/check.py` passes.
- [x] 1.7 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-1, AC-2, AC-3, AC-4, AC-7); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 2. The time in the panels (phase 2)

- [x] 2.1 The contract and the parser (design D-6; AC-5, AC-6): `since: string | null` in
  `PanelsState` of `plugins/panel/types/index.d.ts` with its doc comment; `stateEntryOf` of
  `plugins/panel/hooks/model.ts` reads it with `strOrNull`. Tests in
  `plugins/panel/hooks/model.test.tsx`: `parseState` reads a string `since`, a missing one as `null`, and
  a number, an object and an array as `null`; a board row's state reads `since` with the same mapping.
  Check: under the run rule, the panel gate part passes.
- [x] 2.2 The labels and the formatter (design D-7; AC-5, AC-6): the `since` group in both tables of
  `plugins/panel/hooks/text.ts` and in `PanelText`; `sinceLabel` exported from
  `plugins/panel/hooks/roadmap-panel.ts`. Tests in `plugins/panel/hooks/screens.test.tsx`, one per row of
  D-7's table and per boundary, in `pt-BR` and `en`: `null` and an unreadable string give none; 30
  seconds and a few milliseconds after the clock give `agora`/`now`; 60 seconds `1 min`; 59 minutes 59
  seconds `59 min`; 60 minutes `1 h`; 5 hours `5 h`; 23 hours 59 minutes `23 h`; 24 hours `1 d`; 48 hours
  `2 d` (the format example of `mockup.md`). In `plugins/panel/hooks/model.test.tsx`, the label test
  reads `agora` and `now`. Check: under the run rule, the panel gate part passes, and the existing test
  "the two label tables have the same keys" passes unchanged.
- [x] 2.3 The row model (design D-8; AC-5, AC-6): `time?: { text: string; who: Who }` on `line` rows and
  `time?: string` on `heading` rows in `plugins/panel/hooks/rows.tsx`, drawn by `renderRows` (the
  line's time after its sub text in `MOCK.body` or `MOCK.accent`, the heading's time as a dim caption
  left of its pill) and printed by `rowsText` (`  <sub> · <time>`, `<text> · <time> · <pill>`). Tests in
  `plugins/panel/hooks/panel.test.tsx`: the drawn tree of a Claude line and of an owner line holds the
  time `Text` with its colour after the sub `Text`; the Now box heading holds the time `Text` before the
  pill `Text`; a row with no time draws no extra `Text`; a `line` row with a `time` and no `sub` draws no time `Text` (the time is drawn only with a `sub`); `rowsText` of a heading with a `time` and a pill reads `<text> · <time> · <pill>`. Check: under the run rule, the panel gate part
  passes.
- [x] 2.4 The card under In progress (design D-9; AC-5, AC-7): `inProgressRows` of
  `plugins/panel/hooks/roadmap-panel.ts` sets the line's `time` from `sinceLabel(state.since, ctx.now,
  text)` with the line's who-acts. Tests in `plugins/panel/hooks/screens.test.tsx` with the mock's data
  (`mock/Manager.dc.html`): `coordination-panels` at 30 seconds reads `... · Claude age · agora`,
  `compozy-driver-gaps` at 12 minutes `... · 12 min`, `helper-conductor` waiting for the owner at 5
  hours `... · você age · 5 h` with `who: 'owner'`; the same in `en` (`now`, `12 min`, `5 h`); a state
  with `since` `null` and one with an unreadable `since` give a line with no `time` key and the sub it
  had before; a line on another machine and a never-read line carry no time; the board's Now box
  carries no time with every state's `since` set. Check: under the run rule, the panel gate part passes
  and every existing test of `screens.test.tsx` passes unchanged.
- [x] 2.5 The change panel's Now box (design D-9; AC-6, AC-7): `nowBox` of
  `plugins/panel/hooks/change-panel.ts` takes the clock from `changeRows`' `ctx.now` and sets the
  heading's `time`. Tests in `plugins/panel/hooks/screens.test.tsx`, the cases of `mock/NowBox.dc.html`:
  A, running at 12 minutes, reads `Agora · 12 min · Claude age`; B, waiting for the owner at 5 hours,
  `Agora · 5 h · você age`; C, `since` `null`, `Agora · Claude age`; the same in `en`; with `since` set,
  `bandLine` (`plugins/panel/hooks/band.tsx`) and `stageRows` (`plugins/panel/hooks/stage-detail.ts`)
  give what they give with `since` `null`, and the stage rows carry no time. Check: under the run rule,
  the panel gate part passes.
- [x] 2.6 The panel README (AC-5, AC-6): the sentence of `plugins/panel/README.md` that says no other
  time is drawn names the time a card under In progress and the change panel's Now box draw, from the
  state's `since`, and that nothing is drawn without it. No test asserts the old sentence (searched).
  Check: `python3 scripts/check.py` passes.
- [x] 2.7 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py` green, run under the run rule (AC-5, AC-6, AC-7); the `--direct` part is its own `pass` row with its `selected` and `suite:` lines.

## 3. The base merge and the evidence gate (phase 3)

- [x] 3.1 Conductor: merge `origin/main` into `change-state-time` once train 66
  (`board-survives-unreadable-line`) has landed, before the final verify. When the merge moves or
  renames a file or helper the plan names, the same commit edits `proposal.md`, `design.md` and
  `tasks.md`; when it joins a guard of this change and one of the base into one condition, a test for
  each side lands before the next review round (CLAUDE.md, working rules). Check: `git merge-base
  --is-ancestor origin/main HEAD` exits 0 and `git status --short` is clean after the merge commit.
- [x] 3.2 The real-run proof (AC-1 to AC-4): in a scratch git project under
  `/var/tmp/devkit-suite`, with this worktree's `plugins/openspec/hooks/change-loop.mjs` and
  `roadmap-loop.mjs`, record in `openspec/changes/change-state-time/proof/real-run.txt` each command
  with its output: `change-loop.mjs state --change <id> --lang en` with no run file (`since` `null`),
  with a run file holding an in-flight entry with `at` (`since` that `at`), after `roadmap-loop.mjs
  reply blocked --param id=<id> --param why=held` (the record's `at`, and `since` equal to it);
  `roadmap-loop.mjs status --board --lang en` (the in-progress row's `state.since`); `roadmap-loop.mjs
  status --lang en` twice, with and without the records' `at`, and `diff` of the two (empty). Check:
  the file exists and every expected value above is in it.
- [x] 3.3 The plan files validate (AC-1 to AC-7): `openspec validate change-state-time --type change
  --strict` and `claude plugin validate .` pass. Check: both print valid.
- [x] 3.4 Gate: `"$(for c in "$HOME/Library/Application Support/Claude/claude-code/"*/*/claude.app/Contents/MacOS/claude; do :; done; echo "$c")" plugin test plugins/panel && node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, run under the run rule after the merge of 3.1 (AC-1 to AC-7); the `--own-files` part is its own `pass` row with its `selected` and `suite:` lines, again after any later base merge that stales the evidence.

## Workflow follow-up

- Before plan approval, the coordinator orders this change against the open siblings on the same code
  (`change-state-stage-results`, `change-state-other-machine`, `panels-board-extras`) and train 66.
- The pr-verifier writes `evidence.md` from the gates' rows and `proof/real-run.txt`; then the review
  bench runs (`review-change`), with the gate results passed to the reviewers.
- The delivery reads `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`) and writes the
  versions and the `CHANGELOG.md` entry at the merge; the train runs the whole suite on real git.
- The retro may propose a line for R-1 of `design.md` (keep the first `at` when a tick records the same
  hold again).
