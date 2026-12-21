<!-- devkit-stage tasks result=passed attempt=1 commit=ab050d903c47bd2a6409105b99054d09c0f569fc -->
# Tasks

<!-- A real-run task that forces a stage agent to fail appends a second top-level `context:` key to the scratch project's openspec/config.yaml, armed only on an agent stage, with the original saved outside the repository and restored after the case; a chmod or chflags block does not work, because the agent undoes it (recipe: devkit's CONTRIBUTING.md). -->

Change: `deliver-check-train-head-sha` · Date: 2026-12-21 · Owner: the project owner · PRD / tech spec:
n/a (sources: [requirements.md](requirements.md), [proposal.md](proposal.md),
[specs/delivery-train/spec.md](specs/delivery-train/spec.md), [release.md](release.md),
[decisions.md](decisions.md), ADR [deliver-check-train-head-sha]). Script:
`devkit-lite` (no `design.md`: the how is below, H-1 to H-12). Plan base: `ab050d90` on `main`
`c634d7a0` (train 155), which is also the local `origin/main`.

After the owner's plan approval, the plan files are not edited except for ticks. The plan files are
`proposal.md`, `specs/delivery-train/spec.md`, `tasks.md`, `release.md` and `.openspec.yaml`. Each
task's box is ticked in this `tasks.md` when the task is done, and the loop reads the ticks here. A
tick does not make the approval stale; any other edit of a plan file does (ADR 0052 decision 3).
Result notes go to `evidence.md` and `proof/`, never into this file. When a merge of the base
supersedes a statement of this plan (a moved file, a renamed helper), the same commit edits
`proposal.md` and this file (`CLAUDE.md`), which then needs the approval again.

Work only in this change's worktree, on its branch. Outside `openspec/changes/deliver-check-train-head-sha/`
the files edited are exactly these seven:

- `plugins/openspec/hooks/deliver-check.mjs` (H-1, H-2, H-3, H-6, H-7);
- `plugins/openspec/hooks/train-loop.mjs` (H-8);
- `plugins/openspec/hooks/delivery-train-fixtures.mjs` (H-9);
- `plugins/openspec/hooks/train-head-gate.test.mjs` (H-5, T-13 of H-11);
- `plugins/openspec/hooks/deliver-check-archive-summary.test.mjs` (T-9 of H-11);
- `plugins/openspec/hooks/delivery-train-archives.test.mjs` (T-10 to T-12 of H-11);
- `docs/openspec-flow.md` (H-4, H-10).

Besides these seven, the diff holds one more file outside the change folder: the decision record
`docs/adr/deliver-check-train-head-sha.md`, cited `ADR [deliver-check-train-head-sha]`, status
proposed, unnumbered. It amends ADR 0046 decision 5 (a `pass` row also goes stale when the branch sha
it records is stale by the evidence's own staleness rules), answering adr-reviewer F1 of review round
1. The record is the adr-author's, drafted after review round 1 and listed in
[decisions.md](decisions.md); no task edits it. Its acceptance is the owner's own words, given in the
loop's accept-decisions step; the coordinator's approval of the draft is not that acceptance. A path
under `docs/` that no map key covers selects no test (`selectTests` rule S6), so the record adds no
test to the gates' selection and needs no `scripts/test-map.json` entry.

No test file or script is added or moved, so `scripts/test-map.json` is not edited (H-11). No task
bumps a version, edits a `CHANGELOG.md` line or a CI pin, or writes or numbers an ADR: `release.md`
carries the release (`devkit-openspec: patch`). Each edit below is named by its file and its
function, constant, key or test name, never by a line number.

Who does what:

- The implementer (devkit-core:tdd-implementer) writes every edit and runs the named runs of its
  phase (tasks 1.3, 1.6, 2.2, 2.5). It runs a test file only through `scripts/test-suite.mjs`, never
  with a bare `node --test`, and never runs a gate or the whole suite.
- The conducting session runs each gate (1.8, 2.9) and makes the commit of task 2.8; those tasks
  start with `Conductor:` or `Gate:`.

Test runs:

- Every run goes through `scripts/test-suite.mjs` on the fake git (no `DEVKIT_SUITE_GIT`), as a
  background command of the tool, never with a shell `&`, and never while another suite runs on the
  machine (`/var/tmp/devkit-suite/whole-suite.lock`). On this machine every run takes the prefix
  `env TMPDIR=/var/tmp` and the flag `--concurrency=3` after the script name. A gate's
  `evidence.md` row copies the gate's literal command in its command column, and names the prefix
  and the flag in its result column.
- A named run selects the new tests with `--test-name-pattern="^deliver-check-train-head-sha AC-"`
  followed by its files.

Proof files go under `openspec/changes/deliver-check-train-head-sha/proof/`. Each one keeps:

- the command;
- `git rev-parse HEAD`;
- the 1-minute load (`cut -d' ' -f1 /proc/loadavg` on Linux, the first number of
  `sysctl -n vm.loadavg` on macOS);
- the extracted lines only: the `selected` lines, the line that starts with `suite:`, each failing
  test's name with its assertion line, and the exit line (`# exit <n>`).

No raw log goes there. Before any commit,
`grep -rn "/home/\|/Users/" openspec/changes/deliver-check-train-head-sha/proof/` prints nothing.
Scratch output lives in the session's scratchpad, never in the tree. Every task ends with
`git status --short`.

## The how

Each rule below is written in words, never as a code block, because the implementer writes the
code. A test name below is the literal name; each test carries an `Invariant:`, `Layer:` and
`Suite:` comment line above it, as the files' neighbouring tests do.

**H-1 `trainHeadPasses(text, command)`** (`plugins/openspec/hooks/deliver-check.mjs`, exported, next to
`trainHeadRow`). It is pure. It reads the same rows `trainHeadRow` reads: the train head rows of the
Gates sections of `text` whose cells name `` `command` ``. For each row whose last cell starts `pass`
(any case), in file order, it gives `{ baseSha, branchHead }` read by `RAN_ON` from that cell, or
`null` when the cell holds no such tail. With no passing row it gives `[]`. The filter that both
readers share moves into one internal function, `trainHeadResults(text, command)`, which gives the
last cells of the matching rows in file order. `trainHeadRow` reads its rows through it and returns
exactly what it returns today: `{ row: 'pass' }` with no other key, and the same red, conflict and
missing shapes. An unclosed fence, a row outside Gates and an escaped pipe are read as
`trainHeadRow` reads them, since the filter is the same.

**H-2 `judgedTrainHead(root, id, text, trainHead, facts, rules)`** (same file). `rules` is the
`{ own, release }` pair that `tasksItem` passes to `staleness` for the evidence (H-3). Before its two
rules for failing rows, it takes `passes = trainHeadPasses(text, command)`. It sets the row aside
when three conditions hold:

- (c1) `passes` is not empty;
- (c2) every entry of `passes` is not `null`;
- (c3) for every entry, `staleness(root, { sha: entry.branchHead, uncommitted: false }, facts, rules)`
  gives a reason, not `null`.

It then returns `{ command, row: 'missing', paths: [], base, adrs, setAside: 'stale-head', stale }`,
where `stale` is the reason of the last entry in file order. When any condition fails, it judges as
today: the failing-row rules `mergedSince` and `openspecOnlySince` as they are, then the row
`trainHeadRow` reads. With a passing row the failing rows are ignored, as today. The reasons are
`staleness`'s own words, for example `abc1234 is behind def5678, which touches src/a.txt`,
`deadbee does not resolve to a commit` and `abc1234 is not an ancestor of HEAD`.

ADR 0046 decision 5, its scope sentence: "The row goes stale exactly when the change's evidence does
by today's rules (a new product commit; a merge of the base that changes the change's own text, ADR
0038)." This change applies that rule to the commit the row recorded. That is the side of the
decision this change takes: no rule of the decision is dropped, and none is added beyond the row's
own sha (proposal.md, "Reading of the requirements"). ADR [deliver-check-train-head-sha] records that
reading as an amendment of the decision's last sentence ("a `pass` row stays current while the
evidence does").

