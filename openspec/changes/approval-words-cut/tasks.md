<!-- devkit-stage tasks result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Tasks

Change: `approval-words-cut` · Date: 2026-12-13 · Owner: the coordinator, as the owner's delegate · PRD / tech spec:
n/a ([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md), the deltas under
[specs/](specs/)). Plan base: the branch at `6f1de1bb` on `main` `9e941496` (train 136). Script: `devkit-lite` (no
`design.md`: the how is below, H-1 to H-4). One phase per roadmap line (phases 1 to 4), then the validation phase 5,
which holds the one selective gate, as `docs/conventions.md` asks of a devkit-lite plan; phases 1 to 4 end with the
runs of their own test files, which are tasks, not gates.

Work only in this change's worktree, on its branch. The implementer makes no design choice: every edit is fixed below.
No task bumps a version, edits a `CHANGELOG.md` line or a CI pin, or numbers an ADR: `release.md` carries the release
(ADR 0034). After the plan approval the plan files (`proposal.md`, this file, the spec deltas, `release.md` and
`.openspec.yaml`) are not edited but for ticks: each task's box is ticked in this file when the task is done, the loop
reads the ticks here, and a tick does not make the approval stale, while any other edit of a plan file does (ADR 0052
decision 3). Result notes go to `evidence.md` and `proof/`, never into a task line.

