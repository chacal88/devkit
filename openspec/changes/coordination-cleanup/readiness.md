<!-- devkit-stage readiness result=failed attempt=6 commit=8e3ba7b0c4d5b288a0d969cca65f5a1e459e9c67 -->
# Readiness review: coordination-cleanup

## 1. Decision
- Status: NEEDS-REVISION
- Confidence: high
- Ready to implement: no

## 2. Scope validation
Classification: correct. The phase 3 edit adds the two agent digests and the `pack` version to the kit manifest's re-render, sharpens the G-15 row and ticks phase 3. No behaviour or scope is added.

Stage: phases 1 to 3 committed, `origin/main` `4cdd24e1` merged; phases 4 and 5 open. Package: `proposal.md`, `design.md`, `tasks.md`, `decisions.md`, `release.md`, `requirements.md`, `docs/adr/coordination-cleanup.md`, six spec deltas.

`openspec validate coordination-cleanup --type change --strict --no-interactive`: valid, no errors.

One blocker, in phase 5. It does not come from the phase 3 edit or the merge: the pinned sentence was already at the old base `34c1fdf5`, and the earlier rounds of this review, the approved ones included, missed it.

## 3. Proposal review
No findings. The new manifest claim holds: at `4cdd24e1` the manifest read `pack` `0.6.4` against the pack's `0.7.3`, and its digests of `agents/commit-and-pr/AGENT.md` and `agents/pr-verifier/AGENT.md` did not match those files, which equal their templates.

## 4. Design review
Claims checked against the tree at `8e3ba7b0`.

Failed:
- D-12 removes the paragraphs of `docs/openspec-flow.md:279-327`. Line `:279`, and no other line, holds "and never fetches: the loops of `/devkit change` and `/devkit roadmap` fetch the base before they ask it, and a run by hand needs `git fetch origin --prune --quiet` first". `plugins/openspec/hooks/change-loop-release-note.test.mjs:420`, in `fresh-base-check 11: the docs and the skills state the rule of the fetch` (`:415`), asserts that text is in the page. It is not among D-12's kept lines. D-12's reader table (`design.md:664`) and task 5.2 do not name the file, and the mechanical list says "Phase 5: none changed; the document readers of D-12 must pass unchanged" (`design.md:694`).
- The same reader table names six readers of the page. Others read it too, among them `change-loop-release-note`, `change-loop-remote-state-locate`, `change-loop-remote-state-budget`, `change-loop-declared-ends`, `change-loop-post-merge`, `delivery-models-archive`, `project-loop-documents`, `release-merge`, `roadmap-loop-followups`, `deliver-check-archive-review-fix` and `test-suite`. A static comparison of the string literals of the readers with the page minus the removed lines found only the pin above.

Holds:
- D-10: the re-rendered manifest matches all 28 files it lists, `.compozy/bin/devkit-kit` equals the template, and `git diff 4cdd24e1 HEAD -- .compozy` touches only the resolver and the manifest.
- G-15: `proof/mutations.md` records the mutation failing the new test and the renamed six-name test passing under it.
- Merge of `4cdd24e1`: it changes no file under `plugins/panel`, nor `docs/coordination-design.md` or `openspec/config.yaml`. In `docs/openspec-flow.md` it replaces one line (`:236`), so D-12's line numbers hold. It only adds to `openspec/specs/change-delivery`.
- Phase 4: the searches S-2 to S-4 still hit what D-11 and D-12 describe; the three `devkit-panel` descriptions are the only hits of task 4.4's grep.

Phase 3's record is `proof/gate-phase-3.txt` (86 files, 5078 tests, 5074 pass, 0 fail, `check.py` and `gen-agents.mjs --check` exit 0). No suite file was run in this round. The scratch trials of the earlier rounds on the panel removal were not re-run; the panel is unchanged since.

Metadata, roadmap and current-state artifacts: the project requires none for this schema. ADRs: the record is unnumbered and listed in `decisions.md`; the merge adds no ADR. Release note: `release.md` unchanged. `rules.readiness`: met, this file is written by the plan-readiness reviewer.

