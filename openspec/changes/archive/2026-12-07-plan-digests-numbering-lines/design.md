# Design

Change: `plan-digests-numbering-lines` · Date: 2026-12-07 · Owner: Kaue (chacal88) · PRD / tech spec:
n/a (sources: [proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md),
[specs/change-stages/spec.md](specs/change-stages/spec.md)). The `devkit-lite` script has no design
stage; this file holds the how the proposal leaves out. Every path and line number was read at the
plan base `0eb731a0` (`origin/main` `04e4baff` plus the commit that opened the change). Paths outside
this folder are written in backticks, not linked.

## Context

**The three readers.** All in `plugins/openspec/hooks/deliver-check.mjs`:

- `approvalState(dir, { release, byPlan })` (`:3111`). With `byPlan` (`:3113`-`:3125`) it compares
  `approval.md`'s `- Plan:` with `planDigest(dir)`. Otherwise (`:3126`-`:3142`) it compares
  `- Readiness:` with the hash of `readiness.md`'s bytes through `maskedBytes(bytes, path,
  ownNumbers(dir, { root }))` (`:3130`). Reached directly or through `changeApproval` (`:3160`).
- `planRevision(dir)` (`:3235`): `{ plan: planDigest(dir), recorded, changed }`.
- `planRevisedSince(root, dir, file)` (`:3220`): the commit that last changed `<dir>/<file>`
  (`git log --topo-order -1`, only when HEAD's blob equals the file on disk) against HEAD, through
  `planDigestAt(root, dir, rev)` (`:3206`) on both sides.

`planDigest(dir)` (`:3199`) and `planDigestAt` both call `digestPlan(read, specs, masking)` (`:3184`),
which hashes `proposal.md`, `design.md`, `tasks.md` (every checkbox read as `[ ]`, `:3194`) and each
`specs/**/*.md`, each entry through `maskedBytes` (`:2528`) with one `masking.numbers` list:
`ownNumbers(dir, { root })` (`:2508`; on disk) or `ownNumbers(dir, { root, rev })`.

**Why a quoted number reads as an edit.** `ownNumbers` answers the records the tree holds numbered,
so each side is masked with its own list. Before the step `docs/adr/feat.md` exists, the list is empty
and `design.md` = `The rule is ADR [feat] (docs/adr/feat.md).\nThe record takes ADR 0002.\n` is hashed
as it is. After the step the list is `[{ number: '0002', slug: 'feat' }]` and `maskNumbers` (`:2586`)
turns both `ADR 0002` back into `ADR [feat]`, so the second line reads `The record takes ADR [feat].`,
a text the plan never held. The same holds for `readiness.md` and for each side of
`planRevisedSince`. A digest is one hash over all the files, so it cannot be judged line by line;
the line rule has to run on the texts before they are hashed.

**What already exists.** `citationLinesNumbered(beforeText, afterText, path, records, changes,
landed)` (`:2648`) accepts a text pair whose every line is equal or the line before through
`rewriteCitations` for each record of `records`, with no line added or removed and, in the folder of
a change named in `changes`, no changed `- ADR:` line (`:2660`) and no `landed` rewrite (`:2663`
returns before `landed` is read). `recordsNumbered(reader, before, after)` (`:2672`) answers the
records `after` holds as `<NNNN>-<slug>.md` where `before` held `<slug>.md` in the same folder, through
`reader.dir` only. `repoReader(root)` (`:2364`) reads a revision. `holdsCitations(path, id)` (`:42`) is
true for a file of `openspec/changes/<id>/` but its `release.md`, so every plan file and
`readiness.md` are in scope with `changes = [id]`.

**The scope sentence.** ADR 0040 decision 2 (accepted, the side this change carries out): "They join
the release-class edits of ADR 0034 decision 5: the readiness verdict, the plan approval (its plan
digest and its release-note line), the evidence and the reviews of the change read them with the
numbers masked back to the slug, so a change the step numbered is judged current exactly as before
the step ran, and the owner is not asked again. Any other edit of those files in the same commit
stays an edit of the plan." The mask stays (D-3: the baseline is read with the mask of its own
revision, and every other file as today); the line rule adds the case the one-sided mask misses.
ADR 0040 decision 1 keeps "a citation of another change's record" as written "because decision 2's
mask knows only the change's own records"; D-2 limits the records to the change's own for the same
reason.

## Goals / Non-Goals

**Goals:** the approval and the readiness hash keep a plan whose only change is the numbering, also
when a file already quoted the number (AC-1); `planRevisedSince` too (AC-2); any other edit in the
same commit is still an edit in the three readers (AC-3); with no record numbered the readers read as
today (AC-4); one test per rule, red before and green after (AC-5).

**Non-Goals:** `citationLinesNumbered`, `recordsNumbered`, `rewriteCitations`, `maskNumbers`,
`maskedBytes`, `ownNumbers`, `releaseOnlyEdit`, `branchReleaseEdit`, `joinCitationEdit`, the train and
`release-merge.mjs` are not edited (`recordsNumbered` is no longer called by this change, D-5a); the
values the approval records; any ADR.

## Decisions

### D-1 The baseline revision

- `approvalState` and `planRevision`: the internal `committedAt(root, dir, file)` answers the commit
  that last changed `<rel>/<file>` (`git log --topo-order -1 --format=%H -- <rel>/<file>`) when
  `git cat-file blob HEAD:<rel>/<file>` equals the file on disk, else null; null on any git error, a
  missing file, no commit of it, or `root` null. It is not new code: it is the first half of
  `planRevisedSince` today (`:3222`-`:3226`), moved out unchanged so that `planRevisedSince` and the
  two readers call one copy (D-5a). Called with `approval.md`.
- `planRevisedSince`: the base it already finds, now through `committedAt(root, dir, file)`.

**Uncommitted `approval.md`.** No baseline: an `approval.md` that differs from HEAD (or is not in
HEAD) was written against the working tree, so its values are compared with the files as they are,
exactly today. Once committed, its own commit is the baseline, and the tree there equals the tree it
was written against when the plan files were committed with it or before it (the flow commits them
first; an approval written over uncommitted plan edits is stale today too).

### D-2 The records and the current tree

`planBaseline(root, dir, since, current)` (new, internal) answers null or
`{ read(rel) -> Buffer | null, numbers, records, prefix, id }`:

- `prefix` = `relative(root, dir)` with `/`, `id` = `basename(dir)`;
- `numbers` = `ownNumbers(dir, { root, rev: since })`, the mask the digest had at `since`;
- `records` = the entries of `ownNumbers(dir, { root, rev: current })` (`current` null: the working
  tree) that `numbers` does not hold with the same slug and number: the change's own records numbered,
  or numbered again, between the two revisions (ADR 0040 decision 1, Context);
- `read(rel)` = the bytes of `<prefix>/<rel>` at `since` through `blobAt` (D-5a), null when missing.

It answers null when `root` or `since` is null, when `records` is empty (no record numbered: AC-4),
or on any thrown git error (caught there). `current` is a revision (`planDigestAt`) or null for the
working tree (`planDigest`, `approvalState`, `planRevision`).

**How the working tree supplies its records: the disk listing, not HEAD.** The working-tree readers
hash the files on disk, and `ownNumbers(dir, { root })` already lists the ADR folders on disk
(`:2513`-`:2516`, `readdirSync` when no `rev` is given), so the records come from the same tree as the
bytes they judge. Using `ownNumbers` on both sides needs no second reader of the working tree and no
call of `recordsNumbered` (whose reader would need a working-tree `dir`); a record renumbered since
(`0002` at `since`, `0003` now) is in `records` too, and the line rule then refuses its lines because
`rewriteCitations` rewrites only `ADR [<slug>]`, so such a file reads as today (D-5).

### D-3 The line rule inside the digest

`numberingOnly(then, now, path, baseline)` (new, internal): both Buffers not null, then
`citationLinesNumbered(then.toString('utf8'), now.toString('utf8'), path, baseline.records,
[baseline.id], [])`. The `landed` argument is never read for a path of the change's own folder
(`:2663`), and a text with a NUL byte is refused by `holdsCitationText` inside it. Equal texts are
accepted (every line equal), so a file the step did not touch reads as its baseline bytes too, which
matters for a file that quoted a number and held no `ADR [<slug>]`.

`digestPlan(read, specs, masking, baseline = null)` keeps its three arguments and its output for a
null `baseline` (every current caller). With a `baseline`, each entry `rel` with current bytes `now`
(after the `tasks.md` checkbox normalisation, now done in one helper applied to both sides) and
baseline bytes `then` = `baseline.read(rel)` (normalised the same way) hashes:

```text
numberingOnly(then, now, `${masking.prefix}/${rel}`, baseline)
  true  -> maskedBytes(then, path, baseline.numbers)      the bytes the digest read at `since`
  false -> maskedBytes(now,  path, masking.numbers)       today's entry
