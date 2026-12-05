# The siblings' landed shapes (task 3.1, taken 2026-12-05)

Merged base: `origin/main` at `d2ca7f80` (trains 41, 42 and 44: `train-ci-citation-allowlist`,
`train-draft-boarding`, `train-head-gate`), into `c9f01c0d`.

## `plugins/openspec/hooks/train-loop.mjs`

- `departTrain`: `held` (the boarded entries named by `--leave`, `why: 'held'`, `failure: null`) and
  `kept` are split from `set.boarded`; `left` starts as `[...held]`. A departure that boards nothing
  (drafts only) returns `nothing` before a train number or a record exists.
- The one writer of `emptyRecordFile` is the closure `emptied()`: called when `kept.length === 0`
  (no worktree and no run) and when the run list empties; its reply adds `train-held-stay` when
  something is held.
- `test(b, list, label)` still answers `runSuite`'s result; the base's own run still calls `runSuite`
  directly; `base-red` writes no record and returns `left: []`.
- The passed end still writes `writeTrainRecord(record)`, adds the record path alone and commits.
- `updateTrain`: parses the record at the train's worktree, runs `release-merge.mjs`, the suite once,
  rewrites the record from the parsed one, adds the record path alone and commits.
- `build` wraps `joinHead` of the new `train-head.mjs`; `removeWorktree` is `dropHead`.
- `parseDepart`, `leaveProblem`, `refusal`: `--leave <n> --why <reason>`.

## `plugins/openspec/hooks/deliver-check.mjs`

- `parseTrainRecord` accepts the left reason `held`.
- `trainOwnAccepts(root, { record, releaseFile, changes })`: six items in order, ids `release-file`,
  `ci-pin`, `roadmap`, `record`, `release-edit` (`says: null`), `join-citations` (`says`: "the
  citations of an ADR numbered at the join").
- `trainCheck`'s refusal builds its list from the items' `says` (all but the last joined with ", ",
  then " and "): `<sha> (<subject>) changes <paths>: the train's own commits change only <list>`.
- `trainHeadRow` reads rows whose first cell starts with `train head`, from the `Gates` sections of
  `evidence.md` only; `openspec/config.yaml` declares
  `devkit.delivery.train_head: "node scripts/test-suite.mjs --own-files"`, and this branch adds a
  decision record, so item 1 asks for that row.

## Tests the base added or changed since `ab50de69`

Run one file per run on the merged tree; the `suite:` lines are in `proof/base-tests.txt`.

## The list and the message of `trainOwnAccepts` (task 4.1, taken on `51aaf1fc` before 4.2)

Grep of the tracked files `plugins/**/*.test.mjs`, `plugins/**/*-fixtures.mjs`, `docs/` and `.compozy/`
for `trainOwnAccepts`, `commits change only`, `the citations of an ADR numbered at the join` and `the
roadmap files and`.

Tests that assert the list or the message, both in `plugins/openspec/hooks/delivery-train-after.test.mjs`:

- `delivery-train citations D-1: trainOwnAccepts lists the six items in order with what each says`
  (T-27, line 1070).
- `delivery-train citations AC-4: the refusal line reads in full` (T-28, line 816).

Other hits, none of which asserts the list or the message:

- `plugins/openspec/hooks/delivery-train-after.test.mjs` line 870: `joinItem` finds its item by id; lines
  891, 951 and 1068 are comments.
- `docs/openspec-flow.md` line 773: the prose of the CI section, which task 4.6 edits (D-11).
- `docs/adr/0042-coordination-panels.md` line 7: the refusal of train 32, quoted as history.
- `docs/adr/0047-train-failure-record.md` line 31: the title of the `reviews-check` requirement.
- `.compozy/`, `plugins/**/*-fixtures.mjs`: no hit.

No row is owed to D-14.
