Verdict: approved
Commit: d12eada4f26b289788539c045b63786fc473d639

## Coverage analysis — train-head-ci-refused-value (a9db51d8..HEAD)

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs), docs/openspec-flow.md
Blocking gaps (8-10 without a plan): 0
Seams checked (by reading; mutation runs: 0):
- checkOne -> tasksItem `refusal:` argument (deliver-check.mjs ~4290): caught by train-head-gate.test.mjs T1 (exit 1, item 1 open, reason equal to the exact words, human line and `fail: item 1` tail) and T2 (refusal first, joined with `; ` to the other reason). Dropping the argument or moving it in `reasons` turns both red.
- trainHeadRefusal guards (train on, devkit script, refused value): caught by T4 (quote, pipe, accepted, no key, no train, non-devkit schema) and T3 (train off, through CI, exit 0).
- Flow page claim: caught by the new T14 pattern (train-head-gate.test.mjs ~729).

### Findings
- [nit] [3] Non-devkit schema is covered only at function level (T4), not through `checkOne`. If `checkOne` passed the wrong `schema` to `trainHeadRefusal`, T1 to T3 stay green (all devkit-lite). Write in: train-head-gate.test.mjs next to T3, one `ci(pullRequest(...))` case with a non-devkit schema and a refused key, expecting exit 0.
- [nit] REFUSED_QUOTE and REFUSED_PIPE copy the production wording on purpose (train-head-gate.test.mjs:480-481). This pins the text, which is the contract AC-1 states, so it is not a mock-only test; a wording change needs three edits (code, test, doc).

### Well covered
- CI failure on a refused value, with and without an added ADR, both refusal kinds: T1 asserts exact reason, exit code and rendered line.
- Ordering and joining with other item 1 reasons: T2.
- Train off leaves CI unchanged: T3, both kinds.
- The old "judges a refused value as without the key" test is replaced by T1/T3 with no lost case; the local checker's exit-3 path is untouched.
