<!-- devkit-stage retro result=passed attempt=1 commit=786134182182c80aadeac2bd06b541898df968ce -->
## Retro: train-head-gate

1. Went wrong: review round 1 rejected the change with nine confirmed findings, one of them a hand-off
   whose consumer was left behind (the `ship-change` `verify` row passed none of `next.trainHead`) and
   several new guards with no test. The fixes added a section reader and a CI rule, and the readiness
   review of that plan found new unspecified reading cases attempt after attempt until the rules were cut
   back to the existing predicate and the existing fence reader. Two merges of the base (train 41, then
   trains 42 and 43) each staled the approval, the evidence or both. The real runs of the hand-offs under
   a limited tool list met host refusals of compound commands, and their last lines did not match the
   plan's own check, so three deviations had to be accepted by the coordinator.
2. Better next time: a review fix that needs a new text reader reuses the existing one as it is and sends
   new reading rules to a follow-up; a real run's check is written against the format the agent's own file
   declares; every consumer of a new field of a hand-off is listed in the plan with its test before the
   first review round.
3. Remember: a new field in a hand-off is not done until every skill row and brief that dispatches it passes
   it on.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | CI judges a refused `train_head` value as no key and does not fail the check | bug-class | followup | project |
| 2 | The delivery checker's fence reader does not follow CommonMark, and every reader of tasks, the train record and the Gates section shares it | bug-class | followup | project |
| 3 | No scratch project can ask an implementer a fix inside its own approved tasks | tooling | followup | project |
| 4 | The hand-offs that ask a merge do not say whether the implementer commits it, and a run check asked for a bare Outcome line the agent's format does not require | process-friction | followup | project |
| 5 | A lone test compares `/var` with `/private/var` and fails under a `TMPDIR` given by the symlink | tooling | followup | project |
| 6 | The review of the simulated-head step left nits on its signals, its sweep and its row | bug-class | followup | project |
| 7 | The review left nits on the record, the flow page, the spec and the verifier's bullet | doc-gap | followup | project |
| 8 | The review left nits on the test map and on one test that reads source text | tooling | followup | project |
| 9 | A review fix that adds a text reader reuses the existing one; new reading rules cost readiness rounds | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line so `devkit-reviews` fails on a `train_head` value the delivery checker refuses.
- before: no line for it
+ after: - [ ] train-head-ci-refused-value (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): with the train on, CI judges a `devkit.delivery.train_head` value the delivery checker refuses (an unclosed quote, a `|`) as no key, so `devkit-reviews` passes a configuration the local loop reports as an error; its test: a T16 case of `train-head-gate.test.mjs` where a refused value makes `--ci` exit 1 and name the setting

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for one fence reader that follows CommonMark.
- before: no line for it
+ after: - [ ] checker-fence-reader (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): `fencedLines` of `deliver-check.mjs` reads an unclosed fence as no fence and a closing run with text as closing; make it follow CommonMark for every reader of it (`tasks.md` checkboxes, the train record, the Gates section), with a case per rule; its tests: one case per CommonMark rule in `deliver-check-items.test.mjs`, the T7 fence cases of `train-head-gate.test.mjs` kept

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for a scratch project that lets an implementer run be asked an honest fix.
- before: no line for it
+ after: - [ ] scratch-owned-pin (after: train-head-gate) — declared by train-head-gate's readiness (2026-12-05): a case of its `scratch-project.sh` kind where the change owns its pin test and records its approval, so a real implementer run is asked a fix inside approved tasks instead of accepting either outcome; its test: a case of `train-head.test.mjs` that builds the new scratch case and reads its approval and its tasked pin

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line so the hand-offs that ask a merge say who commits it, and the Outcome line is stated one way.
- before: no line for it
+ after: - [ ] implementer-hand-off-end (after: train-head-gate) — found by train-head-gate's real runs (2026-12-05): the `fix-train-head` brief and `ship-change` row ask `tdd-implementer` for a base merge without saying whether it commits it (two runs committed, one left it staged), and its last line is `Outcome: <word> — <sentence>`; state both in the rows and in the agent, and keep `FAILURE_LINE` of `guard.mjs` matching it; its tests: the T12 rows of `train-head-gate.test.mjs` pinning both texts, and a `guard.test.mjs` case of `FAILURE_LINE` with a sentence after the word

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the test that depends on how `TMPDIR` is spelled.
- before: no line for it
+ after: - [ ] suite-tmpdir-symlink (after: train-head-gate) — found by train-head-gate's merge of trains 42 and 43 (2026-12-05): the case `change-budget AC-1 next at the cap` of `change-loop-remote-state.test.mjs` compares `/var/...` with the resolved `/private/var/...` and fails in a lone run with `TMPDIR=/var/tmp/devkit-suite`; compare resolved paths; its test: `change-budget AC-1 next at the cap` of `change-loop-remote-state.test.mjs`, run alone with the symlinked `TMPDIR`

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the review nits of the simulated-head step's behaviour.
- before: no line for it
+ after: - [ ] train-head-step-nits (after: train-head-gate) — review nits of train-head-gate (2026-12-05), none blocking: a killed run's worktree is swept only after the step's early exits; an interruption during the join does not exit 143; the cleanup runs a repository-wide `git worktree prune`; a red row is not replaced after a fix confined to `openspec/`; a command ignoring SIGTERM is never killed; a command ended by a signal the step did not receive is recorded `failed`; a `|` in the row's summary makes the row read as missing; its tests: one H case of `train-head.test.mjs` per behaviour, and a T14 case of `train-head-gate.test.mjs` for the `|` in the summary

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the review nits of the documents of the simulated head.
- before: no line for it
+ after: - [ ] train-head-doc-nits (after: train-head-gate) — review nits of train-head-gate (2026-12-05), none blocking: the verifier's bullet does not say that in a conducted run the step takes the test slot of ADR 0044; ADR 0046 does not name the rule that sets a failing row aside after a base merge, nor the base merge of a red run the base caused; the canonical delivery-train spec says a change the owner holds waits, while a held change that lacks the row is handed `verify`; its tests: the T14 text pins of `train-head-gate.test.mjs` for the verifier bullet and the flow page, `scripts/check.py` for the records

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line for the review nits on test selection and test shape.
- before: no line for it
+ after: - [ ] train-head-selection-nits (after: train-head-gate) — review nits of train-head-gate (2026-12-05), none blocking: the test map's key for `train-head.mjs` does not select the delivery-train tests an edit of the train's build selected; no test pins the `release-merge.mjs` to `train-head.test.mjs` link; case H3 asserts source text; `classifyJoin` and the train's `pathsDetail` filter a join's paths in two copies; its tests: the repository-map cases of `test-suite.test.mjs` for both links, and H3 of `train-head.test.mjs` rewritten to behaviour

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes

### user memory (memory-only)
A review fix that needs to read text reuses the existing reader unchanged; new reading rules go to a follow-up.

Answered by the coordinator's session on the owner's delegation (`Você tem que responder. Eu não vou responder.`), 2026-12-05.
- Answer: approved
- Applied: yes
