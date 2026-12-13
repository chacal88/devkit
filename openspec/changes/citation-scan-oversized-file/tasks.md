<!-- devkit-stage tasks result=passed attempt=1 commit=80779a4de90f4be0a3101263829f0c85e711ed4d -->
# Tasks

Change: `citation-scan-oversized-file` · Date: 2026-12-13 · Owner: the roadmap coordinator, as the owner's delegate ·
PRD / tech spec: n/a (`requirements.md`, `proposal.md`, `specs/change-delivery/spec.md`, `release.md`). Script:
`devkit-lite`, so there is no `design.md`: the how is below, H-1 to H-6. Plan base: `80779a4d` on `main`. One phase.

After the plan approval, the plan files (`proposal.md`, the spec delta, `release.md` and this `tasks.md`) are not
edited but for ticks: each task's box is ticked in this `tasks.md` when the task is done, the loop reads the ticks
here, and a tick does not make the approval stale, while any other edit of a plan file does.

A file under `proof/` keeps the extracted lines of a run only (the `selected` lines, the test names with their
result, the `suite:` line, the exit line), never the raw log, with no home path, login or host name in it.

## Test table

Each new test opens with a comment naming its invariant, its layer and its suite, as its neighbours do. "Real"
tests call `realGit(t)` first (ADR 0041 decision 5: the fake applies no `maxBuffer`, reads no `diff.*` setting
of the repository, and has no gitlink); the others run on the fake git of the file, or on real git where the
file has no fake (`release-merge.test.mjs`). "Before 1.4" is what the plan expects of the run of task 1.3, on the
code of the plan base; that run records the measured result.

| id | file (`plugins/openspec/hooks/`) | test name | git | covers | before 1.4 |
| --- | --- | --- | --- | --- | --- |
| T1 | `release-note.test.mjs` | `citation-scan-oversized-file AC-1 state: a changed head file over the read buffer makes the release state an error naming it` | real | AC-1, the release state | red |
| T2 | `release-note.test.mjs` | `citation-scan-oversized-file AC-3 state: a binary head file over the read buffer makes the release state an error naming it` | real | AC-3 | red |
| T3 | `release-note.test.mjs` | `citation-scan-oversized-file AC-4 state: a deleted path, the old name of a rename and a binary file under the buffer do not block` | fake | AC-4: asserts each of the three variants, one labelled assertion each | green |
| T4 | `release-note.test.mjs` | `citation-scan-oversized-file AC-4 state: a changed gitlink does not block` | real | AC-4, the gitlink | green |
| T5 | `release-note.test.mjs` | `citation-scan-oversized-file AC-6 citation: a wrapped citation of which the branch adds only the ADR line is refused` | fake | AC-6, the `ADR` line | red |
| T6 | `release-note.test.mjs` | `citation-scan-oversized-file AC-6 citation: a wrapped citation of which the branch adds only the bracket line is refused while its ADR has not landed, and numbered once it has` | fake | AC-6, the bracket line; replaces the limit test (H-2) | red |
| T7 | `release-note.test.mjs` | `citation-scan-oversized-file AC-6 citation (guard): a wrapped citation the base holds whole, between two added lines, is not refused` | fake | AC-6, the base holds both lines | green |
| T8 | `release-note.test.mjs` | `citation-scan-oversized-file AC-7 citation: with diff.interHunkContext set, two added lines of different hunks are no wrapped citation` | real | AC-7 | red |
| T9 | `release-merge.test.mjs` | `citation-scan-oversized-file AC-2 assign: a changed file over the read buffer refuses --assign, which commits nothing` | real | AC-2, `--assign` | red |
| T10 | `release-merge.test.mjs` | `citation-scan-oversized-file AC-2 join: a changed file over the read buffer refuses the train's join, which commits nothing` | real | AC-2, the join | red |
| T11 | `deliver-check-own-files.test.mjs` | `citation-scan-oversized-file AC-1 row N4: a changed head file over the read buffer blocks the delivery naming it` | real | AC-1, the delivery checker | red |
| T12 | `deliver-check-own-files.test.mjs` | `citation-scan-oversized-file AC-5 contentTouched: a merge that changes the branch's lines is touched whatever diff.external, a textconv driver or color.diff say` | real | AC-5: asserts the case with no setting and each of `diff.external`, the textconv driver and `color.diff=always`, one labelled assertion each | red |
| T13 | `deliver-check-own-files.test.mjs` | `citation-scan-oversized-file AC-5 contentTouched: a git diff of the comparison that fails answers touched` | real | AC-5, a failing `git` | green |
| T14 | `deliver-check-own-files.test.mjs` | `citation-scan-oversized-file AC-5 contentTouched: with diff.interHunkContext set, a merge between two of the branch's hunks is not touched` | real | AC-5, the inter-hunk pin of `contentTouched` | red |
| T15 | `deliver-check-merge-mode.test.mjs` | `citation-scan-oversized-file AC-9 a noted change whose pull request head is not in local history keeps stop-merge-setup` | fake | AC-9, the test | green |
| T16 | `git-fake.test.mjs` | `citation-scan-oversized-file F-1 reads: diff -U1 with diff.interHunkContext pinned, and ls-tree -z of one path, answer as git does` | both (differential) | the fake's parity for the two new forms (H-2) | green |
| T17 | `release-note.test.mjs` | `citation-scan-oversized-file AC-7 citation: with diff.suppressBlankEmpty set, a blank context line still separates ADR from a bracket` | real | AC-7, a blank context line git prints with no leading space | added after task 1.4; its red is mutation M7 |
| T18 | `release-note.test.mjs` | `citation-scan-oversized-file review-1 AC-6 citation: with GIT_DIFF_OPTS set, a wrapped citation of which the branch adds only the ADR line is still read` | real | AC-6, review round 1 | added by the fix; its red is mutation M8 |
| T19 | `deliver-check-own-files.test.mjs` | `citation-scan-oversized-file review-1 AC-5 contentTouched: with GIT_DIFF_OPTS set, a merge between two of the branch's hunks is not touched` | real | AC-5, review round 1 | added by the fix; its red is mutation M8 |
| T20 | `release-note.test.mjs` | `citation-scan-oversized-file review-1 AC-6 citation: a citation added in a second hunk of a file is refused` | fake | AC-6, every hunk of a file is read | green; its red is mutation M9 |
| T21 | `release-note.test.mjs` | `citation-scan-oversized-file review-1 AC-6 citation: a wrapped citation across the no-newline marker is refused` | fake | AC-6, the marker is not a line | green; its red is mutation M10 |
| T22 | `release-note.test.mjs` | `citation-scan-oversized-file AC-1 reader: a git show result that carries an error is no file text, whatever its status` | injected runner (`useGit`) | AC-1, AC-3: `repoReader.file` answers `null` for status 0 with `ENOBUFS`, and the text for status 0 with no error; platform independent | red on the reader of today |