**How every test run is made.** Through `node scripts/test-suite.mjs`, never bare `node --test`, as a background
command of the tool, never with a shell `&`, with `env TMPDIR=/var/tmp/d` (made first with `mkdir -p /var/tmp/d`), and
only once the coordinator gives this change the machine's test slot: never while the whole-suite lock is held or a
train's whole suite runs (redo a run it overlapped). A command below is written without the `env` prefix or a
concurrency flag; the `evidence.md` row keeps the literal command in its command cell and names the prefix and the
flags in its result column (`docs/conventions.md`). Each command is run alone and has its own row: no task or gate
here joins two commands with `&&`. **What a proof file keeps.** A run's output saved under
`openspec/changes/approval-words-cut/proof/` keeps the extracted lines only (the `selected` lines, each test's result
line, the `ℹ pass` and `ℹ fail` lines, the `suite:` line, a `nested run root:` or `hold:` line when the run prints one,
and the exit line `exit <code>`, which the conducting session appends from the run's exit status), never the raw log,
with every home path redacted before the first commit. Scratch files and raw outputs go to the conducting session's
scratchpad, never into the tree. A task marked `Conductor:` is the conducting session's: each runs a test, a mutation,
a probe, a real run or a check. A mutation is a scratch edit of the named line, undone by editing the line back
(never a git restore); its check is what the proof lines carry. A `grep` check below that counts test names counts this
change's own new tests as its expected hits, named in the task.

**Tests that pin what changes** (searched by name and literal over every `*.test.mjs` of the suite's folders at the
plan base; each is a row of the test table):

- the 200 cut of `record-approval`: `change-loop compozy record-approval: words over 200 characters are cut, and a replaced approval raises the attempt` (`change-loop-compozy-record.test.mjs`) asserts the cut and is rewritten (task 1.1);
- the cut `record-mockup` keeps: `change-loop compozy record-mockup: words over 200 characters are cut, and an unknown decision is refused` (same file), kept green unchanged;
- the `ask_approval` prompt and the loop text: `compozy-loops devkit-change: every ask has a prompt and an expect under params, a human answers it, and the answers are recorded` and `compozy-loops devkit-change: each answer goes through its record step, with every value quoted` (`loop-templates.test.mjs`, which reads the kit template only), and `AC-9 repo-adopts: the rendered template equals the installed loops/devkit-change/loop.yaml, byte for byte` (`adoption.test.mjs`, the template against `.compozy`), all kept green; `.compozy/kit-manifest.json`'s digest of the installed loop is checked by `node plugins/compozy/kit/scripts/gen-agents.mjs --check`;
- the round-1 restart after the round-2 failure: `nextStep rows 7 and 9: after a later product commit the rejected review is stale, so the run resumes as round 1 (AC-5)` and `resume: a round-2 deadlock on disk stops while current and re-reviews as round 1 after the owner's product commit (AC-4, AC-5)` (`deliver-check-items.test.mjs`), and `review-openspec-fix 17: after the round-2 stop, an openspec/-only commit opens a review at round 1, as a product commit does` (`deliver-check-archive-review-fix.test.mjs`), each rewritten (task 2.1);
- the rows kept: `coordinator-loop-fixes AC-7 T32` to `T35` (`deliver-check-records.test.mjs`), `nextStep row 9: after FAIL (round 1/2) and a fix commit the rejected reviewer is re-run as round 2` and `nextStep row 9: reviewers stale only after an approval re-run at round 1, and only the stale ones (AC-7)` (`deliver-check-items.test.mjs`), `jira-entry-followups AC-3 a plan edit after the round-2 stop still stops` and `review-openspec-fix 16` (`deliver-check-archive-review-fix.test.mjs`), `coordinator-loop-fixes AC-7 T38`, `T39`, `T40` and `T111` (`change-loop-declared-rounds.test.mjs`), and the resolution's `delivery-models P7 T8: a rejection after round 2 stops for the owner, naming the reviewers and the resolution` (`delivery-models-rows.test.mjs`), all green unchanged;
- the proof path filter: `change-loop compozy run-gate proof: sharedLine makes a path under a root form relative, writes the root alone as a dot, and drops a line naming a machine folder` gains rows (task 4.1); `change-loop compozy run-gate proof: machineFolders holds the home, the temporary folders and their private forms, without a trailing slash, never empty or the filesystem root` and `change-loop compozy run-gate proof: a path under the root is written relative to it and a line naming a home or temporary folder is not written` (same file) are kept green;
- the map: `test-map-hub-links AC-1 AC-2 AC-3 AC-4 the repository's map links no slow test to a document, keeps the named documents' readers and the hubs' dropped links out, and has no empty list` (`test-suite.test.mjs`) reads the new document key `openspec/changes/`, which lists only the fast `specs-strict.test.mjs` (task 3.5).

**Selection** (read from `scripts/test-map.json` at the plan base). `plugins/openspec/hooks/change-loop.mjs` and
`plugins/openspec/hooks/deliver-check.mjs` are hub keys with long `files` lists; the template folder key
`plugins/compozy/kit/templates/`, the keys `.compozy/loops/devkit-change/loop.yaml` and `.compozy/kit-manifest.json`
select the kit tests; `docs/openspec-flow.md` has its own key; each touched test file selects itself; and the new key
`openspec/changes/` selects `specs-strict.test.mjs`. No file is added or moved, so no other map entry changes. The
number of files the gate selects is not stated here: the gate's own `selected` lines are the count its row states.

| AC | Variant | Proof | Tasks |
|---|---|---|---|
| AC-1 | 201 characters with no `approval.md`: exit 3, the message holds 200 and 201, no `approval.md`, the run record absent or unchanged | T1 (it asserts this variant and the next, each by its own assertions) | 1.1, 1.2, 1.4, 1.5 |
| AC-1 | 201 characters with an earlier `approval.md`: the file byte for byte unchanged | T1 | 1.1, 1.2, 1.4, 1.5 |
| AC-1 | 201 characters once white space is collapsed (raw text longer) is refused | T4 | 1.1, 1.2, 1.4, 1.5 |
| AC-1 | the bound itself: the refusal starts at 201, not 202 | the mutation M1 of task 1.4 | 1.4 |
| AC-2 | 200 characters are written whole into `approval.md`, the replaced approval's attempt raised | T2 (green at the base, which also wrote 200 whole) | 1.1, 1.5 |
| AC-2 | 200 characters once collapsed (raw text longer) are written whole | T4 | 1.1, 1.5 |
| AC-2 | a call after a refused longer one is accepted | T3 | 1.1, 1.2, 1.5 |
| AC-1 | the length is counted in UTF-16 code units: 101 emoji are refused | T4 (its last assertion), and the mutation M9 | 1.6 |
| AC-3 | the kit template's `ask_approval` prompt says at most 200 characters | T5 | 1.1, 1.2, 1.5 |
| AC-3 | the installed `.compozy` copy says it | `AC-9 repo-adopts: the rendered template equals the installed loops/devkit-change/loop.yaml, byte for byte` and `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | 1.3, 1.5, 5.2 |
| AC-4 | a product commit after FAIL (round 2/2): `nextStep` stops at `stop-review-deadlock` naming the rejecting reviewer | T6, and the rewritten `nextStep rows 7 and 9` and `resume` tests | 2.1, 2.2, 2.4, 2.5 |
| AC-4 | an openspec/-only commit after FAIL (round 2/2) | the rewritten `review-openspec-fix 17` | 2.1, 2.2, 2.5 |
| AC-4 | after one authorized round, FAIL (round 3/3) and a fix: still the deadlock | T6 (its second assertion) | 2.1, 2.5 |
| AC-4 | below the limit, after a passed round, and with no rejecting verdict: the rows as before | T7 (each row asserted on its own) | 2.1, 2.5 |
| AC-4 | a stale declined review at the limit is no rejection | T6 (its last assertion), and the mutation M10 | 2.7 |
| AC-4 | through the loop: after the fix `next` waits at the deadlock, `declare review-round` with the owner's words records round 3 and the words in `declared.json`, and no round 1 is handed | T8, and the real run R1 | 2.1, 2.2, 2.5, 2.6 |
| AC-4 | through the loop: without the owner's words the declare records nothing and the deadlock stays | T9 | 2.1, 2.5 |
| AC-5 | a modified requirement over the strict limit fails once applied, while the change's own strict validation passes | T10 | 3.2, 3.3, 3.4, 3.6 |
| AC-5 | a modified requirement within the limit passes | T11 | 3.2, 3.6 |
| AC-5 | a delta with nothing modified, and a change with no `specs/`: nothing is applied | T12 | 3.2, 3.6 |
| AC-5 | the block reader's edges: no MODIFIED section, a header with extra spaces, a fence that never closes | T13 | 3.2, 3.6 |
| AC-5 | a requirement renamed and modified past the limit fails once applied; a rename of a name the canonical lacks applies nothing | T16, T12, and the mutation M11 | 3.7 |
| AC-5 | the rename reader's edges: outside the section, inside a fence, a TO with no FROM before it | T17 | 3.7 |
| AC-5 | every open change of the checkout, this one included, passes | T14 | 3.2, 3.6, 5.4 |
| AC-5 | the change's own gate selects the test | the gate 5.4: its `selected` lines name `plugins/openspec/hooks/specs-strict.test.mjs` by a path under `openspec/changes/` | 3.5, 5.4 |
| AC-5 | the map selects the test for a file of any change folder | T18, and the mutation M12 | 3.7 |
| AC-6 | a home folder followed by `...` is dropped | the row R-dots of the helper test, and the mutation M4 | 4.1, 4.2, 4.4, 4.5 |
| AC-6 | a home folder right after `file://<host>` is dropped, and one deeper in that URL's path is kept | the rows R-url and R-url-deeper, and the mutations M5 and M6 | 4.1, 4.2, 4.4, 4.5 |
| AC-6 | the root before a sentence's period is written `.` | the rows R-period and R-period-then, and the mutation M7 | 4.1, 4.2, 4.4, 4.5 |
| AC-7 | a folder only the run's env names as `TMPDIR`: its line is not in the proof | T15, and the mutation M8 | 4.1, 4.2, 4.4, 4.5 |

## The how

**H-1 The approval words** (`plugins/openspec/hooks/change-loop.mjs`).

- One shared helper, `const collapsedWords = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();`, placed
  right above `wordsOf`. `wordsOf` becomes `collapsedWords(value).slice(0, WORDS_MAX).replace(/`/g, "'")` with its
  empty check unchanged; its comment keeps "at most 200 characters". `record-mockup` keeps calling `wordsOf`, so its cut
  stays.
- `recordApproval`: its first statement, before `stateFor`, is
  `const length = collapsedWords(words).length; if (length > WORDS_MAX) throw refusal(\`the owner's words hold ${length} characters, more than the ${WORDS_MAX} an approval keeps\`);`.
  `refusal` appends `: nothing was written or run`; `main`'s `failure` makes it exit 3 with the text in `error` and on
  standard error. Nothing else of `recordApproval` changes.
- Both `devkit-change` loop files, `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` and
  `.compozy/loops/devkit-change/loop.yaml`, byte for byte alike: in the `ask_approval` node's `prompt`, the line
  `Answer approve to approve the plan, or changes with what you want changed.` gains, after one space, the sentence
  `With approve, your words are recorded in approval.md and hold at most 200 characters.` Nothing else of the files
  changes. Then the `loops/devkit-change/loop.yaml` value of `.compozy/kit-manifest.json` is set to `sha256:` and the
  hex SHA-256 of the new installed file (`shasum -a 256 .compozy/loops/devkit-change/loop.yaml`); no other manifest
  line changes, and `install-kit.mjs` is not run (it would rewrite the manifest's `pack` field).
- Tests, in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, in the record steps section, each led by a
  comment line naming the invariant (`record-approval` refuses words over `WORDS_MAX` after collapsing and writes
  nothing; 200 or fewer are written whole), the layer (`recordApproval` through `main`, on the fake git) and the suite
  (change-loop-compozy-record):
  - T2 replaces the test `change-loop compozy record-approval: words over 200 characters are cut, and a replaced approval raises the attempt`
    (its invariant, the cut, is replaced by the refusal; same layer and suite) and is named
    `approval-words-cut AC-2 record-approval: words of 200 characters are written whole, and a replaced approval raises the attempt`:
    the same fixture, `'x'.repeat(200)`, exit 0, attempt 3, the words line holds the 200 characters.
  - T1 `approval-words-cut AC-1 record-approval: words of 201 characters are refused naming 200 and 201, and approval.md and the run record stay as they were`:
    on `approvalPlan()` with no `approval.md`, `'x'.repeat(201)` exits 3, the JSON `error` and standard error each
    hold `200` and `201`, `approval.md` does not exist, and `recFile(root)` exists after exactly when it existed before,
    with the same bytes; then on a second `approvalPlan()` with the stale `approval.md` of T2's fixture, the same call
    leaves `approval.md` byte for byte.
  - T3 `approval-words-cut AC-2 record-approval: a call after a refused longer one is accepted`: `'x'.repeat(201)`
    exits 3, then `go ahead` exits 0 and `approval.md`'s words line is `` "`go ahead`" ``.
  - T4 `approval-words-cut AC-1 AC-2 record-approval: the length is counted after white space is collapsed and trimmed`:
    `` `  ${'x'.repeat(100)}\n\n   ${'x'.repeat(99)}  ` `` (200 once collapsed, longer raw) exits 0 and is written as
    100 `x`, one space, 99 `x`; on a fresh plan `` `${'x'.repeat(100)}\n\n${'x'.repeat(100)}` `` (201 once
    collapsed) exits 3; on a fresh plan 101 emoji (202 UTF-16 code units, 101 characters) exit 3.
- T5, in `plugins/compozy/kit/scripts/loop-templates.test.mjs`, after `compozy-loops devkit-change: each answer goes through its record step, with every value quoted`,
  led by a comment line (invariant: the approval request states the words' limit; layer: the kit's loop template
  text; suite: loop-templates): `approval-words-cut AC-3 devkit-change: the ask_approval prompt says the approval words hold at most 200 characters`,
  asserting that `block(change(), 'ask_approval')` matches `/hold at most 200 characters\./` inside its `prompt`.

**H-2 The review round limit across a fix** (`plugins/openspec/hooks/deliver-check.mjs`, `nextStep`).

- In the code review's deadlock row (the `if` that returns `stop-review-deadlock` with `still rejects after round`),
  the list it tests and names becomes every reviewer whose verdict is not approved, current or stale:
  `const rejectedAtLimit = state.reviews.filter((r) => !approved(r.verdict)).map((r) => r.name);` replaces
  `rejectedNow` in that row's condition and in its reason and `reviewers`. `rejectedNow` stays as it is for the
  `fix-review` row below. The resolution's deadlock row, the round formula of the `review` row and every other row are
  unchanged. With an authorized round recorded the limit is 3, so the row does not fire after round 2 and the fix runs
  as round 3, as `T33` pins.
- `docs/openspec-flow.md`, the "Order of the delivery steps" paragraph: `a current rejected review at its last round`
  becomes `a rejected review at its last round, current or gone stale after a later commit`. No other sentence changes.
- Tests (each new or rewritten test led by a comment line: invariant "at the round limit a rejecting verdict, current
  or stale, stops for the owner until one more round is recorded", layer, suite):
  - in `deliver-check-records.test.mjs`, after `T35`: T6
    `review-round-limit-record AC-4 nextStep: at the round limit a rejected review gone stale after a fix is still the deadlock, naming that reviewer`
    (`staleAfterFix()` gives `stop-review-deadlock`, `reviewers` `['code-quality-reviewer']`, reason `/after round 2/`;
    `staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 3 }, roundLimit: 3 })` gives `stop-review-deadlock` with
    `/after round 3/`), and T7
    `review-round-limit-record AC-4 nextStep: below the limit, after a passed round, or with no rejecting verdict a stale review is reviewed as before`
    (each row its own assertion: `staleAfterFix({ reviewMd: { consensus: 'FAIL', round: 1 } })` is `review` round 2;
    `staleAfterFix({ reviewMd: { consensus: 'PASS', round: 2 } })` is `review` round 1; `staleAfterFix` with both
    verdicts `APPROVED` and `reviewMd` `FAIL` round 2 is `review` round 1; `staleAfterFix({ roundLimit: 3 })` is
    `review` round 3 with limit 3).
  - in `deliver-check-items.test.mjs`: the test `nextStep rows 7 and 9: after a later product commit the rejected review is stale, so the run resumes as round 1 (AC-5)`
    becomes `nextStep rows 7 and 9: after a later product commit at the round limit the stale rejected review still stops for the owner (review-round-limit-record AC-4)`,
    same state, asserting `['stop-review-deadlock', ['code-quality-reviewer']]` for `[n.step, n.reviewers]`; the test
    `resume: a round-2 deadlock on disk stops while current and re-reviews as round 1 after the owner's product commit (AC-4, AC-5)`
    becomes `resume: a round-2 deadlock on disk stops while current and after the owner's product commit, until one more round is recorded (review-round-limit-record AC-4)`:
    after the owner's commit `t.next().step` is `stop-review-deadlock`; then `openspec/changes/feat/declared.json` is
    written as `{ version: 1, steps: [{ key: 'review-round', scope: 'review', round: 3, words: 'one more round', at: '2026-12-13T10:00:00.000Z' }] }`
    and committed, `t.next().step` is `verify`, and after `fullEvidence` and its commit `[n.step, n.round, n.limit]` is
    `['review', 3, 3]` with both reviewers.
  - in `deliver-check-archive-review-fix.test.mjs`: `review-openspec-fix 17: after the round-2 stop, an openspec/-only commit opens a review at round 1, as a product commit does`
    becomes `review-openspec-fix 17: after the round-2 stop, an openspec/-only commit still stops for the owner, as a product commit does (review-round-limit-record AC-4)`,
    asserting `['stop-review-deadlock', ['code-quality-reviewer']]` for `[n.step, n.reviewers]`.
  - in `change-loop-declared-rounds.test.mjs`, after `T40`: T8
    `review-round-limit-record AC-4 after a fix committed past the round-2 failure the loop waits at the deadlock, and declare review-round records round 3 with the owner's words`
    (`deadlocked()`, then `src/fix.ts` written and committed; `loopNext` gives an action whose `CL.deadlockScope` is
    `review` and which is no `review` hand-off; `declare` with `words=${WORDS}` exits 0, its reply is
    `review-round-authorized` with round 3, and the last entry of `declared.json` has `key` `review-round`, `scope`
    `review`, `round` 3 and `words` `WORDS`; the action it prints is no `review` hand-off at round 1), and T9
    `review-round-limit-record AC-4 after that fix declare review-round without the owner's words records nothing and the deadlock stays`
    (the same state; `declare` with no words exits 3, `declared.json` is absent or byte for byte as before, and a
    following `loopNext` gives an action whose `CL.deadlockScope` is `review`).

**H-3 A modified requirement checked against the canonical spec** (`plugins/openspec/hooks/specs-strict.test.mjs`,
`scripts/test-map.json`).

- In the test file, below the existing test, the helpers:
  - `modifiedBlocks(text)`: the requirement blocks under the delta's `## MODIFIED Requirements` heading, as
    `{ name, block }`. A block starts at a line `### Requirement: <name>` and ends right before the next
    `### Requirement:` line, the next `## ` line or the end of the text; a line inside a ` ``` ` fence is never read as
    a heading, and a fence that never closes runs to the end of the text. `name` is the header's text trimmed with its
    runs of white space made one space. No MODIFIED heading gives `[]`.
  - `appliedRoot(repo, changeDir)`: a new folder from `tmpFolder('devkit-applied-')` holding a copy of
    `openspec/config.yaml` and of `openspec/specs/` only; for each `specs/<capability>/spec.md` of the change, each
    block of `modifiedBlocks` replaces, in the copy's `openspec/specs/<capability>/spec.md`, the canonical block of the
    same `name` (read by the same rules). Before the blocks, each pair of `renamedPairs` whose `from` the canonical
    holds gets its header line rewritten to `to`, so a requirement modified under its new name is found. A capability or
    a name the canonical lacks is left out: the change's own `openspec validate --strict` exits 0 on such a name (it
    only notes it), and the archive is what refuses it. Returns `{ root, applied }`, `applied` listing
    `<capability>: <name>` for each block put in place.
  - `renamedPairs(text)`: the `{ from, to }` pairs of the delta's `## RENAMED Requirements` section, from its
    `FROM: ### Requirement: <name>` and `TO: ### Requirement: <name>` lines (a list mark and backticks allowed, the
    names' runs of white space made one space); a TO pairs with the FROM before it in the same section, and a fenced
    line is never read.
  - `strictRun(cwd)`: `spawnSync('openspec', ['validate', '--specs', '--strict', '--no-interactive'], { cwd, env: process.env, encoding: 'utf8' })`,
    the same call as the existing test, giving `{ status, output }`.
- Tests, after the existing one, led by a comment line (invariant: each requirement an open change modifies keeps the
  canonical specs strict-valid once in place; layer: the change deltas and canonical specs on disk and the real
  `openspec` CLI; suite: specs-strict):
  - T10 `delta-strict-canonical-length AC-5 a modified requirement over the strict length limit fails once applied, though the change's own strict validation passes`:
    a fixture project in `tmpFolder` with `openspec/config.yaml` and `openspec/schemas/` copied from the repository, one canonical capability
    `demo` (Purpose of 60 characters, one requirement with a 200-character SHALL description and one WHEN/THEN
    scenario) and a change `x` (`.openspec.yaml` with `schema: devkit-lite`) whose delta modifies that requirement
    with a 700-character SHALL description; `openspec validate x --type change --strict` in the fixture exits 0, and
    `strictRun(appliedRoot(fixture, x).root)` exits non-zero or prints `[WARNING]`, its output holding
    `Requirement text is very long`.
  - T11 `delta-strict-canonical-length AC-5 a modified requirement within the limit passes once applied`: the same
    fixture with a 300-character description; the run exits 0 and prints no `[WARNING]`.
  - T12 `delta-strict-canonical-length AC-5 a delta with nothing modified, or no specs folder, applies nothing`: a
    delta with only `## ADDED Requirements` and a change with no `specs/` each give `applied` `[]`, and the copy's
    spec equals the canonical byte for byte.
  - T13 `delta-strict-canonical-length AC-5 modifiedBlocks reads the edges: no MODIFIED heading, a header with extra spaces, a fence that never closes`.
  - T14 `delta-strict-canonical-length AC-5 every open change's modified requirements pass openspec validate --specs --strict once applied`:
    each folder of `openspec/changes/` but `archive` with a `specs/` folder; for each whose `applied` is not empty, the
    run exits 0 with no `[WARNING]`; a failure names the change, every `applied` entry and the run's output.
  - T16 `delta-strict-canonical-length AC-5 a requirement renamed and modified past the strict length limit fails once applied, though the change's own strict validation passes`:
    T10 with a delta that renames `Demo behaves` to `Demo acts` and modifies `Demo acts` with 700 characters;
    `applied` is `demo: Demo acts`. T12 also holds a delta whose rename names a requirement the canonical lacks.
  - T17 `delta-strict-canonical-length AC-5 renamedPairs reads a TO only with a FROM before it in the RENAMED section, outside fences`.
- In `plugins/openspec/hooks/test-suite.test.mjs`, before the real map's test: T18
  `delta-strict-canonical-length AC-5 the repository's map selects specs-strict for a file of any change folder`,
  asserting that the map's `openspec/changes/` key lists `specs-strict.test.mjs` only.
- `scripts/test-map.json`: one new key in `files`, `"openspec/changes/": ["plugins/openspec/hooks/specs-strict.test.mjs"]`,
  in the key order the file keeps (sorted). No other entry changes.

**H-4 The gate proof's path edges** (`plugins/openspec/hooks/change-loop.mjs`).

- `SENTENCE_DOT` becomes `/^\.+(?:$|[\s"'`,:;)\]}>])/`: a run of dots that ends the text or is followed by a
  character no path name holds.
- `folderStarts(text, folder, { urlHost = false } = {})`: with `urlHost`, a place whose text before it matches
  `/file:\/\/[^/\s]+$/i` is a start even though the character before it is a path character. Without it nothing
  changes. Only `sharedLine`'s machine check passes `{ urlHost: true }`; the root loop does not.
- `sharedLine`, the root loop's branch that writes the root as `.`: when the character right after the root is `.`
  (a sentence's period run, the only `.` `folderStarts` lets through), the root is dropped and the dots stand
  (`${out.slice(0, i)}${out.slice(end)}`), so `<root>.` is written `.`; otherwise the branch is as today.
- Rows added to the test `change-loop compozy run-gate proof: sharedLine makes a path under a root form relative, writes the root alone as a dot, and drops a line naming a machine folder`
  (its invariant widened to the dotted, URL and period edges, same layer and suite; a comment line above the new rows
  names `gate-proof-path-edges AC-6`), with its `where` unchanged:
  R-dots `['selected /devkit-home... by x', null]`, R-dots-name `['selected /devkit-home...x by y', 'selected /devkit-home...x by y']`,
  R-url `['selected file://devkit-host/devkit-home/a by x', null]`, R-url-deeper
  `['selected file://devkit-host/x/devkit-home/a by y', 'selected file://devkit-host/x/devkit-home/a by y']`,
  R-url-name `['selected file://devkit-host/devkit-homeX/a by y', 'selected file://devkit-host/devkit-homeX/a by y']`,
  R-period `['suite: at /devkit-r/wt.', 'suite: at .']`, R-period-then `['suite: at /devkit-r/wt. Then', 'suite: at . Then']`
  and R-period-dots `['suite: at /devkit-r/wt...', 'suite: at ...']`.
- T15, after `change-loop compozy run-gate proof: a path under the root is written relative to it and a line naming a home or temporary folder is not written`,
  led by a comment line (invariant: `runGate` reads the machine folders from the run's environment; layer: `runGate`
  through `main` on the fake git; suite: change-loop-compozy-record):
  `gate-proof-path-edges AC-7 run-gate proof: a folder only the run's env names as TMPDIR is a machine folder, so its line is not written`:
  `gateChange('sh env.sh', { 'env.sh': echoes('selected /devkit-env-only/a.test.mjs by plugins/a.mjs', B_SUITE) })`,
  run with `{ ...env, TMPDIR: '/devkit-env-only' }` (a folder that does not exist, under no folder of the process's
  own environment); the proof is the header, `B_SUITE` and `# exit 0`, and holds no `/devkit-env-only`.

