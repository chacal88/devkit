<!-- devkit-stage design result=passed attempt=1 commit=a04306522a924748f7f4f982d23255dd22e25822 -->
# Design

Change: `train-draft-boarding` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a.
Records: ADR [train-draft-boarding] (`docs/adr/train-draft-boarding.md`, listed in `decisions.md`),
which amends ADR 0022 decisions 2, 7 and 8. Motivation: see `proposal.md` (Why). Behaviour: see
`specs/delivery-train/spec.md`.

## Context

- Boarding is the delivery checker's answer `boarded` (`plugins/openspec/hooks/deliver-check.mjs`,
  `nextStep`: the change row `if (train) return step('boarded', ...)` after `on-train`; the archive row
  A5 inside `if (train) { ... }` of the open archive pull request). Nothing there reads GitHub's draft
  state; the pull request is read with `PR_FIELDS`, or `MERGE_FIELDS` when `merge || trainOn`
  (`collectState`), and the archive pull request by `archivePrList` with its own field list.
- `train-loop.mjs` `boardedSet` judges each open pull request with `collectState` + `nextStep` in a
  scratch worktree at its head and keeps the ones whose step is `boarded`; every other step is dropped
  silently. `departTrain` builds (`build`) the boarded list, bisects a red train and writes the record
  with `writeTrainRecord`; `parseTrainRecord` (deliver-check) refuses any `Why` but `conflict` and `red`.
- A left entry is read by `trainFacts` (`left: { n, number, state, why, detail, failure }`), and
  `nextStep` gives `wait-train` while that train is open, then `rejoin-train` for a change; for an
  archive A2 (`red`: `stop-archive`, `archiveStep: train-left`) and A3 (anything else: `rejoin-archive`).
- `change-loop.mjs` maps each checker step through `ROWS`; an owner end needs `OWNER_STEP`, a
  `waiting-` message in both languages and a `GATE_OF_WHY` entry (`gateOf` throws for an unknown wait).
- Siblings: `train-ci-citation-allowlist` (lands first) edits only `trainCheck` and its helpers;
  `train-head-gate` edits `tasksItem`, `nextStep` (a new `fix-train-head` step), `collectState`,
  `describeNext`, `ROWS` (its own line), `build`/`removeWorktree` of `train-loop.mjs`, `guard.mjs`,
  `conduct-check.mjs` and the `ADRs:` pin of `guard.test.mjs`; `train-failure-record` (lands last) adds a
  record section. This design keeps out of every one of those places except where named below (D-14).

## Goals / Non-Goals

**Goals:** the draft rule for a change and an archive in a train project (AC-1 to AC-4); the
`--leave`/`--why` contract of `depart` with its refusals (AC-5 to AC-9); `held` in the record and its
cycle (AC-10, AC-11).

**Non-Goals:** `trainCheck` and the `reviews-check` spec (they read the record through
`parseTrainRecord`, so `held` reaches `devkit-reviews` with no edit of theirs); `build`,
`removeWorktree`, `writeTrainRecord`; `train-end --why` of `roadmap-loop.mjs` (a roadmap tick runs
`detail.command` with no flag, so its departure never writes `held`); the CompozyOS train loop (runs the
same command with no flag); the standing answers (`GATE_IDS` of `standing-answers.mjs` does not gain
`draft`, so no standing answer delegates it); a draft on a train already open (`on-train` keeps
precedence); in a conducted run, a pull request whose every file is under `openspec/` (ADR 0044, which
amends ADR 0022 decisions 2 and 5: such a pull request boards no train). `collectState` gives it no
`train` fact and sets `openspecOnly` (`archiveOnly` and `changeOnly` in `deliver-check.mjs`), so neither
draft row is reached and it keeps today's steps, `enable-auto-merge` among them, draft or not (T11).
GitHub is expected to refuse auto-merge on a draft (not run in this change); the flow still never marks
it ready (T26).