## 5. Specs review
No findings. The deltas are unchanged and validate; the merged additions to `change-delivery` replace none of the requirements the deltas name.

## 6. Tasks review
Phase 4 is executable as written. Task 5.2 is not: done as D-12 says, it turns `fresh-base-check 11` red, its run-alone list does not include that file, and the failure would show only at the 5.8 runs or the 5.10 gate, with no instruction on which side to change (`tasks.md`: a case the design does not settle stops the task).

Every AC has a task and a stated proof; each phase has a gate; no task bumps a version or numbers an ADR.

Gate parts run on this tree: `python3 scripts/check.py` exit 0; `gen-catalog.py --check` exit 0; `gen-agents.mjs --check` up to date.

## 7. Omission detection
The plan's table of existing tests lacks one test that asserts a removed doc string (`openspec/config.yaml`, "Existing tests"). Rollback, migration and compatibility are written.

## 8. Execution risks (top 5 failures)
1. Cause: `docs/openspec-flow.md:279` is removed with `fresh-base-check 11` unchanged. Impact: the 5.2 edit passes its own checks and the evidence gate fails. Prevention: missing (section 9).
2. Cause: a sibling merges a new importer of `conduct-check.mjs` or a new reader of a removed doc line before the delivery. Impact: a module or suite fails. Prevention: written for the AC-2 search; the reader list of section 9 covers the doc side.
3. Cause: a sibling touches the panel pack before phase 4. Impact: S-2 to S-4 hit new lines. Prevention: written (task 4.1 stops on any other hit).
4. Cause: a sibling changes a kit template before the delivery. Impact: the manifest goes stale again. Prevention: task 3.2's commands re-render it; the plan files are edited with the merge.
5. Cause: the `claude -p` login is expired at R-2. Impact: AC-1's real run waits. Prevention: written (one probe first).

## 9. Mandatory fixes before implementation
- [ ] High, Mandatory before implementation: `design.md` D-12 (`:438` onward), reader table `:664` and mechanical list `:694`; `tasks.md` 5.2 (`:194`). Removing `docs/openspec-flow.md:279` breaks `change-loop-release-note.test.mjs:420` (`fresh-base-check 11`), while the plan says phase 5 changes no test. Why it matters: the implementer must choose between editing a test the plan does not list and keeping a sentence the plan deletes, and the gate is red until one is chosen. Smallest correction: decide it in D-12. The sentence describes the removed `conduct-check` CLI, so the narrow form is to delete that one string from the `texts` array of `fresh-base-check 11` (its four other sentences are at `:234`, `:240`, `:382` and `:565`, outside the removed lines; keep the `:234` one intact when that line is edited), name the invariant that goes with it, list the edit under phase 5 in the mechanical list in place of "none changed", and add `change-loop-release-note.test.mjs` to the reader table and to task 5.2's run-alone list, along with the other readers of the page named in section 4.

## 10. Optional improvements (within scope)
- [ ] Low: `design.md` D-13 row G-9 writes the mutation as `execGit(root, ['fetch', 'origin'])`, but the signature is `execGit(args, options)` (`guard.mjs:68`). `proof/mutations.md` records the form that ran; write it in the row.

## 11. Explicitly out of scope
- [ ] `guard.mjs#listRoadmapsAt` left with only its own test (already a Workflow follow-up).
- [ ] Trimming `deliver-check.mjs`.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, for the parity check, the kit and the harness's error row.
4. Are edge cases covered? Yes; guard negatives are listed in D-13.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Yes, in task 5.2: one edits `fresh-base-check 11`, another keeps the sentence in the new section.
8. Are any decisions implicit instead of written? The fate of the sentence at `docs/openspec-flow.md:279` and of its assertion.
9. Do the tasks fully deliver the intended outcome? Not in phase 5, until section 9 is fixed.
10. What will be discovered too late if implementation starts now? The red `fresh-base-check 11`, at the evidence gate.

## 13. Final conclusion
- Can we start? Not under this verdict; the open mandatory fix is in phase 5.
- What must be fixed? The one item of section 9.
- Main risk if ignored? A red evidence gate after the whole-suite runs, and a test or document edit made outside the plan.
