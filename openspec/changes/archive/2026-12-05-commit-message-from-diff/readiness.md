<!-- devkit-stage readiness result=passed attempt=2 commit=330bb1cb1c627a6ba7b22bb1bf14ad9662a47677 -->
# Readiness review: commit-message-from-diff

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

Round 2, on `proposal.md` and `tasks.md` at attempt 2. The spec delta, `requirements.md` and
`release.md` are unchanged since round 1. The round-1 blocker (F-1) is fixed, and F-2 to F-4 are
addressed. No `Mandatory before implementation` finding remains open. Implementation still waits on
task 1.1: the sibling `commit-trailer-block` must be on `origin/main` first. Its worktree is still at
`34c1fdf5`, with no change folder.

### History

| Round | Status | Findings |
|---|---|---|
| 1 | NEEDS-REVISION | F-1 High, mandatory: no real-run case for the spec scenario "Text without the labelled lines is not a body". F-2 Low: task 1.1 has no stop when the sibling has not landed. F-3 Low: the probe's `find` matches 12 cached versions. F-4 Low: the existing-tests table omits the `deliver-check-cli.test.mjs:537` format test. |
| 2 | APPROVED | F-1 to F-4 resolved, as checked below. One new Low note (N-1). |

Resolution of round 1:
- **F-1, resolved.** `tasks.md:224-233` adds C7. It hands a three-line, body-shaped paragraph with no label line, and saves it as `proof/c7-paragraph.txt`. It checks three things:
  - The body is not those bytes.
  - `release|adr|citation` matches nothing.
  - Each sentence traces to the hunk or the why, in a table.

  The proof file is in `tasks.md:234`, task 2.2 runs C1 to C7 (`tasks.md:297-299`), and the estimate counts eight calls (`tasks.md:242`).
- **F-2, resolved.** `tasks.md:252-254`: when the `grep` fails, merge nothing, report to the coordinator, and start no later task.
- **F-3, resolved.** `tasks.md:196-202` names the 0.20.0 path. `grep -c 'Commit body (from the caller):'` on it prints `0` now, re-run in this round. The probe also has a fallback for the case where a release moved the installed version.
- **F-4, resolved.** There is a new row at `tasks.md:162` and a sentence at `proposal.md:96-97`. Every string the row lists is the one `deliver-check-cli.test.mjs:539-546` matches.

## 2. Scope validation
Classification: correct. The revision adds one real-run case, a stop rule, a path and a table row.
None of them adds behavior beyond `requirements.md`.

## 3. Proposal review
No findings. The only change since round 1 is the existing-tests list (`proposal.md:91-100`). It now
matches `tasks.md:156-163`.

## 4. Design review
No `design.md` (devkit-lite). The re-derivations of round 1 still hold at `330bb1c`, because no product
file changed:
- The agent's anchors: lines 14, 25, 44-48 and 96.
- The skill's headings: lines 44 and 53.
- The `section` and `readRepo` helpers.
- The test map rules S4 to S7, and the absence of a `direct` entry for any own file.
- The `install-kit` states.
- The M1 to M7 strings and their mutations.

## 5. Specs review
`openspec validate commit-message-from-diff --type change --strict --no-interactive` passes: "is valid",
0 errors. Every scenario of the delta now has a real-run case:
- C1: the proposal promises more, and the why summary is motivation only.
- C2: a log under `proof/`, and a commit of the change's own folder.
- C3: the caller's body is kept.
- C4, C5 and C6: the three refusals.
- C7: text without the labelled lines is not a body.

## 6. Tasks review
No blocking findings. Every AC has tasks and a check (`tasks.md:21-28`). The gates (1.9, 2.4) follow
the config's `Gates` rule. I did not run the gates on the base: the caller asked for no suite run, and
no base result was handed over.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. The sibling's merge moves an anchor that H-2 or M1 to M7 rely on.
   - Impact: the inserts or the tests miss.
   - Prevention: the H-1 re-read and the correction in the merge commit (planned).
2. The agent copies the C7 paragraph, or a part of it, into the body.
   - Impact: AC-1 or AC-3's other side fails.
   - Prevention: C7's byte check and regex. A failure is one plan revision (`tasks.md:300-301`).
3. The probe loads a cached devkit-core.
   - Impact: the real run proves the old agent.
   - Prevention: probe checks (a) and (b), and 2.1 holds the batch until they pass.
4. Git cleanup alters the caller's body in C3.
   - Prevention: `--cleanup=verbatim`, and C3's byte comparison.
5. The C1 and C7 regex `release|adr|citation` hits an unrelated word in a fair message.
   - Impact: a false defect.
   - Prevention: the sentence table in the proof lets the reviewer judge a hit. Low risk.

## 9. Mandatory fixes before implementation
- [ ] None.

## 10. Optional improvements (within scope)
- [ ] **N-1.** Low, nice to have. `tasks.md:199-201`, the probe's fallback, reads "the first `installPath` of `devkit-core@devkit` in `~/.claude/plugins/installed_plugins.json`".
  - The problem: that key holds one entry per install scope, and today it lists versions from 0.8.1 to 0.20.0. The first entry is not guaranteed to be the version the session loads.
  - Why it doesn't block: check (a) decides, and (b) is a cross-check.
  - Smallest fix: name the entry of the scope the probe session uses, or run the `grep -c` on every listed `installPath`.

## 11. Explicitly out of scope
- [ ] The PR body (step 5), `ship-change`, `change-loop.mjs`, and the attribution lines (the sibling change), as `requirements.md:31-36` states.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes: commit `c78fc4fe`, and `commit-and-pr.md:17`.
2. Is the result measurable? Yes: AC-1 to AC-6 have scripted checks.
3. Are error behaviors defined? Yes: three refusals, each with its exact outcome and the unchanged state (C4 to C6).
4. Are edge cases covered? Yes: a large diff, `proof/` logs, records-only commits, a byte-hostile body, and a body-shaped paragraph without labels (C7).
5. Are dependencies clear? Yes: the sibling lands first, and task 1.1 stops otherwise.
6. Are contracts defined? Yes: the label lines, the refusal strings, `--cleanup=verbatim`, and the exact texts.
7. Can two developers interpret this differently? No: the texts, the tests and the cases are fixed.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Only what the sibling's merge moves, and H-1 handles that before any edit.

## 13. Final conclusion
- Can we start? Yes, once `commit-trailer-block` is on `origin/main` (task 1.1).
- What must be fixed? Nothing mandatory. N-1 is optional.
- Main risk if ignored? The sibling's merge moving an anchor, which H-1 covers.
