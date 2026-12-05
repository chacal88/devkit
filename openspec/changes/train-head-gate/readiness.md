<!-- devkit-stage readiness result=failed attempt=7 commit=c4f06f4953417976008c8c0ae5d2db43fdde23cc -->
# Readiness review: train-head-gate

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

This round reviews the plan at `c4f06f49`: phases 1 to 3 ticked, code review round 1 failed
(`review.md`), design revised and phase 4 added. `origin/main` (`ed2bbf2a`, not fetched) is the merge
base. No test suite or test file was run, on the caller's instruction. Run here:
`openspec validate train-head-gate --type change --strict --no-interactive` (valid),
`python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0),
`gen-agents.mjs --check` (21 up to date). `claude plugin validate .` was not rerun.

## 2. Scope validation
Classification: incomplete. The nine confirmed findings each map to a fix (`design.md` D-16) and a
task (4.1 to 4.5). The CI rule the revision adds is not in the spec delta (B1).

## 3. Proposal review
No findings. The revised Non-goals and Impact lines agree with D-14: the template
`plugins/openspec/skills/devkit/templates/devkit-reviews.yml` downloads `guard.mjs`,
`deliver-check.mjs` and `merge-setup.mjs`.

## 4. Design review
Re-derived and holding:
- `plugins/openspec/hooks/deliver-check.mjs:689` and `:746-747`: the row and the exclusion read every
  `|` line today; `checkOne` (`:4153-4159`) passes no train-head option; `readTrainSetting` is not in
  the `guard.mjs` import (`:18`) and is exported at `guard.mjs:297`.
- `plugins/openspec/hooks/release-merge.mjs:343` exports `ownRecords` with the same name rule as
  `train-head.mjs:107-113`; `release-merge.mjs` runs `main` only as the entry script.
- `plugins/openspec/hooks/train-loop.mjs:324-331` translates `JoinError`; the departure's `finally`
  removes its scratch folder and prunes, so H14 can hold with no product edit.
- `scripts/git-fake.mjs` serves `commit-tree` and throws `no merge base` on a three-dot diff, so T5's
  new case and its mutation are feasible on the fake.
- D-4 against existing input: all 83 archived `evidence.md`, this change's and both plugin templates
  have a Gates section; the four `proof/verifier-*` runs put the row, when written, inside it.

Findings: B2 (`gatesSection` rules) and B3 (a false claim in D-16).

## 5. Specs review
`openspec validate` is valid. Finding B1.

## 6. Tasks review
Phase 4 is ordered, each task names its check, and the test-only task 4.1 pins code that exists.
Findings: B3 (a false claim at `tasks.md:71`) and B4 (no real run for the revised hand-offs). No task
bumps a version or numbers an ADR.

## 7. Omission detection
- CI behaviour in the spec: missing (B1).
- Negative tests of the new section reader: missing (B2).
- Real-run proof of the revised conducting-session text: missing (B4).
- Rollback, compatibility, error handling and permissions: no findings. Projects without the key,
  without a train or without an added record are covered by T16.

## 8. Execution risks (top 5 failures)
1. Cause: the CI rule lives only in `design.md`. Impact: review round 2, the last one, can reject on
   spec drift and block the change. Prevention: B1.
2. Cause: a `gatesSection` that ends at any heading passes every planned T7 case. Impact: a row under
   a subheading of Gates is lost and `verify` repeats, or a surviving mutation blocks round 2.
   Prevention: B2.
3. Cause: the `verify` row's conditional sentence is proven only by text pins. Impact: a session
   driven by `ship-change` still records no row, the defect round 1 marked blocking. Prevention: B4.
4. Cause: the verifier writes the row outside `### Gates`; `pr-verifier.md:41-43` do not name the
   table for a written row (only line 44, for no row). Impact: item 1 stays open. Prevention: the
   first optional item.
5. Cause: H10's command holds double quotes and `train-head.test.mjs`'s `keyOf` wraps the value in
   double quotes. Impact: the setting parses as `test ` and the case fails until the config is quoted
   another way. Prevention: the second optional item.