Existing tests the change edits: `rewrite-citations-wrapped-adr review-1 AC-4 limit: a wrapped citation of which
the branch adds one line is read only for the change's own ADR` (`release-note.test.mjs`) is removed, since it
pinned the limit this change closes, and T6 replaces it. In `merge-setup-release-note T10 the walk on a branch
behind its base: ...` (`deliver-check-merge-mode.test.mjs`), the assertion on
`first.taken.indexOf('assign-release')` is removed and the rest of the test is unchanged (AC-9).

Existing tests that pin the changed rules, searched at the plan base by the names `citationsOf`,
`addedLinesOf`, `contentTouched`, `cannot read the ADR citations`, `adds one line`, `two hunks`, `-U0` and
`without a conflict`. They stay unedited and green, each for the reason given:

- `rewrite-citations-wrapped-adr AC-4 citation (guard): halves on two hunks or across a blank line are no
  citation`: the two added lines are four unchanged lines apart, more than the two that `-U1` joins.
- `train-citation-scan-added-lines AC-1 row N4: a citation the base already holds ...`: the citation stands whole
  on a context line, and no part of it overlaps the added line.
- `train-citation-scan-added-lines AC-3 row N4: a citation only on a line the branch removes is not read`: a
  removed line is not on the new side.
- `train-citation-scan-added-lines AC-6 ...` in `release-note.test.mjs`, `release-merge.test.mjs` and
  `deliver-check-own-files.test.mjs`: the `git diff exited 128: ` message stays as it is.
- `own-files-by-content AC-6 contentTouched counts an overlap and a deletion point` and the other
  `own-files-by-content AC-6` tests: the contract of `contentTouched` does not change.
- `train-citation-scan-added-lines F-1 reads: diff -U0 with ...` (`git-fake.test.mjs`): the forms it checks stay.

The criteria and their variants:

- AC-1: the release state is covered by T1, the delivery checker by T11.
- AC-2: `--assign` is covered by T9, the train's join by T10.
- AC-3: the binary file over the buffer is covered by T2. The checker, the step and the join read that one
  release state through `releaseStateAt`, and the scan decides on the failed read before it looks for a NUL
  byte, so T11, T9 and T10, run on the text file, cover the binary file's callers too. The spec delta's
  scenario "A binary file over the read buffer" states it.
- AC-4: the deleted path, the renamed-away path and the binary file under the buffer are covered by T3, which
  asserts each. The gitlink is covered by T4.
- AC-5: `diff.external` and the textconv driver are covered by T12, which asserts each. A failing `git` is
  covered by T13, and by the existing `own-files-by-content AC-6 contentTouched counts an overlap and a deletion
  point` (its `'a git failure'` assertion).
- AC-6: the `ADR` line added is covered by T5, the bracket line added by T6, both lines held by the base by T7.
- AC-7 is covered by T8. AC-8 is covered by the checks of task 1.5.
- AC-9: the spec sentence is covered by the delta and the check of task 1.7, the test by T15, and the dropped
  assertion by the check of task 1.2.

## The how

- H-1 The code: `plugins/openspec/hooks/deliver-check.mjs` only.
  - Two module constants beside `citationsOf`, with a comment that cites `docs/conventions.md`:
    `DIFF_SETTINGS`, the global options `-c color.diff=false -c diff.interHunkContext=0`, `diffEnv()`, the
    environment without `GIT_DIFF_OPTS` (added by review round 1: it overrides `-U<n>`), and `DIFF_PLAIN`,
    the diff flags `--no-ext-diff --no-textconv`. These two constants are the one definition both readers use.
  - `citationsOf`:
    - Its local `diff` helper becomes a helper of any subcommand. It runs `git -C <root> --literal-pathspecs
      <DIFF_SETTINGS> <sub> <args>` with the same `maxBuffer`. On a failure it throws the `ReleaseError`
      `cannot read the ADR citations: git <sub> exited <n>[: <first stderr line>]` or `... git <sub> failed:
      <code>`, so the messages for `diff` are the same as today.
    - The name list is read as today. For each listed path, when `reader.file(head, path)` answers `null`, the
      scan runs `ls-tree -z <head> -- <path>`. An empty answer (the head has no such path) or an entry whose
      type, the second field, is `commit` (a gitlink) skips the path. Any other answer throws the `ReleaseError`
      `cannot read the ADR citations: git show cannot read <path> at the head`. A text that holds a NUL byte is
      skipped, as today.
    - Each path that is kept is read with `diff -U1 <DIFF_PLAIN> --text --no-renames <mergeBase> <head> --
      <path>`.
    - The matches of `adrCitationRe()` are run on each hunk text that `hunksOf` returns. A match counts when its
      span `[index, index + length)` overlaps the span of an added line of that hunk, and when its slug is not
      `own` and not already listed. The note's text (`noteText`) is matched whole, as today.
    - The comment above `citationsOf` names the unreadable-file error, the skipped paths, the context line and
      the overlap rule.
  - `addedLinesOf` is replaced by `hunksOf(patch)`, which returns one `{ text, added }` per hunk. `text` holds
    the hunk's new-side lines joined by `\n`: the context lines (` `) and the added lines (`+`) without their
    first character, while removed lines (`-`) and the `\ No newline at end of file` marker are left out.
    `added` lists the `[start, end)` character spans of the added lines in `text`. As today, a line is read
    only between a `@@` header and the next `diff --git ` line. An empty line inside a hunk is an empty context line (`diff.suppressBlankEmpty` prints it with no leading space); the empty element after the patch's last newline is not one. No text joins two hunks, so no citation is read
    across them. Its comment says so.
  - `contentTouched`: `branchDiff` and `mergeDiff` become `git(root, [...DIFF_SETTINGS, 'diff', '-U0',
    ...DIFF_PLAIN, '--no-renames', <from>, <to>, '--', path])`. The `--numstat` reads, the `--name-status` read
    and the `catch` that answers `true` stay as they are.
  - `repoReader.file`: `return r.status === 0 && !r.error ? r.stdout : null;`. A `git show` over `maxBuffer` can
    come back with status 0 and `ENOBUFS`, its output in `stdout`; without the `error` test that output passes as
    the file's text.
  - `repoReader.dir`, `citedAt`, `textAt`, `releaseStateAt` and every other function stay unchanged.
  - Checked for the same hole (a git result judged by `status` alone), and left as they are, since each needs more
    than 64 MiB of names or commit messages: `repoReader.dir` (`ls-tree --name-only` of one folder; a lost listing
    reads as an ADR not landed, which refuses), the `git grep -l` of the citing files and the `git log` of the
    step's own commits, both outside the reader. `git show` in `textAt` and `cat-file` run through `execGit`,
    which throws on such a result; `citationsOf`'s own reads already test `r.error`.
