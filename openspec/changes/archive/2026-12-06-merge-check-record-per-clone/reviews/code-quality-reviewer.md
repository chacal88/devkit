Verdict: approved
Commit: c17d853fbb86d0f8132c287169181a81e148e195

## Quality review — merge-check-record-per-clone (round 1)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:1926-1938 (`commitMergeCheck`) — the inner `try { kept = parse(...) } catch { /* none */ }` swallows any read error, not only a missing file. The effect is benign (the record is rewritten), but catching only `ENOENT` would state the intent. · fix: narrow the catch.
- [nit] plugins/openspec/hooks/change-loop.mjs:1962-1967 — `mergeCheck` now rebinds `taken`, `result`, `errors` and `error` with `let` and a destructuring assignment in parentheses. It is correct, but a small helper that returns the final tuple would read better. · fix: optional.
- [nit] openspec/changes/merge-check-record-per-clone/evidence.md — the stage header names commit c9006a14 while HEAD is c17d853f. The later commits touch only `openspec/` files (ticks, the declared gate-red), so nothing is stale under the `isOpenspec` rule. I record this to show I checked it. · fix: none.
- [praise] plugins/openspec/hooks/change-loop.mjs:1878-1895 — `parseMergeCheck` is the one validator for both record shapes, with a `folder` flag. `mergeCheckRecordOf` reads the committed blob (`git cat-file blob HEAD:<path>`), so an uncommitted record never reads as green. It also turns a per-clone green into `null`. That closes the per-clone-green hole by construction.
- [praise] plugins/openspec/hooks/change-loop.mjs:1926 — the commit is by name (`git add -- <path>` then `git commit -- <path>`), so other staged or modified work is not taken. A refused commit becomes `cannot-run` with git's message instead of a false green, and it never resets or unstages anything.
- [praise] plugins/openspec/hooks/deliver-check.mjs:290-294 — the single-predicate change to `reviewRecord` keeps the verdicts current through the record's commit. A test pins both halves: a record-only commit leaves evidence and verdicts current, and a plan-file commit does not.
- [praise] plugins/openspec/hooks/change-loop-post-merge.test.mjs:703 — the test asked for in the request (a second clone at the same head is not asked; a new base merge asks again) exists. Each guard has its own test: red, cannot-run, none, refused commit, per-clone green, a record of another merge.

### Summary
- 3 findings (0 blocking, 0 important, 3 nit) + 4 praise
- Justification: I read the diff of `change-loop.mjs` and `deliver-check.mjs`, the documents, and the claims in requirements, proposal, tasks and evidence. I ran no suite. Every AC row in evidence.md names tests that exist, and the saved gate outputs (own-files 4469 pass, direct 2888 pass, real-git post-merge 31 pass) are the demonstration.
  - Scope matches the proposal: the files touched are the ones it declares.
  - Contract: the consumer `nextAction` is updated in the same diff, and `decide`, `CHECK_BEFORE` and `mergeCheckResult` are untouched, as the proposal says.
  - Edges: an empty or truncated record, a record of another merge and a refused commit all read as no record or `cannot-run`. None reads as green.
  - Residual risk, not a finding: the red and cannot-run records stay per clone by design. That is the point the plan asked the coordinator to confirm.
