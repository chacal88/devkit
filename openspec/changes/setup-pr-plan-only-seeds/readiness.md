<!-- devkit-stage readiness result=failed attempt=1 commit=8d7508bfc7c9d926c567a2f3a4f7b4b79e1ad7e6 -->
# Readiness review: setup-pr-plan-only-seeds

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

Two narrow, mandatory fixes (section 9). The code and doc claims all check out against the merged base.

## 2. Scope validation
Classification: correct. One sentence appended to one failure message, a doc passage, tests, and a spec delta. Non-goals are tight (no pass, no ADR, no diff-path check). `openspec validate setup-pr-plan-only-seeds --type change --strict` prints `Change 'setup-pr-plan-only-seeds' is valid`.

## 3. Proposal review
Problem and goal are clear and sourced. Impact lists the tests it leaves pinned and the files it edits. One false statement: `proposal.md:39-40` says "seven new tests ... (tasks.md H-3)". `tasks.md` H-2 defines eight (T1 to T8), task 1.1 says eight, and H-3 is the doc text. Mandatory fix 1.

The proposal and `tasks.md` still say `origin/main` "is at" `a2dc26d0` and that the conductor "merges it before readiness". The merge is done (`git merge-base --is-ancestor origin/main HEAD` holds). The statements are still true as history, so this is Low.

## 4. Design review
devkit-lite has no design stage, and the how is in `tasks.md` H-1 to H-5. Claims re-derived against live code:
- `runSeveral` at `plugins/openspec/hooks/deliver-check.mjs:4279`, as the plan says for `a2dc26d0`. The branch `if (!judged.length && plans.length)` is at 4291-4294. The message string at 4293 equals the plan's "today's text". `finish(1, {... error: message}, [header, ...noteLines, `fail: ${message}`]...)` matches the `fail:` line and `--json` `error` shape the plan keeps.
- `roadmapFacts(root, id)` at `deliver-check.mjs:2025`. It returns `{listed, ticked, line, file}` and takes the first listing across `listRoadmaps` (the default roadmap first, then the named ones by code point). It treats `[x]` and `[X]` as ticked and returns `listed:false` for a change no roadmap lists or when the roadmap file is absent. All of this matches H-1. `listRoadmaps` is imported at line 18, so the "imports nothing new" claim holds.
- A touched change on another schema never enters `plans` (4283-4285), as H-1 says.
- `docs/openspec-flow.md:777` (rule 3) and `:815` (error-table row). The current row ends "or move the plan-only folders to their own PR", and "roadmap seeds" is not yet in the doc, so the 1.4 greps (2 and 0) are consistent. No other file outside `archive/` and `CHANGELOG.md` repeats the "move the plan-only folders" advice.
- Tests: `severalRepo` at `deliver-check-cli.test.mjs:1123` takes `(spec, {prove, branch})` and calls `gitRepo({... files: {'src/a.ts': 'a\n'}})` on the next line. `gitRepo` (`test-fixtures.mjs:57`) accepts `files`, so the planned `files` merge works. The four pinned tests sit at 1181-1194, 1204-1210, 1212-1219 and 1221-1231, with the text and `bothEntries` use the plan describes. `deliver-check-cli.test.mjs` is in `scripts/test-map.json` (lines 20, 216, 244), so no map edit is needed.
- Red run (task 1.2): today T1, T2 and T6 fail on the missing sentence. T3 to T5 and T7 to T8 pass on the current code. That matches the plan.
- Roadmap fixtures pass through `parseRoadmap`, which accepts any text, so a fixture needs no special shape beyond `- [ ] <id>` lines.

No ADR conflict. ADR 0012 decision 2 stays true, and the plan says so.

## 5. Specs review
The MODIFIED requirement in `specs/reviews-check/spec.md` carries the whole requirement text, and its header matches `openspec/specs/reviews-check/spec.md:55`. It keeps the three existing scenarios and adds "Several plan-only seeds". Normative SHALL is used. The negatives of AC-2 (no roadmap line, ticked line, mix) have no spec scenario. They are covered by tests T3 to T5 and are implied by "each one ... is an open line". Low, fix during implementation or leave.

