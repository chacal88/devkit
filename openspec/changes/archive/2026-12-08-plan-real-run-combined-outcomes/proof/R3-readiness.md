<!-- devkit-stage readiness result=failed attempt=1 commit=dad7f08d8e137c58d0e11513cce19bdaefc91255 -->
# Readiness review: badge-cli

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

## 2. Scope validation
Classification: incomplete. The scope is small and tight (one script, one runner, non-goals listed). AC-3 promises a behavior that the real runs only partly cover.

## 3. Proposal review
Problem, goal and non-goals are clear (`proposal.md:7-15`). Impact is `scripts/` only. The project has no specs, so "Capabilities: none" is consistent (no `openspec/`, no `docs/specs/`). No design.md: acceptable for a one-script change, because the how is in `tasks.md:7`. The project does not use OpenSpec, so there was no validate run and no `release.md` rule.

## 4. Design review
No design.md, and none is needed. Claims about the repo's internals: `scripts/` does not exist yet (it is only created by the change, as the proposal says), and the README states Node 22 or later with no dependencies, which matches the plan. No metadata, roadmap or current-state artifacts exist, and the project does not use them. No ordering rule is stated in any artifact. "Exits 1 at the first mismatch" is a runner stop rule, not a rule about which of two outcomes wins, so the combined-run check gives no finding.

## 5. Specs review
No specs in this project. The acceptance criteria are in `proposal.md:17-19`. AC-1 and AC-2 are testable. AC-3 is only partly tested (see 6).

## 6. Tasks review
- Tasks are ordered and have checkboxes, and each has a check command. The gate (1.3) is a command that does not exist on the base yet, so there is nothing to run red.
- AC-3 says "a missing argument or an unreadable file", but the only real run, case E (`tasks.md:15`), covers an absent file. A missing argument (no file, or no `<today>`) has no case.
- Boundary: `due` equal to `<today>` is `ok` by the rule "before", but no case shows it. AC-2 ("any other item") includes it.
- Case letters B, D, E skip A and C. This is cosmetic, but it suggests that cases were dropped.

## 7. Omission detection
- Validation: the file is unreadable-or-not, but what happens for malformed JSON, a missing `due`, or a `<today>` that is not `YYYY-MM-DD` is not written. A string comparison would print `ok` or `late` for garbage. Proposal and tasks do not say whether these are the usage error (exit 2) or something else.
- Error output: it is not stated that stdout stays empty on exit 2. The runner's mismatch rule ("output or exit code") needs this to be exact.
- Other areas (retries, auth, rollout, rollback, migration): not relevant to a local read-only script.

## 8. Execution risks (top 5 failures)
1. Cause: malformed JSON in an item file. Impact: an uncaught exception gives a stack trace and exit 1, which contradicts AC-3's exit-2 contract. Prevention: state the behavior and add a case.
2. Cause: no case for a missing argument. Impact: the usage path for argv length is never run. Prevention: add a case that runs with no arguments.
3. Cause: the `due == today` boundary is untested. Impact: `<=` instead of `<` would pass every listed case. Prevention: add a fixture.
4. Cause: `real-runs.sh` compares stderr and exit code, but the comparison method (exact string, trailing newline) is not stated. Impact: flaky or too-loose checks. Prevention: say exact match of stdout, stderr and exit code.
5. Cause: the runner depends on the working directory (`scripts/fixtures/` paths). Impact: it fails when run from elsewhere. Prevention: say it runs from the repo root, as the check commands do.

## 9. Mandatory fixes before implementation
- [ ] High — `docs/changes/badge-cli/tasks.md:12-15` (case table) — AC-3 names a missing argument but no real run exercises it. Add a case F with no arguments (or only the file), expected: the usage line on stderr, empty stdout, exit 2, AC-3.
- [ ] High — `docs/changes/badge-cli/tasks.md:7` — the behavior for malformed JSON, a missing `due`, or a `<today>` that is not `YYYY-MM-DD` is undefined, and two developers will implement different outcomes. State one outcome (for example, the usage line and exit 2) and add a case for it, or put the case out of scope in the non-goals.
- [ ] Medium — `docs/changes/badge-cli/tasks.md:12-15` — add a case with `due` equal to `<today>` expecting `ok`, exit 0, AC-2, so that the "before" boundary is checked.

## 10. Optional improvements (within scope)
- [ ] State that stdout is empty on exit 2, and that `real-runs.sh` compares stdout, stderr and the exit code exactly and runs from the repo root.
- [ ] Rename the case letters so that they run without gaps.

## 11. Explicitly out of scope
- [ ] Several items at once, colours and other badges (already non-goals in `proposal.md:15`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes (`proposal.md:7-9`).
2. Is the result measurable? Yes for AC-1 and AC-2. AC-3 only in part.
3. Are error behaviors defined? Only for a missing argument or an unreadable file; malformed content is not defined.
4. Are edge cases covered? No: the equal-date boundary and the missing argument are not.
5. Are dependencies clear? Yes. Node 22+, no dependencies.
6. Are contracts defined? The input shape and the output are defined; the error contract is incomplete.
7. Can two developers interpret this differently? Yes, on malformed input and on the stdout/stderr comparison.
8. Are any decisions implicit instead of written? Yes, the handling of invalid content.
9. Do the tasks fully deliver the intended outcome? Almost; AC-3 has no complete proof.
10. What will be discovered too late if implementation starts now? That AC-3 has a gap, and that `<=` versus `<` passes the real runs.

## 13. Final conclusion
- Can we start? No, not yet.
- What must be fixed? The three items in section 9, all in `tasks.md`; they need no change of scope.
- Main risk if ignored? The gate `sh scripts/real-runs.sh` goes green while AC-3 and the due-equals-today boundary are not proven.