```

The list of spec files is the current one, as today: a spec added or removed since the approval
changes the digest. A missing file is `<missing>`, as today.

- `planDigest(dir, { since = null } = {})`: `planBaseline(root, dir, since, null)` handed to
  `digestPlan`; `planDigest(dir)` is unchanged.
- `planDigestAt(root, dir, rev, { since = null } = {})`: `planBaseline(root, dir, since, rev)`;
  `planDigestAt(root, dir, rev)` is unchanged.

### D-4 The readers: the comparison takes the baseline, the reported values do not

The values a reader reports are the values a writer records: `record-approval`
(`change-loop.mjs:3396`-`:3402`) writes `approval.readiness` and `planDigest(dir)`; the main session
writes `next.readiness` and `next.plan` (`deliver-check.mjs:3343`-`:3353`, from `approval.readiness`
and `planRevision(dir).plan`; `change-loop.mjs:1351`-`:1352`). If a reader reported the baseline
reading, an approval recorded again after the numbering (a release note changed after it, ADR 0052
decision 3 and `noteMoved`) would record a digest that only matches while the old approval commit
is the baseline; once committed it is its own baseline, no record is numbered since, the reading is
today's and the approval goes stale for ever. So:

- `plan` (both `approvalState` with `byPlan` and `planRevision`) and `readiness` stay today's
  values, computed exactly as now.
- The recorded value is compared with today's value first. Only when they differ is the baseline
  read (D-1 with `approval.md`), so the common call costs no extra git call:
  - `byPlan` and `planRevision`: `planDigest(dir, { since })`; when it equals the recorded `- Plan:`,
    the reader reports `recordedPlan` / `recorded` as `plan`.
  - the readiness branch: `planBaseline(root, dir, since, null)`; when it is not null and
    `numberingOnly(then, now, `${prefix}/readiness.md`, baseline)` holds for `readiness.md` at `since`
    and on disk, the baseline hash is `readinessHashOf(maskedBytes(then, path, baseline.numbers))`;
    when it equals the recorded `- Readiness:`, the reader reports `recorded` as `readiness`.
- The keys and their order stay as they are (`status`, `recorded`, `readiness`, then `plan`,
  `recordedPlan` for `byPlan`, then `release`, `recordedRelease`, then `ok`; `plan`, `recorded`,
  `changed` for `planRevision`): the tests of D-11 compare `Object.keys` as lists.
- `ok` and `changed` then read as today from the fields; `noteMoved` (`:3155`) and
  `planApprovalReason` (`:3146`) compare the same fields and keep their answers, so a release note
  changed after the numbering still reads `release note changed after approval`.

`readinessHashOf(bytes)` (new, internal) is the `sha256:<12 hex>` of `:3130`, written once for both
readings. The recorded value in `approval.md` is never rewritten; only the reported `recorded` /
`recordedPlan` says it covers today's files. With the uncommitted rule of D-1, a re-recorded approval
matches today's values while uncommitted and after its commit (no record numbered since it).

`planRevisedSince(root, dir, file)`: `base = committedAt(root, dir, file)`;
`then = planDigestAt(root, dir, base)` (unchanged: at `base` no record is numbered since `base`) and
`now = planDigestAt(root, dir, 'HEAD', { since: base })`; revised when both are not null and differ,
as today. The baseline entry of an accepted file is byte for byte the entry `then` hashed, and every
other entry is today's, so the new reading never finds a revision today's does not.

### D-5 Fallback: exactly today

No `root` (a folder outside `openspec/changes/<id>`), an archived folder (`ownNumbers` answers none
there, `:2511`, so `records` is empty), no commit of `approval.md` or of `file`, an uncommitted
`approval.md`, no own record numbered since the baseline, or a git error inside `planBaseline` or
`committedAt`: the reader computes exactly what it computes now. A file missing on either side, a
file with a NUL byte, a changed line that is not the rewrite of the line before, a line added or
removed, or a changed `- ADR:` line is read as today for that file only, so the digest differs from
the recorded one (AC-3).

### D-5a Helpers: what exists, what is moved, what is new

Searched before adding any (`grep -n "'log'\|Reader\|function git\|execGit" deliver-check.mjs`):

| Need | Existing code | Decision |
|---|---|---|
| The commit that last changed a file, committed as on disk | Inline in `planRevisedSince` (`:3222`-`:3226`); the other `git log` calls (`:1569`, `:1609`, `:2790`, `:4272`) read subjects and ranges | Moved out as `committedAt`; `planRevisedSince` calls it. One copy. |
| A file's bytes at a revision | Two local closures over `execGit` returning a Buffer, in `planDigestAt` (`:3208`, `:3213`) and `planRevisedSince` (`:3223`); `repoReader(root).file` (`:2367`) and `git(root, args)` (`:230`) answer utf8 text, which would alter non-UTF-8 bytes and lose the NUL test of `maskedBytes` | One internal `blobAt(root, rev, path)` (Buffer or null) replaces the two closures' reads and serves `planBaseline` and `committedAt`. |
| The records the working tree holds numbered | `ownNumbers(dir, { root })` (`:2508`, disk listing) | Reused on both sides (D-2); no working-tree reader is added. |
| The records a range numbered | `recordsNumbered` (`:2672`, revisions only) | Not used: `ownNumbers` on both sides already answers the change's own records (D-2). |
| The line rule | `citationLinesNumbered` (`:2648`) | Called as it is through `numberingOnly` (a guard for null bytes and the decoding, D-3). |
| The readiness hash format | Inline at `:3130` | `readinessHashOf(bytes)`, called by both readings so the two cannot drift. |

Every helper stays internal; none is exported, so no test reaches a copy production does not call.
The tests of D-7 go through the exported readers only.

### D-6 Every caller stays compatible

| Caller | Call | After this change |
|---|---|---|
| `flow-check.mjs:318` | `approvalState(dir, { release: false }).ok`, `planRevision(dir)` | same calls; `ok` and `changed` read through D-4 |
| `flow-check.mjs:341` (used at `:589`-`:592`) | `planRevisedSince(root, dir, failed.path)` | same call; D-4 |
| `flow-check.mjs:581`, `:586` | `facts.approvalOk`, `facts.planRevision?.changed` | read the fields above; no change |
| `change-loop.mjs:1805`, `:1806` | `changeApproval(...)`, `planRevision(dir)` | same calls; `approvalDetail` (`:1351`) still carries today's `readiness` and `plan` |
| `change-loop.mjs:1602` | `recorded` / `recordedPlan` truthy | a reported value is never null where the file holds one |
| `change-loop.mjs:2122`-`:2123` | `changeApproval(root, dir)`, the refusal reasons | same; `ok` true after a numbering only |
| `change-loop.mjs:3396`-`:3402` (`recordApproval`) | `approval.readiness`, `planDigest(dir)` | today's values, written as now (D-4) |
| `deliver-check.mjs:3708`, `:3719` | `changeApproval(..., { askedOnly: true })`, `planRevision(dir)` | same calls; `stop-plan-approval` (`:3334`-`:3354`) carries today's values |
| `changeApproval` (`:3160`) | `approvalState(dir, { release, byPlan })` | unchanged signature |
| `train-head-scratch-fixtures.mjs:26`-`:27`, `roadmap-loop-fixtures.mjs:169`, `change-loop-compozy-fixtures.mjs:53` | `approvalState(dir).readiness`, `planDigest(dir)` before writing a new `approval.md` | today's values: those fixtures write their first approval, with no commit of `approval.md` yet, so no baseline (D-1) |
| tests: `release-note.test.mjs:509`-`:559`, `flow-check.test.mjs:3153` and the other files that call these functions | `planDigest(dir)`, `planDigestAt(root, dir, rev)`, `approvalState(dir)` | no second argument: today's values |

**Files the diff touches.** `plugins/openspec/hooks/deliver-check.mjs` and
`plugins/openspec/hooks/release-note.test.mjs` only. `plugins/openspec/hooks/change-loop.mjs` and
`plugins/openspec/hooks/train-loop.mjs` are not touched: `change-loop.mjs` keeps its calls above, and
`train-loop.mjs` calls none of these functions (`grep -ln "approvalState\|planDigest\|planRevision"
plugins/openspec/hooks/*.mjs` outside the tests and fixtures answers `change-loop.mjs`, `flow-check.mjs`
and `deliver-check.mjs` only); neither is in the diff, and task 1.3's check proves it.

`approvalState`'s, `planRevision`'s and `planDigestAt`'s output keys are unchanged; `planDigest` and
`planDigestAt` gain an optional last argument. No export is added; the new helpers are internal. No
hook gains a copy of the `ADR <number>` pattern (`release-note.test.mjs:452` pins `adrNumberRe` as the
one builder): the line rule goes through `citationLinesNumbered`. The archived
`openspec/changes/archive/2026-11-26-release-at-merge/proof/cases.mjs` calls `planDigest(dir)` and is
not run by the suite.

### D-7 Tests

All in `plugins/openspec/hooks/release-note.test.mjs`, after the loop "release-note AC-5 renumber..."
(`:538`-`:559`), next to the round-29 digest tests they extend, each carrying a comment naming its
invariant, the layer (the digest readers of `deliver-check.mjs`) and its suite (this file, a `direct`
entry of `deliver-check.mjs` in `scripts/test-map.json`). Temporary folders come from `tmpFolder`
through `noteRepo` (and for F4 one more `tmpFolder`); no fixtures module changes. Local helpers:

- `quotedPlan({ readiness, commitApproval = true })`: `noteRepo({ extra })` with
  `openspec/changes/feat/design.md` = `The rule is ADR [feat] (docs/adr/feat.md).\nThe record takes ADR 0002.\n`
  and `readiness.md` = `readiness` (default
  `# Readiness\n\n- Status: APPROVED\n\nReviewed ADR [feat]; it takes ADR 0002.\n`), then `approval.md` =
  `- Status: APPROVED`, `- Readiness: <D.approvalState(dir, { release: false }).readiness>`,
  `- Plan: <D.planDigest(dir)>`, committed unless `commitApproval` is false.
- `handNumbering(root, files)`: `git mv docs/adr/feat.md docs/adr/0002-feat.md`, writes `files` (paths
  under the root) and `docs/x.md` numbered, `git add` of exactly those paths and `git commit` without
  `-a`, so an uncommitted or untracked `approval.md` stays as it is.
- `TODAY` = the answers the one-sided mask gives on the quoted fixture after a numbering:
  `approvalState` not ok in both readings, `planRevision(dir).changed` true, and
  `planRevisedSince(root, dir, 'readiness.md')` true when `readiness.md` holds no citation.

The plan's own numbering written by hand: `design.md` =
`The rule is ADR 0002 (docs/adr/0002-feat.md).\nThe record takes ADR 0002.\n` and `readiness.md` with
`ADR [feat]` written `ADR 0002`, which is what the step writes (R1 asserts it on the step's output).

| Test | AC | Case | Expected |
|---|---|---|---|
| R1 plan digest through the step | AC-1, AC-4 | `quotedPlan()`; before the step `ok`, `changed` false and `D.planDigest(dir, { since: 'HEAD' }) === D.planDigest(dir)`; then `assignIn` exit 0 and `design.md` asserted numbered with the quote kept | `approvalState(dir, { release: false, byPlan: true }).ok` true, `planRevision(dir).changed` false, `planRevision(dir).plan === D.planDigest(dir)`, `D.planDigest(dir, { since: <approval commit> })` equal to the recorded `- Plan:` (red before) |
| R2 readiness hash through the step | AC-1, AC-4 | the repository of R1: before the step `ok`; after it `readiness.md` asserted numbered | `approvalState(dir, { release: false }).ok` true, its `recorded` equal to its `readiness` (red before) |
| R3 `planRevisedSince` through the step | AC-2, AC-4 | `quotedPlan({ readiness: '# Readiness\n\n- Status: APPROVED\n' })` (no citation, so the step leaves it and its commit stays the base); before the step false; `assignIn` | `D.planRevisedSince(root, dir, 'readiness.md')` false and `D.planDigestAt(root, dir, 'HEAD', { since: <readiness commit> }) === D.planDigestAt(root, dir, <readiness commit>)` (red before) |
| R4 an approval recorded again after the numbering (guard) | AC-1 | R1's repository after the step: `approval.md` written again with `D.approvalState(dir, { release: false }).readiness` and `D.planDigest(dir)` | uncommitted, both readings `ok` and `changed` false; committed, the same (passes before and after) |
| R5 a real edit on the same line as a numbering | AC-3 | `quotedPlan()` twice: `handNumbering` whose `design.md` first line is the numbering plus `, now stricter` (the citation line itself), and `handNumbering` whose `readiness.md` numbered line is also reworded | first: byPlan `ok` false with `planApprovalReason` `plan changed after approval`, `planRevision(dir).changed` true, and on a third `quotedPlan({ readiness: <no citation> })` with the same commit `planRevisedSince` true; second: readiness `ok` false |
| R6 a real edit in another file beside a numbering-only file | AC-3 | `quotedPlan()`, `handNumbering` with `design.md` numbering only and `proposal.md` with one sentence added (and the same on a no-citation `readiness.md` repository) | byPlan `ok` false, `planRevision(dir).changed` true, `planRevisedSince` true; the readiness hash reads one file, so its "other file" case is R5's second repository |
| R7 a line added beside a numbering | AC-3 | `handNumbering` with `design.md` numbering only plus a third line | byPlan `ok` false, `changed` true, `planRevisedSince` true |
| F1 no base commit | AC-4 | `quotedPlan({ commitApproval: false })` (`approval.md` untracked), `handNumbering` | `TODAY` for `approvalState` (both) and `planRevision` (passes before and after) |
| F2 no numbered record | AC-4 | `quotedPlan()`, then a commit that writes `ADR [feat]` as `ADR 0002` in `design.md` with no rename of the record | `planRevision(dir).changed` true and byPlan `ok` false, as today (an edit, since no record is numbered); `D.planDigest(dir, { since: <approval commit> }) === D.planDigest(dir)` |
| F3 `approval.md` uncommitted | AC-4 | `quotedPlan()`, `handNumbering`, then `approval.md` rewritten on disk with the same values and a new `- Date:` line, not committed | `TODAY` for `approvalState` (both) and `planRevision` |
| F4 a git error | AC-4 | `quotedPlan()`, `handNumbering`, then the working tree copied with `cpSync` into a `tmpFolder` without its `.git` | on the copy, no throw, `TODAY` for `approvalState` (both) and `planRevision`, `planRevisedSince` false (its own git-error answer, as today) |

R1 to R3 fail on the base on their positive case (the one-sided mask) and pass after. R4 to R7 and F1
to F4 pass on the base and after: they are the guards that pin AC-3 and AC-4 (their names say
"guard") and would fail if the line rule accepted too much (R5 to R7) or ran where D-5 forbids it (F1
to F4). Each fallback condition of D-5 that this change adds has its own test: no base commit (F1), no
own record numbered (F2), an uncommitted `approval.md` (F3), a git error (F4). An archived folder and
a folder with no root are covered by the existing tests of D-11 (`deliver-check-records.test.mjs:84`).

### D-8 Docs

`grep -n "own records\|ownNumbers\|plan digest\|readiness hash\|no plan edit" docs/openspec-flow.md`
matches only `:298`, the step's own sentence ("the change's own records only"), and no sentence states how the approval's digests read the numbering: the approval paragraph
("Plan approval on disk", `docs/openspec-flow.md:469`) says what the digest covers and that a plan
revised after the start asks again, and the release-edit sentence of "The own-files rule" (`:445`)
covers the evidence and the reviews only. The rule lives in the `change-stages` spec, which the delta
edits. No doc sentence is edited.

### D-9 Gates and the test map

No script or test file is added or moved, so `scripts/test-map.json` is not edited.
`release-note.test.mjs` is a `direct` entry of `deliver-check.mjs`, so the phase gate
`node scripts/test-suite.mjs --own-files --direct` selects it; `flow-check.test.mjs`,
`change-loop-release-note.test.mjs` and the other files of the `files` list run at the evidence gate
`--own-files`. The time of either gate for `deliver-check.mjs` is not stated in the repository; the
evidence records the measured time with the machine's load (CLAUDE.md).

### D-10 ADR

None. ADR 0040 decision 2 already states the outcome ("judged current exactly as before the step
ran ... Any other edit of those files in the same commit stays an edit of the plan"); this change
makes the readers meet it for a file that quoted the number, with no new choice the record does not
cover. ADR 0052 decision 3's "An edit of `proposal.md`, `tasks.md`, a spec delta or `release.md` after
the approval makes it stale" holds: the numbering is no edit (ADR 0040 decision 2).

### D-11 The existing tests that pin these functions

Found mechanically: `grep -n "approvalState\|planRevision\|planRevisedSince\|planDigest\|planDigestAt"`
over every `*.test.mjs` and `*-fixtures.mjs` of `plugins/` and `scripts/`, and the same files by the
field names (`recordedPlan`, `approval.recorded`, `recorded: `, `.detail.plan`, `.detail.readiness`,
`next.plan`, `next.readiness`, `n.plan`, `n.readiness`, `approval.readiness`, `.plan.changed`).

Why one rule settles every row: the new reading can give another answer than today's only when (a)
the recorded value differs from today's, (b) `approval.md` (or the readiness file) is committed as on
disk, (c) one of the change's own records was numbered after that commit, and (d) a plan file (or
`readiness.md`) quotes, at the baseline, a number that record took. Without (d) the baseline entry of
an accepted file masks to the bytes today's entry hashes. `planDigest` and `planDigestAt` with no
`since` are today's code path. No fixture below writes a quoted own number in a plan file and numbers
the record after a committed approval, so every row stays green unchanged.

| File:lines | What it pins | Stays green unchanged because |
|---|---|---|
| `deliver-check-items.test.mjs:1625`-`:1632`, `:1657`-`:1658` | `next.readiness`, `approval` JSON `{ status, recorded, readiness, ok }`, a stale `recorded` | no ADR record in the fixture: (c) fails; `recorded` stays the file's value |
| `deliver-check-items.test.mjs:1701`, `:1713`-`:1719`, `:1772` | `planDigest(dir)` written and compared, `report.approval` keys in order | no `since`; keys and order kept (D-4) |
| `deliver-check-items.test.mjs:1790`-`:1798` | `approvalState(dir)` deepEqual for no file, current, stale | (c) fails; four keys in order |
| `deliver-check-records.test.mjs:35`-`:99` (`approvedNote`, AC-12) | `ok`, `next.plan`/`readiness`, `Object.keys` lists (`:71`, `:72`, `:92`), an archived folder (`:95`), a folder outside a project (`:99`) | no ADR record: (c) fails; archived and outside folders answer no own numbers (D-5) |
| `deliver-check-records.test.mjs:114`-`:348` (release-note AC-4/AC-5 staleness) | the step's commit through `stepCommit` / `STEP_COMMAND` | no `approval.md` in `noteRepo`: (b) fails; these functions are not asserted |
| `deliver-check-records.test.mjs:476`-`:560` (T51-T55, `startedState`) | `planDigest` per file kind, `planRevision` deepEqual `{ plan, recorded, changed }` | no `since`, no ADR; `startedState` is a stub the functions do not compute |
| `deliver-check-records.test.mjs:915`-`:1019` (lite-plan-approval T4) | `approvalState` byPlan deepEqual, `PLAN_KEYS` order, `planApprovalReason` | no ADR record: (c) fails; key order kept |
| `release-note.test.mjs:509`-`:559` (round-29 digest and renumber) | `planDigest`, `approvalState(dir).readiness`, `planDigestAt` equal across the step | no `approval.md`, no `since` argument: today's path |
| `flow-check.test.mjs:380`-`:385`, `:2943`-`:2980`, `:3244` | `approvalState` deepEqual and `ok` | no ADR record: (c) fails |
| `flow-check.test.mjs:1050`-`:1075` (`releaseStagesReadout`) | evidence and review stages after `stepCommit` | the plan files hold no quoted own number: (d) fails; approval and readiness not asserted |
| `flow-check.test.mjs:3153`-`:3173` (readiness-after-plan-fix AC-1) | `planDigestAt` per revision, `planRevisedSince` true/false | no ADR record: `planBaseline` is null, today's answer |
| `change-loop-declared-ends.test.mjs:390`-`:391`, `:413`-`:415`, `:445`-`:446`, `:489`-`:490`, `:518`-`:519` | `detail.readiness`, `detail.plan`, `planRevision(dir).changed` false | reported values stay today's (D-4); no ADR record |
| `change-loop-compozy-record.test.mjs:44`-`:47`, `:96`, `:109`-`:110`, `:123`-`:124`, `:418` | `record-approval`'s written text and `ok` | the writer's values stay today's (D-4); no numbering |
| `change-loop-compozy.test.mjs:1805`; `:933`, `:953`-`:954`, `:1621` | `planDigest(dir)` written; stub approval objects | no `since`; stubs are not computed |
| `change-loop-guard-modes.test.mjs:606`-`:612`, `:639`, `:653`-`:654`, `:672`-`:673` | `detail.plan`, `detail.readiness`, stub approvals | reported values stay today's; stubs not computed |
| `change-loop-post-merge.test.mjs:457`, `:481`-`:482` | `approvalState(dir).readiness` written, `ok` | `approval.md` put without a commit: (b) fails |
| `change-loop-release-note.test.mjs:60` | readiness hash written into `approval.md` | not committed, no numbering |
| `train-head.test.mjs:712`-`:727` (S1) | `ok`, then `ok` false with `recorded !== readiness` after a readiness edit | `docs/adr/foo.md` is never numbered: (c) fails, `recorded` stays the file's value |
| `roadmap-loop-followups.test.mjs:948`, `:957`-`:958`; `roadmap-loop-conductor.test.mjs:898`-`:899` | `planDigest` written, `detail.plan`, readiness written | no numbering |
| Fixtures `train-head-scratch-fixtures.mjs:26`-`:27`, `roadmap-loop-fixtures.mjs:169`, `change-loop-compozy-fixtures.mjs:53` | first approval written from today's values | no committed `approval.md` before: (b) fails |
| Stubs `delivery-models-fixtures.mjs:69`, `test-fixtures.mjs:827`, `release-tags.test.mjs:521`, `delivery-train-archives.test.mjs:368`, `change-loop-next.test.mjs:248`, `:256`, `:503`-`:504`, `:853`, `deliver-check-cli.test.mjs:787` | literal approval objects, `detail.readiness`, a skill row's text | not computed by these functions |

Selection, read from `scripts/test-map.json`: `release-note.test.mjs`, `deliver-check-items.test.mjs`,
`deliver-check-records.test.mjs`, `deliver-check-cli.test.mjs` and `release-tags.test.mjs` are
`direct` entries of `deliver-check.mjs` (phase gate); every other test file of this table is in its
`files` list (evidence gate) except `train-head.test.mjs` and `roadmap-loop-conductor.test.mjs`, which
neither gate selects, so task 2.2 runs those two alone.

## Alternatives considered

| Option | Why not |
|---|---|
| Mask both sides with the records the current tree holds | The side before would turn a quoted `ADR 0002` into `ADR [feat]` too, but the recorded digest was hashed without it; the recorded values cannot be recomputed. |
| Report the baseline reading as `plan` / `readiness` | A writer would record it, and the approval goes stale after its own commit (D-4). |
| Judge the digest by comparing the two whole texts with a symmetric mask | Accepts a line where the quoted number moved or a citation was reworded into the number by hand, which ADR 0040 decision 2 keeps an edit; the line rule is the train's and the branch's already. |
| Read the baseline from HEAD's listing instead of the disk | The bytes judged are the disk's; an uncommitted numbering would be judged against records the tree does not show (D-2). |
| A working-tree reader for `recordsNumbered` | A second copy of the disk listing `ownNumbers` already does (D-5a). |
| A new option on `approvalState` / `changeApproval` for writers | Every writer would need it; keeping the reported values today's needs none (D-4). |

Rollback: revert the commit; the readers go back to the one-sided mask, no data or record changes.

## Implementation plan

Order: tests (red), `deliver-check.mjs`, then the evidence. One surface: the `devkit-openspec` pack.

**File structure.** Modify `plugins/openspec/hooks/deliver-check.mjs` (D-1 to D-5) and
`plugins/openspec/hooks/release-note.test.mjs` (D-7). Create nothing outside this folder (its
`proof/` and `evidence.md` come from the run). Delete nothing.

**Estimate.** Optimistic 4 h, likely 6 h, pessimistic 10 h (a second base merge into
`deliver-check.mjs`, or the fake git missing a form the baseline reads).

| Component | Hours | Type | Risk |
|---|---|---|---|
| R1 to R7 and F1 to F4 tests and their helpers, red run | 2.5 | Testing | LOW |
| `committedAt` (moved), `blobAt`, `planBaseline`, `numberingOnly`, `readinessHashOf` | 1 | Core | MEDIUM |
| `digestPlan`, `planDigest`, `planDigestAt`, the three readers | 1 | Core | MEDIUM |
| Gates, alone runs (fake and real git), evidence | 1.5 | Testing | MEDIUM |

**Risks.**

| Risk | P × I | Mitigation |
|---|---|---|
| The fake git of the suite answers a folder with no `.git` (F4) otherwise than real git | LOW × LOW | F4 asserts only that nothing throws and today's answers; task 2.2 runs the file on real git. |
| The fake git of the suite lacks a command form the baseline uses | LOW × MEDIUM | Every form is one `planRevisedSince`, `planDigestAt` and `repoReader` already run (`log --topo-order -1 --format=%H --`, `cat-file blob`, `ls-tree --name-only`); task 2.2 runs the file on real git too. |
| A reported `recorded` that is not the file's literal value confuses a reader | LOW × LOW | Only after a numbering whose baseline matches; every reader (D-6) compares it with `readiness` / `plan` or tests it for null; R1, R2 and R4 pin it. |
| Extra git calls slow a hot reader | LOW × LOW | The baseline is read only when the recorded value differs from today's (D-4). |
| The step refuses a plan that quotes the number it gives | LOW × HIGH | `branch-numbering-line-rule` ran the step to exit 0 with a quoted number in `docs/x.md` and in the record; R1 asserts the exit code and the texts first. |
| A sibling change moves a function D-6 names | MEDIUM × LOW | Tasks 1.1 and 2.1 merge the base and edit `proposal.md` and `tasks.md` in the same commit (CLAUDE.md). |

**Assumptions.** The step commits its numbering (`release-merge.mjs`, as the round-29 tests at
`release-note.test.mjs:515` read it); the flow commits `approval.md` after the plan files it covers
(`record-approval` writes it over a committed plan; D-1); the train's join numbers a plan with the
same rewrite as `assign-release` (ADR 0040 decision 1), so the tests through `assignIn` cover both.

**Dependencies.** `citationLinesNumbered` as `train-citation-either-rewrite` left it (archived);
`ownNumbers` and the mask of `round-29-link-and-criteria-fixes` (archived); ADR 0040 decisions 1 and
2; the `change-stages` requirement "The numbering of a change's own records is no plan edit".
