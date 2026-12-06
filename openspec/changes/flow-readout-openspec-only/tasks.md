<!-- devkit-stage tasks result=passed attempt=1 commit=5ec7e752f6bc5486dd37cb78968710eaf4618a76 -->
# Tasks

Change: `flow-readout-openspec-only` · Date: 2026-12-05 · Owner: Kaue (chacal88) · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [release.md](release.md)). Plan base:
the branch at `5ec7e752` on `origin/main` `4cdd24e1`.

One phase: the predicate, the readout and their tests, nothing of which must be green before another
part can start. Every check passes on the uncommitted working tree (it compares with
`git diff origin/main` and `git status`, never a range ending at `HEAD`). Test files run through
`node scripts/test-suite.mjs`, never a bare `node --test`. No task bumps a version, edits a CHANGELOG
line or a CI pin, or numbers an ADR: the delivery writes them from [release.md](release.md) (ADR 0034).

## The how (devkit-lite has no design stage)

**The predicate, one owner** (`plugins/openspec/hooks/deliver-check.mjs`). A new exported function,
written immediately above `collectState` (after `readReviewMd`), with the comment that today sits above
the closure (helper-conductor D-25):

- `export function openspecOnlyOf(gh, root, { trainOn })` reads `conducted = trainOn && conductedOf(root)`
  once and returns `(pr) => boolean`, whose body is today's closure, unchanged: false when not
  conducted, when `pr?.state !== 'OPEN'` or when `!pr.number`; else `prFiles(gh, pr.number)` and true
  only when the list was read, is not empty and every file starts with `openspec/`.
- In `collectState` the two statements `const conducted = ...` and `const openspecOnly = (pr) => {...}`
  become `const openspecOnly = openspecOnlyOf(gh, root, { trainOn });`. The callers
  (`openspecOnly(archive.pr)`, `openspecOnly(fetched.pr)`) and every other line of the file stay as
  they are: the diff of `deliver-check.mjs` is the new function and that one replaced statement, so
  the sibling changes editing other functions of the file (train-citation-either-rewrite,
  push-after-refused-commit) merge without conflict.

**The readout** (`plugins/openspec/hooks/flow-check.mjs`).

- The import line from `./deliver-check.mjs` gains `openspecOnlyOf`.
- `readDelivery({ ship, gh, head, delivery, twoPrs = null, train = null, openspecOnly = null })`: the
  line `const boarding = train ? train(pr.headRefOid) : null;` becomes
  `const boarding = train && !openspecOnly?.(pr) ? train(pr.headRefOid) : null;`. With no boarding the
  walk already takes the path of a project with no train (`check-failing`, `checks-pending`,
  `owner-merges-base`, `owner-merges`, `auto-merge-on`, `enable-auto-merge`), and it reads no draft there
  (ADR 0045 decision 1: a draft changes no step where no train boards it). The comment above
  `readDelivery` gains one sentence: a pull request the checker's `openspecOnlyOf` calls openspec/-only
  reads no train facts, as in the checker.
- `collectFlow`: the `delivery:` fact passes
  `openspecOnly: trainOn ? (pr) => openspecOnlyOf(gh, root, { trainOn })(pr) : null`, so the run files
  and the pull request's file list are read only when the walk reaches the train rows, with the same
  `trainOn` the checker computes (`config.train !== null && isDevkitScript(schema)`).
- No reason code, message, `TEXT` key or JSON field is added or changed.

**Pinned text and the map.** A search of the test files for the edited names (`openspecOnly`,
`readDelivery`, `boarded`, `draft-pr`, `on-train`, `left-train`) finds tests that assert the checker's
`openspecOnly` field (`delivery-train-next.test.mjs`, `delivery-train-archives.test.mjs`,
`roadmap-loop-conductor.test.mjs`) and the readout's train codes (`flow-check.test.mjs`); none pins the
closure or the lines replaced, and no output changes, so none is edited. The readers of `collectFlow`
in a conducted run of a train project now ask GitHub for one more file list; a fake `gh` that leaves
that key unset answers an error, which the predicate reads as "not openspec-only", today's readout.
`scripts/test-map.json` maps `deliver-check.mjs` and `flow-check.mjs` under `files` and `direct` and
lists `flow-check.test.mjs`; no file is added or moved, so the map is not edited.