- H-2 The tests (the Test table).
  - The three files that build a file over the buffer each hold one local constant, `const OVER_BUFFER = 64 *
    1024 * 1024 + 1;`, with a comment naming the read buffer of `repoReader` in `deliver-check.mjs`. A shared
    fixture would edit `deliver-check-fixtures.mjs`, which `release-merge.test.mjs` does not import, and its map
    entry would change.
  - T1 and T11: the base holds `docs/spec.md` as `Keep.\n`, and the head holds `Keep.\nAmends ADR [other].\n`
    followed by `OVER_BUFFER` times `x`. Each test asserts `kind` `error` and `why` `release`, with the exact
    error `cannot read the ADR citations: git show cannot read docs/spec.md at the head`. T11 builds the repo
    with `noteShip`, `tickAll` and `relNext`, and asserts the step `blocked` with that reason.
  - T2: the same as T1, with `docs/data.md` whose head text holds a NUL byte before the filler.
  - T3: `docs/old.md`, held by the base, is deleted. `docs/a.md` is moved to `docs/b.md` with `git mv`.
    `docs/c.md` becomes `x\0y\nAmends ADR [other].\n`. The state is not `error`, and `citations.unlanded` is
    `[]`. Each case is in a repo of its own, with a label.
  - T4: the branch adds the gitlink `vendor/lib` by `git update-index --add --cacheinfo 160000,<40 hex>,vendor/lib`,
    then commits with `git commit -q -m` and not with `commitAll`, whose `add -A` would stage the missing folder
    as a deletion. The state is not `error`.
  - T5: the base holds `docs/y.md` `Keep.\n[other].\n`, and the branch changes `Keep.` to `Amends ADR`. The test
    uses `assignIn`, asserts exit 2 and the error `ADR [other] is cited but has not landed on main; it lands
    with its own change`, the head unchanged and the status clean.
  - T6 keeps the three repos of the removed limit test, with the base `Amends ADR\nTBD.\n` and the branch writing
    `[<slug>].`. Unlanded `other` exits 2 as in T5. Landed `other` exits 0, and `docs/y.md` reads
    `Amends ADR\n0002.\n`. The change's own `feat` exits 0, and the file reads `Amends ADR\n0002.\n`.
  - T7: the base holds `docs/y.md` `a\nAmends ADR\n[other].\nb\n`, and the branch adds `X` after `a` and `Y`
    after `[other].`. One `-U1` hunk then holds both lines of the citation as context. The test asserts exit 0
    and the file unchanged.
  - T8: `git config diff.interHunkContext 5` is set on the repo of the first case of the two-hunks guard test
    (`a\nb\nc\nd\ne\n`, with `see ADR` added after `a` and `[other] here` after `e`). The test asserts exit 0
    and the file unchanged.
  - T9: `notedRepo({ adr: false, files: { 'docs/big.md': <the T1 head text> } })`, then `assign(root)`. The
    test asserts exit 2, `out.error` equal to the T1 error naming `docs/big.md`, and `asItWas(root, oldHead)`.
  - T10: the same repo, then `R.numberRelease(..., merging: true, label: 'the train')` on the detached tip, as
    the existing `train-citation-scan-added-lines AC-6 step and join` test does. This is the core that the
    `--merge` branch of `release-merge.mjs` calls. The test asserts `code` 2, that error, the head at the tip
    and a clean status.
  - T12: its own repo from `gitRepo` with `.gitattributes` `src/a.ts merge=union diff=empty` and `src/a.ts`
    `ownLines()`. The branch deletes `line 5`, and main rewrites it to `main 5`. `git merge -q --no-ff -m m main`
    on the branch merges clean through the union driver, and the merge puts `main 5` at the point where the
    branch deleted. `contentTouched(root, <merge>, 'src/a.ts')` is `true` with no setting, then with each
    setting in turn, each set and unset by label: `diff.external true`, `diff.empty.textconv true` and
    `color.diff always`. This was measured on git 2.50.1 by hand: with no setting the ranges touch, and with
    `diff.external` or the textconv driver the `-U0` patch holds no `@@` line.
  - T13: `ownFilesRepo({ onMain: ownBrings({ 'src/a.ts': ownLines('line 1', 'main 12') }) })`, then `git config
    diff.orderFile <missing file>`. `contentTouched` is `true`. Without the setting, the existing test reads
    `false` for that merge.
  - T14: its own repo of `ownLines()`. The branch writes `ownLines('branch 1', 'branch 12')`, main changes line 6,
    and the merge is clean. With `git config diff.interHunkContext 10`, `contentTouched` is `false`. This was
    measured by hand: that setting joins the branch's two `-U0` hunks into one, and `--inter-hunk-context=0`
    or `-c diff.interHunkContext=0` splits them again.
  - T15: `behindRepo()`, then `walkTo(t, 'assign-release')`, then `setPrHead(t, { headRefOid: 'f'.repeat(40) })`.
    `nextStep(collectState(...))` is `stop-merge-setup` with `missing` `[WF_LINE]` and the reason ending with
    `MUST_MERGE`. Its text holds no `first.taken.indexOf` and no `indexOf('assign-release')`.
  - T16, in the style of `train-citation-scan-added-lines F-1 reads`:
    - It runs `--literal-pathspecs -c color.diff=false -c diff.interHunkContext=0 diff -U1 --no-ext-diff
      --no-textconv --text --no-renames HEAD~1 HEAD -- <path>` on a file with two added lines two unchanged
      lines apart (one hunk) and on one with them three apart (two hunks), and once more with `git config
      diff.interHunkContext 5` set first.
    - It runs `ls-tree -z HEAD -- <path>` under the same global options for a top-level file, a nested file
      and a path the head does not hold.
    - `scripts/git-fake.mjs` takes these forms at the plan base (`cmdDiff` reads any `-U<n>`, `run` takes any
      `-c`, and `cmdLsTree` takes `-z` and paths after `--`), so the fake is not edited. Should T16 fail, H-6's
      first risk applies.
