<!-- devkit-stage readiness result=failed attempt=1 commit=fa7b7ddbfd7dbef856a2394811ff98cbadd08a26 -->
# Readiness review: badge-cli

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

## 2. Scope validation
Classification: correct. The problem (printing one badge per item) is small and bounded. Non-goals are explicit (`proposal.md:14`). The proposal's two scripts match the two tasks.

## 3. Proposal review
No findings. The problem, goal, impact (`scripts/` only, no dependency) and four acceptance criteria (`proposal.md:18-21`) are clear. The project uses no OpenSpec (there is no `openspec/` directory), so there are no specs to validate and the proposal says the project keeps none. `openspec validate` does not apply.

## 4. Design review
There is no `design.md`. The proposal says the how is in `tasks.md:5-9`. That is acceptable for a one-script change that is not cross-cutting. The project has no metadata, roadmap or current-state files, no ADRs and no `openspec/config.yaml`, so there are no extra rules to apply.

Claims about live code: the plan says `scripts/` is new, and it is. The repo holds only `README.md`, `CLAUDE.md` and `docs/changes/badge-cli/`, so nothing the plan describes as existing is missing. `CLAUDE.md:2` says "Node 22 or later. No dependencies.", which matches the proposal.

## 5. Specs review
There are no specs and the project keeps none. Normally the decision-table check applies here: every outcome row of a design.md decision table needs a spec scenario. The real-run table in `tasks.md:13-18` stands in for the scenarios. One thing it leaves out is the ordering rule in section 6.

## 6. Tasks review
- Tasks are ordered and use `- [ ]` boxes. Each has a check command.
- Every path (`scripts/badge.mjs`, `scripts/real-runs.sh`, `scripts/fixtures/`) is in a new directory the tasks create.
- The gate `sh scripts/real-runs.sh` does not exist on the base yet, so there is nothing to run there.
- Ordering rule: `tasks.md:9` says "an item both on hold and past due prints `held`; `held` wins over `late`." The real-run table has no case that holds both outcomes together. Case A (`held.json`) has `due` 2026-12-31, which is after today, so it is not late. Case B has `onHold` false. The case letters run A, B, D, E, so a case C looks to have been dropped. With the current cases, an implementation that checks `late` before `held` passes the whole run. The order is never proved.
- Evidence: all acceptance criteria can be proved by `real-runs.sh` before merge. Nothing is deferred to archive.
- No release note is needed. The project has no `devkit.release_tag` config.

## 7. Omission detection
- Validation: `due` or `onHold` missing or of the wrong type, and a file that is not valid JSON, are not defined (`tasks.md:7`). AC-4 covers only an "unreadable file". Whether malformed JSON counts as unreadable (exit 2) or crashes with a different code is left to the implementer. Fix during implementation, Medium.
- AC-4 has two triggers, a missing argument and an unreadable file. Only the unreadable file has a real-run case (E). The missing-argument path is unproved. Fix during implementation, Low.
- `<today>` format is not validated. A non-date string compares as a string. Low, and acceptable under the stated non-goals.
- Retries, auth, rollout and observability do not apply to a local script.

## 8. Execution risks (top 5 failures)
1. Cause: no case holds `onHold: true` with a past `due`. Impact: `late` could be tested before `held` and still pass, which breaks the stated rule. Prevention: add the combined case (section 9).
2. Cause: malformed JSON behavior is unspecified. Impact: a stack trace and exit 1 instead of the usage line and exit 2. Prevention: say that a parse failure counts as unreadable.
3. Cause: the missing-argument path has no case. Impact: it can regress unnoticed. Prevention: add a case with no `<today>`.
4. Cause: `real-runs.sh` compares stderr and exit code by hand. Impact: a shell comparison of a multi-stream result is easy to get wrong. Prevention: name the exact comparison (stdout vs. stderr) in task 1.2.
5. Cause: the order of `due` and `<today>` is a string comparison. Impact: it is only correct for zero-padded `YYYY-MM-DD`. Prevention: this is already stated, so it carries low risk.

## 9. Mandatory fixes before implementation
- [ ] High — `docs/changes/badge-cli/tasks.md:9` and the table at `tasks.md:13-18` — the ordering rule "`held` wins over `late`" has no real-run case that holds both outcomes. A and B each hold one outcome, so the order is unproved. — Add a case C to the table: fixture `held-late.json` `{"id":"c","onHold":true,"due":"2026-12-01"}` with `<today>` 2026-12-07, expected `held`, exit 0, AC-1 (the pass condition names `held` as the winner). Put it between B and D, add the fixture to task 1.2, and keep `real-runs.sh` running it in table order.

## 10. Optional improvements (within scope)
- [ ] State in `tasks.md:7` that invalid JSON counts as an unreadable file (usage line, exit 2).
- [ ] Add a real-run case for the missing-argument form of AC-4.

## 11. Explicitly out of scope
- [ ] A design.md, specs, ADRs or release notes. The project does not use them and the change does not need them.
- [ ] Validation of the `<today>` format.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md:7`).
2. Is the result measurable? Yes, through `sh scripts/real-runs.sh` exit 0.
3. Are error behaviors defined? Partly. Missing argument and unreadable file are defined. Malformed JSON is not.
4. Are edge cases covered? Not the one that matters most. The on-hold-and-overdue item is stated as a rule and has no case.
5. Are dependencies clear? Yes. There are none beyond Node 22.
6. Are contracts defined? Yes. The input shape, the output lines and the exit codes are all written.
7. Can two developers interpret this differently? Only on malformed JSON.
8. Are any decisions implicit instead of written? No major ones.
9. Do the tasks fully deliver the intended outcome? Yes, once case C is added.
10. What will be discovered too late if implementation starts now? That the held-over-late order is unproved, so a reversed check passes the gate.

## 13. Final conclusion
- Can we start? Not yet.
- What must be fixed? Add the combined real-run case C (on hold and past due, expects `held`) to `tasks.md`, with its fixture in task 1.2.
- Main risk if ignored? The stated ordering rule is never exercised, so an implementation with `late` checked first goes through the gate green.
