<!-- devkit-stage readiness result=passed attempt=5 commit=1cdb47de2667da40286623367cbed5daad93ba46 -->
# Readiness review: compozy-driver-gaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (the implementation exists; the plan matches the code and the current rules of `openspec/config.yaml`)

Round 5. Since attempt 4 (`fea8785c`) the plan edits are prose only: `design.md:374-379` and `tasks.md:14-17` replace the claim that `scripts/test-map.json` is not edited with the entries the change adds. The same range also ticks 5.2 in `tasks.md` and adds evidence rows and proof files; none of that changes scope.

## 2. Scope validation
Classification: correct. No scope changed.

## 3. Proposal review
No findings. `proposal.md` has no `test-map` claim.

## 4. Design review
The `design.md:374` claim was checked against `git diff origin/main -- scripts/test-map.json`. The diff has 13 added lines and matches the claim:
- `.compozy/loops/devkit-change/loop.yaml` maps to `adoption.test.mjs`, `install-kit.test.mjs` and `loop-templates.test.mjs`.
- `.compozy/loops/devkit-train/loop.yaml` maps to the same three tests.
- `plugins/compozy/README.md` maps to `install-kit.test.mjs`.

All three test files and both loop files exist. `design.md:379` ("the new tests go into existing files, which their sources already map to") agrees with the diff, which adds no other key. No findings.

## 5. Specs review
No findings; unchanged.

## 6. Tasks review
- `tasks.md:14-17` and `design.md:374-379` say the same thing (the same three files, the same tests, the same commit rule from `CLAUDE.md`), so the plan no longer contradicts the code.
- Phase gates 1.9 to 4.9 name `--own-files --direct` and 5.9 names `--own-files`, as in attempt 4.
- `openspec validate compozy-driver-gaps --strict` (fnm v26's bin first on PATH): "Change 'compozy-driver-gaps' is valid".
- `release.md` is present. No task bumps a version, edits a CHANGELOG line or numbers an ADR.
- The review added no new open box. `tasks.md` has no new task.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. A merge of main changes `openspec/config.yaml` or `scripts/test-map.json` (`helper-conductor` also edits the map, `design.md:423`). Prevention: re-read the rules and the map after each merge, and have a conflict resolved in one commit with the plan.
2. The 5.9 row may rest on a partial rerun. Prevention: a whole `--own-files` rerun at the final commit.
3. `openspec` is not on PATH here. Prevention: put fnm v26's bin first.
4. A later edit of the map leaves `design.md:374` and `tasks.md:14-17` out of line. Prevention: edit them in the same commit.
5. A merge of main supersedes a decision the plan states. Prevention: edit `proposal.md` and `tasks.md` in the merge commit.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Rerun `node scripts/test-suite.mjs --own-files` once as a whole selection at the final commit.

## 11. Explicitly out of scope
Re-deriving the implementation against the specs is the work of `review-change`.