- H-3 Gate selection, by the rules of `scripts/test-suite.mjs` on `scripts/test-map.json` at the plan base. The
  own files are `deliver-check.mjs` (S4: its 68 files), the five test files (S1: four are among the 68, and
  `git-fake.test.mjs` is not), S8's scanners (`test-map-documents.test.mjs` and `test-tmp.test.mjs` are not
  among the 68), `docs/openspec-flow.md` (S4: it adds `plugins/core/skills/review-change/scripts/review-round.test.mjs`),
  `docs/conventions.md` (S6: nothing) and the files under `openspec/` (S5: nothing). That makes 72 files. A merge
  of the base that moves the map moves the figure, and the gate's `selected` lines are the record.
- H-4 Runs.
  - Every suite run waits for the machine's slot (the conducting session asks for it), runs as a background
    command of the tool and never with a shell `&`, with `TMPDIR=/var/tmp/co` (11 bytes or fewer) and
    `--concurrency=3`, and with no other suite on the machine. The whole-suite lock covers every run.
  - Before a run of the files that write a 64 MiB file (T1, T2, T9, T10, T11), `df -h /` shows space.
  - The evidence row's command cell is the literal command of the gate task, and the `env` prefix and the flag go
    in its result column (`docs/conventions.md`).
- H-5 Mutations. These are a floor. Each is a scratch edit of `deliver-check.mjs` that the implementer applies and
  later puts back by an edit, never by a git restore. The `sha256sum` of the file is recorded before the edit
  and checked after the put-back. The conducting session runs the named file alone, and the result goes to
  `proof/mutations.txt` as test names and the `suite:` line.
  - M1, in `citationsOf`: the `throw` of the unreadable path becomes `return false`. Red: T1 and T2 in
    `release-note.test.mjs`.
  - M2, in `citationsOf`: the skip condition (an empty `ls-tree` answer, or type `commit`) becomes `false`. Red:
    T3 (its rename label) and T4 in `release-note.test.mjs`.
  - M3, in `citationsOf`: the overlap test becomes `true`. Red: T7 in `release-note.test.mjs`.
  - M4, in `citationsOf`: `'-U1'` becomes `'-U0'`. Red: T5 and T6 in `release-note.test.mjs`.
  - M5, in `contentTouched` only: `...DIFF_PLAIN,` is removed from the two `-U0` reads. Red: T12 in
    `deliver-check-own-files.test.mjs` (its `diff.external` and textconv labels).
  - M6, in `contentTouched` only: `...DIFF_SETTINGS,` is removed from the two `-U0` reads. Red: T12 (its colour
    label) and T14 in `deliver-check-own-files.test.mjs`.
  - M7, in `hunksOf`: an empty line is no longer read as a context line. Red: T17 in `release-note.test.mjs`.
  - M8, in `diffEnv`: the `delete` of `GIT_DIFF_OPTS` is removed. Red: T18 and T19.
  - M9, in `hunksOf`: only the first hunk is returned. Red: T20.
  - M10, in `hunksOf`: every line but a removed one is read. Red: T21.
  - M11, in `repoReader.file`: `&& !r.error` is removed. Red: T22.
  - Not separately provable: the `-c diff.interHunkContext=0` of `citationsOf`. With context lines kept, a joined
    hunk holds the real lines between its parts, so T8 is green with or without the pin. T8 is red at the plan
    base, where `addedLinesOf` dropped those lines. The pin stays because both readers share `DIFF_SETTINGS`.
  - Not tested: a failing `ls-tree`. No setting makes `ls-tree` of a revision fail while the `diff` of the same
    revision passes. Its throw is the subcommand helper whose `diff` failures the `train-citation-scan-added-lines
    AC-6` tests pin, and it refuses rather than passes.