**Estimate**: 2 h optimistic, 3 h likely, 5 h pessimistic (the real-git readout tests are the slow
part). **Risks**: (1) a sibling change edits `collectState` near the closure (LOW × MEDIUM): the
replaced statement is six lines, so a conflict is local; the session merges the base before the review
round and re-runs the gate. (2) the extra `gh` call in the readout breaks a test with a fake `gh` in a
conducted train project (LOW × LOW): the evidence gate's `--own-files` selects every test file mapped to
`flow-check.mjs` and `deliver-check.mjs`, those of the loops included. **Assumption**: the simulated
GitHub of `test-fixtures.mjs` computes an open pull request's files from the branch diff
(`filesOf`), so a branch whose only non-`openspec/` file is removed reads as openspec/-only, as
`delivery-train-next.test.mjs` already does.

## Tests

All in `plugins/openspec/hooks/flow-check.test.mjs`, right after `flow-check delivery train: a draft
change waits for the owner, and a draft carried by an open train reads on that train`, under the suite
`flow-check.test.mjs`. The predicate tests (T1 to T8) call `openspecOnlyOf` directly with a `gh` stub
that records its calls, on a `gitRepo()` whose run file (`<git dir>/devkit/roadmap-run.json` with an
object `task`) a local `conduct` helper writes; each negative starts from the positive case and flips
one condition. The readout tests (T9 to T14) run `collectFlow` and `computeFlow` on real git
(`realGit(t)`) and the simulated GitHub of `delivery-train-fixtures.mjs` (`project`, `addChange` with
`staged`, `prove`, `launchTrain`, `boardedOf`), as their neighbour does; an openspec/-only branch removes
`src/<id>.txt`, proves again at the new head and pushes.

| Id | Test name | Invariant | Layer | AC |
|---|---|---|---|---|
| T1 | `flow-check openspec-only predicate: an open pull request of openspec/ files only, in a conducted run of a train project, is openspec-only and its files are asked once` | the positive case: every condition holds, one `pulls/<n>/files` read | `deliver-check.mjs#openspecOnlyOf` | AC-1 |
| T2 | `flow-check openspec-only predicate: with no delivery train it is never openspec-only and GitHub is not asked` | `trainOn` false gives false, no `gh` call | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T3 | `flow-check openspec-only predicate: outside a conducted run it is never openspec-only and GitHub is not asked` | no run file, and a run file with no task, give false, no `gh` call | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T4 | `flow-check openspec-only predicate: a pull request that is not open is not openspec-only` | `MERGED`, `CLOSED`, a missing pull request give false | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T5 | `flow-check openspec-only predicate: a pull request with no number is not openspec-only` | no number gives false, no `gh` call | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T6 | `flow-check openspec-only predicate: a file outside openspec/ makes it not openspec-only` | one file outside (`src/a.ts`, and `openspec-x/a.md`, which only shares the prefix) gives false | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T7 | `flow-check openspec-only predicate: an empty file list is not openspec-only` | a read list with no file gives false | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T8 | `flow-check openspec-only predicate: an unreadable file list is not openspec-only` | a `gh` exit other than 0 gives false | `deliver-check.mjs#openspecOnlyOf` | AC-2 |
| T9 | `flow-check delivery train: an openspec/-only pull request of a conducted run reads the path of a project with no train, draft or not` | under `trunk-auto`: green reads `enable-auto-merge`, auto-merge on reads `auto-merge-on`, pending checks `checks-pending`, a failing check `check-failing`, each the same as a draft; an open train carrying it and a closed train listing it as left still read `enable-auto-merge`; the checker's `collectState` gives `openspecOnly: true` at each read (the same predicate) | `flow-check.mjs#readDelivery` through `collectFlow` and `computeFlow` | AC-1 |
| T10 | `flow-check delivery train: under trunk an openspec/-only pull request of a conducted run reads owner-merges, draft or not` | ship mode `pr` gives `owner-merges` with the number, draft or not | `flow-check.mjs#readDelivery` | AC-1 |
| T11 | `flow-check delivery train: outside a conducted run an openspec/-only pull request keeps the train readout` | no run file, and a run file with no task: `boarded`, and `draft-pr` for a draft; the checker's `collectState` has no `openspecOnly` | `flow-check.mjs#readDelivery` | AC-2 |
| T12 | `flow-check delivery train: in a conducted run a pull request with a file outside openspec/ keeps the train readout` | `boarded`, `draft-pr` for a draft, `on-train` when an open train carries it; the checker's `collectState` has no `openspecOnly` | `flow-check.mjs#readDelivery` | AC-2 |
| T13 | `flow-check delivery train: in a conducted run an empty or unreadable file list keeps the train readout` | a `gh` wrapping `makeGh(wt, p.env)` that answers the file list empty, then with exit 1, reads `boarded` both times | `flow-check.mjs#readDelivery` | AC-2 |
| T14 | `flow-check delivery train: a draft with auto-merge on reads disable-auto-merge first` | in a train project a draft pull request with a file outside `openspec/` and auto-merge on reads `disable-auto-merge` with its number, as the same pull request not a draft does | `flow-check.mjs#readDelivery` | AC-3 |

