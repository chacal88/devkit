<!-- devkit-stage design result=passed attempt=1 commit=e5d78f9f9469721da7b6faa6e181addd0cb093b9 -->
# Design

Change: `train-head-gate` · Date: 2026-12-04 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
(`proposal.md`, `requirements.md`, `decisions.md`, `release.md`, `specs/delivery-train/spec.md`;
the record is `docs/adr/train-head-gate.md`, cited `ADR [train-head-gate]`). Base: `origin/main` at
`3635e699` (train 37), merged into the branch at `42460764`. Review round 1 (`review.md`, at
`d3a50cfd`) revised D-4, D-5, D-7, D-9, D-13 and D-14 and added D-16 and phase 4 of `tasks.md`, their
lines read at `89981b8a`; readiness attempt 7 (`readiness.md`, at `c4f06f49`) revised D-4, D-11, D-13,
D-14, D-15, D-16 and the spec delta; readiness attempt 8 (at `04fb969c`) cut D-4 back to
`fencedLines` and D-14 back to a declared, accepted value, and revised D-7, D-13, D-15, D-16 and the
spec delta. Every other path, function and line named here
is the tree at `42460764`; the merge changed no file under `plugins/` or `scripts/`, nor
`openspec/config.yaml`, `CONTRIBUTING.md`, `docs/openspec-flow.md` or ADR 0022, so the line numbers
read at `e5d78f9f` still hold. Exception: `origin/main` at `ed2bbf2a` (train 41,
`train-ci-citation-allowlist`) was merged at `fc9c66c7`; the `release-merge.mjs` lines of D-8 and
the `rewriteCitations` references of H5 and D-15 are read at `fc9c66c7`. `origin/main` at `0fb5c481`
(trains 42 and 43, with `train-draft-boarding`, ADR 0045) was merged after phase 4: it changed
`deliver-check.mjs`, `change-loop.mjs`, `conduct-check.mjs`, `train-loop.mjs`, `guard.test.mjs`, the
`ship-change` table and the `ADRs:` line, so a line number cited in this file is the tree before that
merge, and what the merge supersedes is marked "At the merge of `0fb5c481`" where it stands.

## Context

See `proposal.md`, "Why". What the design builds on:

- `plugins/openspec/hooks/train-loop.mjs#build` (lines 324-340) makes a scratch worktree at
  `origin/<base>` and joins each head with `node release-merge.mjs --merge <head> --json` (exit 0
  joined, 2 conflict, anything else a `TrainError`); `removeWorktree` (237-240) removes one.
  `departTrain` and `boardedSet` call both. The train runs its command with the synchronous
  `runSuite` (67-71).
- `plugins/openspec/hooks/deliver-check.mjs#tasksItem` (675-709) needs a `pass` row for every gate
  command of `tasks.md`; a cell holding `` `<command>` `` matches, whatever the first cell says.
  `trainParts` (delivery-train D-11) already adds a field to `details` only when it is set; the same
  form keeps every existing `deepEqual` on `details` true.
- `nextStep` (2974-3224) returns `fix-defect` (3086-3089) and then `verify` (3090-3092) before the
  review and the pull request rows; in a train project the change boards only once items 1 to 4 are
  met, so a row item 1 needs also holds the boarding (`boardedSet` runs `nextStep` at the head).
- `guard.mjs#parseDevkitBlock` reads `devkit.delivery` keys listed in `DELIVERY_KEYS`; `live`
  (helper-conductor D-25) is the precedent of an optional command key with its own reader
  (`liveSetting`, `readLiveSetting`).