- H-6 Estimate, risks, assumptions, dependencies.
  - Estimate: 5 h optimistic, 8 h likely, 13 h pessimistic.
  - Effort:

    | component | hours | type | risk |
    | --- | --- | --- | --- |
    | `citationsOf`, `hunksOf`, the constants (1.4) | 2 | Core | MEDIUM |
    | `contentTouched` flags (1.4) | 0.5 | Core | LOW |
    | the new tests, the replaced test and the dropped assertion (1.2) | 3 | Testing | MEDIUM |
    | `docs/conventions.md`, `docs/openspec-flow.md` (1.5) | 0.5 | Documentation | LOW |
    | red, green, real-git and mutation runs (1.3, 1.6, 1.8, 1.9) | 1.5 | Testing | MEDIUM |
    | gates (1.10 to 1.12) | 0.5 | Testing | LOW |

  - Risks:
    - The fake's `-U1` hunks or its `ls-tree` answer differ from git's (LOW × MEDIUM). Mitigation: T16 runs both
      modes, and task 1.8 runs the five files on real git. If T16 fails, the fake's fix is a plan revision:
      editing `scripts/git-fake.mjs`, a shared helper, widens the gate to every fast test that uses it. The
      conducting session asks the coordinator before any edit of that file.
    - A test that writes 64 MiB is slow or runs out of disk under load (LOW × MEDIUM). Mitigation: the filler is
      one repeated character, which git compresses to a small blob, and H-4 checks the disk first. Task 1.6
      records each such test's time.
    - In T11, another check of the checker reads the big file first and blocks with another reason (LOW × LOW).
      Mitigation: T11 asserts the exact reason, and task 1.3 shows what blocks at the base.
    - In T6, the landed `other` is not numbered by the step's rewrite (LOW × MEDIUM). The plan expects the rewrite
      to number every listed `cited` slug that has landed, as `rewrite-citations-wrapped-adr AC-4 citation: a
      wrapped citation of another change's ADR the base numbered is numbered too` shows. Mitigation: if the run
      of 1.6 disagrees, the session stops and asks the coordinator, and no plan file is edited without approval.
    - A sibling change edits `citationsOf` or `contentTouched` before the merge (MEDIUM × MEDIUM). Mitigation:
      task 1.1 merges the base first, and a merge that brings either function goes to the coordinator for an
      order.
  - Assumptions:
    - `git show` of a path over `maxBuffer` carries `ENOBUFS`, with status `null` when Node kills git first and
      status 0 when git exits first. The plan first assumed `null` only, measured on macOS with a 3 MB file; the
      Linux `check` run of the pull request showed the other case.
    - `ls-tree -z <rev> -- <path>` prints nothing for an absent path and `160000 commit` for a gitlink, while
      `git show` of a gitlink exits 128. This was measured on git 2.50.1, `:x.md` and `a[1].md` included.
    - `--numstat` runs no textconv: a binary file still reads as binary with a textconv driver set. This was
      measured on git 2.50.1.
    - A `-c` option on the command line beats the repository's config, `GIT_CONFIG_PARAMETERS` and
      `GIT_CONFIG_COUNT`. This was measured on git 2.50.1 for `diff.interHunkContext` and `color.diff`.
  - Dependencies: `train-citation-scan-added-lines`, `rewrite-citations-wrapped-adr` and
    `merge-setup-release-note`, all archived on `main` at the plan base.