**H-3 `tasksItem`** (same file). The `{ own: ownFiles(root, id, facts), release: releaseEditOf(root,
id, facts) }` pair is computed once, only when `evidence.md` exists. It is given both to the existing
`staleness` call of the evidence and to `judgedTrainHead`. With no `evidence.md` there is no row, so
`judgedTrainHead` never needs the pair. Item 1's reason for a row with `setAside: 'stale-head'` is today's reason (`no passing simulated
train head row in evidence.md for` and the command in backticks) followed by a space
and `(the passing row is stale: <stale>)`. Every other reason, and every other `details` shape, is unchanged. `nextStep` is not
edited: its `verify` rule already fires on `simulated?.row === 'missing'`.

**H-4 The flow page, the stale row** (`docs/openspec-flow.md`, paragraph "The row is one of the
`### Gates` table of `evidence.md`" of section "The delivery train"). The sentence S-A goes right
after the sentence "It goes stale with the rest of the evidence, and the base moving alone asks for
no new run.". Every other sentence of the paragraph is kept, and above all the one that
`train-head-gate T14 the flow page's delivery train section states the simulated train head` pins
("a `fail` or `conflict` row is set aside once the branch has merged the base commit the run was
joined onto"). S-A, as one line in the paragraph:

> A `pass` row that ends `(base <sha>, branch <sha>)` is set aside as well when its branch sha is stale by the rule that judges the evidence's own `Commit:` line (a later commit outside `openspec/`, a merge of the base that changed the change's own lines, a sha that does not resolve or is not an ancestor of the head) and no other `pass` row is current or records no commits: item 1 then says `the passing row is stale` with the reason, and `verify` runs the step again. A `pass` row that records no commits is read as before.

**H-5 The tests of phase 1** (`plugins/openspec/hooks/train-head-gate.test.mjs`, a new block right
after the test `train-head-gate T11 a base merge that changes the own lines of the change stales the
passing row`). They use the file's own `proven()`, `adding`, `prove`, `row`, `ran`, `GATE_ROW`,
`ownReviews`, `commitAll`, `found`, `NO_ROW`, `ASKED`, `ITEM`, `unproposed`, `boarding`, `draft`,
`git` and `put`. One new helper, `reproved(p, ...rows)`, records the evidence again at the current
head with `GATE_ROW` and `rows`, puts `ownReviews` of that head and commits both. `F` is `p.sha`, the
head `proven()` recorded its row on, and `F7` is its first 7 characters.

- **T-1** `deliver-check-train-head-sha AC-1 a passing row recorded before a later product commit counts as missing, item 1 names why, and next hands verify carrying the step`.
  - Invariant: a passing row whose recorded branch is behind a commit outside `openspec/` never meets
    item 1, though the evidence is current.
  - Steps: `C = adding(p.root, { 'src/a.txt': 'later\n' })`, then `reproved(p, row('pass: ok ' + ran(F, F)))`.
  - Asserts: item 1 is `open`; `details.evidence` is `current`; the reason is
    `NO_ROW` followed by a space and `(the passing row is stale: <F7> is behind <C7>, which touches src/a.txt)`;
    `details.trainHead` deep-equals `{ ...found('missing'), setAside: 'stale-head', stale }`, `stale`
    being the text `<F7> is behind <C7>, which touches src/a.txt`;
    and `nextStep` gives `verify` with `trainHead` `ASKED`.
  - The same holds with the 7-character shas `ran(F7, F7)`.
- **T-2** `deliver-check-train-head-sha AC-2 a passing row recorded on the head that holds the last product commit stays met, and so it stays after commits under openspec/ only`.
  - Invariant: c3 fails for a current recorded branch.
  - Steps: `C = adding(product)`, then `reproved(p, row('pass: ok ' + ran(F, C)))`.
  - Asserts: evidence `current`, row `pass`, next `open-pr`. The same after
    `adding(p.root, { 'openspec/specs/demo/spec.md': '# demo\n' })`.
- **T-3** `deliver-check-train-head-sha AC-2 a merge of the base that leaves the change's own lines keeps the passing row`.
  - Invariant: ADR 0046 decision 5 with ADR 0038; c3 uses the evidence's own-files rule.
  - Steps: `p.onMain({ 'src/other.txt': 'theirs\n' })`, then a clean
    `git merge -q --no-ff -m 'merge main' main` on `ship/feat`.
  - Asserts: evidence `current`, row `pass`, next `open-pr`.
- **T-4** `deliver-check-train-head-sha AC-2 a passing row with no recorded commits stays met after a product commit`.
  - Invariant: c2 fails, so the row is read as today.
  - Steps: `adding(product)`, then `reproved(p, row('pass: ok'))`.
  - Asserts: item 1 `met` and `details.trainHead` deep-equals `found('pass')`.
- **T-5** `deliver-check-train-head-sha AC-2 a passing row whose recorded branch sha does not resolve, or is not an ancestor of the head, counts as missing`.
  - Invariant: an unusable recorded sha never stands for a run of this branch.
  - Steps, (a): `reproved(p, row('pass: ok ' + ran(F, 'deadbee')))`. Steps, (b): `M` is the
    `origin/main` sha after `p.onMain({ 'src/other.txt': 'theirs\n' })`, not merged, then
    `reproved(p, row('pass: ok ' + ran(F, M)))`.
  - Asserts: (a) gives `setAside: 'stale-head'` with `stale` `deadbee does not resolve to a commit`;
    (b) gives `stale` `<M7> is not an ancestor of HEAD`. Each also gives item 1 `open` with the
    reason of H-3.
- **T-6** `deliver-check-train-head-sha AC-1 AC-2 of several passing rows one current or one without commits meets item 1, all stale gives the last reason, and a failing row beside them is not read`.
  - Invariant: c3 and c2 range over every passing row, and a passing row still hides the failing
    ones.
  - Steps: after `C = adding(product)`, each case is `reproved` with its rows.
  - Asserts, one per case:
    - (a) `ran(F, F)` then `ran(F, C)` gives `found('pass')`;
    - (b) `ran(F, F)` then `pass: ok` gives `found('pass')`;
    - (c) `ran(F, F)` then `ran(F, 'deadbee')` gives `stale-head` with `stale`
      `deadbee does not resolve to a commit`;
    - (d) `row('fail: pin.test.mjs ' + ran(F, C))` then `ran(F, F)` gives `stale-head` with the
      reason of T-1, never `red`.
- **T-7** `deliver-check-train-head-sha AC-1 nextStep hands verify carrying the step for a row set aside as stale, in a change, a boarding and a draft state`.
  - Invariant: a `stale-head` row reaches the `verify` rule through `row === 'missing'`.
  - Asserts: `nextStep(build(ITEM('missing', [], { setAside: 'stale-head', stale: 'x' })))` gives
    `['verify', ASKED]` for `build` `unproposed`, `boarding` and `draft`.
- **T-8** `deliver-check-train-head-sha AC-4 the flow page states that a stale passing row is set aside and that a row with no commits is read as before`.
  - Invariant: the delivery train section of `docs/openspec-flow.md` holds S-A.
  - Asserts: on the section that `train-head-gate T14` slices, a match of
    `` A `pass` row that ends `(base <sha>, branch <sha>)` is set aside as well when its branch sha is stale by the rule that judges the evidence's own `Commit:` line `` and of
    `` A `pass` row that records no commits is read as before. ``

Expected at the base, before H-1 to H-4 (task 1.3): T-1, T-5, T-6 and T-8 fail, and T-2, T-3, T-4 and
T-7 pass, since they pin today's behaviour that the new guard must keep.

**H-6 `archiveIdOfHead(name)`** (`deliver-check.mjs`, exported, right after `isArchiveHead`).

- It gives the `<id>` of `chore/archive-<id>` or of `archive-<id>`, taken whole, as `boardedSet`'s
  regex reads it today: its pattern is `/^(?:chore\/)?archive-(.+)$/`. So `chore/archive-gamma-develop` gives `gamma-develop`, and
  `archive-archive-x` gives `archive-x`.
- It gives `null` for an empty `<id>` (`archive-`, `chore/archive-`) and for every other name,
  `undefined`, `null` and a non-string included (`String(name ?? '')`).
- Its comment names its two readers, `train-loop.mjs#boardedSet` and the test of T-9.
- `archiveHeads`, `isArchiveHead` and `foreignArchiveHead` are not edited.

**H-7 `archiveBaseFacts`** (`deliver-check.mjs`). Its `archiveBranch` becomes `branch`, the
checkout's branch it already receives, when `archiveHeads(id).includes(branch)`. Otherwise it stays
`` `chore/archive-${id}` ``. The call `archivePrFacts(gh, root, id, base, facts)` gets `archiveBranch`
as its sixth argument, so the pull request read is the one of that head. `archiveReleaseFacts`
already takes `archiveBranch`. The comment of `archivePrFacts` names `archive-<id>` beside
`chore/archive-<id>`. `testArchiveFacts` is not edited. The new guard has three conditions:

- (a1) `branch` is `chore/archive-<id>`: as today;
- (a2) `branch` is `archive-<id>`: that branch;
- (a3) any other branch: `chore/archive-<id>`, as today.

**H-8 `boardedSet`** (`plugins/openspec/hooks/train-loop.mjs`). The import from `./deliver-check.mjs`
gains `archiveIdOfHead`. The line that matches `/^chore\/archive-(.+)$/` is replaced: the id is
`archiveIdOfHead(pr.headRefName)`. The pull request is an archive when two conditions hold:

- (b1) that id is not `null`;
- (b2) the head name is not one of the active changes at its head, `activeAt(root, env, pr.headRefOid)`.

Otherwise it goes the way of `changeOfHead`, as today. The `TRAIN_BRANCH` skip before it and every
later line are unchanged. After the edit, `git grep -nF 'chore\/archive' -- plugins/openspec/hooks/train-loop.mjs` prints
nothing; at the base it prints the one line of that regex.

**H-9 `addArchive`** (`plugins/openspec/hooks/delivery-train-fixtures.mjs`). The options gain
`` branch = `chore/archive-${id}` ``, used for the worktree's branch, the push and the pull request's
head. The worktree's own name stays `` `archive-${id}` ``, and the comment above the function names
the option. Every caller that gives no `branch` gets what it gets today.

**H-10 The flow page, the archive heads** (`docs/openspec-flow.md`).

- In the paragraph "**The departure.**", the words "an archive when its head is `chore/archive-<id>`"
  become "an archive when its head is `chore/archive-<id>` or `archive-<id>`, unless that head is
  itself the id of an active change at its head, which keeps that change's pull request". The rest
  of the sentence is kept.
- In the table of the archive rows, row P9's last cell becomes `` `branch: chore/archive-<id>` (the
  checkout's own `archive-<id>` when it is on it), `base`, `create` ``.
- Row P10's condition becomes "the folder is archived, but this is neither `chore/archive-<id>` nor
  `archive-<id>`".
- The greps of task 2.6 show that no test pins the old words.

**H-11 The tests of phase 2.** No new test file, so no map edit: `scripts/test-map.json` already
maps every file this change edits. `files["plugins/openspec/hooks/deliver-check.mjs"]` lists all three
edited test files. `files["plugins/openspec/hooks/train-loop.mjs"]` and
`files["plugins/openspec/hooks/delivery-train-fixtures.mjs"]` list `delivery-train-archives.test.mjs`.
`files["docs/openspec-flow.md"]` lists `train-head-gate.test.mjs`.

- **T-9** (`deliver-check-archive-summary.test.mjs`, right after `field-fixes 4 delivered: isArchiveHead is true for every change's archive head and for nothing else`) `deliver-check-train-head-sha AC-3 archiveIdOfHead reads the id of both archive heads and nothing else, and agrees with isArchiveHead and archiveHeads`.
  - Invariant: one reader of an archive head's id, in agreement with the two helpers beside it.
  - Asserts, the ids: `chore/archive-foo` gives `foo`, `archive-bar` gives `bar`,
    `chore/archive-auto-merge` gives `auto-merge`, `chore/archive-gamma-develop` gives
    `gamma-develop`, and `archive-archive-x` gives `archive-x`.
  - Asserts, the nulls: `ship/foo`, `fix/archive-foo`, `feat/archive`, `archived-foo`, `train/4`, `''`,
    `archive-`, `chore/archive-`, `undefined` and `null`.
  - Asserts, the agreement: for every name of the `field-fixes 4` lists, `archiveIdOfHead(name) !== null`
    equals `isArchiveHead(name)`. For each id of `foo`, `auto-merge` and `archive-x`,
    `archiveHeads(id).map(archiveIdOfHead)` equals `[id, id]`.
- **T-10** (`delivery-train-archives.test.mjs`, right after `delivery-train draft fields: the archive pull request is listed with isDraft and its facts carry it`) `deliver-check-train-head-sha AC-3 an archive pull request from archive-<id> is read by its own head and boarded, as one from chore/archive-<id> is`.
  - Invariant: conditions a1, a2, b1 and b2 (not an active change's id) of H-7 and H-8.
  - Steps, for each `branch` of `chore/archive-gamma` and `archive-gamma`:
    `p = project({ roadmap: roadmapOfIds('gamma') })`, then `{ wt, number } = addArchive(p, 'gamma', { branch })`.
  - Asserts: `deliver.collectState(wt, 'gamma', { env: p.env }).archive.branch` is `branch`, and its
    `nextStep` is `boarded`. `train.boardedSet(p.t.main, { env: depEnv(p), tmp: p.scratch, base: 'main' })`
    gives boarded `[kind, id, number, branch]` equal to `[['archive', 'gamma', number, branch]]`, and
    skipped `[]`. Then `noScratch(p)`.
  - The file's import from `./delivery-train-fixtures.mjs` gains `depEnv` and `noScratch`.
- **T-11** (same place) `deliver-check-train-head-sha AC-3 a change whose id starts with archive- boards from its own branch as a change, never as an archive`.
  - Invariant: condition b2 of H-8, its negative.
  - Steps: `p = project()`, then `c = addChange(p, 'archive-foo')`.
  - Asserts: `p.next('archive-foo').step` is `boarded`, and `boardedSet` gives boarded
    `[kind, id, number]` equal to `[['change', 'archive-foo', c.number]]`, and skipped `[]`.
- **T-12** (same place) `deliver-check-train-head-sha AC-3 an archive checked from any other branch is read on chore/archive-<id> and stops as before`.
  - Invariant: condition a3 of H-7.
  - Steps: the `archive-gamma` archive of T-10, judged with
    `env: { ...p.env, DEVKIT_BRANCH: 'archive-other' }`.
  - Asserts: `archive.branch` is `chore/archive-gamma`, and `nextStep` gives `stop-archive` with a
    reason matching `/not on chore\/archive-gamma/`.
- **T-13** (`train-head-gate.test.mjs`, right after T-8) `deliver-check-train-head-sha AC-4 the flow page states that the train boards an archive from either archive head`.
  - Invariant: `docs/openspec-flow.md` holds H-10.
  - Asserts: the page includes the new words of the departure paragraph and matches
    `/^\| P10 \| the folder is archived, but this is neither `chore\/archive-<id>` nor `archive-<id>` \|/m`.

Expected at the base, before H-6 to H-10 (task 2.2):

- T-9 fails (`archiveIdOfHead` is not a function).
- T-10 fails in its `archive-gamma` case: `archive.branch` is `chore/archive-gamma`, the step is
  `stop-archive` and the boarded set is empty. The scratch run of the proposal saw exactly this.
- T-13 fails.
- T-11 and T-12 pass: they pin the negatives of the new guards.

**H-12 Selection, estimate, risks, assumptions.**

The existing tests that pin the rules this change edits are listed below. They were found by the
field and key names (`trainHeadRow`, `judgedTrainHead`, `setAside`, `trainHead`, `row: 'missing'`,
`archiveHeads`, `isArchiveHead`, `foreignArchiveHead`, `boardedSet`, `TRAIN_BRANCH`, `chore/archive-`)
and through the fixtures that read them (`deliver-check-fixtures.mjs`, `delivery-train-fixtures.mjs`,
`delivery-row-fixtures.mjs`, `test-fixtures.mjs`). Each stays green unchanged.

| Test (file) | Invariant | Layer | Suite |
|---|---|---|---|
| `train-head-gate T7 trainHeadRow ...` (all T7, S1 to S6, F1 to F6) and `train-head-step-nits AC-7 T14 ...` (`train-head-gate.test.mjs`) | `trainHeadRow` reads each row text to the same shape; a pass is `{ row: 'pass' }` alone | `deliver-check.mjs#trainHeadRow` (H-1 keeps it) | train-head-gate |
| `checker-fence-reader AC-1 F3 trainHeadRow ...` (`deliver-check-items.test.mjs`) | no row after an unclosed fence | `trainHeadRow` | deliver-check-items |
| `train-head-gate T8 tasksItem: a missing row ...`, `... never stands for the gate row ...` | a pass row without commits meets item 1; a missing or red one gives `NO_ROW` | `tasksItem`, `judgedTrainHead` (c2 negative) | train-head-gate |
| `train-head-gate T8 ... merged after the run is set aside`, `... read as written ...`; `train-head-step-nits AC-4 T1` to `T3`; `train-head-signal-window-and-own-folder-tests AC-2 T1`, `T2`, `AC-3 T3`, `T4` | the failing-row rules and their `NO_ROW` reason | `judgedTrainHead`, `mergedSince`, `openspecOnlySince` (H-2 keeps them) | train-head-gate |
| `train-head-gate T9 ...` (four tests), `J1`, `J2`, `J5` to `J8` | `nextStep` acts on `row` only | `nextStep` (not edited) | train-head-gate |
| `train-head-gate T10 collectState asks the row ...` | a change that needs the row and has none reads `found('missing')` | `collectState`, `tasksItem` | train-head-gate |
| `train-head-gate T11` (both tests) | a pass row recorded at its head stays current while the base moves alone, and goes stale with a product commit or an own-lines base merge | `tasksItem` with `proven()` (c3 negative) | train-head-gate |
| `train-head-gate T14 the rows pr-verifier writes ...`, `... the flow page's delivery train section ...`, `... ADR 0046 names the set-aside rule ...` | the verifier's rows read as the checker reads them; the page and ADR 0046 keep their pinned words | `trainHeadRow`, the documents | train-head-gate |
| `train-head-gate T16 ...` and `train-head-ci-refused-value ...` | CI asks for no train head row and keeps it apart | `--ci` (not reached by H-2) | train-head-gate |
| `field-fixes 4 delivered: isArchiveHead ...` (`deliver-check-archive-summary.test.mjs`) | `isArchiveHead`'s table | `isArchiveHead` (not edited) | deliver-check-archive-summary |
| `coordinator-loop-fixes AC-17 T119 foreignArchiveHead ...` and the D-20 `isOwnPr` tests (`deliver-check-archive-review-fix.test.mjs`) | a head equal to the change's id is its own branch | `foreignArchiveHead`, `isOwnPr` | deliver-check-archive-review-fix |
| `--ci on an archive branch: ...` (`deliver-check-cli.test.mjs`) | the CI archive check passes on `chore/archive-x` and `archive-x` | `--ci` (not reached by H-7) | deliver-check-cli |
| `P9: a change still active locally, all answered, is "archive" with the branch, base and whether to create it (AC-1)` and `P10: archived in the working tree of another branch is stop-archive archive (AC-7)` (`deliver-check-archive-phase.test.mjs`) | the archive step names `chore/archive-feat`; from `main` the stop names it | `archiveBaseFacts` (a1, a3) | deliver-check-archive-phase |
| `delivery-train AC-4: the boarding order ...`, `delivery-train P9 boarded set: ...` (both) (`delivery-train-depart.test.mjs`) | `chore/archive-gamma` boards as `archive:gamma`; a train head is skipped; the change path and its skipped entry | `boardedSet` (b1 with `chore/`, `TRAIN_BRANCH`, `changeOfHead`) | delivery-train-depart |
| `boarded-pr-body-ac-ids T1`, `boarded-pr-body-ids-nits T1`, `T2` (`delivery-train-next.test.mjs`) | the skipped reasons; an archive with an incomplete body boards | `boardedSet`, `collectState` | delivery-train-next |
| `delivery-train depart fixture: ...`, `delivery-train draft fields: ...` (`delivery-train-archives.test.mjs`) | `addArchive` without `branch` boards, and its list names `chore/archive-gamma` | `addArchive` (H-9 keeps the default) | delivery-train-archives |
| the `train-head.test.mjs` test that calls `train.boardedSet` | the train head step reads the boarded set | `boardedSet` | train-head |

Selection, measured on the base with `selectTests`, `suiteFiles` and `sharedUses` of
`scripts/test-suite.mjs`. The change folder is among the own files. Each name below is under
`plugins/openspec/hooks/` and ends `.test.mjs`, except the three with a path.

- Phase 1 gate (`--own-files --direct`; own files `deliver-check.mjs`, `train-head-gate.test.mjs`,
  `docs/openspec-flow.md`): 28 files. They are `plugins/core/skills/review-change/scripts/review-round`,
  `deliver-check-archive-phase`, `deliver-check-archive-review-fix`, `deliver-check-archive-summary`,
  `deliver-check-cli`, `deliver-check-items`, `deliver-check-merge-mode`, `deliver-check-own-files`,
  `deliver-check-records`, `deliver-check-update-step`, `delivery-models-archive`,
  `delivery-models-rows`, `delivery-models-support`, `git-seam`, `guard`, `refused-commit`,
  `release-note`, `release-tags`, `removed-reader-prose`, `roadmap-loop-sessions`,
  `roadmap-named-readers`, `specs-strict`, `status-line`, `test-map-documents`, `test-suite`,
  `test-tmp`, `train-head-gate` and `unnumbered-adr-citations`.
- Evidence gate (`--own-files`; the seven files of the preamble, and the decision record, which adds
  none by rule S6): 75 files. They are
  `plugins/core/skills/review-change/scripts/review-round`, `change-loop-compozy-record`,
  `change-loop-compozy-triage`, `change-loop-compozy`, `change-loop-declared-ends`,
  `change-loop-declared-rounds`, `change-loop-guard-modes`, `change-loop-next`, `change-loop-open`,
  `change-loop-post-merge`, `change-loop-release-note`, `change-loop-remote-jira`,
  `change-loop-remote-state-budget`, `change-loop-remote-state-locate`, `change-loop-remote-worker`,
  `change-state-stages`, `deliver-check-archive-phase`, `deliver-check-archive-review-fix`,
  `deliver-check-archive-summary`, `deliver-check-cli`, `deliver-check-items`,
  `deliver-check-merge-mode`, `deliver-check-own-files`, `deliver-check-records`,
  `deliver-check-update-step`, `delivery-models-archive`, `delivery-models-rows`,
  `delivery-models-support`, `delivery-row-release`, `delivery-row`, `delivery-train-after-citations`,
  `delivery-train-after-real-run`, `delivery-train-after`, `delivery-train-archives`,
  `delivery-train-boarding`, `delivery-train-depart-failures`, `delivery-train-depart`,
  `delivery-train-next`, `flow-check`, `git-seam`, `guard-pr-merge`, `guard`, `merge-setup`,
  `project-loop-documents`, `project-loop-next`, `project-loop-rounds`, `project-loop-start`,
  `refused-commit`, `release-merge`, `release-note`, `release-tags`, `removed-reader-prose`,
  `roadmap-loop-conductor`, `roadmap-loop-followups`, `roadmap-loop-sessions`,
  `roadmap-loop-upfront-board`, `roadmap-loop-upfront-check`, `roadmap-loop`,
  `roadmap-named-readers`, `roadmap-named`, `specs-strict`, `stage-models-retry`,
  `stage-models-roadmap`, `stage-models-spend`, `stage-models-table`, `status-line`,
  `test-map-documents`, `test-suite`, `test-tmp`, `train-head-gate`, `train-head`,
  `unnumbered-adr-citations`, `version-pin`, `plugins/openspec/skills/devkit/scripts/changes-under-way`
  and `plugins/openspec/skills/devkit/scripts/setup-block`.
- For comparison, the direct tier over the same seven files selects 39. No gate runs that tier
  after phase 1.

`docs/openspec-flow.md` states both rules (H-4, H-10). `CONTRIBUTING.md` asks a change on
`plugins/openspec` with a release note for no version bump and no `CHANGELOG.md` line: the delivery
writes them from `release.md`. Since review round 1 this change adds a decision record, so its own
delivery needs a current simulated train head row (ADR 0046 decision 1, `devkit.delivery.train_head`
`node scripts/test-suite.mjs --own-files`): the loop's `next` hands `verify` with the step (row TH1 of
`docs/openspec-flow.md`), and the row is the pr-verifier's.

Estimate: optimistic 3 h, likely 5 h, pessimistic 8 h. About 2 h of the likely figure is runs: two
named runs per phase, the 28-file gate and the 75-file gate.

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| H-1 to H-3, the stale row (1.4) | 0.8 | Core | MEDIUM |
| H-5 tests T-1 to T-8 and their red and green runs (1.2, 1.3, 1.6) | 1.2 | Testing | MEDIUM |
| H-4 and H-10, the flow page (1.5, 2.4) | 0.3 | Documentation | LOW |
| H-6 to H-9, the archive heads (2.3) | 0.6 | Core | LOW |
| H-11 tests T-9 to T-13 and their red and green runs (2.1, 2.2, 2.5) | 0.9 | Testing | MEDIUM |
| greps, scope, commit (1.7, 2.6, 2.7, 2.8) | 0.4 | Testing | LOW |
| gates (1.8, 2.9) | 0.8 | Testing | LOW |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| `staleness` judges the clean base merge of T-3 stale in the fixture, against ADR 0038 | LOW × MEDIUM | T-3 fails red in 1.6. The conducting session reports it to the coordinator before going on, with the reason `staleness` gave; the plan is not widened silently |
| A passing row of a running change becomes missing after the release step's own commits (version bump, numbering) | LOW × MEDIUM | `staleness` takes the same `release` exemption the evidence takes (H-3), so a commit the evidence does not count is not counted against the row either |
| The fake git answers the history walk of `staleness` on a recorded 7-character sha differently from real git | LOW × LOW | T-1 asserts the 7-character case, and the train runs the whole suite on real git at the merge |
| A change whose id is `archive-<x>` is turned into an archive by H-8 | LOW × HIGH | condition b2, pinned by T-11 |
| A base merge moves or renames `judgedTrainHead`, `archiveBaseFacts` or `boardedSet` | LOW × MEDIUM | each edit here is placed by its function name; the merge commit edits `proposal.md` and this file (`CLAUDE.md`) |
| The machine is loaded, or a train's whole suite runs | MEDIUM × LOW | the run rules of the preamble, with the load in each proof file |

Assumptions:

- A passing row's `(base <sha>, branch <sha>)` is the one `proof/train-head.txt` records as
  `baseSha` and `branchHead`, copied by the verifier (requirements.md, assumption 1; the rows
  `train-head-gate T14 the rows pr-verifier writes ...` reads).
- `staleness` is the rule the evidence's own `Commit:` line is judged by (`tasksItem`, ADR 0038).
- The suite runs on the fake git by default (ADR 0041).
- The archive step creates `chore/archive-<id>` (ADR 0003; `docs/openspec-flow.md` row P9).

Dependency: `suite-lock-in-runner`, archived on the base.

### Test table

| AC | Variant | Proof |
|---|---|---|
| AC-1 | a passing row recorded before a later product commit, the evidence current | T-1 (full and 7-character shas) |
| AC-1 | item 1 names why | T-1, T-5 (the reason of H-3) |
| AC-1 | `next` hands `verify` carrying the step | T-1 (through `collectState`), T-7 (change, boarding, draft) |
| AC-1 | a failing row beside a stale passing row is not read | T-6 (d) |
| AC-2 | the recorded sha holds the last product commit | T-2 |
| AC-2 | only `openspec/` changed since | T-2 |
| AC-2 | a base merge that leaves the change's own lines | T-3 |
| AC-2 | no recorded shas | T-4, T-6 (b) |
| AC-2 | an unresolvable sha is refused | T-5 (a) |
| AC-2 | a sha that is not an ancestor of the head is refused | T-5 (b) |
| AC-2 | one current row among stale ones | T-6 (a) |
| AC-3 | `archive-<id>` boards | T-10 (`archive-gamma` case) |
| AC-3 | `chore/archive-<id>` still boards | T-10 (`chore/archive-gamma` case), `delivery-train AC-4` |
| AC-3 | one shared helper | T-9 and the grep of task 2.6 (b) |
| AC-3 | a change named `archive-<x>` stays a change | T-11 |
| AC-3 | another branch stops as before | T-12, `P10: archived in the working tree of another branch ...` |
| AC-4 | the stale-row rule on the flow page | T-8 |
| AC-4 | the archive-head rule on the flow page | T-13 |

T-1, T-5, T-6 and T-10 assert each of their cases with its own message, so each serves the variants
its rows name.

## 1. A stale passing train head row counts as missing (phase 1)

- [x] 1.1 Before any edit, `git grep -nE "trainHeadPasses|trainHeadResults|archiveIdOfHead|stale-head|deliver-check-train-head-sha AC-" -- plugins scripts docs` prints nothing, so the new names are free. Check: the grep exits 1 with no output.
- [x] 1.2 In `plugins/openspec/hooks/train-head-gate.test.mjs`, write `reproved` and T-1 to T-8 (H-5), each with its `Invariant:`, `Layer:` and `Suite:` lines (AC-1, AC-2, AC-4). Check: `node --check plugins/openspec/hooks/train-head-gate.test.mjs` exits 0, and `git diff --name-only origin/main -- . ':!openspec'` names only that file.
- [x] 1.3 The red half on the base code: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^deliver-check-train-head-sha AC-" plugins/openspec/hooks/train-head-gate.test.mjs`, saved as `proof/red-phase1.txt` (AC-1, AC-2, AC-4). Its `evidence.md` row reads "pass: red on the base as the plan expects", with the measured numbers. This step expects a failing run; it is no gate. Check: T-1, T-5, T-6 and T-8 fail, each on the assertion H-5 names, and T-2, T-3, T-4 and T-7 pass.
- [x] 1.4 In `plugins/openspec/hooks/deliver-check.mjs`, write `trainHeadResults` and `trainHeadPasses` (H-1), the stale rule of `judgedTrainHead` (H-2) and the `tasksItem` edits (H-3) (AC-1, AC-2). Check: `node --check plugins/openspec/hooks/deliver-check.mjs` exits 0, and `git grep -n "setAside: 'stale-head'" -- plugins/openspec/hooks/deliver-check.mjs` prints one line.
- [x] 1.5 In `docs/openspec-flow.md`, add S-A as H-4 places it (AC-4). Check: `git diff --numstat origin/main -- docs/openspec-flow.md` prints `1	1	docs/openspec-flow.md`, since S-A joins an existing line, and `python3 scripts/check.py` prints `all checks passed`.
- [x] 1.6 The green half, saved as `proof/green-phase1.txt` (AC-1, AC-2, AC-4): the command of 1.3, then `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/train-head-gate.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs`. The second run takes the two whole files, so the T7, T8, T9, T11, T14 and F3 pins of H-12 run beside the new tests. Check: both runs show `# exit 0`.
- [x] 1.7 The greps of the project's Existing tests rule, saved with their commands as `proof/greps-phase1.txt` (AC-1, AC-2). (a) `git grep -lE "trainHeadRow|judgedTrainHead|setAside|trainHead\b" -- '*.test.mjs' '*-fixtures.mjs'` names exactly `deliver-check-items.test.mjs`, `delivery-train-after-citations.test.mjs` (a local `trainHead` that holds a train's sha, not the field) and `train-head-gate.test.mjs`; the last holds this change's own new tests. (b) `git grep -n "no passing simulated train head row" -- '*.test.mjs' '*.md' ':!openspec/changes'` names only the `NO_ROW` constant of `train-head-gate.test.mjs`. Every test that deep-equals a `details.trainHead` builds it from `found()`, so no field list elsewhere pins the shape. Check: the results are as stated.
- [x] 1.8 Gate: `node scripts/test-suite.mjs --own-files --direct` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1, AC-2, AC-4). The conducting session runs it, with the prefix and the flag of the preamble. Each part is its own `pass` row in `evidence.md`. The first part's `tier:` line, its 28 `selected` lines (H-12), its `suite:` line and its exit line are saved as `proof/gate-phase1.txt`.

## 2. The train sees archive pull requests from archive-<id> (phase 2)

- [x] 2.1 Write `addArchive`'s `branch` option (H-9); T-9 in `deliver-check-archive-summary.test.mjs`; T-10, T-11 and T-12 in `delivery-train-archives.test.mjs`, with the import of `depEnv` and `noScratch`; and T-13 in `train-head-gate.test.mjs` (H-11) (AC-3, AC-4). Check: `node --check` exits 0 on each of the four files, and `git diff --name-only origin/main -- . ':!openspec'` names exactly six paths: the three of phase 1, `delivery-train-fixtures.mjs`, `deliver-check-archive-summary.test.mjs` and `delivery-train-archives.test.mjs`.
- [x] 2.2 The red half on the phase-1 code: `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 --test-name-pattern="^deliver-check-train-head-sha AC-" plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/train-head-gate.test.mjs`, saved as `proof/red-phase2.txt` (AC-3, AC-4). Its row text is that of 1.3. This step expects a failing run; it is no gate. Check: T-9, T-10 (its `archive-gamma` case, with `chore/archive-gamma` in its message) and T-13 fail. T-11, T-12 and T-1 to T-8 pass.
- [x] 2.3 Write `archiveIdOfHead` (H-6) and the `archiveBaseFacts` edit (H-7) in `deliver-check.mjs`, and the `boardedSet` edit (H-8) in `train-loop.mjs` (AC-3). Check: `node --check` exits 0 on both files, and `git grep -nF 'chore\/archive' -- plugins/openspec/hooks/train-loop.mjs` prints nothing.
- [x] 2.4 In `docs/openspec-flow.md`, make the three edits of H-10 (AC-4). Check: `git diff --numstat origin/main -- docs/openspec-flow.md` prints `4	4	docs/openspec-flow.md`: the line of S-A, the departure paragraph, row P9 and row P10. Also `python3 scripts/check.py` prints `all checks passed`.
- [x] 2.5 The green half, saved as `proof/green-phase2.txt` (AC-3, AC-4): the command of 2.2, then `env TMPDIR=/var/tmp node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-archive-summary.test.mjs plugins/openspec/hooks/delivery-train-archives.test.mjs plugins/openspec/hooks/delivery-train-depart.test.mjs plugins/openspec/hooks/deliver-check-archive-phase.test.mjs`. The second run takes the whole files, so the `field-fixes 4`, `depart fixture`, `draft fields`, `delivery-train AC-4`, `P9 boarded set` and `P10` pins of H-12 run beside the new tests. Check: both runs show `# exit 0`.
- [x] 2.6 The greps, saved with their commands as `proof/greps-phase2.txt` (AC-3, AC-4). (a) `git grep -nE "an archive when its head is|but this is not .chore/archive-<id>." -- '*.test.mjs' '*.py'` names only T-13, this change's own test. (b) `git grep -nE "archive-\(\.\+\)" -- plugins/openspec/hooks/train-loop.mjs plugins/openspec/hooks/deliver-check.mjs` names only `archiveIdOfHead`'s own pattern in `deliver-check.mjs`, so the id has one reader. (c) `git grep -lE "archiveHeads|isArchiveHead|foreignArchiveHead|archiveIdOfHead|boardedSet" -- '*.test.mjs' '*-fixtures.mjs'` names exactly `deliver-check-archive-review-fix.test.mjs`, `deliver-check-archive-summary.test.mjs`, `delivery-train-archives.test.mjs`, `delivery-train-depart.test.mjs`, `delivery-train-next.test.mjs` and `train-head.test.mjs`. Of these, the third holds only this change's T-10 and T-11, and the second holds T-9 beside its older tests. Check: the three results are as stated.
- [x] 2.7 The scope: `git diff --name-only origin/main` and `git status --short`, saved as `proof/scope.txt`. Check: outside `openspec/changes/deliver-check-train-head-sha/`, the paths are exactly the seven of the preamble, and since review round 1 the decision record the preamble names, and `scripts/test-map.json` is not among them.
- [x] 2.8 Conductor: commit the seven files and the change folder with a conventional message (`fix(openspec): ...`), after the home-path grep of the preamble prints nothing. When `origin/main` has moved past `c634d7a0` in the loop's own fetch, merge it first, right before the gate of 2.9. A merge that moves a file or a function this plan names gets `proposal.md` and this file edited in the same commit. Check: `git status --short` prints nothing outside `proof/`, and `git log -1 --name-only` names `plugins/openspec/hooks/train-loop.mjs`.
- [x] 2.9 Gate: `node scripts/test-suite.mjs --own-files` green, then its second part as its own literal command line, `python3 scripts/check.py`, which prints `all checks passed` (AC-1, AC-2, AC-3, AC-4). This is the evidence gate, run by the conducting session with the prefix and the flag of the preamble. Each part is its own `pass` row in `evidence.md`. The first part's 75 `selected` lines (H-12), its `suite:` line and its exit line are saved as `proof/gate-evidence.txt`. That file is made again after every base merge that stales the evidence.