- `change-loop.mjs` hands every `deliver-check` step through `ROWS`; a test ties `ROWS` to the steps
  the checkers return (`change-loop-next.test.mjs`, "the B rows are exactly the steps the checkers
  can return"), another ties every emitted step to a `ship-change` table row
  (`deliver-check-cli.test.mjs`, line 685-691), another lists the hand-off steps by name
  (`change-loop-compozy.test.mjs`, line 1620-1640).
- `pr-verifier.md` already reads `devkit.delivery.train` and writes the `### Gates` rows; it writes
  `evidence.md` and the run outputs under `proof/` only (ADR 0016).
- ADR 0041: production scripts under the suite folders spawn git only through `guard.mjs#spawnGit` /
  `execGit`; the tests of the train's merges and of worktree creation stay on real git (`realGit(t)`).
- Consumer CIs download `deliver-check.mjs` alone with the modules it already imports
  (release-at-merge D-3a): `deliver-check.mjs` imports no new module (round 1 adds one name,
  `readTrainSetting`, to its existing `guard.mjs` import, D-14).

## Goals / Non-Goals

**Goals:** the decisions of ADR [train-head-gate], in the files below, with one test per guard
condition and per labelled branch; the train's behaviour unchanged (its tests unchanged and green);
the step proven on the real host early (the first task of phase 3, before the docs) and on this change's own head at its evidence.

**Non-Goals:** a `train head` row asked by the CI check `devkit-reviews` (D-14); a second runner for the train (D-9); sharing
the merge sentence of `rejoinBrief` (D-7); the leftover worktrees of the other machine.

## Decisions

### D-1 The setting (resolves the requirement's AMBIGUOUS name: `train_head`)

`devkit.delivery.train_head`, one command string, beside `train` and `live`, in the snake case of
`test_branch`. In `guard.mjs`: `DELIVERY_KEYS` gains `'train_head'`; `parseDevkitBlock` records
`block.delivery.trainHeadUnclosed = unclosedQuote(raw)` for it as it does for `train` and `live`;
new `trainHeadSetting(block)` returns `{ command, problem }` (no key or an empty value:
`{ command: null, problem: null }`; an unclosed quote: `problem: { kind: 'unknown', setting:
'delivery-train-head', value }`; a value holding `|`, which no cell of the evidence table can hold
because `tableRows` splits on it (D-4): `problem: { kind: 'pipe', setting: 'delivery-train-head',
value }`, the unclosed quote checked first); new `readTrainHeadSetting(root)` reads the file as
`readLiveSetting` does (no file, or one that cannot be read, is no command). `readDevkitSettings`,
`deliverySettings`, `trainSetting` and `deliveryConfig` are not edited, so every output they give is
the same (their tests listed in D-13 stay as they are).

The key is read only when the train is on (`devkit.delivery.train` set and accepted, and the change
on a devkit script, `isDevkitScript`): without a train it is inert, malformed or not. With the train
on, an unclosed quote is a `ShipConfigError` thrown by `trainHeadOf` (D-3):
`devkit.delivery.train_head: "<value>" opens a quote it never closes`, and for a `pipe` problem
`devkit.delivery.train_head: "<value>" holds a "|", which a cell of the evidence table cannot hold`;
`deliver-check` exits 3 as for
a refused train key, and the loop ends `blocked`/`unreadable` (row B17), as it does for any checker
error. Alternative rejected: refusing it at `/devkit change`'s start through `readDevkitSettings`
(more surface, and its `unknown` list is pinned by `delivery-models-rows.test.mjs`).

### D-2 Which change: `addedAdrs(root, facts)` in `deliver-check.mjs`

The paths the branch adds over its merge base with `origin/<facts.base>`:
`git diff --name-only -z --no-renames --diff-filter=A <tip>...<facts.head> -- <ADR_DIRS>`, kept when
the path lies directly in a folder of `ADR_DIRS` (`docs/adr`, `docs/decisions`), ends `.md`, and its
name is not `README.md` or `index.md` (any case). Numbered or not (requirement: "under a placeholder
name or already numbered"). Sorted. `[]` when there is no base, no `origin/<base>`, no head, the
head is already in the base (`headInBase`), or git finds no merge base. Uncommitted files are not
read: the step joins the committed head (D-9), and evidence needs a clean tree anyway (`staleness`).
A record the base added and the branch merged is on the base side of `tip...head`, so it never
counts.

### D-3 The one predicate: `trainHeadOf(root, facts, { trainOn })`

`null` when `trainOn` is false, when `readTrainHeadSetting(root).command` is null, or when
`addedAdrs` is empty; otherwise `{ command, adrs, base: facts.base }`. Throws the `ShipConfigError`
of D-1 when `trainOn` and the value is refused. `collectState` calls it (the change's checkout) and
passes the result to `tasksItem`; `train-head.mjs` calls the same export to decide whether it runs.
`trainOn` is `collectState`'s existing `trainOn` (`trainSuite !== null && isDevkitScript(schema)`).

### D-4 The row: `trainHeadRow(text, command)` in `deliver-check.mjs`

Reads only the Gates table (review round 1, spec F1): `tableRows(gatesSection(text))`, with
`gatesSection(text)` a new helper beside `tableRows` (not exported; `trainHeadRow` is its one caller).
Readiness attempt 8 cut its own fence rules back to the checker's existing reader:
- the fenced lines are the ones `fencedLines(text)` returns (`deliver-check.mjs:603`, the reader of
  `tasks.md`'s checkboxes and of the train record, unchanged; its own test is
  `review-writer-prompt AC-9`, `deliver-check-archive-summary.test.mjs`): an opening line is three or
  more backticks or tildes after any leading spaces, with any text after them (` ```js `); the next
  line opening with at least as many of the same character closes it, whatever follows; an opening
  line with no closing line opens no fence. A fenced line is neither a heading nor a row, whatever it
  holds. A fence reader that follows CommonMark exactly is a follow-up for every reader of
  `fencedLines` (`tasks.md`, Workflow follow-up), not this change;
- the text is split on `\n` as `fencedLines` splits it, so its line numbers hold; each line is
  matched trimmed at both ends, so a CRLF file's `\r` and a heading's leading spaces are dropped;
- a heading line, outside a fence, is `#` to `######`, a space or tab and its text; a section headed
  `Gates` (the text trimmed and compared in any case, `### gates` included, nothing else:
  `#### Gates re-run at this commit` is not one) runs to the next heading outside a fence of the
  same or a higher level (as many `#` or fewer: `## Next` ends a `### Gates`); a deeper heading
  (`#### note` under `### Gates`) does not end it; every such section is read. So
  `## Gates` and `### Gates` are read alike: the spec reads "the Gates table" at any heading level, and every
  real `evidence.md` heads it `### Gates` under `## Verification` (the schemas' templates, this
  change's `evidence.md`, its `proof/verifier-*/evidence.md`, 83 archived ones);
- no Gates section: no train-head row (`missing`).
The ordinary gate matching of `tasksItem` keeps reading every `|` line (unchanged). The flow page's
sentence `` The row is one of the `### Gates` table of `evidence.md` `` gains `` (a row outside a
Gates section, or inside a fence, is not read) ``.

A train-head row is a row whose first cell, trimmed
and lowercased, starts `train head`, and one of whose cells includes `` `<command>` ``. Its result is
its last cell: `/^pass/i` is `pass`, `/^fail/i` is `red`, `/^conflict/i` is `conflict`; any other
last cell makes no train-head row. Answer: `{ row: 'pass' }` when any train-head row passes (as a
gate row is matched by any passing row); else the last `red` or `conflict` row in file order, with
`paths`, the backticked texts of its last cell other than the command (`conflict` only; `[]` for
`red`), and `ranOn: { baseSha, branchHead }`, read from the last cell's
`(base <hex>, branch <hex>)` (7 to 40 lowercase hex digits each; the verifier writes it on every row,
D-11), `null` when the cell does not hold both; else `{ row: 'missing', paths: [] }`. Unterminated
input: an empty text, one with no table or no Gates section is `missing`; a row with no closing `|`
is split as `tableRows` splits it; an unclosed fence hides nothing (`fencedLines`). `ranOn` is read only
from a failing row: a passing row's shas are recorded for the reader, never judged.

### D-5 Item 1: `tasksItem(root, id, facts, { trainParts, trainHead = null, trainHeadApart = false })`

With `trainHead` null and `trainHeadApart` false nothing changes. `trainHeadApart` (CI's caller,
D-14) does point 1 alone: the ordinary gate matching skips train-head rows, nothing else. With
`trainHead` set:
1. the ordinary gate matching skips train-head rows (D-4's first-cell rule), so the simulated head's
   run never stands for the change's own `--own-files` row (the two layers, ADR [train-head-gate]
   decision 7); the filter is `!((trainHead || trainHeadApart) && isTrainHeadRow(cells))`;
2. **a failing row the branch has outgrown is set aside**: a `red` or `conflict` row whose `ranOn`
   is set, whose `baseSha` is an ancestor of `facts.head` and is not an ancestor of its
   `branchHead` (`gitOk(root, ['merge-base', '--is-ancestor', ...])`, the helper `staleness`
   already uses; no import) is read as `row: 'missing'`, with `setAside: 'merged-base'` in the
   details. Meaning: the branch has merged, since the run, the base commit the run was joined onto,
   which is what `fix-train-head` asks for a conflict (D-7) and may fix a red run; the step must
   run again. A sha that does not resolve, or a row without `ranOn`, leaves the row as written. A
   new run on the same base records a `branchHead` that holds `baseSha`, so its row is never set
   aside by this rule (no loop);
3. `details.trainHead = { command, row, paths, base, adrs }`, plus `setAside` only when point 2
   applied (present only when set);
4. when `row` is not `pass` the item is `open` with the reason
   `` no passing simulated train head row in evidence.md for `<command>` ``.

`staleness` of the whole `evidence.md` is unchanged, so the `pass` row is stale exactly when the
evidence is (AC-6): a product commit or a merge of the base that changes the change's own text (ADR
0038); the base moving alone stales nothing, and sets nothing aside (point 2 needs the branch to
merge the base). Point 2 judges only a failing row, a record of a defect: it exists because a merge
of the base can resolve the defect and leave the evidence current (ADR 0038 counts a base merge only
where it changed the branch's own lines, and release files are never own files,
`deliver-check.mjs:360`, `1882`), and without it `fix-train-head` would be handed again on a row
nothing replaces.

### D-6 Two rows of `nextStep`

- **TH2 `fix-train-head`**, right after `fix-defect` and before `verify`: `it(1).details.trainHead`
  is set, its `row` is `red` or `conflict`, and `it(1).details.evidence === 'current'`. Reason:
  `` the simulated train head is red on `<command>` `` or
  `` the branch conflicts with origin/<base> on the simulated train head: <paths> ``. Extra:
  `{ why: 'red' | 'conflict', command, paths, base }`.
- **TH1 `verify`** (the existing row, one condition added): `gatesOpen`
  (`deliver-check.mjs:3090`) is today `it(1).status === 'open' && (it(1).details.evidence !==
  'current' || it(1).details.missingGates.length > 0)`; it does **not** hold for a missing
  train-head row with current evidence and every ordinary gate row, because D-5 keeps that row out
  of `missingGates`. Its inner disjunction gains a third term,
  `|| it(1).details.trainHead?.row === 'missing'` (a set-aside row is `missing`, D-5 point 2). With
  `trainHead` absent the term is false, so every other change is judged as today. When
  `it(1).details.trainHead` is set the step carries
  `trainHead: { declared: <command>, command: ['node', <absolute path of train-head.mjs>, '--output', 'openspec/changes/<id>/proof/train-head.txt'] }`,
  the path from `fileURLToPath(new URL('./train-head.mjs', import.meta.url))` as the `assign` step
  builds its own (no import). The extra rides on `verify` whatever the row says: a stale evidence
  is recorded again whole, the row included.

The states of the row with current evidence, after `fix-defect`: `pass`, no new step (item 1
goes on by its other rules); `red` or `conflict` not set aside, TH2; `missing` (none, or set aside),
TH1. With stale evidence every state gives TH1, as today's `evidence !== 'current'`.

**Every other walk that reads item 1** (checked so the missing row cannot slip past): the
`disable-auto-merge` rows read `allMet` (item 1 open keeps them as today); `stuck` reads only
`blocked`; the `left` row near the end (`state.items.find((i) => i.status !== 'met' ...)`) comes
after `open-pr` and is reached only through TH1's gate; the `reviewsCheck` row asks items 1 to 4
met; `boardedSet` judges a boarded head with `collectState`/`nextStep`, so a head without the row
gets `verify`, not `boarded`, and is not taken; `deliver-check --ci` passes no `trainHead`, only
`trainHeadApart` (D-14);
the archive path's forced item 1 (`deliver-check.mjs:3338-3339`) carries no `trainHead`. Between
`fix-defect` and `review`, TH2 then TH1 are the only rows that read `trainHead`; `review`,
`open-pr`, `open-prs`, `push`, `boarded` and `enable-auto-merge` all come after TH1.

`describeNext` gains `'fix-train-head': why === 'red' ? command : paths.join(', ')`. No other row
moves; the order of every existing row is kept.

**Sibling edits on the same functions.** `train-draft-boarding` edits `PR_FIELDS`,
`parseTrainRecord`, the `boarded` and `rejoin-train` branches of `nextStep` (probably of
`describeNext`), the `ROWS` table, and in `train-loop.mjs` `boardedSet`, `departTrain`, `depart`,
`context` and `parseArgs`, not `build`. This change's TH2 is its own `if` block between the
`fix-defect` block and the `gatesOpen` line, the TH1 term is inside the `gatesOpen` line, the
`describeNext` entry is its own key, and the `ROWS` entry is its own line: none sits inside the
`boarded` or `rejoin-train` branches, and `build` keeps its signature (D-8).

At the merge of `0fb5c481`: `train-draft-boarding` landed first. Its `draft-pr` row (T8a) and the
`held` reason of `rejoin-train` come after TH2 and TH1, so a change that needs the row and has none is
`verify`, and one with a red or conflict row in current evidence is `fix-train-head`, whether its pull
request is a draft or the owner held it off a train; with a passing row it is `draft-pr` or
`rejoin-train`. `boardedSet` lists a draft in `skipped` only when `nextStep` says `draft-pr`, so a
draft with no passing row is neither boarded nor listed as a skipped draft. `flow-check.mjs` reads no
gate row, as before this merge: its board can read `draft-pr` for a draft the delivery checker still
answers `verify`. Tests J1 to J7 (D-13) pin both sides.

### D-7 The hand-off: `change-loop.mjs` and `conduct-check.mjs`

- `ROWS['fix-train-head'] = handOff('implementation', 'tdd-implementer')`.
- New `trainHeadBrief(detail, id)` (revised in round 1, architecture F2: the saved output, the row,
  and a base merge for a red run). `<record>` is `` the step's output is in
  openspec/changes/<id>/proof/train-head.txt and its `train head` row in
  openspec/changes/<id>/evidence.md ``; `<merge>` is `` merge origin/<base> into the branch with
  `node release-merge.mjs --base <base>` when only release files conflict, else with
  `git merge origin/<base>` ``. Red: `` the declared command `<command>` fails on the simulated train
  head (origin/<base> with this branch joined as the train joins it; the join numbers the change's
  ADR and rewrites its citations); <record>. The usual cause is a test that reads text the join
  rewrites: fix it test first so it holds on both heads, within the approved tasks. When the output
  shows the failure comes from what origin/<base> brought, <merge> instead, and keep every test
  green ``; conflict: `` this branch conflicts with origin/<base> on the simulated train head in
  <paths>; <record>: <merge>, resolve those paths, and keep every test green ``. Both end
  `; the evidence is recorded again after you`. `decide` passes `ctx.id` as the second argument to
  every entry of `BRIEFS` (`rejoinBrief` ignores it). After the implementer (it never commits): a
  path it left changed outside `openspec/` makes the checker answer `commit`
  (`deliver-check.mjs:3195`, before TH2); once committed, the fix stales the evidence (TH1), and a
  committed merge of the base that leaves it current sets the failing row aside (D-5 point 2, TH1).
  An implementer that changes nothing (`Outcome: failure`) leaves the row current, so the checker
  answers `fix-train-head` again, and the loop's `no-progress` guard and today's ceilings end the
  repeat. After a merge of the base the loop does not hand that
  `verify` at once: `verify` is in `CHECK_BEFORE` (`change-loop.mjs:1162`), so while the merge
  (`baseMergeOf`, `change-loop.mjs:1561-1564`) has no green record the loop answers the session
  step `merge-check` first (`change-loop.mjs:1472-1487`), whose command runs
  `openspec validate <id> --type change --strict`; once it is green the next `next` hands `verify`.
  A red check goes to the planner as `merge-defect`, as today. This change does not touch that rule.
- In `decide`'s hand-off line (1491) the brief is chosen from
  `{ 'rejoin-train': rejoinBrief, 'fix-train-head': trainHeadBrief }`, else the generic
  `step <step> <json>`. `rejoinBrief` is not edited: a sibling change (`train-failure-record`) may
  edit it; sharing its merge clause is left for after both land.
- `conduct-check.mjs`: `SUBAGENT['fix-train-head'] = TDD`.
- `plugins/openspec/skills/ship-change/SKILL.md`: one table row `` | `fix-train-head` | ... | ``
  that hands it to the implementer with `next.why`, `next.command`, `next.paths`, then the loop
  goes on (`commit`, `verify`). Round 1: its prompt names `openspec/changes/<id>/proof/train-head.txt`
  and the `train head` row of `evidence.md` for both halves, and its `red` half says what the red
  brief says (the usual cause, and the base merge when the output shows the failure comes from what
  the base brought). The row, whole (readiness attempt 8; task 4.5 replaces the phase 1 row with it):

  ```text
  | `fix-train-head` | Dispatch `devkit-core:tdd-implementer`: "The simulated train head holds change <id> back (<next.why>); the step's output is in openspec/changes/<id>/proof/train-head.txt and its `train head` row in openspec/changes/<id>/evidence.md. When `red`: <next.command> fails on origin/<next.base> with the branch joined as the train joins it (the join numbers the change's ADR and rewrites its citations). The usual cause is a test that reads text the join rewrites: fix it test first so it holds on both heads, within the approved tasks. When the output shows the failure comes from what origin/<next.base> brought, merge origin/<next.base> into the branch instead, with `node <skill-dir>/../../hooks/release-merge.mjs --base <next.base>` when only release files conflict, else with `git merge origin/<next.base>`, and keep every test green. When `conflict`: merge origin/<next.base> into the branch with `node <skill-dir>/../../hooks/release-merge.mjs --base <next.base>` when only release files conflict, else with `git merge origin/<next.base>`, resolve <next.paths> and keep every test green." Then continue the loop: it hands `commit` for what the fix left uncommitted, then `verify`. |
  ```
- **The `verify` row of the same table** (round 1, code-quality F1 / architecture F1): after its
  quoted prompt, `` When `next.trainHead` is set and the prompt does not already hold it, end the
  prompt with "The `verify` hand-off's detail names `trainHead`: <next.trainHead as JSON>". ``. The
  quoted words are the trigger of the verifier's bullet (D-11, unchanged), so a delivery driven by
  `ship-change` alone records the row. Where the devkit loop appends this row's dispatch sentence to
  its own brief (`step verify <json>`, which holds `trainHead` already, `devkit/SKILL.md` "For a
  delivery step, append the dispatch sentence"), the condition is false and nothing is repeated.
- No message key is added: the step is a hand-off, never an owner reply.

### D-8 The shared helper: `plugins/openspec/hooks/train-head.mjs`

Exports (each one production calls):
- `class JoinError extends Error`.
- `joinHead({ root, env, base, wt, list })`: `git worktree add -q --detach <wt> origin/<base>`
  through `spawnGit`, then for each entry `node release-merge.mjs --merge <entry.head> --json` in
  `wt` with `env`, exactly today's loop. Returns `{ wt, joined: [entry], conflicted: [{ entry, out,
  stderr }] }` (`out` the parsed JSON or null). A status other than 0 or 2 throws
  `JoinError(`joining ${entry.label ?? `#${entry.number} (${entry.id})`} failed with exit ${status}: <first line>`)`,
  today's text for a train entry (a join process that cannot start has no status, `exit null`, as
  today). A `git worktree add` that fails throws
  `JoinError(`git worktree add -q --detach ${wt} origin/${base} failed: <first line of stderr, else of stdout, else exit <n>>`)`,
  the text `gitOut` gives it today (`train-loop.mjs:56-58`), and nothing is left to remove. `build`
  turns either `JoinError` into a `TrainError` with the same message, so the train's message is
  unchanged; the step answers it as an error, exit 3 (D-9 step 5). Every other exception
  `joinHead` can meet is a bug and propagates, as in today's `build`.
- `dropHead(root, env, wt)`: `git worktree remove --force <wt>` then `rmSync(wt, { recursive, force })`
  (today's `removeWorktree`).
- `classifyJoin(out, stderr)`: what an exit 2 of the join means to the step (pure; the train does
  not call it, its `build` keeps mapping every exit 2 to `why: conflict` with `pathsDetail`, as
  today). Every shape `release-merge.mjs` exits 2 with:
  - `out.error` set (an unreadable release note, `release lines edited by hand`, `a manifest was
    edited beyond its version`, `a manifest field was edited on both sides`, `cannot keep the
    base's side of ...`, `cannot set the pin ...`, `git commit failed ...`, any caught exception;
    `release-merge.mjs:477`, `512`, `709`, `719`, `744`, `750`, `757`, `759`, `790`, `795`), with
    or without `conflicts`: `{ kind: 'error', error: out.error, conflicts: out.conflicts ?? [] }`.
    A merge of the base does not fix these: `--base` runs the same rules;
  - no `out.error` and a non-empty `out.conflicts` (`release-merge.mjs:508`, `640`, `738`, `787`):
    `{ kind: 'conflict', conflicts }`, `conflicts` the paths that are not release files
    (`RELEASE_FILE` exported by `deliver-check.mjs`, which `train-loop.mjs:22` already imports and
    `train-head.mjs` imports too), or every
    path when all are release files, as `pathsDetail` names them;
  - no JSON, or neither an error nor a path: `{ kind: 'error', error: <first line of stderr, or
    'the join failed with exit 2 and named nothing'>, conflicts: [] }`.

  `pathsDetail` in `train-loop.mjs` is not rewritten onto it (readiness optional item): sibling
  changes are in flight on `train-loop.mjs` and the rule it shares is one filter line; merging the
  two is left for after the siblings land.

`train-loop.mjs`: imports `joinHead`, `dropHead`, `JoinError`; `build(ctx, scratch, name, list)`
keeps its signature and return shape, calls `joinHead`, maps each `conflicted` entry to
`{ ...entry, why: 'conflict', detail: pathsDetail(out, stderr), failure: null }` with the
`pathsDetail` that stays in `train-loop.mjs`, and turns a `JoinError` into a `TrainError` with the
same message; `const removeWorktree = dropHead;` replaces its body. No call site changes, and
`train-loop.mjs` no longer calls `release-merge.mjs` with `--merge` itself (its `RELEASE_MERGE`
constant keeps the `--base` call of `depart --update`): the join is written once, in `joinHead`.
The file's other `--merge`, the `gh pr merge ... --merge` commands of the `merge-train` and
`enable-auto-merge` steps (`train-loop.mjs:570-571`), is GitHub's merge method and stays.

### D-9 The step: `node plugins/openspec/hooks/train-head.mjs [--output <file>]`

From the change's checkout (`root = findRoot(cwd)`), JSON on stdout, one progress line on stderr
when the command starts (`train-head: running <command> in <wt>`). The body is
`export async function runTrainHead({ root, env, output, signals })`, returning `{ code, out }`; the
command line creates `signals = { received: null }`, installs the handlers that write it (D-10),
calls `runTrainHead` and exits with `code`, so the function the tests call is the one that runs:
1. `facts = gitFacts(root, { base: stalenessBase(root, env, null) })`. In this order, each a
   `{ result: 'not-needed', why }`, exit 0, nothing created: `readTrainSetting(root).suite` null,
   `why: 'no-train'`; `readTrainHeadSetting(root).command` null, `why: 'no-setting'`. Then the
   change: `resolveChange(root, env)` null, or `{ ambiguous }`: `{ result: 'error', error: 'cannot
   tell the change of this checkout' }` (plus ` : one of <names>` when ambiguous), exit 3, nothing
   created (the step runs from a change's checkout; the verifier's path always resolves one). The
   change's script not a devkit script (`isDevkitScript(schemaOf(...))`): `not-needed`,
   `why: 'no-train'` (the train does not apply to it, as `collectState`'s `trainOn`). Then
   `trainHeadOf(root, facts, { trainOn: true })`: a refused value is `{ result: 'error', error:
   <the ShipConfigError's text> }`, exit 3; null (no added ADR): `not-needed`, `why: 'no-adr'`.
2. `facts.dirty` not empty: `{ result: 'error', error: 'uncommitted changes outside openspec/: ...' }`,
   exit 3, nothing created (the join takes the committed head).
3. `git fetch -q origin <base>` (the train fetches before it builds); a failure is
   `{ result: 'error', error: 'git fetch origin <base> failed: <first line>' }`, exit 3, nothing
   created.
4. Sweep (D-10), then `scratch = mkdtempSync(join(tmpdir(), 'devkit-train-head-'))`, write
   `<scratch>/owner.pid`, install the signal handlers (D-10), `joinHead` with one entry
   `{ kind: 'change', id, head: facts.head, label: 'the branch head <sha7>' }` at `<scratch>/head`.
5. A conflicted entry goes through `classifyJoin` (D-8): `conflict` is
   `{ result: 'conflict', conflicts }`, exit 2; `error` is `{ result: 'error', error, conflicts }`,
   exit 3. A `JoinError` (a failed `git worktree add`, or any exit of the join other than 0 and 2)
   is `{ result: 'error', error: <its message> }`, exit 3. Every exit 3 after step 4 still runs step 7.
6. Else run the declared command in the worktree with `spawn('sh', ['-c', command], { cwd: wt, env:
   cleanOf(env), detached: true })`, stdout and stderr to `--output` when given (whole) and kept as
   the last 80 lines; exit 0 of the command: `passed`, exit 0; any other: `failed`, exit 1.
7. `finally`: `dropHead`, `git worktree prune`, `rmSync(scratch)`.

JSON (version 1): `result`, `why`, `command`, `base`, `baseSha` (`origin/<base>` after the fetch,
the commit the branch is joined onto), `branchHead` (`facts.head`), `head` (the joined sha, null on
a conflict or an error), `adrs` (D-2), `numbered` (`[{ from, to }]`: each unnumbered `adrs` path
whose folder at `head` holds exactly one `<NNNN>-<slug>.md`; round 1, architecture F3: the step's
`numberedAt` keeps its name and output but asks the rule's owner, `ownRecords(repoReader(root), head,
records)` imported from `release-merge.mjs`, `records` the unnumbered paths as `{ from, folder, slug }`,
each answer `{ from, to: path }`; no listing or name match of its own), `conflicts`, `exit` (the command's),
`output`, `tail`, `worktree`, `removed: true`, `swept` (D-10), `error`. Exit 0 passed or not-needed,
1 failed, 2 conflict, 3 error or usage, 128 + n interrupted. The runner is async so a signal can
stop it; the train keeps its synchronous `runSuite` (alternative rejected: moving the train to the
async runner, out of scope and in the way of `train-failure-record`, which edits `runSuite`).

### D-10 Nothing left behind

- A run that ends by itself drops its worktree in `finally` (pass, fail, conflict, error).
- `SIGINT`, `SIGTERM`, `SIGHUP`: the handler records the signal, kills the command's process group
  (`process.kill(-child.pid, 'SIGTERM')`, the suite's own workers included), waits for its exit, and
  the run ends through the same `finally`, printing `{ result: 'interrupted', signal }`, exit 130,
  143 or 129. The join is synchronous, so a signal that arrives during it is dispatched only once
  the event loop turns: after `joinHead` returns the step yields once
  (`await new Promise((r) => setImmediate(r))`) and checks the recorded signal before it spawns the
  command; a recorded signal skips the spawn and ends `interrupted` through the same `finally`.
- A kill that runs no handler (`SIGKILL`): the next run's `sweepHeads(root, env)` removes each
  registered worktree whose parent folder is named `devkit-train-head-*` and whose `owner.pid`
  names a process that no longer exists (`process.kill(pid, 0)` throws `ESRCH`); a live owner, a
  missing `owner.pid` and any other worktree are kept. Exported, listed in the JSON's `swept`.

### D-11 The verifier

`plugins/core/agents/pr-verifier.md`, one new bullet in `## Method` after the train bullet: when the
`verify` hand-off's detail names `trainHead`, run `trainHead.command` whole, as one command, as a
background command of the tool (never a shell `&`), and record its JSON by its exit and `result`:

- exit 0, `passed`: the row
  `` | train head | `<trainHead.declared>` | pass: <summary> (base <baseSha>, branch <branchHead>) | ``;
  the outcome is what the other rows decide;
- exit 1, `failed`: the same row, its last cell `fail: <failing tests from the output> (base ...,
  branch ...)`; `defect-found`;
- exit 2, `conflict`: the same row, its last cell `conflict: <each path of conflicts in backticks>
  (base ..., branch ...)`; `defect-found`;
- any other answer (exit 0 `not-needed`, exit 3 `error`, exit 128 + n `interrupted`, or no JSON):
  no row; `defect-found`, naming the `result` and the JSON's `error` or `why` (or the exit when
  there is no JSON).

Readiness attempt 7: the bullet's lead sentence gains `` Each row below goes in the `### Gates`
table: the delivery checker reads no `train head` row outside a Gates section or inside a fence. ``
(D-4); the two copies are regenerated and T14 pins it.

The summary of a pass names `proof/train-head.txt`, the `head`, `numbered` and the run's summary
lines (for `node scripts/test-suite.mjs`, its `selected` lines and its `suite:` line). The
`(base <sha>, branch <sha>)` tail carries the JSON's `baseSha` and `branchHead`, full or shortened to
7 characters, on every row: D-5 point 2 reads it on a failing row. A `not-needed` answer to a
hand-off that named `trainHead` is a disagreement between the checker and the step, never a pass.
The row is a gate row of the simulated head: the bullet says the criterion rows are proven at the
change's own head as today and the step's answer changes none of them, so a red or conflict row
reaches TH2 and is not overtaken by `fix-defect` (`deliver-check.mjs:3086-3089`, before TH2),
which a criterion row marked failed for the simulated head's sake would answer instead (T14 pins
the sentence). What follows a row-less `defect-found`: item 1 stays open on the missing row, so `nextStep` answers
`verify` again (TH1), never `fix-train-head`, `review` or `open-pr`; the evidence stage's
failures in a row and the loop's retry and `role-failed` end (`change-loop.mjs#retried`) are
today's ceilings. Then
`node plugins/compozy/kit/scripts/gen-agents.mjs` regenerates
`plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md`, and
`.compozy/agents/pr-verifier/AGENT.md` is made byte-equal to it (as today).

### D-12 The repository's own setting, documents and records

- `openspec/config.yaml`: `train_head: "node scripts/test-suite.mjs --own-files"` under
  `devkit.delivery` after `live`, with a two-line comment; the `ADRs:` line gains
  `; ADR [train-head-gate] a change that adds an ADR runs its own files' tests on a simulated train
  head before its pull request, amends 0022` before its closing `)` (no `;` inside the entry).
  Sibling changes append their own entries to the same line; a merge of the base that conflicts
  there keeps every entry, in the order the changes landed, this one after the entries already on
  the base.
- **The `ADRs:` line pins, by name and not by position** (the roadmap line
  `guard-adrs-line-pin-order`, `openspec/roadmaps/compozy.md`): every test that reads that line was
  searched (`grep -rn "ADRs:" --include='*.test.mjs' plugins`). One pins a position:
  `guard.test.mjs`, `helper-conductor config: ... ends with the helper-conductor entry`, whose last
  pattern ends `[^;]*\)$`. It is rewritten to find the entry by name: `line.split('; ')`, the entry
  that starts `ADR 0044 ` must exist and match `supersedes 0021`; its number-order check of 0039 to
  0044 is kept; its title and invariant comment drop "ends with" / "is the last". At the merge of
  `0fb5c481`: `train-draft-boarding` rewrote the same pin on `main`, and the merge keeps `main`'s
  form in place of this rewrite: the 0044 entry is matched by its opening words, holds
  `supersedes 0021` and ends at a `;` or at the list's closing `)`, so it need not be the last one.
  The invariant
  comment of `multi-roadmaps D-14 config` (just above it), which still says the line "ends with the
  helper-conductor entry", is corrected the same way; its patterns (`[;)]`) already find their
  entries by name. The others need no edit and stay as they are: `release-note.test.mjs`'s
  `ADRS_LINE_TAIL` already accepts any later entries (`(?:; [^;]+)*\)$`, and the new entry holds no
  `;`); `compozy-driver.test.mjs` finds 0043 by name and asks only that it is not last; `roadmap-board.test.mjs`
  T-21 pins the 0042 entry followed by 0043, an order among numbered entries no later entry
  changes; every other hit is a substring check. This change does not tick
  `guard-adrs-line-pin-order`: it is another change's roadmap line, and its tick is the
  coordinator's.
- `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`: header line
  `- Amended by ADR [train-head-gate] (train-head-gate.md)` after the 0044 one, and a Note
  `Note (train-head-gate, 2026-12-04): ADR [train-head-gate] amends decision 2 ...` after the
  existing Notes of `## Context`. Both forms are rewritten by the join (ADR 0034 decision 3).
- `docs/openspec-flow.md`, "### The delivery train": a paragraph **The simulated train head.**
  (the key and its refusals, which change, the step and its exits, the row and its
  `(base, branch)` tail, staleness, failure, and the setting aside of a failing row once the branch
  merged its base), the yaml sample gains the key, and
  the rows table of "In a project with a delivery train" gains TH1 and TH2.
- `plugins/openspec/README.md`: a row for `hooks/train-head.mjs` in the hooks table.
- `CONTRIBUTING.md`: one sentence in the testing section: a change that adds an ADR records the
  `train head` row (ADR [train-head-gate]).

### D-13 Tests (one per guard condition and labelled branch; names start `train-head-gate`)

`plugins/openspec/hooks/train-head-gate.test.mjs` (fast; temporary repositories on the fake git where
git is read):

| # | Test | Guard / branch |
|---|---|---|
| T1 | `trainHeadSetting` reads the key; no key, an empty value and a null block give none | D-1 present / absent / empty |
| T2 | an unclosed quote is a problem naming `delivery-train-head`; an escaped final quote too; a value holding a pipe character is a `pipe` problem; an unclosed value holding one is the unclosed problem | D-1 unclosed, pipe |
| T3 | `trainSetting` and `liveSetting` are unchanged by the key; `readTrainHeadSetting` reads the file, a missing file is none | D-1 isolation |
| T4 | `addedAdrs`: an added `docs/adr/x.md` and `docs/decisions/0009-y.md` count; a modified ADR, a deleted one, `docs/adr/README.md`, `docs/adr/sub/z.md`, a `.txt` do not | D-2 each filter |
| T5 | `addedAdrs` is `[]` with no base, no `origin/<base>`, a head in the base, and for a record the base added and the branch merged; round 1 (code-quality F2): `[]` when `origin/main` is an unrelated history (a parentless commit made with `git commit-tree <tree of HEAD> -m unrelated`, `refs/remotes/origin/main` moved to it) while the branch adds `docs/adr/x.md` | D-2 each empty case, the no-merge-base guard |
| T6 | `trainHeadOf`: null without train, without key, without added ADR; set with all three; throws `ShipConfigError` for an unclosed value and for a value holding a pipe character, each only with the train on, each message naming `devkit.delivery.train_head` and the value | D-3, AC-5 |
| T7 | `trainHeadRow`: pass; fail is `red`; conflict with two backticked paths; first cell not `train head` is not one; command not named is not one; a pass among a fail wins; empty text and no table are `missing`; a row with no closing pipe; `ranOn` read from `(base <hex>, branch <hex>)` with 7 and with 40 digits, `null` when one sha is missing or not hex, `null` on a pass row. Round 1 (spec F1): a pass row under `## Gates` and under `### Gates` is read; a fenced pass row inside Gates beside a `fail:` row of the Gates table is `red`; a pass row in another section's table (`### Acceptance` after Gates, `### Notes` before it) is `missing`; a `### Gates` heading inside a fence opens no section; no Gates heading at all is `missing`; `#### Gates re-run` is no Gates section; two Gates sections are both read; the phase 1 case of an unclosed ` ``` ` line before `### Gates` and its pass row stays `pass`, unedited (`fencedLines`: an opening line with no closing line opens no fence). Readiness attempts 7 and 8, one case per rule; a case where the rule hides a pass row carries a `fail:` row of the Gates table beside it, so hiding reads `red`; every other case (S1 to S6, F3) carries no second row. Section rules: S1 a pass row after `#### note` inside `### Gates` is `pass`; S2 a pass row after `## Next` that follows `### Gates` is `missing`; S3 inside Gates, a fence holding `# comment`, then the pass row after the fence, is `pass`; S4 a pass row under `### gates` is `pass`; S5 a pass row under `  ### Gates` (two leading spaces) is `pass`; S6 the whole text with CRLF line ends, `### Gates` and a pass row, is `pass`. Fence rules, `fencedLines`'s own, read through `trainHeadRow`: F1 a fence opened and closed by three spaces and ` ``` `, holding the pass row, is `red`; F2 a fence opened by ` ```js ` holding the pass row, closed by ` ``` `, is `red`; F3 a ` ``` ` fence closed by ` ```` `, then the pass row, then a lone ` ``` ` line with no closing line after it, is `pass`; F4 a `~~~` fence holding the pass row is `red`; F5 a fence opened by four backticks, holding a ` ``` ` line and then the pass row, closed by four, is `red`; F6 a backtick fence holding a `~~~` line and then the pass row, closed by ` ``` `, is `red` | D-4 each branch, `gatesSection` each rule, the `fencedLines` rules it relies on |
| T8 | `tasksItem` with `trainHead`: row missing is open with the reason; pass is met; a `train head` row alone does not stand for the own `--own-files` gate row; without `trainHead` the same evidence gives today's `details` and the `train head` row counts as before; set-aside (temporary repository on the fake git): a `conflict` row and a `red` row whose `baseSha` the branch merged after `branchHead` are `missing` with `setAside: 'merged-base'`; each is kept as written when `baseSha` is already in `branchHead` (a rerun on the same base), when the branch has not merged it, when a sha does not resolve, and when the row has no `ranOn` | D-5 1-4, AC-1, AC-4, AC-5 |
| T9 | `nextStep`: TH2 `fix-train-head` for `red` and for `conflict` with current evidence, each detail; stale evidence with a red row gives `verify` carrying `trainHead`; **the missing row with current evidence, every task ticked, every ordinary gate row passing, every criterion row, approved current reviews and a clean folder** gives `verify` carrying `trainHead`, once with no pull request (where today's answer is `open-pr`) and once with an open one in a train project (where today's is `boarded`); the same state with a set-aside row gives `verify`, never `fix-train-head`; a pass row in that state gives the step the state gives without `trainHead` (`open-pr`); with `trainHead` absent the same states give today's steps (the third term of `gatesOpen` is false); a project with a train and no key never carries `trainHead` | D-6, AC-1, AC-4, AC-5 |
| T10 | `collectState` on a train project: an ADR-adding change with the key needs the row; the same change without the key, a change with no ADR, and a project with the key and no train do not | AC-5, D-3 |
| T11 | staleness: pass row current; `origin/main` moves with no merge: still current, no `verify`; a product commit: `verify` with `trainHead`; a base merge that changes the change's own lines: `verify` | AC-6 |
| T12 | the loop: `decide` hands `fix-train-head` to `devkit-core:tdd-implementer` in `implementation` with the red brief and with the conflict brief; `actorOf('fix-train-head')` is the same agent. Round 1 (architecture F2): the expected strings are D-7's revised briefs for change `feat` (both name `openspec/changes/feat/proof/train-head.txt` and the `train head` row of `openspec/changes/feat/evidence.md`; the red one names the usual cause and the base merge); the `ship-change` `fix-train-head` row names `proof/train-head.txt`, the `train head` row and, in its `red` half, the usual cause (`reads text the join rewrites`) and the merge of the base when the output shows the failure comes from it (readiness attempt 8: the row equals D-7's text) | D-7 |
| T13 | live repository (T13a, phase 2): `readTrainHeadSetting(<repo>)` is `node scripts/test-suite.mjs --own-files`; (T13b, phase 3) the `ADRs:` line holds `ADR (\[train-head-gate\]|\d{4}) a change that adds an ADR runs ...amends 0022` followed by `;` or `)`; ADR 0022's header holds `- Amended by ADR (\[train-head-gate\]|\d{4}) \((\d{4}-)?train-head-gate\.md\)` and its Note | AC-7, D-12 |
| T14 | texts: `pr-verifier.md` and its two copies name `trainHead`, the `train head` row, its three results, the `(base <sha>, branch <sha>)` tail, the no-row answer for every other result and that the step's answer changes no criterion row; the flow page's delivery-train section names `devkit.delivery.train_head`, `train-head.mjs`, `fix-train-head` and the setting aside of a failing row. Round 1: "the rows pr-verifier writes are the rows the delivery checker reads" wraps each row in a `### Gates` table before `trainHeadRow` reads it (D-4); new case (code-quality F1): the `ship-change` `verify` row holds `next.trainHead`, `does not already hold it` and the quoted trigger, and the exact substring `` `verify` hand-off's detail names `trainHead` `` of that trigger is in `pr-verifier.md` and its two copies (so the row and the bullet cannot drift); the flow page holds D-14's new CI sentence. Readiness attempt 7: the flow page holds D-4's sentence `(a row outside a Gates section, or inside a fence, is not read)`; `pr-verifier.md` and its two copies hold `` Each row below goes in the `### Gates` table `` (D-11) | AC-7, D-7, D-11, D-14 |
| T16 | CI (round 1, adr F1), on the fake git through `runCi` and `ciRepo`/`ciProve` of `deliver-check-fixtures.mjs` (gate `node -e 0`, config in the checkout, `origin/main` at the branch point so `GITHUB_BASE_REF=main` resolves): the branch adds `docs/adr/x.md`, `train: "npm test"` and `train_head: "node -e 0"`, evidence whose only row for `node -e 0` is a passing `train head` row: exit 1, item 1 names `` no passing row in evidence.md for `node -e 0` `` and has no `trainHead`; the same with the ordinary gate row too and no `train head` row: exit 0 (no row asked). As before, exit 0 with the train-head-only evidence: no `train_head`; `train_head` and no `train`; no added record. Readiness attempt 8 (the spec's "A refused value in CI", cut back): `train_head: "node -e 0` (unclosed) with the train on and the train-head-only evidence exits 0, with and without the added record, and its output names no `devkit.delivery.train_head`. Readiness attempt 8 (the spec's "Settings declared only on the branch"): `ciRepo` with `schema: devkit-lite` alone, so `origin/main` holds neither key; then a branch commit writes the train and `train_head: "node -e 0"` into the checkout's `openspec/config.yaml` and adds `docs/adr/x.md`, before `ciProve` with the train-head-only evidence: exit 1 naming `` no passing row in evidence.md for `node -e 0` ``. Direct calls of `ciTrainHeadApart(root, facts, schema)`: false without the key, without the train, without the record, for the refused value, and for `schema` `spec-driven` with all three; true with all three and `devkit-lite` | D-14 each label, AC-5 |
| T15 | `classifyJoin`: an `error` with conflicts and one without are `error` carrying the text and the paths; conflicts with a product path keep only the product paths; conflicts of release files only keep them all; no JSON uses the first stderr line; JSON with neither an error nor a path is the fallback text | D-8 each shape |

Existing test edited (task 3.4): `guard.test.mjs`, `helper-conductor config: ...`, finds the 0044
entry by name (D-12); the invariant comment of `multi-roadmaps D-14 config` is corrected. At the merge
of `0fb5c481` the first of the two is `main`'s form of the pin (D-12).

Tests added at the merge of `0fb5c481`, for the rows it joins (D-6), their names starting
`train-head-gate J`: in `train-head-gate.test.mjs` (layer `nextStep`), J1 a draft with no row is
`verify` carrying the step, J2 a draft with a passing row is `draft-pr`, J5 a draft with a red row is
`fix-train-head`, J6 a change held off a train with no row is `verify`, J7 held with a passing row is
`rejoin-train` with the reason; in `train-head.test.mjs` (real repository and `evidence.md`), J3 a
draft with no row is `verify` and `boardedSet` lists it neither as boarded nor as skipped, J4 with a
passing row in its Gates table it is `draft-pr` and `boardedSet` lists it skipped as a draft. Their
mutation record closes `proof/mutations-round-1.txt`.

Existing lists edited with the map (tasks 1.5 and 2.1), in `plugins/openspec/hooks/test-suite.test.mjs`
(invariant: the kept entries of a narrowed map are pinned on purpose, so a map edit that links a
test to a pinned key edits the list in the same commit; layer: the data of `scripts/test-map.json`;
suite: test-suite):
- `KEPT_HUB_READERS`, read by `test-map-hub-links AC-3 the map links plugins/openspec/hooks/change-loop.mjs to exactly its kept readers`
  and `test-map-hub-links AC-4 ... deliver-check.mjs ...` (`hubLinkProblems` names every extra link):
  `train-head-gate` added to both lists (phase 1 linked it to both hub keys, tasks 1.2 and 1.4).
  Phase 2's map edit links nothing to either hub key, so the lists gain nothing more; a test the
  implementer links to either key is added to its list in the same commit.
- `DIRECT_ENTRIES`, read by `fast-suite AC-8 the repository's map gives each hook script its direct entry`
  (`deepEqual(map.direct, ...)`, and every hook script needs a direct entry or a `NO_DIRECT`
  reason): phase 1 adds `train-head-gate` to `change-loop.mjs`, `conduct-check.mjs`,
  `deliver-check.mjs` and `guard.mjs`; phase 2 adds `train-head` to `train-loop.mjs` and the row
  `'train-head.mjs': ['train-head', 'train-head-gate']`.

The other lists and counts of `test-suite.test.mjs` the planned map edits reach hold unchanged:
`slow` is read only as non-empty and holding suite files (adding `train-head.test.mjs` keeps both);
`slowDocumentLinks` sees no slow test under a document key (`train-head-gate.test.mjs`, added to
`openspec/config.yaml` and `docs/openspec-flow.md`, is fast); the readers of the named documents and
`CONFIG_LIVE_READERS` are checked by inclusion; `HUB_DROPPED` and `HUB_OWN` name neither new test;
`map.scanners` is not edited. Outside that file, `git-seam.test.mjs`'s `git-seam-tests M-1 the map
links git-seam.test.mjs from every production script the scan reads ...` reads every production
script under the suite's folders, so the new key `plugins/openspec/hooks/train-head.mjs` lists
`git-seam.test.mjs` in `files` (not in `direct`, as `train-loop.mjs`); with it the test holds, not
edited.

Every pattern that names this change's record accepts both `ADR [train-head-gate]` and the number
the join gives (`\d{4}`): the simulated head proves it (D-15).

`plugins/openspec/hooks/train-head.test.mjs` (slow; real git, `realGit(t)`, ADR 0041 decision 5;
children through `git-fake.mjs#spawnNode` / `spawnNodeSync`; projects from
`delivery-train-fixtures.mjs#project`):