| Mutation | Function | Replacement text of the scratch edit | Expected red, in the proof lines |
|---|---|---|---|
| M1 | `recordApproval` | `if (length > WORDS_MAX)` becomes `if (length > WORDS_MAX + 1)` | T1 and T4 fail |
| M2 | `nextStep` | `state.reviews.filter((r) => !approved(r.verdict))` of the deadlock row becomes `state.reviews.filter((r) => r.current && !approved(r.verdict))` | T6 fails |
| M3 | the test helper `appliedRoot` | the replacement of a canonical block by the delta's block is skipped (the copy keeps the canonical text) | T10 fails |
| M4 | `SENTENCE_DOT` | `/^\.+(?:` becomes `/^\.(?:` | the sharedLine helper test fails |
| M5 | `folderStarts` | the `urlHost` condition is removed | the sharedLine helper test fails |
| M6 | `folderStarts` | `/file:\/\/[^/\s]+$/i` becomes `/file:\/\/[^/\s]+/i` (anchor lost) | the sharedLine helper test fails |
| M7 | `sharedLine` | the `out[end] === '.'` branch is removed | the sharedLine helper test fails |
| M8 | `runGate` | `machineFolders(partEnv)` becomes `machineFolders(process.env)` | T15 fails |
| M9 | `recordApproval` | `collapsedWords(words).length` becomes `[...collapsedWords(words)].length` | T4 fails |
| M10 | `nextStep` | `!approved(r.verdict)` of the deadlock row becomes `r.verdict !== 'APPROVED'` | T6 fails |
| M11 | the test helper `appliedRoot` | the renames are not applied (the loop over `renamedPairs` reads no pair) | T16 fails |
| M12 | `scripts/test-map.json` | the key `openspec/changes/` is renamed | T18 fails |

