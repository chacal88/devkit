Verdict: approved
Commit: 5a3b2f796cdb4f0bd0d2d6124b1472c62048bf0d

## Quality review — hold-since-keeps-first-at (round 1)

### Findings
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1993 — A held record written again with no claim reads no mark and overwrites the hold without `since`, so a second `helper-next` after the held end moves `since` (seen in a scratch run; the skill's drive ends at that end, so no documented path does it); if wanted, fall back to the existing hold's mark when there is no claim, as a follow-up.
- [nit] plugins/openspec/hooks/roadmap-loop.mjs:1807 — The `liveClaim(other, at)` half of the own-claim fallback has no test: the stale case in `hold-since D-1 item-turn` uses another session, so dropping the half keeps all five cases green; add this session's own stale claim with a mark and no hold, expecting no `held`.
- [nit] docs/openspec-flow.md:323 — "a hold records when it was last written, and when it began once it is written again" follows the list of every hold kind, but only a `place`, `load` or `after` hold recorded again from a claim's mark gets `since`; name those three kinds and the same-reason condition.
- [praise] plugins/openspec/hooks/roadmap-loop.mjs:1973 — `heldMarkOf` derives the markable kinds from `HELD_TEXT`, the table the state branch reads, and the `hold-since D-1 heldMarkOf` test pins that equality over all of `HOLD_KINDS`, so writer and reader cannot drift.

### Acceptance, with real output

No test file or suite was run in this review. The hooks' command line was run in a scratch git project with a `gh` stub that always fails:

- First record: hold `at` 21:00:13.822Z, no `since`; `state --change` gave `since` 21:00:13.822Z (AC-3 shape).
- After `tick`: the claim carried `held {kind: load, since: 21:00:13.822Z, after: null}`.
- Same hold recorded again: `at` 21:00:15.694Z, `since` 21:00:13.822Z, and `state --change` gave 21:00:13.822Z (AC-1 for a `tick` claim, AC-4 `at`).
- `tick`, then `start`, then a load hold: `at` 21:00:17.670Z, no `since`; `state --change` gave 21:00:17.670Z (AC-2, the opening).

AC-1 for an `item-turn` claim, AC-2 for another kind or dependency and AC-4's wake key were not run by hand. They rest on the named tests in the saved gate (`proof/own-files.txt`: 88 files, 5839 pass, 0 fail) and on `wakeDue` being unedited.

### Task vs reality

- The ticked tasks match the code read: both helpers exist, both claim writes call `heldMarkOf`, the state branch reads `since` else `at`, the `helperNext` line is there, and the two document sentences are there.
- `proof/red.txt` lists the nine names the plan expects to be red.
- The plan says sixteen new tests and the branch adds eighteen. The two extra ones are the pair for the read-before-claim joined by the base merge, which `evidence.md` states.
- `git diff --stat 6d6ce062 HEAD` names only change-folder files, so the saved gate covers the product state reviewed.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