## Workflow follow-up

- The owner approves the plan (`approval.md`, ADR 0052) before the implementer starts. At that
  approval the owner also confirms the reading of proposal.md: a merge of the base that leaves the
  change's own lines keeps a passing row (ADR 0046 decision 5).
- The decision record `docs/adr/deliver-check-train-head-sha.md` (status proposed, drafted after
  review round 1, listed in [decisions.md](decisions.md)) is accepted or refused in the owner's own
  words, in the loop's accept-decisions step; the coordinator's approval of the draft is not the
  owner's acceptance. The train numbers the record at the join (ADR 0034); no task numbers it.
- Because the branch adds that record, the delivery needs a current `train head` row (ADR 0046
  decision 1, as amended by ADR [deliver-check-train-head-sha]): the loop's `verify` runs the step,
  and the pr-verifier writes the row with the evidence recorded again after the record's commit.
- The pr-verifier writes `evidence.md` from the proof files and the test table above. Each gate part
  is its own `pass` row, and each red run's row reads as its task says.
- The pull request body lists AC-1 to AC-4 with their proof, and names the edit beyond the request
  (`archiveBaseFacts`, H-7). `release.md` (`devkit-openspec: patch`) is read by the delivery: no
  version, no `CHANGELOG.md` entry and no ADR number.
- No whole suite and no real-git run in this change: the train runs the whole suite on real git at
  the merge.
- The archive, after the merge (it cannot be a tracked task: item 1 needs every task ticked before
  the pull request):
  - the archive commit ticks the line `deliver-check-train-head-sha` of
    `openspec/roadmaps/coordinator.md`;
  - `retro.md` notes defect 2, which had no roadmap line: `archive-<id>` heads were invisible to the
    train (PR 715 reopened as PR 716). The note says this change delivered the fix (`boardedSet`
    through `archiveIdOfHead`, and `archiveBaseFacts` on an `archive-<id>` head).
