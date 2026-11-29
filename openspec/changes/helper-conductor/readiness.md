<!-- devkit-stage readiness result=failed attempt=18 commit=dd27f311729dc12dc650a1d796b6d6632cb363c8 -->
# Readiness review: helper-conductor (round 18, phase 7 revision)

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Blockers: 3, all small and fixable inside the plan's scope. Phase 7 is otherwise sound: every code claim of D-26 to D-30 re-derived against the live code, and every defect's fix can be written test first against the code it names.

## 2. Scope validation
Classification: correct. Phase 7 answers six defects of the real run (`proof/run-1.md` to `run-4.md`) and adds nothing else; D-31 is a recipe, not product code. Phases 1 to 6 are unchanged.

## 3. Proposal review
The new bullet "The real-run fixes" names the five fixes and the re-run of 6.1 to 6.4. Consistent with design D-26 to D-30 and the three deltas. No finding.

## 4. Design review
Re-derived against the code at `dd27f311729dc12dc650a1d796b6d6632cb363c8` (all hold unless said):
- D-26: `tickRootOf` returns null without the `SCHEDULED_HEADER` line (`guard.mjs:1047-1056`, constant at `:1037`); `rootOfPrompt` in `tick-gate.mjs:36-45` reads the tag with no header; `transcriptEvents` reads the opening user message only for a string `content` and turns an array into a tool-result event (`guard.mjs:1093-1106`), so the list form is a real gap. `SCHEDULED_HEADER` appears only in `guard.mjs` and the fixtures. The red claims of the D-15 rows hold.
- D-27: `isChangeId` accepts one letter (`guard.mjs:1837`); `NAME` is exported (`change-loop.mjs:2246`) and `open` refuses `!NAME.test(id) || id === 'archive'` with `name-invalid` (`:2433`); `precheckCmd` (`roadmap-loop.mjs:1874`) has no name test and answers `check: delivered`; `openingOf` (`:1495`) goes from the `not-on-roadmap` end straight to the `after` and `load` holds; `helperEnd`'s `blocked` row writes the hold, the owner line and the release (`:1404-1420`); `blocked-why.cannot-open` exists (`change-loop.mjs:423`, `:732`).
- D-28: rule 2 hands any delegated hold with no live claim before the claim loop (`roadmap-loop.mjs:1327-1333`), so a refused delegation starves the queue as the run saw; hold `params` is kept as an object (`run-file.mjs:163`). The rule 4 / 4b design is implementable.
- D-29: `helperNext` computes `open` from `localFacts(start, emptyRun(), env)` and calls `nextAction` with no `fetchBase` (`:1534-1536`); `refreshBase`, `baseFetches`, `knownChange` are exported from `change-loop.mjs` (`:1549`, `:1553`, `:2045`). The `chore/archive-<id>` case of `knownChange` fits the run-4 scenario.
- D-30: `noteOf` (`tick-gate.mjs:50-55`) copies the three options only when set; defaults `normalizeLang` -> pt-BR (`change-loop.mjs:195`) and `DEFAULT_LIMIT` 80 (`run-file.mjs:36`) are as stated.
- Test map claims (D-15 phase 7 paragraph) hold: `guard.mjs`, `roadmap-loop.mjs`, `tick-gate.mjs`, `docs/openspec-flow.md` select the files named (the `files` section of `scripts/test-map.json`); no file is added, so no map edit.
- D-15 rows against tasks: 7.3 (seven rows), 7.4 (three plus the kept AC-5), 7.5, 7.6 match. 7.2 does not (see L1).
Existing pins searched: the edited tests exist at the names the rows cite (`tick-gate.test.mjs:378,391`, `roadmap-loop-conductor.test.mjs:524,958,974,1050,1063,1309`); the one assertion that breaks (`:1318`, "no scheduler header") is named as edited.

## 5. Specs review
`openspec validate helper-conductor --strict`: valid.
- coordination-locks: both new scenarios (real firing, list form) cover D-26. Good.
- roadmap-conductor, D-28: the requirement says a gate the session did not record "SHALL NOT be handed again before the run claims an item". Rule 4b of D-28 hands it again, in the same tick, when nothing is claimable. The two read against each other, and rule 4b and "a delegated item is never claimed" have no scenario (see M2).
- roadmap-conductor, D-27 and D-30: one scenario each, plus the all-settings case. Enough.
- roadmap-coordination, D-29: one scenario (archived in its worktree). The "only on the fetched origin" case and the failed fetch of `helper-next` have a test row, not a scenario (see M4).

## 6. Tasks review
- `openspec/changes/helper-conductor/tasks.md` 7.1 to 7.9 are ordered and each has a check command. `node scripts/test-suite.mjs --test-name-pattern=... <files>` is supported (`scripts/test-suite.mjs:3`).
- Gate run on the base: `python3 scripts/check.py` is red today, with exactly the five Portuguese lines task 7.7 lists (`proof/run-1.md:94`, `proof/run-real-2/item-c-request-1-decision.md:6,10,13,14`). Task 7.7 covers them and its check is right, but 7.1's check also needs it (M1).
- Release rules: `release.md` exists and reads; no task bumps a version or an ADR number. The hand-numbered 0040 is round 17's M1, unchanged.

