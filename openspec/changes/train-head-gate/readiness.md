<!-- devkit-stage readiness result=failed attempt=8 commit=04fb969c8d911ede277aace92376118036484560 -->
# Readiness review: train-head-gate

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

This round reviews the plan at `04fb969c`: phases 1 to 3 ticked, code review round 1 failed, phase 4
open, the four blockers of attempt 7 revised. `origin/main` is `ed2bbf2a` (not fetched). No test
suite or test file was run, on the caller's instruction. Run here:
`openspec validate train-head-gate --type change --strict --no-interactive` (valid),
`python3 scripts/check.py` (all checks passed), `python3 scripts/gen-catalog.py --check` (exit 0),
`gen-agents.mjs --check` (21 up to date). `claude plugin validate .` was not rerun.

Attempt 7: B1 (CI and Gates reading in the spec delta) is addressed, with the gaps of B2 and B4
below; B2 (section reader cases) is addressed for the rules it listed, others remain (B3); B3 (false
"no other test" claim) is closed: `guard.test.mjs` `stage-roles gates: the verify row ...` is listed
and in task 4.5's check; B4 (real runs) is addressed by D-15 and task 4.7, whose checks do not hold
(B1 below).

## 2. Scope validation
Classification: incomplete. The nine confirmed findings each map to a fix (D-16) and a task (4.1 to
4.5). No scope was added beyond them and the attempt 7 fixes.

## 3. Proposal review
No findings. "Nine ADDED requirements" matches the delta.

## 4. Design review
Re-derived and holding:
- `deliver-check.mjs:675` and `:689`: `tasksItem` has no `trainHeadApart` yet; `:747` reads every `|`
  line; `checkOne` (`:4153-4159`) is the only other caller of `tasksItem` besides `collectState`
  (`:3504`).
- `deliver-check.mjs:732-737`: `trainHeadOf` throws on a refused value **before** it reads the added
  records. This is what makes B2.
- `deliver-check.mjs:775-777`: `tableRows` splits on `\r?\n`; `repoReader` (`:2271-2280`) answers
  basenames, so `ownRecords` (`release-merge.mjs:343`) gives `numberedAt` the same output.
- `train-head.mjs:109` holds the one `ls-tree` task 4.2 removes.
- `change-loop.mjs:1080-1087` and `:1502`: briefs and the `BRIEFS` call as D-7 describes them.
- `guard.mjs:297`: `readTrainSetting` is exported. `REQUIRED_REVIEWERS` (`guard.mjs:81`) does not
  grow with an added record, so T16's exit 0 cases are reachable.
- `docs/openspec-flow.md:764` holds both sentences D-4 and D-14 anchor on.
- `plugins/core/agents/tdd-implementer.md`: the return line is `Outcome: success | failure`
  (see B1).

No metadata, roadmap or current-state artifact is required by the project's rules.