## 6. Tasks review
Order is test first, then red run, then code, then doc, then the real run, then the gate. Each AC id appears in a task. The phase groups end in gate tasks. `release.md` exists and is well formed (`packs:` with `devkit-openspec: patch`, a `##` title and a body), and no task bumps a version or numbers an ADR. Every path falls under a real directory.

Problem: task 1.6 is the gate of a non-last phase and names a single test file (`node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/deliver-check-cli.test.mjs`). `openspec/config.yaml` (Gates rule) says a phase gate other than the last names `node scripts/test-suite.mjs --own-files --direct` plus `python3 scripts/check.py`. It allows a one-file gate only when that file must pass before the train, and the plan does not say so. The pr-verifier rows listed in the Workflow follow-up would also lack the `--direct` row (`selected` lines and `suite:` line). Mandatory fix 2.

Whole-suite lock: the plan carries the lock, load, TMPDIR and no-whole-suite rules. I ran no suite file.

## 7. Omission detection
Validation, error handling, side effects, rollback and compatibility: no findings. This is a message-text change with exit code and shape unchanged. Rollout is a patch release by `release.md`. Idempotency, permissions and observability do not apply.

## 8. Execution risks (top 5 failures)
1. Cause: the implementer follows the proposal's "seven tests" and writes seven. Impact: T-count drift and a failed 1.1 check ("eight new `test(` names"). Prevention: fix 1.
2. Cause: the 1.6 gate runs one file and never `--own-files --direct`. Impact: a phase gate row the verifier cannot record in the shape the config asks for. Prevention: fix 2.
3. Cause: the `--own-files` gate (about 5 minutes) flakes under load. Impact: a false red. Prevention: the plan's load and lock rules (R-2), re-run the file alone.
4. Cause: the new-project sentence is read as leave to push past a ruleset. Impact: misleading doc. Prevention: R-3 wording ("never past a ruleset that is on"), which is acceptable.
5. Cause: a later base merge moves the line numbers. Impact: low, because every place is also named by function, heading or test name.

## 9. Mandatory fixes before implementation
- [ ] Medium — `proposal.md:39-40` — states "seven new tests ... (tasks.md H-3)", but `tasks.md` H-2 and task 1.1 define eight (T1 to T8) and H-3 is the doc text. A false claim about the plan itself. Smallest correction: "eight new tests ... (tasks.md H-2)".
- [ ] Medium — `tasks.md` task 1.6 (and the matching evidence rows in the Workflow follow-up) — the gate of a non-last phase names one test file, against the Gates rule of `openspec/config.yaml`. Smallest correction: name `node scripts/test-suite.mjs --own-files --direct && python3 scripts/check.py && openspec validate ...` (keeping the machine prefix and `--concurrency=3`), or state in 1.6 why this one file must pass before the train, and give its own `pass` row.

## 10. Optional improvements (within scope)
- [ ] Add spec scenarios for the AC-2 negatives (no roadmap line, ticked line, mix), or note that tests T3 to T5 carry them.
- [ ] Past tense for the merge of `origin/main` in `proposal.md` and `tasks.md` (done at `a2dc26d0`).

## 11. Explicitly out of scope
- [ ] Letting a pull request of seeds alone pass, and any diff-path check (the plan's non-goals).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes: byte-for-byte literals in T1 to T8.
3. Are error behaviors defined? Yes: exit 1, the `fail:` line, `--json` `error`.
4. Are edge cases covered? Yes: no line, ticked, mix, named roadmap, a seed beside a delivered change, one plan-only change.
5. Are dependencies clear? Yes: none beyond the base.
6. Are contracts defined? Yes: exact sentence, constant and join `; `.
7. Can two developers interpret this differently? No, apart from the test count and the gate command (section 9).
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late? Nothing material; the two fixes above surface at the 1.1 check and the first gate row.

## 13. Final conclusion
- Can we start? Not yet; after the two edits, yes.
- What must be fixed? The test count and reference in `proposal.md`, and the phase gate command of task 1.6.
- Main risk if ignored? A 1.1 check that cannot pass as the proposal reads, and a gate row in a shape the project's rules reject.