| AC | Tasks |
|---|---|
| AC-1 | 1.1, 1.2, 1.5 |
| AC-2 | 1.1, 1.2, 1.5 |
| AC-3 | 1.3, 1.5 |

## 1. The predicate, the readout and their tests (phase 1)

- [x] 1.1 The exported predicate (AC-1, AC-2): `openspecOnlyOf` in `plugins/openspec/hooks/deliver-check.mjs` above `collectState`, and the closure in `collectState` replaced by a call, as "The how" says; T1 to T8 and the `conduct` helper in `plugins/openspec/hooks/flow-check.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^flow-check openspec-only predicate:"` green with eight tests; `git diff origin/main -- plugins/openspec/hooks/deliver-check.mjs` shows only the new function and the replaced statement.
- [x] 1.2 The readout (AC-1, AC-2): in `plugins/openspec/hooks/flow-check.mjs` the import of `openspecOnlyOf`, the `openspecOnly` parameter and the `boarding` line of `readDelivery` with its comment sentence, and the `openspecOnly` argument `collectFlow` passes; T9 to T13 in `plugins/openspec/hooks/flow-check.test.mjs`. Check: `node scripts/test-suite.mjs --test-name-pattern="^flow-check delivery train:"` green (T9 to T13 and the neighbour test).
- [x] 1.3 The draft with auto-merge on (AC-3, test only): T14 in `plugins/openspec/hooks/flow-check.test.mjs`; no product file changes for it. Check: the same pattern run as 1.2 green, T14 among the passing tests.
- [ ] 1.4 Conductor: the touched test file alone, `node scripts/test-suite.mjs plugins/openspec/hooks/flow-check.test.mjs`, exit 0, and `openspec validate flow-readout-openspec-only --type change --strict`, exit 0, their outputs saved under `openspec/changes/flow-readout-openspec-only/proof/`.
- [ ] 1.5 Gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py` green, its `selected` lines and its `suite:` line saved under `openspec/changes/flow-readout-openspec-only/proof/`; covers AC-1, AC-2, AC-3.
- [ ] 1.6 Conductor: hand the proof to `devkit-core:pr-verifier`, which writes `evidence.md` with one row per gate part (the `--own-files` run, `check.py`, the test file alone, the validate run) and one per acceptance criterion (AC-1 to AC-3), committed before the first review round.

## Workflow follow-up

- No whole-suite run on the branch: the delivery train runs `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py` at the merge.
- Archive the change after the review bench approves it and the train delivers it.