## Decisions

### D-1 The draft fact

`MERGE_FIELDS` becomes `${PR_FIELDS},autoMergeRequest,mergeStateStatus,isDraft` (every train project
reads `MERGE_FIELDS`, because `collectState` passes `mergeFields: merge || trainOn`); the archive list
of `archivePrList` gains `,isDraft`, and `archivePrFacts` sets `isDraft: pr.isDraft === true` on its pull
request object. `collectState`'s `prFacts` adds `isDraft: f.pr.isDraft === true` only inside its
existing `merge || trainOn` spread, and only when `trainOn` (one expression; D-14). A trunk project with
no `merge` ship keeps `PR_FIELDS` and makes exactly the calls it made.
Alternative rejected: a train-only field list threaded through `fetchPr`, `findChangePr`,
`mergedOnBranch` and the light list: four signatures for one field, and the same test edit.

### D-2 The draft rows (`draft-pr`)

- Change: in `nextStep`, inside the boarded branch: `if (train && state.pr.isDraft) return
  step('draft-pr', 'pull request #<n> is a draft: it boards once the owner marks it ready for review',
  { number })`, placed after `on-train` (row T8) and before `boarded` (T9). The flow page names it row
  `T8a`, so rows T9 and A5 (named in test titles) keep their ids.
- Archive: inside `if (train) { ... }` of the open archive pull request, after `on-train` (A4) and before
  `boarded` (A5): the same step with the archive pull request's number (row `A4a`).
- Every earlier row wins (a failing check, an unanswered conversation, auto-merge on, a left entry),
  so a draft never hides another step. Without a train neither row is reached (AC-3), nor for a pull
  request that boards no train because every file of it is under `openspec/` in a conducted run
  (Non-Goals, AC-3).
- `change-loop.mjs`: `ROWS` gains, in a block of its own after `archived` with a one-line comment,
  `'draft-pr': { end: 'owner' }`; `OWNER_STEP['draft-pr'] = 'waiting-draft'`; `GATE_OF_WHY['waiting-draft']
  = 'draft'`; `MESSAGES` en/pt-BR gain `waiting-draft` (`Pull request #{number} of {id} is a draft, so it
  does not board the train: it boards once you mark it ready for review on GitHub; devkit never marks
  it ready.`) and `gate.draft` (`your marking its pull request ready for review`). The view is the
  generic `owner` kind (`buildView`), the roadmap run's owner line takes gate `draft`. In a roadmap
  run the wait is an owner hold with no recheck, like every owner wait: the change goes on when the
  owner, having marked the pull request ready, answers its line.
- `conduct-check.mjs` `OWNER` gains `'draft-pr'` (actor `owner`, not askable).
- `deliver-check.mjs` CLI: `draft-pr` joins `trainWait` (exit 1) and `summaryOf` gives
  `draft: waiting for the owner to mark pull request #<n> ready for review` for a change. `describeNext`
  is not edited (D-14): its default line applies.
- `flow-check.mjs` `readDelivery`: inside `if (boarding)`, after the auto-merge line and before the
  `on-train`/`boarded` return, `if (!boarding.onTrain && pr.isDraft === true) return
  end('waiting-for-owner', 'draft-pr', { number: pr.number })`, with `TEXT` en/pt-BR `draft-pr`. The
  `!boarding.onTrain` keeps the checker's order (`on-train`, T8, before `draft-pr`, T8a): a draft
  carried by an open train reads `waiting-on-github` `on-train` in both (T4, T27). `pr` holds `isDraft`
  because the readout reads `deliveryOf` with `mergeFields: config.ship === 'merge' || trainOn` (D-1).
- No step runs `gh pr ready` (the `gh pr edit` of `edit-pr-body` edits only the body and stays); T26
  (D-11) pins it.
