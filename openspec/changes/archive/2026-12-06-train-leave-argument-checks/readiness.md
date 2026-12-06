<!-- devkit-stage readiness result=passed attempt=2 commit=3b9d529134565d2031d41f8faf046809f6998f50 -->
# Readiness review: train-leave-argument-checks

Round 2, reviewed at `3b9d5291` (the branch after its merge of `origin/main` at `a2dc26d0`, train 65), on the
revised `proposal.md` and `tasks.md` (both stage headers attempt=2). `openspec validate train-leave-argument-checks
--type change --strict --no-interactive`: valid (0 errors; `skip_specs` accepted). `openspec/config.yaml`
`rules.readiness`: one rule (written only by this agent), respected.

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Both blockers of round 1 are closed (section 9). No open mandatory finding.

## 2. Scope validation
Classification: correct

- Schema `devkit-lite`; no `design.md`, the how is `tasks.md` H-1 to H-3.
- Stays inside the roadmap line `openspec/roadmaps/train.md:30`: the `--why <option>` hole and the API's repeated
  number, a test each in `delivery-train-after.test.mjs` beside T22. The T22 loop edit is forced by the guard, not
  added scope.
- No ADR added or edited; no screen; no spec delta (`skip_specs: true`), justified by
  `openspec/specs/delivery-train/spec.md:506-531`.

## 3. Proposal review
Problem, goal, non-goals, AC-1 to AC-3 clear. The plan base now reads `3b9d5291` after merging `a2dc26d0`
(`proposal.md:6-7`), true at HEAD. no findings.

## 4. Design review
Re-derived against the code at `3b9d5291` (unchanged from round 1): `parseDepart` at
`plugins/openspec/hooks/train-loop.mjs:1003`, `leaveProblem` at `:810` called first by `depart()` at `:823`,
`refused ??=` at `:1009`, the four options of `depart` at `:1013-1014`, the repeat text at `:1022`. Each T22a and
T22b case walked against H-2 and H-3 gives the stated result.

Round-1 failed claim, now corrected (`tasks.md:39-43`, `:54-59`): T22's usage-error loop at
`delivery-train-after.test.mjs:385-387` appends `--lang en`; task 1.1 moves it before the arguments. Ran today's
code with `['depart', '--lang', 'en', ...args]` for the four cases: `--leave` -> 3 `--leave needs a value`;
`--leave 12 --why` -> 3 `--why needs a value`; `--leave abc --bogus` -> 3 `unknown option --bogus`;
`--leave 12 --why x extra` -> 3 usage. None puts an option after `--why`, so H-2 leaves all four at exit 3, and the
"passes before the fix too" claim of task 1.1 holds. Line refs corrected (353, 356 to 358, 527).

## 5. Specs review
No delta; behaviour already specified at `openspec/specs/delivery-train/spec.md:506-531`. no findings.

## 6. Tasks review
- One phase ending with gate 1.4 naming its commands; AC-1 to AC-3 each in a task; no version, CHANGELOG or ADR
  number in any task; `release.md` reads (`devkit-openspec: patch`, title, body).
- Task 1.1 names the T22 edit with its invariant, layer and suite (the T22 row of the table, `tasks.md:63`), as
  CLAUDE.md asks before changing a test.
- Tests per guard condition, with negatives: H-2 has a case per option (`--update`, `--lang`, `--leave`, `--why`),
  the `--leave`-less branch, the `--why`-last usage error (T22's edited loop), and the negative `--force-it`
  reaching the lock; H-3 has the repeat, the repeat before a later entry's reason, the repeat before the `--update`
  check, an earlier unfit reason winning, and the negative "a distinct second number is not a duplicate"
  (`[12 x, 13 y]` -> `null`).
- `scripts/test-map.json` needs no edit (no file added or moved; `train-loop.mjs` maps to
  `delivery-train-after.test.mjs` in `files` and `direct`).
no findings.

## 7. Omission detection
Validation, error handling, side effects (no gh call, lock left alone), idempotency and test evidence defined.
Retries, permissions, rollout, migration, observability: not applicable. no findings.

## 8. Execution risks (top 5 failures)
1. Cause: guard placed after `argv[++i]`. Impact: the option is consumed anyway. Prevention: H-2 says the index does
   not advance; T22a's `--lang` case (reply language) catches it.
2. Cause: guard checked before the `undefined` check. Impact: none for the four options, but order matters for the
   exit-3 case. Prevention: T22's edited `--leave 12 --why` case.
3. Cause: `open` not cleared after the new refusal. Impact: none visible (first-wins). Prevention: stated in H-2.
4. Cause: repeat check placed after the same entry's reason checks. Impact: `[12 x, 13 x, 12 '']` names the empty
   reason. Prevention: T22b pins it.
5. Cause: a later base merge touching `train-loop.mjs`. Impact: stale gate. Prevention: Workflow follow-up reruns 1.4.

## 9. Mandatory fixes before implementation
None open. Round 1: B-1 (T22 loop case) closed by `tasks.md:39-43`, `:54-59`, `:63` and task 1.1; B-2 (stale
plan base) closed by `proposal.md:6-7`, `tasks.md:4-5`, the risk row and the Workflow follow-up.

## 10. Optional improvements (within scope)
- [ ] none

## 11. Explicitly out of scope
- [ ] Other option checks of `depart` (`--leave --why`, `--lang --why`), `next`, `wait`; an API `number` given as a
  string in `leave`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, AC-1 to AC-3 with exact texts and exit codes.
3. Are error behaviors defined? Yes, including the unterminated exit-3 case.
4. Are edge cases covered? Yes, each guard condition with its negative.
5. Are dependencies clear? Yes, `train-draft-boarding` archived.
6. Are contracts defined? Yes, CLI and `depart()`/`leaveProblem` outputs.
7. Can two developers interpret this differently? No material divergence.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing identified.

## 13. Final conclusion
- Can we start? Yes, after the owner's plan approval.
- What must be fixed? Nothing.
- Main risk if ignored? n/a.