## 9. Mandatory fixes before implementation
- [ ] B1 High — `specs/delivery-train/spec.md:7-11`, `:29-49`; `design.md:515-544`, `:679-681` — D-14
  adds behaviour no requirement or scenario states: `devkit-reviews` asks for no `train head` row, and
  for a change that needs one such a row proves no gate there. D-14 also makes a refused value `true`
  in CI and never a failure, while the spec says that value "SHALL be a configuration error naming the
  setting and its value" with no exception. D-4's rule that a row outside a Gates section or inside a
  fence is not read (round 1's spec finding) has no scenario either. — Smallest correction: add to the
  delta (a) a CI scenario for each side: the row alone leaves the gate command unproven, and the gate
  row with no `train head` row passes; (b) the exception to the configuration error for
  `devkit-reviews`; (c) a scenario where a passing row quoted in a fence or in another section's table
  does not meet item 1. Drop "The spec delta is not edited" from D-16 and name the delta in tasks 4.3
  and 4.4. A changed delta goes back through the plan approval the flow asks.
- [ ] B2 High — `design.md:105-117` (D-4), `:451` (T7), `:703` (mutations) — T7 is described as
  covering "`gatesSection` each rule" and does not. No planned case goes red if: a deeper heading
  (`#### note` inside `### Gates`) ends the section; a higher-level heading (`## Next` after
  `### Gates`) does not end it (the only "other section" cases are same-level); a heading-like line
  inside a fence within Gates (a `# comment` in quoted output, then the row) ends it; `~~~` is not a
  fence; a shorter fence, or one of the other character, closes a longer one; `### gates` is not read
  though D-4 says "any case". D-4 also leaves open whether a closing line may carry text after the
  fence characters ("a line of the same character at least as long"), so two readers differ on a
  ` ```js ` line inside an open fence. — Smallest correction: state the closing-line rule, add one T7
  case per item above, and add their mutations to the D-16 table.
- [ ] B3 Critical (by the skill's rule for a false generalization; the fix is two sentences) —
  `design.md:730-731` says "No other test reads the `verify` or `fix-train-head` row text".
  `plugins/openspec/hooks/guard.test.mjs:1635-1641`, `stage-roles gates: the verify row allows no
  pull-request comment`, reads the `verify` row that task 4.5 edits (it should hold: `no PR comment`
  stays and the new sentence names no screenshot). `tasks.md:71` says one test of an earlier phase is
  broken by a later one; phase 4 also rewrites T7, T12 and T14 (`design.md:722-725`). — Smallest
  correction: list the `guard.test.mjs` test under "Hold, not edited" and add the file to task 4.5's
  check; update the `tasks.md:71` paragraph to name T7, T12 and T14 and tasks 4.3 and 4.5.
- [ ] B4 High — `tasks.md:124-130`, `design.md:247-253` (D-7), `:620-641` (D-15) — phase 4 changes what
  the conducting session writes: the `ship-change` `verify` prompt gains a conditional sentence, and
  the `fix-train-head` briefs change. Only text pins are planned (T12, T14). The saved real runs used
  the loop's brief and predate these texts. `CLAUDE.md` asks, when a change alters what an agent
  writes, for a real run of every declared variant and of the conducting session's own part, in
  `evidence.md` before the review round. — Smallest correction: add a conductor task before 4.7 that,
  in D-15 scratch projects, composes the prompt from the `ship-change` row for each variant
  (`next.trainHead` set and not in the prompt; set and already in the loop's brief, nothing repeated;
  absent), runs the worktree's `pr-verifier` for the first and saves prompts, `evidence.md` and `next`
  outputs under `proof/`; and one run of a revised `fix-train-head` brief through the worktree's loop
  showing the text handed. The task says that these proofs are cited in `evidence.md` by the verifier run that follows task 4.7.

## 10. Optional improvements (within scope)
- [ ] Medium — `plugins/core/agents/pr-verifier.md:40-43`: since only Gates sections are read, say the
  three rows go in the `### Gates` table (regenerate both copies, pin it in T14).
- [ ] Low — `design.md:509` (H10): give the config line for the command with double quotes (single
  quoted YAML value, or `\"`), since `keyOf` in `train-head.test.mjs` would truncate it at the first
  inner quote.
- [ ] Low — `design.md:458` (T14): "that trigger, lowercased" reads as full lowercasing, which would
  not match `trainHead`; quote the exact substring, ``the `verify` hand-off's detail names `trainHead` ``.
- [ ] Low — `tasks.md:18`: "No import is added" for `deliver-check.mjs`; task 4.4 adds one name to an
  existing import. Say "no new module".
- [ ] Low — `design.md:704-706`: add a mutation for the `ship-change` `fix-train-head` row check of
  T12 and the flow-page sentences of D-4 and D-14.
- [ ] Low — task 4.3: pin D-4's new flow-page sentence in T14, as 4.4 does for D-14's.

## 11. Explicitly out of scope
- [ ] The refuted `--no-renames` finding and the round 1 nits (D-16 leaves them open).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by AC-1 to AC-7 and the review findings D-16 maps.
3. Are error behaviors defined? Locally yes; in CI only in the design (B1).
4. Are edge cases covered? Not for the section reader (B2).
5. Are dependencies clear? Yes; `train-ci-citation-allowlist` is on `main`.
6. Are contracts defined? Yes, except the fence closing line (B2).
7. Can two developers interpret this differently? On the fence closing line, yes.
8. Are any decisions implicit instead of written? The CI behaviour is absent from the spec (B1).
9. Do the tasks fully deliver the intended outcome? The code yes; the proof not yet (B4).
10. What will be discovered too late if implementation starts now? Spec drift, surviving mutations of
    `gatesSection` and the missing real run, all in the last review round.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? B1 to B4.
- Main risk if ignored? Review round 2 is the last one: a surviving gap blocks the change.
- Note on the caller's request: it asked to bring readiness up to date and to hunt for gaps; no
  verdict was suggested. `config.yaml` `rules.readiness` is met: only this reviewer wrote this file.