| Risk | Probability × impact | Mitigation |
|---|---|---|
| The loop meets the review stage's attempt ceiling, or the stage walk's `rerun-after-fix`, before `nextStep` after the fix, so T8 sees another end | MEDIUM × MEDIUM | the red run 2.2 shows what the base hands; T8 asserts `deadlockScope` `review`, which both the ceiling and the deadlock give; any other action goes to the coordinator before code |
| Another open change on `main` already modifies a requirement past the strict limit, so T14 is red for a sibling's delta | LOW × HIGH | the probe 3.1 runs the check over the checkout's open changes first and names any such change to the coordinator before 3.2 |
| `openspec validate --specs` needs more than `openspec/config.yaml` and `openspec/specs/` in a temporary root | LOW × MEDIUM | the probe 3.1 runs it on such a copy first; a missing file is added to `appliedRoot`'s copy and named in the probe's proof, any other gap goes to the coordinator |
| A `TMPDIR` that does not exist breaks `runGate`'s state reading in T15 | LOW × MEDIUM | the red run 4.2 shows it; a failure for that cause goes to the coordinator for a plan revision |
| A sibling merged into `main` touches `recordApproval`, `nextStep`'s deadlock row or `sharedLine` | LOW × MEDIUM | merge `origin/main` before task 1.1 when one has; a moved anchor is corrected in `proposal.md` and this file in the merge commit and sent with the new digest for approval |
| The every-change selection of `specs-strict.test.mjs` slows each change's gate | LOW × LOW | one CLI run per open change with a modification, a few seconds each; the gate's `suite:` line records the time |

