<!-- devkit-stage retro result=passed attempt=1 commit=5ec88961333ff143136243eabc7e1b01c8c5b694 -->
## Retro: train-draft-boarding

1. Went wrong: review round 1 rejected the change for one gap that both reviewers named and six
   verifiers confirmed: AC-3 claims a draft changes no step for "a change or an archive" that boards no
   train, but the plan's test table gave a test only to the archive variant (T11). The plan passed
   readiness like that, and the first `evidence.md` already said the change side rested on reading the
   code, yet the change went to review. The fix was one test (`ae8b6f76`) and cost a second gate,
   evidence run and round. The line added to `tasks.md` for that fix made readiness stale and had to be
   taken out again (`1ef730ab`). A first final gate was also spent before `train-ci-citation-allowlist`
   landed and had to be run again on the merged base.
2. Better next time: a criterion that names variants gets one test per variant in the plan's test table,
   and a limit in `evidence.md` that reads "rests on reading the code" is a test to write before the
   first review round. A test-only review fix records nothing new in `tasks.md`. A change that must land
   after a sibling takes its final gate only once the sibling is on the base.
3. Remember: a variant the evidence proves only by reading is the first thing a reviewer will mutate.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Each variant a criterion names has its own test; a "by reading" limit in the evidence is closed before review | process-friction | followup | project |
| 2 | `train-loop.mjs depart` takes a flag as the value of `--why`, and its API accepts a number given twice | bug-class | followup | project |
| 3 | The flow readout does not know openspec/-only pull requests, and no test pins auto-merge before draft in it | bug-class | followup | project |
| 4 | A test-only review fix adds no line to `tasks.md`: a new line stales readiness and approval | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line so the evidence step sends a criterion variant proven only by reading back for a test
before the review.
- before: no line for it
+ after: - [ ] evidence-variant-needs-test (after: train-draft-boarding) — found by train-draft-boarding's review round 1 (2026-12-05): AC-3 named "a change or an archive", only the archive variant had a test, `evidence.md` said the change side rested on reading the code, and the round rejected it. The plan's test table and `devkit-core:pr-verifier` treat each variant a criterion names as its own proof, and a variant proven only by reading is a gap to close before the first review round. Test: a text pin of the rule in `plugins/openspec/hooks/deliver-check-records.test.mjs`, beside T74 (`pr-verifier.md`).

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the two argument checks of `depart --leave` the code-quality review left as nits.
- before: no line for it
+ after: - [ ] train-leave-argument-checks (after: train-draft-boarding) — found by the code-quality review of train-draft-boarding (2026-12-05): `depart --leave 12 --why --update` reads `--update` as the reason and departs a new train instead of refusing the forgotten reason, and the exported `depart` accepts a number given twice that the command line refuses. Both are refused, with a test each. Tests: both refusals in `plugins/openspec/hooks/delivery-train-after.test.mjs`, beside T22.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the flow readout's two gaps the reviews left as nits.
- before: no line for it
+ after: - [ ] flow-readout-openspec-only (after: train-draft-boarding) — found by the reviews of train-draft-boarding (2026-12-05): `flow-check.mjs` reads a conducted run's openspec/-only pull request as `draft-pr` or `boarded` although it boards no train, and no flow-check test pins that a draft with auto-merge on reads `disable-auto-merge` first. The readout follows the checker, with a test for each. Tests: the openspec/-only readout and the draft with auto-merge in `plugins/openspec/hooks/flow-check.test.mjs`, beside `flow-check delivery train: a draft change waits for the owner`.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A test-only review fix adds no line to tasks.md: a new task line stales readiness and the plan approval.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes
