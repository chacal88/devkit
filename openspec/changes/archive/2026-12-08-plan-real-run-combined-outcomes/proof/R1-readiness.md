<!-- devkit-stage readiness result=passed attempt=1 commit=e718630bbf102f64ffc970d26f732fbba30b04e0 -->
# Readiness review: badge-cli

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

## 2. Scope validation
Classification: correct. One script and one runner under `scripts/`; non-goals explicit (`proposal.md:14`).

## 3. Proposal review
Problem, four acceptance criteria (`proposal.md:18-21`) and impact are clear. No OpenSpec in the repo (`openspec/` absent), no specs kept, so no spec deltas are owed. No `design.md`: the change is one script, not cross-cutting, and `proposal.md:3` says the how is in tasks.md.

## 4. Design review
No design.md needed. Claims about internals: the plan says `scripts/` is new and has no dependency. `git ls-files` shows only CLAUDE.md, README.md and the two plan files, so there is nothing to conflict with. CLAUDE.md says Node 22 or later and no dependencies, which the plan respects. No metadata/roadmap files are used.

## 5. Specs review
No specs in this project. AC-1 to AC-4 each map to a real-run case (`tasks.md:15-19`).

## 6. Tasks review
Tasks 1.1 to 1.3 are ordered and executable. Paths fall under `scripts/`, which the tasks create. The gate command does not exist on the base yet, so it cannot be red there. Ordering rule at `tasks.md:9` (`held` wins over `late`): case C (`tasks.md:17`) holds both outcomes (`onHold` true, due before today) and its pass condition names `held`. The rule is covered. No `openspec/config.yaml`, so no `release.md` is owed.

## 7. Omission detection
- Missing argument is not a real-run case; only an absent file is (case E). Low, fix during implementation.
- Malformed JSON or a malformed date is not named; "unreadable file" could be read either way. Low.
- Other items (retries, auth, rollout, migration) do not apply to a local read-only script.

## 8. Execution risks (top 5 failures)
1. Cause: invalid JSON throws and exits 1, not 2. Impact: AC-4 exit code is wrong. Prevention: treat a parse error like an unreadable file, or state it.
2. Cause: no case for the missing argument. Impact: that half of AC-4 goes unproven. Prevention: add a case F with no arguments.
3. Cause: string date comparison given a non-ISO `<today>`. Impact: wrong `late`. Prevention: out of scope, the plan fixes the format.
4. Cause: `real-runs.sh` run from another directory. Impact: relative fixture paths fail. Prevention: have it `cd` to the repo root.
5. Cause: the case E check compares the stderr text only loosely. Impact: a wrong message passes. Prevention: compare exactly.

## 9. Mandatory fixes before implementation
No findings.

## 10. Optional improvements (within scope)
- [ ] Low, `tasks.md:19`: add a real-run case for the missing argument.
- [ ] Low, `tasks.md:7`: say that invalid JSON counts as unreadable (exit 2).

## 11. Explicitly out of scope
- [ ] Several items at once, colours, other badges (proposal non-goals).

## 12. Mandatory review questions
1. Yes (`proposal.md:7`).
2. Yes, `sh scripts/real-runs.sh` exits 0.
3. Yes for a missing file; partly for invalid JSON (item 10).
4. Yes for held, late, both and ok. Missing argument is not exercised.
5. Yes, none outside the repo.
6. Yes, the item shape, argument order and output lines are in `tasks.md:7`.
7. Only on invalid JSON, which is low risk.
8. No hidden decision that changes behavior.
9. Yes.
10. Invalid JSON exit code and the missing-argument case.

## 13. Final conclusion
- Can we start? Yes.
- What must be fixed? Nothing mandatory.
- Main risk if ignored? AC-4 is only partly proven for a missing argument or invalid JSON.