Estimate: 8 h likely (6 h optimistic, 12 h pessimistic).

| Deliverable | Hours | Type | Risk |
|---|---|---|---|
| Phase 1: tests, refusal, prompt, manifest digest and runs (1.1 to 1.5) | 1.5 | Core | LOW |
| Phase 2: tests, deadlock row, doc sentence, runs and real run R1 (2.1 to 2.6) | 2.5 | Core | MEDIUM |
| Phase 3: probe, helpers and tests, map key, runs (3.1 to 3.6) | 2 | Testing | MEDIUM |
| Phase 4: rows, T15, path edges, runs and mutations (4.1 to 4.5) | 1 | Core | LOW |
| Phase 5: scope, cheap checks, evidence gate (5.1 to 5.4) | 1 | Testing | LOW |

## 1. The approval words (`approval-words-cut`)

- [x] 1.1 Write T1, T2 (replacing the cut test), T3 and T4 in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` and T5 in `plugins/compozy/kit/scripts/loop-templates.test.mjs`, as H-1 says (AC-1, AC-2, AC-3); check: `grep -c "^test('approval-words-cut AC-" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints 4 (T1 to T4, this change's own), the same grep on `plugins/compozy/kit/scripts/loop-templates.test.mjs` prints 1 (T5), `grep -c "words over 200 characters are cut, and a replaced approval" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints 0, and `git status --short` lists only those two test files besides the change folder.
- [x] 1.2 Conductor: red run of the two files before 1.3 (AC-1, AC-2, AC-3); check: `node scripts/test-suite.mjs --test-name-pattern="^approval-words-cut" plugins/openspec/hooks/change-loop-compozy-record.test.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs` fails with T1, T3, T4 and T5 failing and T2 passing (green at the base, which wrote 200 characters whole), its extracted lines saved as `proof/1.2-red.txt` and recorded in `evidence.md` as `pass: red on the base as the plan expects`.
- [x] 1.3 Make the H-1 edits: `collapsedWords`, `wordsOf` and `recordApproval` in `plugins/openspec/hooks/change-loop.mjs`, the `ask_approval` sentence in `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` and `.compozy/loops/devkit-change/loop.yaml`, and the loop's digest in `.compozy/kit-manifest.json` (AC-1, AC-2, AC-3); check: `cmp plugins/compozy/kit/templates/loops/devkit-change/loop.yaml .compozy/loops/devkit-change/loop.yaml` exits 0, `grep -c "hold at most 200 characters" plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` prints 1, `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0, `git diff origin/main -- .compozy/kit-manifest.json` shows one changed line, and `git diff origin/main -- plugins/compozy/kit/templates/loops/devkit-change/loop.yaml` shows one changed line.
- [x] 1.4 Conductor: the mutation M1, then its undo (AC-1); check: with M1 the command of 1.2 fails with T1 and T4 failing, its extracted lines saved as `proof/1.4-mutation.txt` and recorded in `evidence.md` as `pass: red under the mutation as the plan expects`; after the undo `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` holds no `WORDS_MAX + 1`.
- [x] 1.5 Conductor: the green runs of phase 1's files, each alone (AC-1, AC-2, AC-3); check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, `node scripts/test-suite.mjs plugins/compozy/kit/scripts/loop-templates.test.mjs` and `node scripts/test-suite.mjs plugins/compozy/kit/scripts/adoption.test.mjs` each pass with no failing test (the kept record-mockup test among them), their extracted lines saved as `proof/1.5-record.txt`, `proof/1.5-templates.txt` and `proof/1.5-adoption.txt`, each with its row in `evidence.md`.
- [x] 1.6 Review round 1: the emoji row of T4 (AC-1); check: under M9 `node --test --test-name-pattern="counted after white space" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` fails, and passes with M9 undone; both recorded in `proof/6.1-review-fixes.txt`.

## 2. The review round limit across a fix (`review-round-limit-record`)

- [x] 2.1 Write T6 and T7 in `plugins/openspec/hooks/deliver-check-records.test.mjs`, T8 and T9 in `plugins/openspec/hooks/change-loop-declared-rounds.test.mjs`, and rewrite the two tests of `plugins/openspec/hooks/deliver-check-items.test.mjs` and `review-openspec-fix 17` of `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, as H-2 says (AC-4); check: `grep -c "review-round-limit-record AC-4" plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` prints at least 2, 2, 2 and 1 test-name hits (T6, T7; T8, T9; the two rewritten tests; the rewritten `review-openspec-fix 17`), `grep -rn --include='*.test.mjs' "re-reviews as round 1\|resumes as round 1\|opens a review at round 1" plugins` prints nothing, and `git status --short` lists only those four test files besides the change folder.
- [x] 2.2 Conductor: red run before 2.3 (AC-4); check: `node scripts/test-suite.mjs --test-name-pattern="review-round-limit-record" plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs plugins/openspec/hooks/deliver-check-items.test.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` fails with T6, T8, T9, the two rewritten `deliver-check-items` tests and the rewritten `review-openspec-fix 17` failing, and T7 passing (green at the base), its extracted lines saved as `proof/2.2-red.txt` and recorded in `evidence.md` as `pass: red on the base as the plan expects`; what T8's failure says the base hands after the fix is copied, one line, into the same proof file.
- [x] 2.3 Make the H-2 edit of `nextStep`'s deadlock row in `plugins/openspec/hooks/deliver-check.mjs` and the sentence of `docs/openspec-flow.md` (AC-4); check: `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` changes only that row, `grep -c "a rejected review at its last round, current or gone stale after a later commit" docs/openspec-flow.md` prints 1, and `grep -c "a current rejected review at its last round" docs/openspec-flow.md` prints 0.
- [x] 2.4 Conductor: the mutation M2, then its undo (AC-4); check: with M2 the command of 2.2 fails with T6 failing, its extracted lines saved as `proof/2.4-mutation.txt` and recorded as `pass: red under the mutation as the plan expects`; after the undo `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` holds no `r.current && !approved`.
- [x] 2.5 Conductor: the green runs of phase 2's files, each alone (AC-4); check: `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-records.test.mjs`, `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-declared-rounds.test.mjs`, `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-items.test.mjs`, `node scripts/test-suite.mjs plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs` and `node scripts/test-suite.mjs plugins/openspec/hooks/delivery-models-rows.test.mjs` each pass with no failing test, their extracted lines saved as `proof/2.5-<file stem>.txt`, each with its row in `evidence.md`.
- [x] 2.6 Conductor: the real run R1 of the loop scripts with the fake `gh` (AC-4): a scratch script in the session's scratchpad builds T8's state with `deliveredChange` and `check` of `plugins/openspec/hooks/change-loop-fixtures.mjs` (the round-2 failure, then a product commit), then the session runs this worktree's `plugins/openspec/hooks/change-loop.mjs next feat`, `declare feat review-round --stdin words` with the words `one more round` on standard input, and `next feat` again, in the fixture's checkout with its environment; check: `proof/real-run-r1.txt` holds each command and its extracted output (the first `next` waits at the review's deadlock and hands no review, the declare's reply names round 3, `declared.json`'s last entry has round 3 and the words, the second `next` hands no review at round 1), `grep -c "$HOME" openspec/changes/approval-words-cut/proof/real-run-r1.txt` prints 0, and the file is in `evidence.md` before the first review round.
- [x] 2.7 Review round 1: the stale declined row of T6 (AC-4); check: under M10 `node --test --test-name-pattern="at the round limit a rejected review" plugins/openspec/hooks/deliver-check-records.test.mjs` fails, and passes with M10 undone; recorded in the same proof file.

## 3. A modified requirement checked against the canonical spec (`delta-strict-canonical-length`)

- [x] 3.1 Conductor: the probe (AC-5): in a scratchpad folder holding copies of `openspec/config.yaml` and `openspec/specs/` only, run `openspec validate --specs --strict --no-interactive`; in a second one holding `openspec/config.yaml`, `openspec/schemas/` and T10's fixture change, run `openspec validate x --type change --strict` (exit 0 expected: the gap T10 shows); then list the open changes of the checkout (`openspec/changes/*/specs/*/spec.md`, archive excluded) that hold `## MODIFIED Requirements`; check: `proof/3.1-probe.txt` holds the two runs' exit lines (0 expected for each) and the list, and every listed change other than this one is named to the coordinator before 3.2 when its applied run (done by hand in the scratchpad, as H-3's `appliedRoot` will do it) warns or fails.
- [x] 3.2 Write the H-3 helpers and T10 to T14 in `plugins/openspec/hooks/specs-strict.test.mjs` (AC-5); check: `grep -c "^test('delta-strict-canonical-length AC-5" plugins/openspec/hooks/specs-strict.test.mjs` prints 5 (T10 to T14, this change's own), the existing test `specs-strict-validation AC-3 the canonical specs pass openspec validate --specs --strict` is unchanged in `git diff origin/main -- plugins/openspec/hooks/specs-strict.test.mjs`, and `git status --short` lists only that file besides the change folder. (The tests are the deliverable: there is no product code to write after them, so no red run at the base exists; their red is the mutation M3 of 3.4.)
- [x] 3.3 Conductor: the first run of the file (AC-5); check: `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` passes with T10 to T14 and the existing test passing, its extracted lines saved as `proof/3.3-specs-strict.txt` with its row in `evidence.md`.
- [x] 3.4 Conductor: the mutation M3, then its undo (AC-5); check: with M3 the command of 3.3 fails with T10 failing, its extracted lines saved as `proof/3.4-mutation.txt` and recorded as `pass: red under the mutation as the plan expects`; after the undo the command of 3.3 passes again, saved as `proof/3.4-green.txt`.
- [x] 3.5 Add the key `openspec/changes/` of H-3 to `scripts/test-map.json` (AC-5); check: `python3 -c "import json; m = json.load(open('scripts/test-map.json')); print(m['files']['openspec/changes/'])"` prints `['plugins/openspec/hooks/specs-strict.test.mjs']`, and `git diff origin/main -- scripts/test-map.json` shows one added line.
- [x] 3.6 Conductor: the map's own tests after the key (AC-5); check: `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs` and `node scripts/test-suite.mjs plugins/openspec/hooks/test-map-documents.test.mjs` each pass with no failing test (`test-map-hub-links AC-1 AC-2 AC-3 AC-4 ...` among them), their extracted lines saved as `proof/3.6-test-suite.txt` and `proof/3.6-test-map-documents.txt`, each with its row in `evidence.md`.
- [x] 3.7 Review round 1: T16, T17 and T18, and the renames in `appliedRoot` (AC-5); check: T16 and T17 fail before `renamedPairs` exists, T16 fails under M11 and T18 under M12, and `node scripts/test-suite.mjs plugins/openspec/hooks/test-suite.test.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs plugins/openspec/hooks/deliver-check-records.test.mjs plugins/openspec/hooks/specs-strict.test.mjs` passes; recorded in the same proof file.

## 4. The gate proof's path edges (`gate-proof-path-edges`)

- [x] 4.1 Add the H-4 rows to the sharedLine helper test and write T15 in `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (AC-6, AC-7); check: `grep -c "gate-proof-path-edges AC-" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` prints at least 2 (the rows' comment line and T15, this change's own), `grep -o "devkit-host" plugins/openspec/hooks/change-loop-compozy-record.test.mjs | wc -l` prints 5 (R-url names the host once, R-url-deeper and R-url-name twice each; no other line of the file names it at the plan base), and `git status --short` lists only that test file besides the change folder.
- [x] 4.2 Conductor: red run before 4.3 (AC-6, AC-7); check: `node scripts/test-suite.mjs --test-name-pattern="run-gate proof" plugins/openspec/hooks/change-loop-compozy-record.test.mjs` fails with the sharedLine helper test failing and T15 passing (the base already hands the run's env to `machineFolders`, so T15 is green at the base and its red is M8), its extracted lines saved as `proof/4.2-red.txt` and recorded as `pass: red on the base as the plan expects`.
- [x] 4.3 Make the H-4 edits of `SENTENCE_DOT`, `folderStarts` and `sharedLine` in `plugins/openspec/hooks/change-loop.mjs` (AC-6); check: `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` touches, besides the H-1 lines, only `SENTENCE_DOT`, `folderStarts` and `sharedLine`.
- [x] 4.4 Conductor: the mutations M4 to M8, one at a time, each undone before the next (AC-6, AC-7); check: under each the command of 4.2 fails with the test the mutation table names, the extracted lines of each saved as `proof/4.4-m<n>.txt` and recorded as `pass: red under the mutation as the plan expects`; after the last undo `git diff origin/main -- plugins/openspec/hooks/change-loop.mjs` holds `machineFolders(partEnv)` unchanged and the H-4 text as written.
- [x] 4.5 Conductor: the green run of the file (AC-6, AC-7); check: `node scripts/test-suite.mjs plugins/openspec/hooks/change-loop-compozy-record.test.mjs` passes with no failing test, its extracted lines saved as `proof/4.5-record.txt` with its row in `evidence.md`.

## 5. Validation

- [x] 5.1 Conductor: record the scope (AC-1 to AC-7); check: `git diff --name-only origin/main` lists only `.compozy/kit-manifest.json`, `.compozy/loops/devkit-change/loop.yaml`, `docs/openspec-flow.md`, `plugins/compozy/kit/scripts/loop-templates.test.mjs`, `plugins/compozy/kit/templates/loops/devkit-change/loop.yaml`, `plugins/openspec/hooks/change-loop-compozy-record.test.mjs`, `plugins/openspec/hooks/change-loop-declared-rounds.test.mjs`, `plugins/openspec/hooks/change-loop.mjs`, `plugins/openspec/hooks/deliver-check-archive-review-fix.test.mjs`, `plugins/openspec/hooks/deliver-check-items.test.mjs`, `plugins/openspec/hooks/deliver-check-records.test.mjs`, `plugins/openspec/hooks/deliver-check.mjs`, `plugins/openspec/hooks/specs-strict.test.mjs`, `plugins/openspec/hooks/test-suite.test.mjs`, `scripts/test-map.json` and files under `openspec/changes/approval-words-cut/`, its output in `proof/5.1-scope.txt` and an `evidence.md` row.
- [x] 5.2 Conductor: the cheap checks, each run alone, never joined with `&&`, each its own `pass` row in `evidence.md` with its literal command in the command cell (AC-3, AC-5); check: `python3 scripts/check.py` exits 0; `node plugins/compozy/kit/scripts/gen-agents.mjs --check` exits 0; `python3 scripts/gen-catalog.py --check` exits 0; `openspec validate approval-words-cut --type change --strict` exits 0.
- [x] 5.3 Conductor: merge `origin/main` when it moved since the plan base and recheck the anchors of H-1 to H-4 (AC-1 to AC-7); check: `git merge-base --is-ancestor origin/main HEAD` exits 0 after a fresh `git fetch`, and a merge that moved an anchor was reported with the new plan digest before 5.4.
- [x] 5.4 Gate: `node scripts/test-suite.mjs --own-files` green (AC-1 to AC-7); the evidence gate, after the last merge of the base, run with `env TMPDIR=/var/tmp/d` and `--concurrency=3` only once the coordinator gives this change a slot: its own `pass` row in `evidence.md` naming that prefix and flag in its result column, its `selected` lines naming `plugins/openspec/hooks/specs-strict.test.mjs` by a path under `openspec/changes/`, its extracted lines only (the `selected` lines, the `nested run root:` line if printed, the `suite:` line, the exit line) saved as `proof/gate-evidence.txt`.

## Workflow follow-up

- At the archive the loop ticks this change's own line `approval-words-cut` in `openspec/roadmaps/coordinator.md`.
- In the same archive commit the three absorbed lines are ticked by hand, each with ` (delivered by approval-words-cut)` at its end: `review-round-limit-record` and `delta-strict-canonical-length` in `openspec/roadmaps/coordinator.md`, and `gate-proof-path-edges` in `openspec/roadmaps/suite.md`. A line dropped from the package before the approval is not ticked.
