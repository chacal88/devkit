<!-- devkit-stage readiness result=passed attempt=4 commit=fea8785c2bf173a26efe2e1cec4330cd2dd06f8b -->
# Readiness review: compozy-driver-gaps

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes (the implementation exists; the plan now matches the current rules of `openspec/config.yaml`)

Round 4. Attempt 3 asked for one fix: the phase gates of tasks 1.9, 2.9, 3.9 and 4.9 had to name `--own-files --direct`. The diff from `56d2ff00` to HEAD changes only `proposal.md` and `tasks.md` (5 lines).

## 2. Scope validation
Classification: correct. No scope changed since attempt 3.

## 3. Proposal review
No findings. `proposal.md:103` now states `--own-files --direct` at each phase gate except the last, and the evidence gate names `--own-files`. This matches `openspec/config.yaml:43` (Gates).

## 4. Design review
No findings; unchanged since attempt 3.

## 5. Specs review
No findings; unchanged.

## 6. Tasks review
- `tasks.md:76`, `:110`, `:158` and `:175` (1.9, 2.9, 3.9, 4.9) name `node scripts/test-suite.mjs --own-files --direct`. `tasks.md:199` (5.9) names `--own-files` without `--direct`, as the rule asks for the last phase. `scripts/test-suite.mjs:3` supports `--own-files [--direct]`.
- `tasks.md:23` is the intro sentence that names the `--own-files` part in general terms. It is consistent with both tiers and is not a gate.
- `openspec validate compozy-driver-gaps --strict` (with fnm v26's bin first on PATH): "Change 'compozy-driver-gaps' is valid".
- The only open box is 5.2 (hand `evidence.md` to `pr-verifier`), a workflow step. `evidence.md` exists.
- `release.md` is present and reads. No task bumps a version or numbers an ADR.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
1. A further merge of main changes `openspec/config.yaml` (last touched at `eb866ef4`). Prevention: re-read the rules after each merge.
2. The 5.9 row rests on a two-file rerun after `eb866ef4` (`evidence.md:39`). Prevention: optional rerun of the whole selection.
3. `openspec` is not on PATH here. Prevention: put fnm v26's bin first.
4. `helper-conductor` lands first. Prevention: the merge is described in the workflow follow-up of `tasks.md`.
5. A later gate edit leaves `proposal.md` and `tasks.md` out of line. Prevention: edit both in one commit, as `CLAUDE.md` says.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Rerun `node scripts/test-suite.mjs --own-files` once as a whole selection at the final commit, so the 5.9 row does not rest on a two-file rerun (`evidence.md:39`).

## 11. Explicitly out of scope
Re-deriving the implementation against the specs is the work of `review-change`.