## 7. Omission detection
Validation, error path, idempotency, rollback: covered per decision (D-27's single write, D-29's failed fetch, D-28's mark cleared on claim). One observability gap, optional: a delegation the session refuses never reaches the owner (no line), and rule 4b hands it at every firing. D-28 says this is as before, so it is not a blocker (O1).

## 8. Execution risks (top 5 failures)
1. Locks start to apply in real firings for the first time (D-26). Cause: ten agent types' hand-offs now meet D-11's rules. Impact: a legitimate hand-off refused in the re-run. Prevention: D-26's test over the ten types, with a refusal brought back to the planner (already written).
2. 7.1 is run as written. Cause: the ADR was already revised at `dd27f311`. Impact: the adr-author rewrites an ADR the owner will read again. Prevention: M3.
3. Gate 7.1 cannot pass until 7.7. Impact: the implementer stops at the first task, or skips the check. Prevention: M1.
4. Rule 4b versus the spec's SHALL. Impact: a reviewer reads rule 4b as a violation of the spec. Prevention: M2.
5. One-letter ids in other tests that reach `helper-next` or `precheck`. Prevention: the plan lists them (7.3); the implementer greps once more; the suite catches the rest.

## 9. Mandatory fixes before implementation
- [ ] M1 High — `tasks.md` 7.1 (Check: "`python3 scripts/check.py` exits 0") — it is red on the base until 7.7 fixes the five lines, so 7.1's check cannot pass — move the five-line backtick fix into 7.1 (or into a task before it), or give 7.1 a check that does not run `check.py` and leave it to 7.7 and 7.9.
- [ ] M2 High — `specs/roadmap-conductor/spec.md` requirement "A delegated gate is recorded with the quoted standing answer", against `design.md` D-28 rule 4b — the SHALL says "not handed again before the run claims an item"; rule 4b hands it again when nothing is claimable, and no scenario holds 4b or "a delegated item is never claimed" — word the SHALL "while another item can be claimed" and add a scenario: nothing else claimable -> the next tick hands the gate again, and no tick claims the delegated item.
- [ ] M3 Medium — `tasks.md` 7.1 — it hands `ADR 0040` to the adr-author to add the real firing's form, decision 2's detection and decision 3's sweep rule, but `dd27f311` already wrote all three (the diff of `docs/adr/0040-helper-conductor.md`) — reword 7.1: the adr-reviewer reviews the record as revised at `dd27f311`; the adr-author is handed it only if the review finds something.

## 10. Optional improvements (within scope)
- [ ] L1 Low — `tasks.md` 7.2 says "the five D-26 rows"; D-15 has six (four new conductor tests, the edited one, the `tick-gate` loop) and the task lists six — write "six".
- [ ] L2 Low — `design.md` D-15 row for `roadmap-loop.test.mjs`: `fresh-base-check 20` is already the name of a test in `change-loop-release-note.test.mjs:351`; use 21 (7.5's pattern is not affected).
- [ ] L3 Low — `tasks.md` 7.7: lines 6 and 13 of `item-c-request-1-decision.md` already hold backtick spans, and the quote at `proof/run-1.md:94` runs on to the next line; `check.py` strips only single-line spans (`scripts/check.py:99`), so each Portuguese stretch needs its own span. Say so in the task.
- [ ] M4 Medium, fix during implementation — `specs/roadmap-coordination/spec.md` "judged from a freshly fetched base": add two scenarios for `helper-next`: a change whose folder is only on the fetched `origin/<base>` is not opened, and a failed fetch judges from the local copy.
- [ ] O1 Low — a delegation the session refuses leaves the owner no line (D-28); add one later if the re-run shows it matters.
- [ ] Carried from round 17: M1 (hand-typed 0040), L1 (base-time anchors), L2 (re-run 6.7 and 6.8 on the last base). `origin/main` is 18 commits ahead; none touches the files phase 7 edits (`git diff --stat HEAD...origin/main` on the five files is empty).

## 11. Explicitly out of scope
- [ ] A host fix for the project-scope options (D-30 chooses documentation and one line).
- [ ] Narrowing `isChangeId` (D-27 says why not).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: each defect has a run file, a cause with `file:line` and a fix.
2. Is the result measurable? Yes: D-15 rows red first, then the task checks; 6.1 to 6.4 re-run on the recipe.
3. Are error behaviors defined? Yes, with the gaps M2 and M4.
4. Are edge cases covered? Yes; the list form, the archive id and the failed fetch each have a row.
5. Are dependencies clear? Yes, except 7.1's check on 7.7 (M1).
6. Are contracts defined? Yes: the note's second line, the `handedAt` mark, the `name-invalid` answer are written to the character.
7. Can two developers interpret this differently? Only at M2 and M3.
8. Are any decisions implicit? No.
9. Do the tasks fully deliver the intended outcome? Yes after M1 to M3.
10. What is discovered too late? A refused hand-off type in a real firing (D-26) and the rule 4b / SHALL conflict at review.

## 13. Final conclusion
- Can we start? Not yet: three small plan edits, then phase 7 can start.
- What must be fixed? M1 (7.1's check red on the base), M2 (rule 4b against the spec's SHALL, with a scenario), M3 (7.1 repeats an ADR revision already made).
- Main risk if ignored? The implementer stops at 7.1, or the review bench finds the 4b conflict in round 1.