Alternative rejected: reuse `boarded` with a flag (the train loop and the roadmap's `boarded` hold would
read a draft as boarded); mark the draft ready (ADR [train-draft-boarding], rejected alternative).

### D-3 The draft in a departure

`boardedSet`: after `nextStep`, `if (next.step === 'draft-pr') skipped.push({ number, branch, why: 'its
pull request is a draft' })`; any other step but `boarded` stays dropped silently. The depart output and
`next`'s `depart` detail and `train-nothing` end already carry `skipped`.

### D-4 The `--leave` / `--why` command line

- `main`'s `depart` branch parses with `parseDepart(rest)`: `--lang` and `--update` as today, `--leave`
  and `--why` collected in argument order. A `--leave v` closes the pair before it; `v` matches
  `^#?[1-9][0-9]*$`; a `--why r` pairs with the open `--leave`. An unknown option, or a flag with no value,
  stays `TrainUsageError` (exit 3). `parseDepart` returns `{ lang, update, leave: [{ number, why }] }`
  or `{ lang, refused: <text> }` (the first problem in argument order; `lang` because the refusal's
  reply needs it).
- `leaveProblem(leave, { update })`, exported and pure: the reason is trimmed; then the content and
  `--update` refusals below. `depart()` calls it first, before the train gate and the lock, so the API
  refuses what the command line refuses.
- A refusal is `{ code: 2, out: { version: 1, result: 'refused', error, reply } }`, `reply` the new
  message `train-refused` (en: `The departure was refused, and nothing was built: {error}.`; pt-BR: `A
  partida foi recusada, e nada foi construído: {error}.`). Exit 2 with a reply: the `devkit` skill
  already says the reply and ends the turn.
- The refusal texts (each one a test, AC-6 to AC-8):

| Label | `error` |
|---|---|
| not a number | `--leave <value> is not a pull request number` |
| twice | `--leave <n> is given twice` |
| no why | `--leave <n> has no --why` |
| no leave | `--why has no --leave before it` |
| empty | `the reason of --leave <n> is empty` |
| bar | `the reason of --leave <n> holds a "\|", which breaks the record's table` |
| backtick | `the reason of --leave <n> holds a backtick, which breaks the record's code spans` |
| line break | `the reason of --leave <n> holds a line break, which breaks the record's table` |
| update | `--leave cannot be given with --update: close the train's pull request and depart again` |
| not boarded | `--leave <n>: pull request #<n> is not boarded (boarded: #<a>, #<b>)`, or `(nothing is boarded)` |

  The bar row's `\|` is the table's escape; the text holds a plain `|`. A line break is `\n` or `\r`. The first nine are refused before `context` reads git; `not boarded` in
  `departTrain`, right after `boardedSet` and the under-way check, before `nextNumber`, any worktree or
  `make` (and before the `nothing` end, so a request on an empty set is refused, not silent).
Alternative rejected: allow `--leave` with `--update` (ADR [train-draft-boarding], rejected).

### D-5 Held entries in a departure

In `departTrain`, outside `build` (D-14): `held = set.boarded.filter(named)` mapped to
`{ ...entry, why: 'held', detail: <trimmed reason>, failure: null }`, `kept = set.boarded.filter(not
named)`. `left` starts with `held` in boarding order; the build's `conflict` rows and the bisection's
`red` rows follow as today. `make(kept, 'run')` replaces `make(set.boarded, 'run')`; nothing else of the
loop changes. When `kept` is empty no worktree is made and no suite runs: the empty record is written
at once (D-6). `outLeft` already carries `why` and `detail`.

### D-6 The record lines this change adds

`writeTrainRecord` and the record's section layout are unchanged: `## Boarded`, `## Left`, `## Runs`
and `## Failure of \`<id>\`` stay separate named sections, so a later section (`train-failure-record`)
is an addition. The only new lines are rows of the existing `## Left` table, one per held entry, with
the six cells the table already has:

```text
| change | `<id>` | #<number> | `<40-hex head>` | held | <reason> |
| archive | `<id>` | #<number> | `<40-hex head>` | held | <reason> |
```

`<reason>` is the owner's reason trimmed, with no `|`, backtick, `\n` or `\r` (D-4), written as is: no
backticks around it, no failure block under it. A departure whose every boarded entry is held writes
(under `<git common dir>/devkit-trains/<n>.md`, uncommitted) the header line with `result=empty`, the
facts, the `## Boarded` table's header and separator rows only, the `## Left` table with the held rows,
and no `## Runs` and no `## Failure of` section (no run took place). Its output is `result: 'empty'`,
`runs: 0`, and its reply is `train-empty` followed by the new `train-held-stay` (en: `Taken off on your
request, {list} stay boarded for the next departure.`; pt-BR: `Tiradas a seu pedido, {list} continuam
embarcadas para a próxima partida.`), `{list}` being `#<n> (<id>)` joined by `, `. A departure that
empties with held and red or conflict entries gets the same two sentences.

### D-7 `held` in the parser

`parseTrainRecord`'s Left check becomes `['conflict', 'red', 'held']`, its error `Left row <i>: the why
"<why>" is not conflict, red or held`. No other parser line changes. `trainFacts`, `train-loop.mjs`
(`recordAt`, `updateTrain`) and `trainCheck` read it through this one parser.

### D-8 The held cycle

- Change (`nextStep`, the `train?.left` branch): `wait-train` is unchanged (any `why`); `rejoin-train`'s
  reason reads `(the owner held it: <detail>)` for `held`, and its detail adds `held: <detail>` only for
  `held` (`paths: []`, `failure: null`; the paths expression becomes `why === 'conflict' ?
  pathsOfDetail(detail) : []`). `change-loop.mjs` `rejoinBrief` gains the held wording: `train <n>
  took this change off on the owner's request (<held>): merge origin/<base> ... and address the owner's
  reason, test first; the entry applies until the head changes, so the work ends in a commit`.
  `flow-check.mjs`'s `left-train` needs no change.
- Archive (the archive's left branch): before A3, `if (left?.why === 'held') return
  stopArchive('train-left', 'the archive of <id> left train <n> on the owner's request: <detail>', {
  train, number, held: <detail> })`. Without it A3's `if (left)` would send a held archive to
  `rejoin-archive`. Row `A2a` in the flow page.
- The loop's reply for a held archive: in `change-loop.mjs`, beside the `tag-elsewhere` branch of the
  same function and before `switch (spec.end)`, `if (step === 'stop-archive' && row.next.archiveStep ===
  'train-left' && row.next.held != null) return blocked('archive-held', { n: row.next.train, reason:
  row.next.held }, currentId)`. `MESSAGES` en/pt-BR gain `blocked-why.archive-held`, en:
  `train {n} took its archive off on your request ({reason}), so it waits for you`, pt-BR:
  `o trem {n} tirou o arquivamento a seu pedido ({reason}), então ele espera por você`. The run's reply (`blocked`), the
  roadmap's blocked line (`roadmap-blocked`, `need.blocked`) and the change state then name the train
  and the reason (AC-11, T30). A `train-left` stop with no `held` (a `red` archive) stays
  `archive-failed`, as do the other stops of the archive; `BLOCKED_STEP` and `ROWS` are not edited.
  The `ship-change` path needs no edit: its `stop-archive` row already reports `next.reason`.
- At a new head `trainFacts` matches no entry (`mine` compares the head), so the change boards again.

### D-9 Documents and skills

- `docs/openspec-flow.md`: rows T8a and A2a, A4a in the two tables; `draft-pr` in the exit-1 sentence;
  "Boarding" names the draft; "The departure" names `skipped` for a draft and `--leave`/`--why` with the
  refusals; "The record" names `held`; "A change that left" names the held cycle; cite
  `ADR [train-draft-boarding]` as plain text with the link `[record](adr/train-draft-boarding.md)`.
- `plugins/openspec/skills/devkit/SKILL.md` `## Train`: on the owner's written request, and only then,
  add `--leave <number> --why <reason>` to the `depart` step's `detail.command`, one pair per pull
  request, the reason in the owner's words. The request comes as a message of its own in the
  conversation, before the departure runs: `/devkit train` takes nothing after it (`train-args`,
  `change-loop.mjs`). The reason goes in single quotes, each `'` in it written `'\''`, so the shell
  passes `$(`, `"` and `\` as text (D-4 refuses only `|`, a backtick and a line break). The roadmap
  tick's train part adds no flag.
- `plugins/openspec/skills/ship-change/SKILL.md`: a `draft-pr` row (report that pull request
  #`next.number` is a draft and boards once the owner marks it ready for review; never run `gh pr
  ready`; stop) and the held wording in the `rejoin-train` row (`or address <next.held>`).

### D-10 Records

`docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`: `- Amended by ADR [train-draft-boarding]
(train-draft-boarding.md)` after the last Amended-by line, and `Note (train-draft-boarding, 2026-12-04):
ADR [train-draft-boarding] amends decision 2 (a draft does not board) and decisions 7 and 8 (a third
way off a train, held on the owner's request) ...` after the Notes. `openspec/config.yaml` `ADRs:` line:
`; ADR [train-draft-boarding] a draft pull request does not board the train, and a departure takes a
boarded pull request off only on the owner's written request, with a stated reason, amends 0022` inserted
after the 0044 entry and before the list's closing `)`. That `)` closes the whole list, not the 0044
entry: the line ends `... 0022, 0023 and 0026)` today and `... 0022, 0023 and 0026; ADR
[train-draft-boarding] ..., amends 0022)` after. The entry holds no `;` (`ADRS_LINE_TAIL` of
`release-note.test.mjs` reads each later entry as `; [^;]+`). The delivery numbers both (ADR 0034).

Readers of the line, by a grep of `ADRs:` in `plugins/openspec/hooks/*.test.mjs`: two anchor its end.
`guard.test.mjs` "helper-conductor config" (`...supersedes 0021[^;]*\)$`) would fail and is edited
(T29); `ADRS_LINE_TAIL` of `release-note.test.mjs` (`(?:; [^;]+)*\)$`) accepts a later entry with no
`;`. `roadmap-board.test.mjs` (`; ADR 0043 ` after 0042) and `compozy-driver.test.mjs` (a later entry
after its own) still hold; `change-loop-compozy`, `change-loop-remote-state`,
`deliver-check-archive-summary`, `delivery-models-archive`, `guard.test.mjs` (the 0010 test),
`release-tags`, `roadmap-loop-upfront-board`, `stage-models-spend`, `roadmap-loop-followups` and
`project-loop-documents` match an inner entry only.

### D-11 Tests (each names its invariant, layer and suite; the suite is the file)

| # | File | Invariant | Layer | AC |
|---|---|---|---|---|
| T1 | `delivery-train-boarding.test.mjs` | a draft change with every item met gets `draft-pr` with its number, and no gh write | checker, real git + simulated GitHub | AC-1 |
| T2 | same | the same change, not a draft, boards (negative) | same | AC-3 |
| T3 | same | a draft with a failing check gets `fix-checks` | same | AC-1 |
| T4 | same | a draft carried by an open train at its head stays `on-train` | same | AC-1 |
| T5 | same | without the key a draft's step equals the non-draft's (trunk-auto) | same | AC-3 |
| T6 | same (edit of "P3 fields") | a train project asks `isDraft` in its field list | gh calls | AC-1 |
| T7 | same | `held` at the head with its train open: `wait-train` | checker | AC-10 |
| T8 | same | `held`, train merged and train closed: `rejoin-train` with `why: held`, `held` reason, no paths, no failure | checker | AC-10 |
| T9 | same | `held` at an older head no longer applies: boards | checker | AC-10 |
| T10 | same | `parseTrainRecord` reads a held row (why, detail); a row with why `parked` is refused with the new message | parser | AC-5 |
| T11 | `delivery-train-archives.test.mjs` | a draft archive gets `draft-pr`; not a draft: `boarded`; no train: same as non-draft; an `openspecOnly` draft archive with no `train` fact (a conducted run): `enable-auto-merge`, as when not a draft | archive rows, pure | AC-2, AC-3 |
| T12 | same | a held archive with its train open: `wait-train`; merged or closed: `stop-archive` `train-left` with the reason, never `rejoin-archive` or `boarded` | archive rows, pure | AC-11 |
| T13 | same | `draft-pr` ends waiting for the owner, why `waiting-draft`, gate `draft`, the reply in both languages, exit 1; `actorOf('draft-pr')` is the owner | loop | AC-1, AC-2 |
| T14 | same | the `rejoin-train` brief of a held change carries the reason and "address", not "fix the failure" | loop | AC-10 |
| T15 | same | a record with held rows, written by `writeTrainRecord`, parses back unchanged; its text holds the D-6 rows | record | AC-5 |
| T16 | `delivery-train-depart.test.mjs` | a draft change and a draft archive are `skipped` with the reason; a ready one departs alone | departure | AC-4, AC-3 |
| T17 | same | one pair: the train joins the others, the record holds the held row, no failure block, one run | departure | AC-5 |
| T18 | same | two pairs, and an archive held: rows in boarding order | departure | AC-5 |
| T19 | same | `--leave` of a number outside the set, and of a skipped draft: refused naming it; no branch, worktree, commit, lock or scratch | departure | AC-6 |
| T20 | same | every boarded held: `empty`, `runs: 0`, no branch, the D-6 record, the two-sentence reply in en and pt-BR; a next `boardedSet` still boards them | departure | AC-9 |
| T21 | same | held plus every other red: `empty`, the stay sentence names the held only | departure | AC-9 |
| T22 | `delivery-train-after.test.mjs` | through `main`, each refusal label of D-4 but `not boarded` is exit 2, `result: refused`, its exact `error`, `train-refused` reply, no gh call and no lock; a reason with `:`, `#`, `(` and `%` is accepted | command line | AC-7, AC-8 |
| T23 | same | `depart --update --leave` is refused and the open train's branch and record are unchanged | command line | AC-8 |
| T24 | same (edit of "the new train replies") | `train-refused`, `train-held-stay`, `waiting-draft`, `gate.draft`, `blocked-why.archive-held` exist in both languages, each its own text | message table | all |
| T25 | same (edit of "the documents follow") | the flow page names `draft-pr`, `--leave` and `held`; ship-change has one `draft-pr` row; the devkit skill's Train section names `--leave` and the owner's written request | docs | all |
| T26 | same | no step marks a pull request ready. Scanned: every `.mjs` file under `plugins/` whose name does not end in `.test.mjs` holds neither `gh pr ready` nor `'pr', 'ready'`; in every `.md` file under `plugins/`, every line that names `gh pr ready` also holds `never` (the `draft-pr` row of ship-change) | repository text | AC-1 |
| T27 | `flow-check.test.mjs` | a train project's draft change reads `waiting-for-owner` `draft-pr`; a draft carried by an open train at its head reads `waiting-on-github` `on-train` (negative); the reason table names `draft-pr` in both languages | readout | AC-1 |
| T28 | `roadmap-loop.test.mjs` (edit) | every owner wait has a gate: the expected table adds `waiting-draft: draft` | message table | AC-1 |
| T29 | `guard.test.mjs` (edit + new) | the ADRs line keeps 0039 to 0044 in order, and the 0044 entry ends at a `;` or at the list's closing `)`: the anchor becomes `[^;]*supersedes 0021[^;]*(?:;\|\)$)`, and the test's title and invariant comment say so instead of "ends with the helper-conductor entry"; a new test: the line holds the train-draft-boarding entry, `; ADR (\[train-draft-boarding\]\|\d{4}) a draft pull request does not board the train, [^;]*amends 0022(?:;\|\)$)` | config text | records |
| T30 | `delivery-train-archives.test.mjs` | the loop ends a held archive's `stop-archive` `train-left` blocked `archive-held`, exit 2, its reply naming the train and the reason in en and pt-BR; a `train-left` stop with no `held` (a red archive) stays `archive-failed` (negative) | loop | AC-11 |

Pinned texts this change edits, found by grep: `MERGE_FIELDS` in `deliver-check-fixtures.mjs` (line 167,
derived) and the literal in `delivery-train-boarding.test.mjs` "P3 fields" (line 1111); the expected
gate table of `roadmap-loop.test.mjs` ("every owner wait has a gate"); the reason table of
`flow-check.test.mjs`; the `\)$` anchor of `guard.test.mjs` "helper-conductor config"; the train reply
list of `delivery-train-after.test.mjs`. The `parseTrainRecord` message and the archive field list are
pinned by no test. `change-loop-next.test.mjs` (every returnable step has a row) pins `draft-pr`'s row
with no edit. The new blocked reason `archive-held` renders through tables that sample every key, and
`render` throws on a missing parameter (`change-loop.mjs`): `SAMPLE` of `change-loop-next.test.mjs`
("no internal term") gains `reason: 'red on its own head'`; `BLOCKED_PARAMS` of `roadmap-loop.test.mjs`
("a blocked line renders every blocked reason") gains `n: 4` and `reason: 'red on its own head'`; the
cases of "change-state AC-3 state: each blocked reason decide gives" in
`change-loop-remote-state.test.mjs` gain `archive-held`. `waiting-draft` (`{number}`, `{id}`),
`train-refused` (`{error}`) and `train-held-stay` (`{list}`) use parameters both tables already hold.
`flow-check.mjs`'s new `TEXT` key `draft-pr` joins the refused words of "no internal term"; no reply
holds it.

### D-12 Real-run proof

No agent's written output changes: the record is written by the script and the session runs a command.
The conductor still records the refusals of D-4 from the real command line, run in this worktree, where
each refuses before any read of GitHub (`proof/leave-refusals.txt`), and `deliver-check` and
`train-loop.mjs next` on this repository's real state, showing no change of step (`proof/real-next.txt`).

### D-13 The map

Every script, skill and live document this change edits has a key in `scripts/test-map.json`
(`deliver-check`, `train-loop`, `change-loop`, `conduct-check`, `flow-check`, the two fixture files,
the two skills, `docs/openspec-flow.md`, `openspec/config.yaml`). The ADR 0022 file and the edited test
files have none and need none (`scripts/test-suite.mjs` rule S6, a document outside `plugins/`, and
rule S1, a suite test). No test file is added or moved.
T27 imports `delivery-train-fixtures.mjs` into `flow-check.test.mjs`, so `flow-check.test.mjs` is added
to that fixture's `files` entry (one line, same commit).

### D-14 Keeping clear of the siblings

`nextStep` is edited only in the change's boarded and rejoin-train branches and the archive's train
branch (D-2, D-8); `collectState` only in `prFacts`'s one expression (D-1); `describeNext`, `tasksItem`,
`build`, `removeWorktree`, `trainCheck` and `guard.mjs` are not edited; the `ROWS` line is a separate
block (D-2); the loop's held-archive reply is one `if` beside `tag-elsewhere`, not a `ROWS` line (D-8). The `ADRs:` line and its pin in `guard.test.mjs` are shared with `train-head-gate`: the
second of the two to land merges `main` and keeps both entries and both pins.

## Risks / Trade-offs

| Risk | P × I | Mitigation |
|---|---|---|
| A sibling's edit of `nextStep`, `ROWS`, `collectState` or the `ADRs:` pin conflicts | MEDIUM × LOW | D-14 keeps the edits in separate branches and blocks; the second to land merges `main` before its final evidence |
| The simulated GitHub returns `isDraft` whatever the field list asks, so a missing field passes a step test | MEDIUM × MEDIUM | T6 pins the field list itself |
| A held reason carries `<!--` and hides text in the train pull request's rendered body | LOW × LOW | The ADR refuses only what breaks the table; the record file stays readable; out of scope |
| A held change shows `boarded` between the departure and the train's pull request (no PR yet) | LOW × LOW | As for `red` today: `underWay` starts no second train meanwhile |
| `MERGE_FIELDS` grows for merge-mode projects with no train | LOW × LOW | The field is read and ignored there (AC-3, T5) |
| A held change whose train closed with an unmoved base gets `rejoin-train`, merges nothing and keeps its head, so the entry keeps applying | LOW × LOW | The held brief says the entry applies until the head changes, so the work ends in a commit; otherwise the path is the one a `red` entry takes today (accepted) |
| In a conducted run a draft whose every file is under `openspec/` boards no train and gets `enable-auto-merge` | LOW × LOW | Out of scope (Non-Goals, AC-3); GitHub is expected to refuse auto-merge on a draft, the flow never marks it ready (T26), and the retro proposes a follow-up if a real run shows otherwise |

## Migration Plan

No data migration. A record with `held` is read only by a devkit that knows it; the same release
teaches the parser and the writer, and phase 1 lands the readers before phase 2 lets the train write it.
Rollback: revert the change; a record written meanwhile with `held` would then fail to parse for the
reverted checker, so no train departs with `--leave` until the rollback is decided.

## Implementation plan

Order: the readers (deliver-check, the loops, flow-check) in phase 1, the writer (train-loop) in phase 2.

- **File structure.** Modify: `plugins/openspec/hooks/{deliver-check,train-loop,change-loop,conduct-check,flow-check}.mjs`,
  `plugins/openspec/hooks/deliver-check-fixtures.mjs`, the test files of D-11,
  `plugins/openspec/skills/{devkit,ship-change}/SKILL.md`, `docs/openspec-flow.md`,
  `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`, `openspec/config.yaml`,
  `scripts/test-map.json`. Create: none outside the change folder. Delete: none.
- **Estimate:** optimistic 10.5 h, likely 14.5 h, pessimistic 20.5 h (gate runs: about 7 min per direct
  gate and 17 min for the evidence gate, `CLAUDE.md`).

| Component | Hours | Type | Risk |
|---|---|---|---|
| D-1, D-2, D-7, D-8 in deliver-check and the loops | 3 | Core | MEDIUM |
| T1 to T15, T27, T28, T30 and the sample tables | 3.5 | Testing | MEDIUM |
| D-3 to D-6 in train-loop | 3 | Core | MEDIUM |
| T16 to T26 | 3 | Testing | MEDIUM |
| D-9, D-10, D-13 docs, records, map, T29 | 1.5 | Documentation | LOW |
| D-12 proof and gates | 0.5 | Testing | LOW |

- **Assumptions:** `gh pr view/list --json isDraft` exists in the gh the project requires (gh's JSON
  fields; the checker already needs gh 2.50, `flow-check.mjs` `gh-too-old`); a train project always
  reads `MERGE_FIELDS` (`collectState`, `mergeFields: merge || trainOn`); `trainCheck` reads no Left row
  (`deliver-check.mjs`, the train check reads `parseTrainRecord` and the boarded entries only).
- **Dependencies:** `train-ci-citation-allowlist` merged on `main` before this change's delivery (the
  join numbers this change's ADR in its folder); ADR [train-draft-boarding] accepted with the plan.