## 5. Specs review
`openspec validate` is valid. Two inconsistencies: B2 (refused value in CI against "No key, no train
or no added record in CI") and B4 (the quoted-row scenario).

## 6. Tasks review
Phase 4 is ordered, each task names its check, no task bumps a version or numbers an ADR. Findings:
B1 (task 4.7), B2 (T16, task 4.4), B3 (T7, task 4.3).

## 7. Omission detection
- Failure path of the `fix-train-head` real runs: defined wrongly (B1).
- CI with a refused value and no added record: undecided between spec and design (B2).
- Negative tests of the section reader and of CI's config source: incomplete (B2, B3).
- Rollback, compatibility, permissions, privacy: no findings.

## 8. Execution risks (top 5 failures)
1. Cause: `fix-red` accepts a blocked implementer and still asks that the next `next` not be
   `fix-train-head`. Impact: task 4.7 cannot be ticked and the conductor must reinterpret it.
   Prevention: B1.
2. Cause: the scratch projects hold no approval and the composed prompts state none, while
   `tdd-implementer` requires one. Impact: both implementer runs may stop before any edit and
   `fix-conflict` fails its check. Prevention: B1.
3. Cause: spec and design disagree on a refused value with no added record. Impact: review round 2,
   the last one, rejects on spec drift. Prevention: B2.
4. Cause: a `gatesSection` that misses indented fences or info-string openings passes every planned
   case. Impact: a quoted pass row is read as the row, round 1's spec finding again. Prevention: B3.
5. Cause: `gatesSection` splits on `\n` only. Impact: in a CRLF `evidence.md` no heading matches, the
   row reads `missing` and `verify` repeats. Prevention: B3.

## 9. Mandatory fixes before implementation
- [ ] B1 Critical — `design.md:661-688` (D-15 "The revised hand-offs"), `tasks.md` task 4.7 — The
  real-run checks of the implementer variants do not hold.
  (a) `fix-red` accepts an agent that ends blocked and then asks that "the next `next` is none of
  `fix-train-head`, `review`, `open-pr`". With no edit the evidence stays current and the `fail:` row
  stays, so TH2 (`design.md` D-6; `deliver-check.mjs:3234-3239`) answers `fix-train-head` again on a
  plain `next`. That branch is the likely one: the scratch change's only task is "append the branch
  line", and the brief says "within the approved tasks".
  (b) `Outcome: blocked` does not exist: `tdd-implementer.md` returns `success` or `failure`.
  (c) `tdd-implementer` precondition 1 needs a recorded approval or the caller's explicit statement;
  the scratch project has neither and neither composed prompt states it. `fix-conflict` has no
  accepted branch for an agent that stops there, and a precondition refusal is not the "host refusal"
  the row covers.
  (d) The revised `ship-change` `fix-train-head` row is never run as a `ship-change`-alone prompt
  (`deliver-check --json` plus the row only); both implementer runs prepend the loop brief, which can
  hide a defect of the row (`CLAUDE.md`: every declared variant and the conducting session's part).
  — Smallest correction: say how the scratch change records its approval (an `approval.md` written by
  `scratch-project.sh`, or a sentence each prompt carries, as the real conducting session would);
  give `fix-red` two checks: `Outcome: success` with the edit, next `next` none of the three; or
  `Outcome: failure` naming the reason with no edit, and the next `next` is `fix-train-head` again
  (plain) and never `review` or `open-pr`; say what each result of `fix-conflict` means; add one
  `fix-ship` variant composed from the row alone, or compose one of the two existing variants so.
- [ ] B2 High — `specs/delivery-train/spec.md:59-80`; `design.md:534-548` (D-14), `:470` (T16),
  `:751` (mutations) — (a) D-14 and the code (`deliver-check.mjs:732-737`) make
  `ciTrainHeadApart` true for a refused value with the train on **whether or not the branch adds a
  record**. The scenario "No key, no train or no added record in CI" says such a change with no added
  record is judged "as it did before this change", and D-14's own text says CI and the local checker
  set the rows apart for changes where "the branch [is] adding a record". Two developers answer this
  input differently and T16 has no case for it. (b) The requirement says CI reads the checkout's
  `openspec/config.yaml`, but T16 builds `origin/main` with the same config, so a
  `ciTrainHeadApart` that reads the train or the key from the default branch (as `ciTrainParts`
  does) passes every case. — Smallest correction: decide (a) and state it in both the requirement and
  the "No key ..." scenario (either "a refused value sets the rows apart with or without a record",
  or `ciTrainHeadApart` asks for an added record first, with D-14 saying how); add the T16 case for
  refused value without a record; add a T16 case where the key (and the train) are declared only by a
  commit of the branch, `origin/main` without them, expecting the rows apart, and its mutation in the
  D-16 table.
- [ ] B3 High — `design.md:104-123` (D-4), `:462` (T7), `:746-747` (mutations), task 4.3 — Rules of
  `gatesSection` still have no case that goes red: a fence opens on the **trimmed** start (no
  indented-fence case: dropping the trim survives); "any text may follow" the opening run (the
  ` ```js ` case puts that line **inside** a plain fence, so an opener that accepts only a bare run
  survives); a closing run **longer** than the opening one closes (an "exactly as many" closer
  survives: the four-backtick case closes with four). Two inputs are undecided: a CRLF
  `evidence.md` (a heading regex over lines split on `\n` never matches, while `tableRows` accepts
  CRLF) and a heading line with leading spaces (D-4 trims for fences, says nothing for headings). —
  Smallest correction: three T7 cases (indented fence holding a pass row beside a `fail:` row is
  `red`; a fence opened by ` ```js ` holding the pass row is `red`; a three-backtick fence closed by
  four, with the pass row after it, is `pass`), a CRLF case, one sentence deciding the indented
  heading with its case, and their mutations in the D-16 table.
- [ ] B4 Medium — `specs/delivery-train/spec.md:55-57` — "WHEN the evidence's only **passing** `train
  head` row is inside a fenced block ... or another section THEN ... the next step is `verify`". With
  a `fail:` row in the Gates table, which T7 uses beside that very case, the next step is
  `fix-train-head` (TH2), so the scenario contradicts "A red run or a join conflict holds the
  delivery". — Smallest correction: "the evidence's only `train head` row is a passing one inside
  ...", in current or stale evidence.

A changed spec delta goes back to the owner's plan approval before task 4.1 (`tasks.md` phase 4
preamble); the recorded `approval.md` predates the current delta.

## 10. Optional improvements (within scope)
- [ ] Medium — `design.md:249-253` (D-7): the revised `ship-change` `fix-train-head` row has no exact
  text although `tasks.md` says the implementer copies every text. Give the row, including the merge
  command of its `red` half.
- [ ] Low — `design.md:467`, `:750`: T12 asks the row to name the `train head` row of `evidence.md`
  and the red half to say the usual cause; only the output file and the base-merge clause have a
  planned mutation.
- [ ] Low — `design.md:462` (T7): "each with a `fail:` row of the Gates table beside it where the rule
  hides a pass row" and the `## Next` case expecting `missing` read against each other; say that the
  `## Next` and `#### note` cases carry no second row.
- [ ] Low — `design.md:670` (D-15): the phase 4 `--allowedTools` drops `env`, which the phase 3
  verifier runs allowed (`proof/verifier-red/command.txt`); hypothesis: a run may be refused for it.

## 11. Explicitly out of scope
- [ ] The refuted `--no-renames` finding and the round 1 nits (D-16 leaves them open).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by AC-1 to AC-7 and the findings D-16 maps; task 4.7's checks need B1.
3. Are error behaviors defined? Not for a refused value in CI without a record (B2).
4. Are edge cases covered? Not all of the section reader (B3).
5. Are dependencies clear? Yes; `train-ci-citation-allowlist` is on `main`.
6. Are contracts defined? Yes, except B2 and the indented or CRLF heading (B3).
7. Can two developers interpret this differently? Yes: B2, B3.
8. Are any decisions implicit instead of written? The approval of the scratch change (B1).
9. Do the tasks fully deliver the intended outcome? The code yes; the proof of 4.7 not as written.
10. What will be discovered too late if implementation starts now? The unsatisfiable run check after
    the code is committed, and spec or coverage findings in the last review round.

## 13. Final conclusion
- Can we start? No.
- What must be fixed? B1 to B4.
- Main risk if ignored? Review round 2 is the last one: a surviving gap blocks the change.
- Note on the caller's request: it asked to bring readiness up to date and to hunt for gaps; no
  verdict was suggested. `config.yaml` `rules.readiness` is met: only this reviewer wrote this file.
