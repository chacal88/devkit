<!-- devkit-stage requirements result=passed attempt=2 commit=c720a58d081a6af225d6904deaa0132b6f47e678 -->
# Requirements

## Request

> train-record-body-bound (after: train-failure-record) — found by the code-quality review of train-failure-record (2026-12-05): the 4,000-character name lists are bounded per owner, so a record with three leavers of some 1,500 failing files each reaches 67,582 characters, past the 65,536 of a pull request body; give the record one budget for the lists, or cut the body handed to `gh`; its test: a three-leaver record stays under 65,536 characters

## Assumptions

<!-- Each confirmed by the owner. Literal paths, fields, names. -->
- Rewritten 2026-12-06 on the coordinator's decision (option (c)), after the planner found that one budget for the lists amends ADR 0047 decision 5 ("named up to 4,000 characters per list and owner") and the `delivery-train` requirement "The lists of names the record holds are bounded", which a `devkit-lite` change cannot accept. Attempt 1 chose one budget for the lists; this attempt replaces that choice.
- The fix cuts the body handed to `gh`, not the record: `NAMES_LIST_CHARS` (4000, per list of an owner), every other limit of `writeTrainRecord`, ADR 0047 and the `delivery-train` requirement on the name lists stay as they are, and so do the tests that pin them. The record file `openspec/trains/<n>.md` on the branch `train/<n>` stays the train's whole, durable record.
- In `plugins/openspec/hooks/train-loop.mjs`, a constant `BODY_CHARS = 65000` and a function `bodyOf(text, n)` give the body of train `<n>`'s pull request: the record unchanged when its length is at most `BODY_CHARS`; otherwise the record's lines up to a `## ` heading outside every fence (`fencedLines`), as many whole sections as fit, followed by one note line saying the body is cut, how many characters of the record it leaves out, and that the whole record is `openspec/trains/<n>.md` on the branch `train/<n>`. When not even the first section fits, the lines before the first `## ` heading and the note.
- The step `open-train-pr` of `next` is the only place a train record becomes a pull request body (`gh pr create ... --body-file <record>`); `depart --update` rewrites and pushes the record but edits no body. When the body is cut, the step writes it to `devkit-train-body.md` in the train worktree's own git directory (`git rev-parse --absolute-git-dir` run in the worktree: untracked, removed with the worktree by `clean-train`) and passes that path as `--body-file`; when it is not cut, the command is exactly today's.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: A record of three leavers, each with some 1,500 TAP files not kept and reports not read, is over 65,536 characters (about 67,582); the body `open-train-pr` hands `gh` for it is at most 65,000 characters, starts with the record's own text, ends with the note naming `openspec/trains/<n>.md` on `train/<n>` and the count of characters left out, and the record on the branch is unchanged.
- AC-2: A record of at most 65,000 characters gives the same `open-train-pr` command as before, `--body-file` the record itself, and writes no body file.
- AC-3: A cut never falls inside a fenced block: a `## ` line inside a failure's fenced tail is no cut point; when the first section alone does not fit, the body is the lines before the first `## ` heading and the note.
- AC-4: The body file leaves the train worktree's `git status` empty and is gone once `clean-train` removes the worktree.

## Out of scope

- Every limit of the record itself (the 40,000 characters of failing-test text, the 4,000 characters per list and owner, the tails, the tables), ADR 0047 and the `delivery-train` requirement on the name lists.
- Editing the body of an open train pull request after `depart --update` (no such edit exists today).