## 1. The package (one phase; exit gate 1.10, 1.11, 1.12)

- [x] 1.1 Conductor: `git fetch origin main`, and when `origin/main` moved past `80779a4d`, `git merge origin/main`
  before any edit. When the merge brings a change to `citationsOf`, `addedLinesOf`, `contentTouched`,
  `scripts/git-fake.mjs` or `scripts/test-map.json`, stop and ask the coordinator before task 1.2. Check:
  `git merge-base --is-ancestor origin/main HEAD` exits 0.
- [x] 1.2 Write the tests T1 to T16 of the Test table and H-2 in the five test files, remove the limit test that T6
  replaces, and drop the T10 assertion. Files: `plugins/openspec/hooks/release-note.test.mjs`,
  `release-merge.test.mjs`, `deliver-check-own-files.test.mjs`, `deliver-check-merge-mode.test.mjs` and
  `git-fake.test.mjs`. Check: `node --check` passes on each of the five files.
  `grep -c "^test('citation-scan-oversized-file" <file>` prints 8 for `release-note.test.mjs`, 2 for
  `release-merge.test.mjs`, 4 for `deliver-check-own-files.test.mjs`, 1 for
  `deliver-check-merge-mode.test.mjs` and 1 for `git-fake.test.mjs`.
  `grep -c "AC-4 limit: a wrapped citation of which the branch adds one line" plugins/openspec/hooks/release-note.test.mjs`
  prints 0. `grep -c "indexOf('assign-release')" plugins/openspec/hooks/deliver-check-merge-mode.test.mjs`
  prints 0; T15 holds no such text (H-2). (AC-9)
- [x] 1.3 Conductor: the red run, on the code of the plan base. Under the slot (H-4), run
  `node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/git-fake.test.mjs`.
  Check: the run fails, and exactly T1, T2, T5, T6, T8, T9, T10, T11, T12 and T14 are its failed tests, while
  T3, T4, T7, T13, T15, T16 and every existing test pass. The extracted lines go to `proof/red-before-code.txt`.
  When another test fails, stop and diagnose before 1.4.
- [x] 1.4 Edit `plugins/openspec/hooks/deliver-check.mjs` as H-1 states: `DIFF_SETTINGS`, `DIFF_PLAIN`,
  `citationsOf`, `hunksOf` in place of `addedLinesOf`, `contentTouched`, and their comments. Check:
  `node --check plugins/openspec/hooks/deliver-check.mjs` passes. `git diff --name-only origin/main -- plugins scripts`
  lists `plugins/openspec/hooks/deliver-check.mjs` and the five test files of task 1.2, and nothing else. `grep -c "addedLinesOf" plugins/openspec/hooks/deliver-check.mjs`
  prints 0. (AC-1 to AC-7)
- [x] 1.5 Edit the docs. In `docs/conventions.md`, under `## Content`, after the bullet that begins `A plan that adds a
  guard predicate`, add two bullets in the words of the roadmap line. The first reads: A hook that reads `git
  diff` output as data passes `--no-ext-diff --no-textconv`, turns colour off and treats a failing `git` as an
  error, never as an empty result. The second reads: A plan of a check that blocks does not list a way to pass it
  unread as an accepted limit: it closes that way, or asks the owner or their delegate by name before the plan
  approval.
  In `docs/openspec-flow.md`, in the sentence that begins `Citations are read in the same files`, the words from
  `are read only on the lines its branch adds` up to `is none of the change's,` become, word for word apart from
  the two code spans named after this text: are read on the lines its branch adds to those files since the merge
  base, a citation wrapped after the word ADR counting when either of its two lines is added, so an illustrative
  citation the base already holds whole in a file the branch edits is none of the change's, and a changed file
  that git show cannot read (over its 64 MiB buffer) is an error that blocks the delivery and refuses the step and
  the join, — with `ADR` and `git show` written as code spans.
  Check: `grep -c -F 'A hook that reads `git diff` output as data passes `--no-ext-diff --no-textconv`, turns colour off and treats a failing `git` as an error, never as an empty result.' docs/conventions.md`
  prints 1.
  `grep -c -F 'A plan of a check that blocks does not list a way to pass it unread as an accepted limit: it closes that way, or asks the owner or their delegate by name before the plan approval.' docs/conventions.md`
  prints 1. `grep -c -F 'are read only on the lines its branch adds' docs/openspec-flow.md` prints 0.
  `grep -c -F 'a citation wrapped after the word `ADR` counting when either of its two lines is added' docs/openspec-flow.md`
  prints 1. (AC-8)
