Verdict: approved
Commit: 6dd2316d0aaa794c3019b54a970cb8fc4f2c658f

## Coverage analysis — boarded-pr-body-ac-ids

In-scope surfaces: plugins/openspec (train-loop.mjs#boardedSet, next, depart), docs/openspec-flow.md
Blocking gaps (8-10 without a plan): 0
Seams checked: boardedSet branch `edit-pr-body` -> skipped entry (caught by T1 beta/delta deepEqual on set.skipped, message text and missing list); draft-first precedence (caught by T1 epsilon: ignoring `state.pr.isDraft` yields the edit-pr-body reason, red); failing check adds no entry (T1 gamma, absent from the exact skipped list); clean change boards (T1 alpha); skipped -> next `train-nothing` end (train-loop.mjs:990, T2 alone case); skipped -> next `depart` action detail (train-loop.mjs:991, T2 beside-boarded case); skipped -> departure output (train-loop.mjs:666/691, T2 `go.out.skipped` and boarded ids). Mutation runs: 0 (read only; red.txt shows T1/T2 red before the fix).

### Findings
- [nit] archive path: train-loop.mjs:608-610 also runs for kind `archive`; no test shows an archive pull request reaching edit-pr-body or staying out of skipped, though the doc (docs/openspec-flow.md:706) says "change pull request". If nextStep never returns edit-pr-body for archives, the claim holds untested. write in: delivery-train-next.test.mjs beside T1 (one archive PR with an odd body, exact skipped list).
- [nit] a draft whose body is complete (step `draft-pr` directly) is not in T1; it is covered by the older draft test and the `draft-pr` arm is unchanged, so inherited.

### Well covered
- Body gap reason string and `missing` list — T1 deepEqual on the exact entries, and the two `p.next(...).missing` pre-asserts.
- Draft keeps one entry with the draft reason whatever its body — T1 epsilon.
- Order and absence — T1 exact `set.skipped` list (no entry for gamma/alpha).
- Wiring into next and depart output — T2 asserts action kind/step, detail.skipped and out.skipped/boarded.