| # | Test | Guard / branch |
|---|---|---|
| H1 | `joinHead` joins a head into a detached worktree at `origin/main`; `dropHead` leaves no registered worktree and no folder | D-8 |
| H2 | `joinHead` reports a conflicting head in `conflicted` with its paths, and an exit 2 that carries only an `error` in `conflicted` too (the train's handling, unchanged); a release-merge exit 3 throws `JoinError` with the train's text; a `wt` that already exists as a non-empty folder makes `git worktree add` fail and throws `JoinError` starting `git worktree add -q --detach ` and holding ` failed: `, with no worktree registered | D-8 each status, the failed add |
| H3 | the text of `train-loop.mjs`: an `import { ... } from './train-head.mjs';` line names `joinHead` and `dropHead`; the body of `function build(` (up to the next line that is `}`) holds `joinHead(`; the file holds `const removeWorktree = dropHead;`; and no match of `/RELEASE_MERGE,\s*'--merge'/` (the file no longer calls `release-merge.mjs` with `--merge` itself). The `gh pr merge` commands' `'--merge'` (`train-loop.mjs:570-571`) and the `[RELEASE_MERGE, '--base', ...]` call are not read. So the `joinHead` and `dropHead` that H1 and H2 call are the ones `build` and `removeWorktree` call in production | D-8, AC-2 one helper |
| H4 | the step passes: exit 0, `passed`, `head` is a merge of `origin/main` and the branch head, `numbered` names the ADR, no worktree left | D-9 6, AC-3 |
| H5 | a test that pins the ADR placeholder is green at the branch head and fails the step: exit 1, `failed`, `numbered` renames `docs/adr/foo.md`, no worktree left. The pin is a file named `pin.test.mjs` (the declared command `node pin.test.mjs`): the join rewrites `docs/adr/foo.md` to its numbered path in every tracked file but test files and fixtures (`CITATION_PATHSPEC` and `holdsCitations`, `deliver-check.mjs:29-47`; `rewriteCitations`, `deliver-check.mjs:2475-2480`), so a pin in a file of any other name is rewritten with the record and passes on the joined head (seen in the scratch project of D-15) | AC-2, AC-3 |
| H6 | a conflict: exit 2, `conflict`, the path named, no worktree left | AC-4, AC-3 |
| H7 | step 1 in order: no train, no key, a change of a script that is not a devkit script, no added ADR: exit 0, `not-needed` with each `why`, nothing created; no active change, and two active changes on a branch that names neither: exit 3, `error` naming the case (the ambiguous one lists the names), nothing created; an unclosed `train_head` with the train on: exit 3 with the setting's text | D-9 1, AC-5 |
| H8 | uncommitted product file: exit 3, nothing created; `origin` pointing at a missing repository: the fetch fails, exit 3, `error` names `git fetch`, nothing created | D-9 2, 3 |
| H9 | SIGTERM while the command runs: exit 143, `interrupted`, the command's process gone, no worktree left; SIGINT: 130 | D-10, AC-3 |
| H10 | sweep: a dead owner's worktree is removed and listed; a live owner's, one with no `owner.pid` and a foreign worktree are kept. Round 1 (test-coverage F1, blocking), `train-head-gate H10 the step writes owner.pid naming itself, the file the sweep reads`: a step run through `step(p)` whose declared command is `test "$(cat ../owner.pid)" = "$PPID"` (the command runs in `<scratch>/head`; its shell's parent is the step) exits 0, `passed`, nothing left. The command holds double quotes, which `keyOf` would cut: the case passes `noted({ config: configOf({ key: ` and the line `    train_head: 'test "$(cat ../owner.pid)" = "$PPID"'` (single-quoted YAML, which `quotedValue` reads whole) `}) })` | D-10 each branch, the step's own write |
| H14 | round 1 (test-coverage F3): the train's `build` turns a `JoinError` into a `TrainError` with the same text: `project({ train: 'true', files: { 'shared.txt': 'one\n' } })`, `addChange(p, 'alpha')` (boardable, with its pull request), and a `post-checkout` hook in the main checkout's `.git/hooks` that runs `case "$(basename "$PWD")" in train-*-run-*) echo x >> shared.txt ;; esac` (only the build's worktree, `train-<n>-run-<k>`, never the boarding's `board-<n>`): `departIn(p)` throws a `TrainError` whose message is `` joining #<number> (alpha) failed with exit 3: release-merge: uncommitted changes outside openspec/: shared.txt; commit them first ``, and `noScratch(p)` holds | D-8 the translation in `build` |
| H11 | `--output` holds the whole output; `tail` its last 80 lines | D-9 6 |
| H12 | a join exit 2 that carries only an error (the branch's `release.md` has no `packs:` line): exit 3, `error` holds the join's text, `head` null, no worktree left | D-9 5, D-8 `classifyJoin` |
| H13 | a signal recorded before the spawn (`runTrainHead` called with `signals.received = 'SIGTERM'`, as the handler sets it during the join): exit 143, `interrupted`, the declared command (which writes a marker file) never ran, no worktree left | D-10 |

### D-14 CI keeps the two layers and asks for no row (revised in round 1, adr F1)

`devkit-reviews` asks for no `train head` row: the row is held by the delivery checker the loop and
the train's boarding run (`boardedSet` judges each head with `collectState`/`nextStep`), and a
hand-typed `gh pr create` by `guard.mjs`'s review check, as before. But for a change the local checker
asks the row of, a `train head` row stands for no gate row in CI either (ADR [train-head-gate]
decision 7, ADR 0036 decision 4, the spec's "That row SHALL not stand for any gate row of the
change's own head"):
- new export `ciTrainHeadApart(root, facts, schema)` in `deliver-check.mjs`:
  `readTrainHeadSetting(root).command !== null && trainHeadOf(root, facts, { trainOn:
  readTrainSetting(root).suite !== null && isDevkitScript(schema) }) !== null`, the local predicate
  itself (D-3, with `collectState`'s `trainOn`), so CI and the local checker set the rows apart for
  the same changes: the train on for a devkit script, the key declaring an accepted value, and the
  branch adding a record. **A refused value** (readiness attempt 8, cut back to adr F1's "when the
  project declares the key"): `readTrainHeadSetting` gives it no `command`, so the first term is
  false, `trainHeadOf` is never asked and never throws, and CI judges the change as without the key,
  record or no record; the local checker refuses that value (D-1), so no such change reaches a pull
  request through the loop. Failing CI on a refused value is a follow-up (`tasks.md`, Workflow
  follow-up). No `try`/`catch`. `checkOne` (which has `schema`) calls it and passes
  `tasksItem(root, id, facts, { trainParts, trainHeadApart: ciTrainHeadApart(root, facts, schema) })`;
  `checkOne` is the one judge of a
  change's pull request, of each change of a several-changes one (`runSeveral`) and of each boarded
  change of a train's (`judgeBoarded`, its `facts` at the train's base), so all three follow. No
  `trainHead` is passed, so no row is demanded and no `details.trainHead` appears.
- **Source: the checkout's own `openspec/config.yaml`** (the pull request's head; for a boarded
  change, its head's worktree), the file the local checker reads. `ciTrainParts` reads the default
  branch instead because its parts waive rows and a pull request must not grant itself a waiver; this
  rule only tightens the matching, so the checkout is safe, and it keeps CI and the local checker on
  one source. A consumer CI downloads `guard.mjs`, `deliver-check.mjs` and `merge-setup.mjs`
  (`plugins/openspec/skills/devkit/templates/devkit-reviews.yml`): both readers are in `guard.mjs`;
  `readTrainSetting` joins `deliver-check.mjs`'s existing import line from it (no new module; the test
  `delivery-train P11: --ci on a train pull request loads and judges from a folder holding only the
  three downloaded files` proves the load).
- No key, a refused value, no train, a script that is not a devkit script, or no added record:
  `trainHeadApart` is false and CI judges as before (AC-5).
- `isDevkitScript` and `readTrainHeadSetting` are already in `deliver-check.mjs` (`trainHeadOf` reads
  the latter); only `readTrainSetting` joins the import line.
- `docs/openspec-flow.md`: its sentence `` `devkit-reviews` judges a change and a train as without the
  key. `` becomes `` `devkit-reviews` asks for no `train head` row; for a change that needs one, such
  a row stands for no gate row there either. ``
- The spec delta states this rule (readiness attempt 7): the requirement "CI asks for no
  simulated-head row and keeps it apart", and the exception for CI in the setting's requirement.

### D-15 Proofs on the real host

- **The scratch project** (every case below but (a); one project per case, because the `origin` URL
  is shared by every worktree of a repository and case `fetch` breaks it). `proof/scratch-project.sh
  <dir> <case>`, `<case>` one of `red`, `conflict`, `signal`, `fetch`, `no-adr`, kept in `proof/`
  with its output, removes and builds `<dir>` (a fresh folder under `/private/tmp`):
  1. `<dir>/origin.git`, a bare repository on `main`, and `<dir>/p`, the main checkout, holding
     `openspec/schemas/` copied from this worktree's `plugins/openspec/schemas/` (the scratch project
     has no plugin install to give it the scripts), `openspec/changes/archive/`,
     `openspec/specs/pin/spec.md` (a `## Purpose` and one requirement with one WHEN/THEN scenario),
     `package.json` (`{"name":"scratch","version":"0.1.0"}`), `CHANGELOG.md`, `shared.txt` (one
     line), `pin.test.mjs` (exits 0 when `docs/adr/foo.md` exists, else 1) and `openspec/config.yaml`:
     `schema: devkit-lite`, then `devkit:` with `release_tag: package.json` and `delivery:` with
     `model: trunk`, `train: "node pin.test.mjs"` and `train_head: "node pin.test.mjs"` (for
     `signal`, `train_head: "sleep 600"`); committed, pushed and fetched.
  2. The change `scratch-<case>` on its branch of that name, in the worktree `<dir>/scratch-<case>`
     made from `origin/main`: `.openspec.yaml` (`schema: devkit-lite`), `requirements.md`,
     `proposal.md` (with `## Acceptance criteria` holding AC-1), `specs/pin/spec.md` (one ADDED
     requirement with one WHEN/THEN scenario) and `tasks.md` (one phase, its one task ticked, no gate
     task), each starting `<!-- devkit-stage <stage> result=passed attempt=1 commit=none -->`;
     `release.md` (`packs: []`, `release: patch`, a `## ` title and one bullet). Every case appends
     `branch line scratch-<case>` to `shared.txt`, and AC-1 of `proposal.md` is that this line is
     there: a criterion the change's own head proves, so the verifier's criterion row passes in every
     case and `fix-defect`, which stands before TH2, never answers first (D-11). Every case but
     `no-adr` adds `docs/adr/foo.md` and `decisions.md` listing it. Committed and pushed.
  3. `conflict`: `origin/main` then appends another line to `shared.txt` (committed in `<dir>/p`,
     pushed). `fetch`: `git remote set-url origin <dir>/missing.git`, after `origin/main` was
     fetched.
  4. Last, `openspec validate scratch-<case> --type change --strict` in the change's worktree; the
     script exits 1 unless it passes (the loop's `merge-check` runs that command after a base merge,
     D-7, and a red one would send the scratch change to the planner as `merge-defect`).

  **Why `model: trunk`.** `trunk-auto` ships `merge` (`MODEL_SHIP`, `deliver-check.mjs:167`), so
  `collectState` reads the merge setup from GitHub (`deliver-check.mjs:3290`), which fails closed on
  any `gh` error (`merge-setup.mjs:135-142`); a local bare `origin` is no GitHub repository, so
  `nextStep` answers `stop-merge-setup` (`deliver-check.mjs:3031-3032`) before any phase. `trunk`
  ships `pr`, reads no merge setup, and the train accepts it (`guard.mjs:261`). The `gh` reads that
  remain (the change's pull request) fail with `none of the git remotes configured for this
  repository point to a known GitHub host` and are read as no pull request, so no `gh` stand-in is
  needed. **Why `pin.test.mjs`.** The join rewrites `docs/adr/foo.md` to its numbered path in every
  tracked file but test files and fixtures (`CITATION_PATHSPEC`, `holdsCitations`,
  `deliver-check.mjs:29-47`; `rewriteCitations`, `deliver-check.mjs:2475-2480`): a pin in `pin.mjs` is
  rewritten with the record and passes on the joined head; a pin in `pin.test.mjs` keeps the
  placeholder and fails there, as `git-seam.test.mjs` did on train 32.

  **Checked while planning** (this worktree at `42460764`, today's code, a project built as above
  under the planning session's temporary folder, by scripts that are not part of this change): with `trunk-auto` the loop ended
  `blocked`, `merge-setup`; with `trunk`, `next` answered `verify`; `release-merge.mjs --merge` of the
  `red` head onto `origin/main` exited 0, renamed `docs/adr/foo.md` to `docs/adr/0001-foo.md`,
  rewrote `pin.mjs` when the pin had that name, and left `pin.test.mjs` as it was, which then exited
  1 there and 0 at the branch head; the `conflict` join exited 2 with `"conflicts": ["shared.txt"]`;
  after a merge of `origin/main` into the `conflict` branch, `next` answered the session step
  `merge-check`, its command printed `result: green`, and the following `next` answered `verify`;
  with the `fetch` URL, `next` still answered `verify`, its reply carrying the line `The branch main
  could not be fetched from the remote, so this step was decided from this machine's copy of it.`;
  the scratch change passed `openspec validate --strict`.
- **Early, first task of phase 3** (prove the integration on the host before the docs; it needs
  phases 1 and 2 committed, because the step joins the committed head and refuses uncommitted product
  files, so the conductor first has `commit-and-pr` commit them, no push): the conductor runs the
  step through the host's Bash tool, as a background command, with `TMPDIR=/var/tmp/devkit-suite`:
  (a) in this change's worktree on its committed head (the key is declared in phase 2),
  `node plugins/openspec/hooks/train-head.mjs --output openspec/changes/train-head-gate/proof/real-host-own.txt`,
  recording whether the join numbers `docs/adr/train-head-gate.md` and whether
  `node scripts/test-suite.mjs --own-files` passes there; (b) to (e) in a scratch project each, from
  the change's worktree `<dir>/scratch-<case>`,
  `node <worktree>/plugins/openspec/hooks/train-head.mjs --output <dir>/head-output.txt`: (b) `red`:
  exit 1, `failed`, `numbered` `[{ from: 'docs/adr/foo.md', to: 'docs/adr/0001-foo.md' }]`; (c)
  `conflict`: exit 2, `conflicts` `['shared.txt']`; (d) `signal`: the step started as a background
  command, its pid found from a second Bash call with `pgrep -f 'hooks/train-head.mjs'` once its
  stderr line `train-head: running sleep 600 in ...` is out, then `kill -TERM <pid>`: exit 143,
  `interrupted`, no `sleep 600` process left (`pgrep -f 'sleep 600'` finds none); (e) `fetch`: exit
  3, `error` naming `git fetch`, no worktree created. Every case: no `devkit-train-head-` entry in
  `git worktree list` after. Each JSON with `git worktree list` before and after under `proof/`
  (`real-host-<case>.txt`).
- **The verifier's variants, phase 3**: four scratch projects, `red`, `conflict`, `fetch` (the
  error case) and `no-adr`, each change of the `devkit-lite` script at its evidence step (every task
  ticked, no readiness stage to pass). The conducting session asks the loop with
  `node <worktree>/plugins/openspec/hooks/change-loop.mjs next --change scratch-<case> --lang en`
  from the change's worktree (plain `next`, no `--after`), and runs the real `pr-verifier` agent of
  this worktree (the installed devkit-core does not hold the new bullet yet): `claude -p` in the
  change's worktree with this worktree's `plugins/core` and `plugins/openspec` loaded as local
  plugins (the flag is checked with `claude --help` first; one short run probes the login), handed
  the `verify` brief `next` printed. Every `next` output, the brief, the agent's `evidence.md` and its
  `proof/train-head.txt` are copied under this change's `proof/verifier-<case>/`, each `next` as
  `next-<n>.json` in order. What each step answers (S: seen while planning with today's code; N:
  given by this change's rows, T9, T11):

  | Case | n | The session's action before it | `next` answers |
  |---|---|---|---|
  | all four | 1 | none | `verify` to `devkit-core:pr-verifier` (S); the detail carries `trainHead` with `declared: node pin.test.mjs` for `red`, `conflict` and `fetch`, and none for `no-adr` (N, D-6); for `fetch` the reply also carries the line the failed fetch of the base adds (S) |
  | `red` | 2 | the verifier's run: the step exits 1; `evidence.md` `result=failed`, the row `fail: ... (base <sha>, branch <sha>)` | `fix-train-head`, `why: red`, the declared command, to `devkit-core:tdd-implementer` (N, TH2; today's loop answers `commit`, the folder's uncommitted `evidence.md` before the review round, S) |
  | `conflict` | 2 | the verifier's run: the step exits 2; the row's last cell `conflict:` naming `shared.txt` in backticks, then `(base ..., branch ...)` | `fix-train-head`, `why: conflict`, `paths: ['shared.txt']` (N, TH2) |
  | `conflict` | 3 | in place of the implementer: `git merge origin/main` in the change's worktree, `shared.txt` resolved keeping both lines, `git add shared.txt`, `git commit --no-edit` (the untracked `evidence.md` is left as it is) | the session step `merge-check` with `command: ['node', '<worktree>/plugins/openspec/hooks/change-loop.mjs', 'merge-check', 'scratch-conflict', '--lang', 'en']` (S, D-7); saved also as `next-after-merge.json` |
  | `conflict` | 4 | runs that command: its JSON `result: green` (S), saved as `merge-check.json` | `verify` carrying `trainHead` (S for `verify`, N for `trainHead`): the merge changed `shared.txt`, a line of the branch's own file, so the evidence is stale (ADR 0038); saved also as `next-after-merge-check.json` |
  | `fetch` | 2 | the verifier's run: the step exits 3, `error` naming `git fetch`; `evidence.md` `result=failed`, no `train head` row, the `defect-found` text naming that error, `proof/train-head.txt` holding the JSON | `verify` again carrying `trainHead` (N, TH1: current evidence, the row missing), never `fix-train-head`, `review` or `open-pr` (today's loop answers `commit`, S); with `--after` the answer is the same, since the fingerprint reads the untracked `evidence.md` (`flow-check.mjs:157-171`) |
  | `no-adr` | 2 | the verifier's run: `result=passed`, no `train head` row | `commit` of the change folder before the review round (S), the ordinary flow |

  The hook and the files of each failure path: red and conflict leave `evidence.md` with
  `result=failed`, the `train head` row `fail:` or `conflict:` and `proof/train-head.txt`; the error
  case leaves `evidence.md` with `result=failed`, no `train head` row, the `defect-found` text naming
  the JSON's `error`, and `proof/train-head.txt` holding the JSON. The stop hook refuses a first stop
  without the stage file, as today; `next` reads the row, or its absence, from `evidence.md`.
- **The revised hand-offs, phase 4** (readiness attempts 7 and 8; `CLAUDE.md`: a change that alters
  what an agent writes proves every declared variant and the conducting session's own part by a
  real run). Phase 4 changes the `ship-change` `verify` row (D-7), the loop's `fix-train-head` briefs,
  the `ship-change` `fix-train-head` row (D-7) and `pr-verifier.md` (D-11); the phase 3 runs predate
  them. Run by the conductor (the session that conducts phase 4), after a `commit-and-pr` commit of
  4.1 to 4.6 (no push), so the agents read the committed texts. Four scratch projects from
  `proof/scratch-project.sh` (`/private/tmp/thg-h-red` and `/private/tmp/thg-h-red-ship`, each
  built with case `red`; `/private/tmp/thg-h-conflict`; `/private/tmp/thg-h-no-adr`; no GitHub
  repository), the script unchanged. Every agent run is, from the scratch change's worktree, as a
  background command of the Bash tool, with `TMPDIR=/var/tmp/devkit-suite`:
  `CLAUDE_CONFIG_DIR=/Users/kauesantos/.claude-ultra /Users/kauesantos/.nvm/versions/node/v24.21.0/bin/claude -p "$(cat prompt.txt)" --agent <agent> --plugin-dir <worktree>/plugins/core --plugin-dir <worktree>/plugins/openspec --setting-sources project,local --model sonnet --allowedTools Read,Write,Edit,"Bash(node:*)","Bash(git:*)","Bash(env:*)","Bash(openspec:*)","Bash(ls:*)","Bash(cat:*)","Bash(mkdir:*)","Bash(grep:*)","Bash(date:*)" --output-format stream-json --verbose`
  (no permission bypass; `env` allowed as in the phase 3 verifier runs,
  `proof/verifier-red/command.txt`), after one short probe run of the login
  (`proof/handoff-probe.txt`). The conductor composes each prompt by the rule it proves, as a session
  following that text does. Two compositions: **loop**, the `brief` of
  `node <worktree>/plugins/openspec/hooks/change-loop.mjs next --change scratch-<case> --lang en`
  (plain `next`) followed by the step's `ship-change` row's dispatch sentence with `next.*` filled
  (the `devkit` skill's "append the dispatch sentence"); **ship**, the step's `ship-change` row
  alone, its quoted prompt with `<id>`, `<branch>`, `<skill-dir>` (this worktree's
  `plugins/openspec/skills/ship-change`) and `next.*` filled from
  `node <worktree>/plugins/openspec/hooks/deliver-check.mjs scratch-<case> --json` (what
  `ship-change` runs).

  **Approval.** `tdd-implementer` precondition 1 needs a recorded approval or the caller's explicit
  statement; the scratch change, a `devkit-lite` one, records none. Every implementer prompt ends
  with the conductor's statement, as the conducting session of an approved change gives it:
  `The plan of change scratch-<case> is approved: the conductor built this scratch project and its plan for this proof, and the project records no approval file.`
  The scratch change gets no task for the fix: its pin is a file of the base, not of the change, so
  such a task would not be honest; an implementer that declines the fix as outside the approved
  tasks is one of the two accepted ends below.

  **Implementer check (I)**, the same for `fix-ship`, `fix-red` and `fix-conflict`, on what the
  agent was handed and what it left, never on the quality of its fix: (1) the prompt holds
  `proof/train-head.txt` and `` `train head` row `` (twice in a loop composition, whose brief and
  row both name them) and the approval sentence once; (2) the last
  line of the agent's last message is `Outcome: success` or `Outcome: failure` (its only two
  outcomes); (3) `git rev-parse HEAD` is the value saved before the run (the agent never commits)
  and `git diff -- openspec/changes/scratch-<case>/tasks.md` is empty; (4) the next plain `next`
  (`--change scratch-<case> --lang en`, no `--after`) answers `commit` when `git status --porcelain`
  lists a path outside `openspec/` (`deliver-check.mjs:3195`, before TH2), else `fix-train-head`
  with the same `why` (TH2: the row is still current), and never `review` or `open-pr`.

  | Variant | Project, order | Composition | Agent | Check |
  |---|---|---|---|---|
  | `verify-ship` | `thg-h-red-ship`, 1 | ship (`verify` row), then, by the row's new sentence, `The \`verify\` hand-off's detail names \`trainHead\`: <next.trainHead as JSON>` | `devkit-core:pr-verifier` | the prompt holds that sentence once; `evidence.md` has the `fail:` row in `### Gates` with its `(base, branch)` tail; `deliver-check --json` then answers `fix-train-head`, `why: red` |
  | `fix-ship` | `thg-h-red-ship`, 2 | ship (`fix-train-head` row, its text D-7's) and the approval sentence; no loop brief | `devkit-core:tdd-implementer` | I; and the prompt holds `reads text the join rewrites` and `git merge origin/main`, and not `the evidence is recorded again after you` (the loop brief's end) |
  | `verify-loop-red` | `thg-h-red`, 1 | loop (`verify`); the row's new sentence is not added (the brief holds `trainHead`) | `devkit-core:pr-verifier` | `trainHead` occurs once in the prompt; `evidence.md` has the `fail:` row in `### Gates`; `next` then answers `fix-train-head`, `why: red` |
  | `fix-red` | `thg-h-red`, 2 | loop (`fix-train-head`, the red brief) and the approval sentence | `devkit-core:tdd-implementer` | I; and the prompt holds the red brief of D-7 for `scratch-red` (its `<record>`, the usual cause and `<merge>`) |
  | `verify-loop` | `thg-h-conflict`, 1 | loop (`verify`), as `verify-loop-red` | `devkit-core:pr-verifier` | `trainHead` occurs once in the prompt; `evidence.md` has the `conflict:` row naming `` `shared.txt` `` in `### Gates`; `next` then answers `fix-train-head`, `why: conflict`, `paths: ["shared.txt"]` |
  | `fix-conflict` | `thg-h-conflict`, 2 | loop (`fix-train-head`, the conflict brief) and the approval sentence | `devkit-core:tdd-implementer` | I, with `why: conflict` |
  | `verify-none` | `thg-h-no-adr`, 1 | ship (`verify` row), no `next.trainHead` | `devkit-core:pr-verifier` | `trainHead` does not occur in the prompt; `evidence.md` `result=passed` with no `train head` row; `deliver-check --json` then answers `commit` |

  Saved under `proof/handoff-<variant>/`: `prompt.txt`, `command.txt`, `run.txt` (the agent's tool calls and
  last message), each checker output in order (`deliver-check-<n>.json` or `next-<n>.json`), and the
  agent's `evidence.md` and `proof/train-head.txt` for the verifier, or `head-before.txt`,
  `git status --porcelain` and `git diff` as `diff.txt` for the implementer; `scratch-project.txt`
  once per project. Every case: no `devkit-train-head-` worktree left. A host refusal (a hook
  refusing the implementer's edit, a refused tool) stops the task and goes to the coordinator; a
  precondition the agent reports is its `Outcome: failure`, which check I accepts. The verifier run
  after the gate (Workflow follow-up) cites these folders in `evidence.md`, before review round 2.
- **This change's own row (AC-7)**. The installed plugins hold none of this change, so the
  delivery's `verify` is driven by this worktree's files:
  1. the conducting session asks the loop with this worktree's
     `node <worktree>/plugins/openspec/hooks/change-loop.mjs next --change train-head-gate --lang en`
     (`<worktree>` the absolute path of this change's worktree; `next` takes the change as
     `--change <id>`, and `next <id>` is refused with the usage text and exit 3, as seen while
     planning; after any merge of `main` the loop answers `merge-check` before `verify`, D-7)
     (`CLAUDE.md`: drive the change with the worktree's own `change-loop.mjs` while the installed
     plugin lags). That loop imports this worktree's `deliver-check.mjs`, so its `verify` detail
     carries `trainHead` (the branch adds `docs/adr/train-head-gate.md` and phase 2 declares the
     key), and `trainHead.command` names this worktree's `train-head.mjs` by absolute path. The
     installed guard reads `openspec/config.yaml` unharmed: `parseDevkitBlock` ignores a
     `delivery` key outside its `DELIVERY_KEYS` (`guard.mjs:187`);
  2. the session dispatches the installed `devkit-core:pr-verifier` agent (the one whose
     `evidence.md` the hooks accept) with the brief the loop printed, followed by this addendum,
     the bullet text being copied verbatim from this worktree's `plugins/core/agents/pr-verifier.md`
     at the commit being verified: `This change's own rule for trainHead, which the installed
     pr-verifier does not hold yet (plugins/core/agents/pr-verifier.md of this worktree):` and the
     D-11 bullet. The brief also carries the selective gate rule of `CLAUDE.md`: the own-files run
     and the simulated-head run are two rows, each copying its `selected` lines and its `suite:`
     line;
  3. the verifier runs the step on the change's own simulated head and writes the `train head` row,
     naming the number the join gave `docs/adr/train-head-gate.md` in `numbered`. This row is the
     AC-7 proof; it is in `evidence.md` before the first review round. Every later `next` of the
     delivery (review, pull request, boarding) is also asked of this worktree's loop, so item 1 is
     judged with the row. Once a released devkit-openspec and devkit-core hold this change, the
     addendum is dropped.

### D-16 Review round 1 fixes (phase 4)

The nine confirmed blocking and important findings of `review.md` round 1; the refuted one
(test-coverage F2, `--no-renames`) and every nit stay open. Readiness attempt 7 edited the spec
delta: the Gates and fence reading of D-4 and the CI rule of D-14 (with its exception to the
configuration error) are stated there, with scenarios (`specs/delivery-train/spec.md`). Readiness
attempt 8 found two of those rules wider than their finding and cut them back: D-4's own fence
rules (spec F1 asks only for the Gates table; the checker's `fencedLines` now decides what is
fenced) and the refused value in CI (adr F1 names a declared key; a refused one is now judged as
without the key). What they dropped is a follow-up (`tasks.md`, Workflow follow-up). A changed
delta goes back to the owner's plan approval before task 4.1.

| Finding | Fix | Where |
|---|---|---|
| test-coverage F1 (blocking) | H10 case on the step's own `owner.pid` | D-13 H10 |
| code-quality F2 | T5 case on an unrelated `origin/main` | D-13 T5 |
| test-coverage F3 | H14, a departure whose join cannot run | D-13 H14 |
| architecture F3 | `numberedAt` asks `ownRecords` | D-9 |
| code-quality F1, architecture F1 (blocking) | the `verify` row hands `next.trainHead` | D-7, T14 |
| spec F1 | `trainHeadRow` reads only the Gates sections | D-4, T7, T14 |
| adr F1 | `checkOne` sets train-head rows apart for a change the local checker asks the row of | D-5, D-14, T16 |
| architecture F2 | the red and conflict briefs name the output and the row; red allows a base merge | D-7, T12 |
| readiness attempt 7 | spec scenarios for D-4 and D-14; T7 one case per section rule; the `### Gates` sentence of `pr-verifier.md`; real runs of the revised hand-offs | spec delta, D-4, D-11, T7, T14, D-15 |
| readiness attempt 8 | real-run checks the loop can meet, an approval sentence and a `ship-change`-alone implementer run (B1); CI on a declared, accepted value from the checkout, with a branch-only case (B2); `gatesSection` on `fencedLines`, CRLF and indented headings (B3); the quoted-row scenario (B4); the exact `fix-train-head` row | D-15, D-14, T16, D-4, T7, spec delta, D-7, T12 |

**Each new test, proven by mutation** (a scratch copy of the worktree under `/private/tmp`, never an
edit reverted in the worktree; the named test file is run alone there with the change, red, then
without it, green; output in `proof/mutations-round-1.txt`):

| Test | Mutation | Red because |
|---|---|---|
| H10 `owner.pid` case | delete `writeFileSync(join(scratch, OWNER_FILE), ...)` in `runTrainHead`; then write `process.ppid` in it | `cat` fails or the pid differs: the step answers `failed` |
| T5 unrelated history | drop the `merge-base` term of the first guard of `addedAdrs` | the three-dot diff fails (`no merge base`) and `addedAdrs` throws |
| H14 | `throw e` in place of `throw new TrainError(e.message)` in `build` | `departIn` throws a `JoinError`, not a `TrainError` |
| T7 Gates cases | `gatesSection` returns `text`; then it reads no `fencedLines` (every line a heading or a row); then the level rule fixed to `###` | the other-section case, the fenced case and the `## Gates` case go red in turn |
| T7 section rules, readiness attempts 7 and 8 (one mutation each, in `gatesSection`, run in turn) | a section ends at any heading; a section ends only at a heading of its own level; headings are read before the fence state; `Gates` compared case-sensitively; lines matched with `trimEnd()` only; lines matched with `trimStart()` only | in turn: S1, S2, S3, S4, S5, S6 |
| T7 fence rules, readiness attempt 8 (one mutation each, in the scratch copy's `fencedLines`, run in turn) | its opening pattern without `\s*`; an opening line must be a bare run (`\s*$` after it); a closing run must be exactly as long; only backticks open; any run of the opening character closes; either character closes; an unclosed opening line hides every line after it | in turn: F1, F2, F3, F4, F5, F6 and the phase 1 unclosed-fence case |
| T14 `verify` row case | delete the `next.trainHead` sentence from the row | the row lacks `next.trainHead` |
| T14, readiness attempt 7 | delete D-4's flow sentence; then restore the old CI sentence of D-14; then delete `pr-verifier.md`'s `### Gates` sentence (copies regenerated in the scratch copy) | the flow-page D-4 case, the CI sentence case and the verifier case go red in turn |
| T12 `ship-change` `fix-train-head` row | delete `proof/train-head.txt` from the row; then `` `train head` row ``; then its red half's usual-cause sentence; then its red half's base-merge clause | the row check goes red in turn |
| T16 | drop the `trainHeadApart` term of the filter; then `ciTrainHeadApart` returns true; then its `trainOn` drops the train term; then it drops `isDevkitScript`; then it drops the `command !== null` term (a refused value reaches `trainHeadOf`); then it reads both settings from `git show ${ciSettingsRef(root, process.env).ref}:openspec/config.yaml`, as `ciTrainParts` does | in turn: the declared case exits 0; the no-key, refused and no-record cases exit 1; the no-train case exits 1; the `spec-driven` direct call is true; the refused case does not exit 0; the branch-only case exits 0 |
| T12 | `trainHeadBrief` without `<record>`; then without the usual-cause sentence; then without the red base-merge clause | the expected brief is not included |

The `numberedAt` change is behaviour-free: its proof is H4 (`numbered names only an unnumbered record
whose folder holds exactly one numbered file of its name`) and H5 unchanged and green.

**Map.** `train-head.mjs` now imports `release-merge.mjs`, and `train-head.test.mjs` runs the join
(`release-merge.mjs --merge`) and now `ownRecords`: `plugins/openspec/hooks/train-head.test.mjs` joins
the `files` list of `plugins/openspec/hooks/release-merge.mjs` in `scripts/test-map.json` (not
`direct`). No test is added or moved; `train-head-gate.test.mjs` is already linked to
`deliver-check.mjs`, `change-loop.mjs` and `ship-change/SKILL.md`, and `train-head.test.mjs` to
`train-loop.mjs` and `train-head.mjs`. That key is in no list of `test-suite.test.mjs` (`KEPT_HUB_READERS`,
`HUB_DROPPED` and `HUB_OWN` name the six hubs only; the readers check is by inclusion).

**Tests that pin the rules replaced** (searched by `trainHeadRow`, `tableRows`, `trainHeadBrief`,
`find the test that reads text the join rewrites`, `Verify change`, `judges a change and a train`,
`--ci`, `trainParts`, `numberedAt`, `numbered`, `JoinError`):
- `train-head-gate.test.mjs` T7 "a row with no closing pipe is read": its unclosed-fence case (an
  opening ` ``` ` line with no closing line, then `### Gates` and a pass row) still reads `pass`
  under `fencedLines` and is not edited (readiness attempt 8). T14 "the rows pr-verifier writes ...": bare rows, now wrapped in a
  `### Gates` table. T12: the two brief strings, rewritten to D-7's. Each is edited in the task of its
  fix.
- Hold, not edited: T8 to T11 (their evidence is built by `table()`, headed `### Gates`, and
  `tasksItem` without `trainHeadApart` is unchanged); `delivery-train-after.test.mjs` P11 (`--ci`, no
  `train_head` in any fixture); `deliver-check-cli.test.mjs` `--ci` tests (no train);
  `change-loop-compozy.test.mjs` dispatch-sentence tests (the rows keep their step names);
  `deliver-check-cli.test.mjs` `format: ship-change names every next.step`; H3 and H4;
  `guard.test.mjs` `stage-roles gates: the verify row allows no pull-request comment`, which reads
  the `ship-change` `verify` row that task 4.5 edits (`no PR comment` stays; the new sentence names
  no screenshot and no `a PR comment is allowed`). Searched by `rowOfShip(`, `Verify change`,
  `no PR comment` and `dispatch sentence`: no other test reads the text of the `ship-change`
  `verify` or `fix-train-head` row (the `rowOf('verify')` calls of the `change-loop-*` tests read
  the loop's `ROWS` entry, which phase 4 does not edit), and no other test reads `trainHeadRow`.
- The test-coverage nit F4 suggested pinning "`--ci` judged as without the key"; D-14 replaces that
  rule, and T16 pins the new one.

## Risks / Trade-offs

- [The host's sandbox refuses the worktree under the temporary folder or the main `.git`] → D-15
  (a) runs on the host as the first task of phase 3; the train's departure already makes such worktrees from a session.
- [A signal reaches `node` only, and the suite's workers outlive it] → the command runs in its own
  process group and the handler kills the group (H9 asserts the command's process is gone).
- [`SIGKILL` leaves a worktree] → `sweepHeads` on the next run (H10); a leftover is named in `swept`.
- [Siblings in flight on `train-loop.mjs`, `deliver-check.mjs`, `change-loop.mjs`] → the edits are
  the functions listed in `tasks.md`'s preamble; `rejoinBrief`, `runSuite`, `boardedSet`,
  `departTrain`, `depart`, `context`, `parseArgs` and `pathsDetail` are not touched, `build` keeps
  its signature, and the new `nextStep` row, `describeNext` key and `ROWS` line are blocks of their
  own outside the `boarded` and `rejoin-train` branches that `train-draft-boarding` edits (D-6).
  Order of landing (the coordinator's): `train-ci-citation-allowlist` first, then this change and
  `train-draft-boarding` in whichever order is ready (at the merge of `0fb5c481`:
  `train-draft-boarding` landed first, and this change is the one that merges), the second merging `main` once before its
  final evidence and review; `train-failure-record` last.
- [A failing row stays current after a fix that leaves the evidence current, and `fix-train-head`
  repeats] → D-5 point 2 sets a failing row aside once the branch merged its base; a fix commit
  outside `openspec/` stales the evidence; any other repeat meets the loop's `no-progress` guard
  and today's ceilings (T8, T9, D-15 `next-after-merge-check.json`).
- [A join exit 2 that a merge of the base cannot fix (a release-note error, a manifest edited
  beyond its version)] → `classifyJoin` makes it an `error`, exit 3, never a `conflict` row: no
  `fix-train-head` asks for a merge that cannot help; the verifier reports `defect-found` with the
  join's text (T15, H12, D-15 error case).
- [The installed plugins run the delivery and do not know the row] → D-15, "This change's own row":
  the worktree's loop and the addendum to the verifier's brief.
- [A change with an ADR in flight when this lands, which merges `main` afterwards, meets item 1
  open] → its next `verify` runs the step once; a head that never merges `main` keeps its own config
  and is judged as today (boarding reads the head's config).
- [The simulated-head run costs a selective run plus a join per ADR change] → accepted by ADR
  [train-head-gate] (Consequences); only changes with an ADR pay it.
- [The row passes on a base that moves before the train departs] → accepted: the train runs the
  whole suite on its own head (ADR 0022 decision 5).

## Migration Plan

Opt-in by the key; this repository opts in in phase 2. Rollback: remove the key from
`openspec/config.yaml` (every reader is inert without it); a revert of the change's commits
restores `build()`'s inline join, which `train-head.mjs` reproduces byte for byte.

## Implementation plan

**Per surface.** Hooks (`plugins/openspec/hooks/`): the setting reader (guard), the checker rows
(deliver-check), the hand-off (change-loop, conduct-check), the helper and the step (train-head,
train-loop). Skills: the `ship-change` row. Agents: `pr-verifier.md` and its generated copies.
Repository: config, docs, ADR 0022, the test map. No frontend, no data store, no worker.

**Files.** Create: `plugins/openspec/hooks/train-head.mjs`,
`plugins/openspec/hooks/train-head.test.mjs`, `plugins/openspec/hooks/train-head-gate.test.mjs`,
`openspec/changes/train-head-gate/proof/*`. Modify: `plugins/openspec/hooks/guard.mjs`,
`deliver-check.mjs`, `change-loop.mjs`, `conduct-check.mjs`, `train-loop.mjs`,
`plugins/openspec/skills/ship-change/SKILL.md`, `plugins/openspec/README.md`,
`plugins/core/agents/pr-verifier.md`, `plugins/compozy/kit/templates/agents/pr-verifier/AGENT.md`,
`.compozy/agents/pr-verifier/AGENT.md`, `plugins/openspec/hooks/change-loop-compozy.test.mjs`,
`plugins/openspec/hooks/guard.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`,
`scripts/test-map.json`, `openspec/config.yaml`,
`docs/openspec-flow.md`, `CONTRIBUTING.md`, `docs/adr/0022-reviewed-changes-leave-on-a-delivery-train.md`.
Delete: none. Phase 4 (D-16) modifies again `deliver-check.mjs`, `train-head.mjs`, `change-loop.mjs`,
`ship-change/SKILL.md`, `docs/openspec-flow.md`, `train-head-gate.test.mjs`, `train-head.test.mjs` and
`scripts/test-map.json`, `plugins/core/agents/pr-verifier.md` and its two copies, and adds
`openspec/changes/train-head-gate/proof/mutations-round-1.txt` and `proof/handoff-*`.

**Estimate.** Optimistic 18.5 h, likely 27 h, pessimistic 40 h; phase 4 adds 7 / 10 / 14 h.

| Component | Hours | Type | Risk |
|---|---|---|---|
| Setting reader (D-1) and T1-T3 | 1.5 | Core | LOW |
| `addedAdrs`, `trainHeadOf`, `trainHeadRow` (D-2 to D-4) and T4-T7 | 3 | Core | MEDIUM |
| `tasksItem` (with the set-aside rule), `nextStep` (`gatesOpen`, TH2), `collectState`, `describeNext` (D-5, D-6) and T8-T11 | 4 | Core | MEDIUM |
| Hand-off rows, brief, ship-change row, pinned list (D-7) and T12 | 1.5 | Integration | LOW |
| `joinHead`/`dropHead`/`classifyJoin` and `build()` on them (D-8), H1-H3, T15 | 2.5 | Core | MEDIUM |
| The step, signals, sweep (D-9, D-10), H4-H13 | 5 | Core | HIGH |
| Test map entries and the `test-suite.test.mjs` lists that pin them (D-13) | 0.5 | Testing | LOW |
| Early real-host runs (D-15 a-e) | 3 | Testing | MEDIUM |
| Verifier text and generated copies (D-11), T14 | 1 | Documentation | LOW |
| Config, flow page, README, CONTRIBUTING, ADR 0022, the `ADRs:` pins (D-12), T13 | 2 | Documentation | LOW |
| `proof/scratch-project.sh` and the verifier real runs in four scratch projects (D-15, four cases and the merge follow-on) | 3 | Testing | MEDIUM |
| Round 1: H10, T5, H14 (test-only) and `numberedAt` on `ownRecords` (D-16) | 1.5 | Testing | LOW |
| Round 1: Gates-only reading, T7, T14 (D-4) | 1 | Core | LOW |
| Round 1: CI rows apart, `ciTrainHeadApart`, T16, flow sentence (D-14) | 1.5 | Core | MEDIUM |
| Round 1: the `verify` row, the briefs and the `fix-train-head` row, T12, T14 (D-7) | 1 | Integration | LOW |
| Round 1: mutation proofs and lone runs of the touched test files (D-16) | 1 | Testing | LOW |
| Readiness attempt 7: T7 section-rule cases, the verifier's `### Gates` sentence, their mutations | 1 | Testing | LOW |
| Readiness attempts 7 and 8: real runs of the revised hand-offs, seven agent runs in four scratch projects (D-15) | 3 | Testing | MEDIUM |

**Risks (probability × impact, mitigation).** Host sandbox refuses the worktree: LOW × HIGH, D-15 (a)
at the start of phase 3. Process group not killed on the host: MEDIUM × MEDIUM, H9 and D-15 (d). Merge conflicts
with siblings on shared functions: MEDIUM × MEDIUM, narrow edits and the coordinator's order. The own
simulated head red because a test of this change pins the placeholder: MEDIUM × LOW, D-13's two-form
patterns; that is the step working. The selective run on the simulated head selects the whole suite
(an own file no map entry covers): LOW × MEDIUM, every new file is mapped in the same task. A
failing row repeats `fix-train-head`: LOW × MEDIUM, D-5 point 2 and T8/T9. A join refusal sent to
the implementer as a conflict: LOW × MEDIUM, `classifyJoin`, T15 and H12. The installed plugins
cannot produce the AC-7 row: HIGH × HIGH if unaddressed, mitigated by D-15's worktree loop and the
verifier's brief addendum. A scratch project that stops before `verify` (a merge setup read from
GitHub, a scratch change that fails `openspec validate --strict` at the loop's `merge-check`):
LOW × HIGH, D-15's `model: trunk` and the script's own validate, both seen while planning. Round 1:
CI refuses a pull request whose gate rests on a `train head` row alone for a change that needs the row:
LOW × LOW, the verifier writes the change's own gate row beside it (D-11), and T16 names the refusal.
`train-head.mjs` importing `release-merge.mjs` loads its module graph in the step: LOW × LOW,
`conduct-check.mjs` already imports it, it runs `main` only as the entry script
(`release-merge.mjs:799`), and H4 to H14 run the step. A sibling edit of `deliver-check.mjs`'s
`guard.mjs` import line conflicts with D-14's added name: LOW × LOW, a one-line merge keeping both.
A hand-off real run refused by the host (a plugin hook refusing the implementer's edit in the
scratch project, an expired login): LOW × MEDIUM, the login probe first, and a refusal stops task
4.7 for the coordinator before the gate. An implementer run that declines the fix: LOW × LOW, check I
accepts either outcome and checks the loop's answer to what it left (D-15).

**Assumptions.** `release-merge.mjs --merge` numbers a noted change's ADR and rewrites its citations
in a detached worktree as on a train branch (its header, lines 1-8; ADR 0040 decision 1; seen in
D-15's scratch project, where it skipped the test file). `git
worktree add --detach` at `origin/<base>` from a linked worktree registers in the common git dir,
as `boardedSet` does (train-loop.mjs 295). `node scripts/test-suite.mjs --own-files` computes its own
files off `origin/<base>` in any worktree of the repository (`deliver-check.mjs#branchOwnPaths`).
Node's `spawn` with `detached: true` makes a process group on macOS and Linux. `release-merge.mjs`
exits 2 in exactly the shapes D-8's `classifyJoin` lists (`release-merge.mjs` at this commit; a
new shape the sibling changes add is an `error` unless it names paths with no `error`; train 41 added none). The
installed devkit-openspec ignores the new `delivery` key (`guard.mjs:187`), so declaring it in phase
2 does not change what the installed hooks do in this worktree.

**Dependencies.** ADR 0041 (`git-seam-tests`, archived): `spawnGit` and `realGit`. ADR 0034, 0040:
the join. `train-ci-citation-allowlist` on `main` before this change's pull request boards
(requirements, Evidence plan notes). Met: train 41 brought it (`ed2bbf2a`).

## Open Questions

None.