- [x] 1.6 Conductor: the green run. Under the slot, run the command of task 1.3 again. Check: it exits 0 with every
  test green. The extracted lines, with the time of T1, T2, T9, T10 and T11, go to `proof/tests-after-code.txt`.
  (AC-1 to AC-7, AC-9)
- [x] 1.7 Check the spec delta's wording for AC-9. Check:
  `grep -c -F 'open, item 5 not blocked and no release row' openspec/changes/citation-scan-oversized-file/specs/change-delivery/spec.md`
  prints 1. (AC-9)
- [x] 1.8 Conductor: the real-git run. Under the slot, run
  `env DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs plugins/openspec/hooks/release-note.test.mjs plugins/openspec/hooks/release-merge.test.mjs plugins/openspec/hooks/deliver-check-own-files.test.mjs plugins/openspec/hooks/deliver-check-merge-mode.test.mjs plugins/openspec/hooks/git-fake.test.mjs`.
  Check: it exits 0. The extracted lines go to `proof/tests-real-git.txt`.
- [x] 1.9 Conductor: the mutations M1 to M6 of H-5. The implementer applies and puts back each edit, and the
  session runs the named file. Check: each named test is red under its mutation, and green again with the
  `sha256sum` back to its recorded value. The extracted lines go to `proof/mutations.txt`.
- [x] 1.13 T22, red first: the test in `release-note.test.mjs`, then, under the slot, that file alone. Check: T22 is
  red on the reader as it is and every other test of the file is green. The extracted lines go to
  `proof/reader-red-before.txt`. (AC-1, AC-3)
- [x] 1.14 The one line of `repoReader.file` (H-1). Check:
  `grep -c -F 'r.status === 0 && !r.error ? r.stdout : null' plugins/openspec/hooks/deliver-check.mjs` prints 1, and,
  under the slot, the command of task 1.8 exits 0. The extracted lines go to `proof/reader-real-git.txt`, and the
  run of the same five files on the fake git to `proof/reader-green.txt`. (AC-1 to AC-3)
- [x] 1.15 Conductor: the mutation M11 of H-5, by the rule of task 1.9. The extracted lines go to
  `proof/reader-mutation.txt`. (AC-1, AC-3)
- [x] 1.10 Gate: `node scripts/test-suite.mjs --own-files` green, run as `env TMPDIR=/var/tmp/co node scripts/test-suite.mjs --own-files --concurrency=3`
  under the slot after the last merge of the base. The 72 files of H-3 are selected unless a merge moved the map.
  The extracted lines go to `proof/gate-own-files.txt`. Its own `pass` row in `evidence.md` copies the
  `selected` and `suite:` lines, with the `env` prefix and the flag in the result column. (AC-1 to AC-9)
- [x] 1.11 Gate: `python3 scripts/check.py` green; its own `pass` row in `evidence.md`.
- [x] 1.12 Gate: `npx --no-install openspec validate citation-scan-oversized-file --type change --strict` green; its own
  `pass` row in `evidence.md`. (AC-3, AC-9: the spec delta)

## Workflow follow-up

- At the archive, the loop ticks this change's own line of `openspec/roadmaps/coordinator.md`. The same archive
  commit ticks by hand each absorbed line (`content-touched-diff-flags`, `wrapped-citation-one-added-line`,
  `citation-scan-inter-hunk-context`, `conventions-git-diff-and-blocking-check-rules` and
  `merge-setup-release-note-nits`) and adds ` (delivered by citation-scan-oversized-file)` to each.
- The retro proposes the roadmap line for `citedAt`, which reads an unreadable file as empty text
  (requirements.md, Out of scope).
