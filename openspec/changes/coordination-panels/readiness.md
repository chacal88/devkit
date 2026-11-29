<!-- devkit-stage readiness result=passed attempt=5 commit=817313603c22c9a668ea4122bbb8a0223f23588c -->
# Readiness review: coordination-panels

## 1. Decision
- Status: APPROVED
- Confidence: high
- Ready to implement: yes

This is the fifth round. The caller suggested no verdict. I judged the whole plan as it stands at `81731360`. The only commit since attempt 4's base (`5b52afe6`) besides the readiness record is HEAD. HEAD applies the coordinator's decision of 2026-11-29: this change edits no pack manifest, and the `devkit-panel` description goes to `coordination-cleanup`. No task, gate, file list or release note still depends on a manifest edit. Two Low items below do not block.

Checks run at `81731360`:
- `openspec validate coordination-panels --type change --strict --no-interactive`: `Change 'coordination-panels' is valid`, 0 errors.
- `git diff --stat 5b52afe6 HEAD`: only `design.md`, `proposal.md`, `tasks.md` and `readiness.md` changed. No code changed, so every code anchor that attempts 1 to 4 verified still holds.
- `python3 scripts/gen-catalog.py --check` on the base: exit 0.
- I searched the change folder for `manifest`, `plugin.json`, `marketplace.json`, `gen-catalog`, `catalog.md`, `train` and `gh pr merge`. The results:
  - tasks.md:189-191 (5.3) now says that no pack manifest is edited.
  - tasks.md:236-239 is the Workflow follow-up line for the `coordination-cleanup` roadmap line. That line exists at `openspec/roadmaps/coordinator.md:4`.
  - design.md:501-504 (D-16), :551 and :613 (the risks) and :580 (the Modify list, which no longer names `plugin.json` or `marketplace.json`) agree with it.
  - proposal.md:42-43 and :122-123 agree with it.
  - The old "merge the PR through GitHub" follow-up and the old "train refuses" risk are gone.
- The delivery train: `release-merge.mjs:208,393` treats a `plugin.json` or `marketplace.json` that the side edited beyond its versions as blocking. With no manifest edit, that refusal cannot fire. The bumps in `release.md` (`devkit-openspec: minor`, `devkit-panel: minor`) are written by the delivery at the merge, not by a task (`deliver-check.mjs:2437-2449`, `:2584-2591`).
- The gates: `gen-catalog.py --check` in 5.3, 5.9 and 6.9 (tasks.md:198, :201, :218) still has a job. It checks the generated tables between the markers of every pack's `README.md` (`scripts/gen-catalog.py:92-97`), and task 5.3 rewrites `plugins/panel/README.md`.
- No test pins the old description. `git grep` of "buttons that put the owner" and "fill the prompt box" outside `openspec/changes` finds it only in the two manifests, `docs/catalog.md`, `README.md:14`, `docs/conventions.md:23`, `docs/openspec-flow.md:414` and `CHANGELOG.md`. The plan rewrites the README, conventions and guide rows (5.3), and none of these files is a test. `scripts/check.py` does not compare a README row with a manifest description.

Status of attempt 4's findings:
1. Low, design.md:89, D-1's example totals: carried, unchanged (section 10).
2. Low, proposal.md:34 and design.md:9-10, "open" means unticked: carried, unchanged.
3. Low, ADR decision 3's wider permission: carried, unchanged.

## 2. Scope validation
Classification: correct. The manifest description is now explicitly out of scope and handed to a named roadmap line (tasks.md:236-239). No findings.

## 3. Proposal review
Low (section 10): proposal.md:126 still lists `docs/catalog.md (generated)` among the repository docs that change. See section 4.

## 4. Design review
Low (section 10): design.md:501 (D-16) and the Modify list at design.md:581 still name `docs/catalog.md`. `docs/catalog.md` is built only from each manifest's `description` and the packs' agents and skills (`scripts/gen-catalog.py:89-91`). The panel pack has neither agents nor skills, and its manifest is no longer edited. So running `python3 scripts/gen-catalog.py` in 5.3 leaves `docs/catalog.md` byte-for-byte unchanged. The step is harmless and the gate stays valid, but the file lists claim a modification that will not happen.

## 5. Specs review
No findings. No spec delta names the manifest. Spec deltas and ACs are unchanged since attempt 4.

## 6. Tasks review
No findings. 5.3 no longer edits a manifest. Its done-when (tasks.md:198) and gates 5.9 and 6.9 depend on nothing that a manifest edit would produce. With `release.md` present, no task bumps a version, edits `CHANGELOG.md` or numbers an ADR.

## 7. Omission detection
Low (section 10): requirements.md:37 and :64 (the grill record) still say "the pack manifest ... follow". The coordinator's decision supersedes them, and the proposal, design and tasks state the new decision. No AC rests on those two lines.

## 8. Execution risks (top 5 failures)
1. to 5.: unchanged from attempt 4 and covered by the plan:
   - fixtures captured from real output;
   - T-20's fixture contract;
   - D-4's failure handling;
   - D-12's refresh rule;
   - D-13's sums tested on the six real boards.

   The manifest risk is now "description false until `coordination-cleanup`". It is mitigated by the README and guide rewrite and the follow-up line (design.md:613).

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have — proposal.md:126, design.md:501 and design.md:581 — `docs/catalog.md` is listed as modified, but with no manifest edit the generator leaves it unchanged. Smallest correction: drop it from the Modify list and the impact line, or mark it "regenerated, expected unchanged".
- [ ] Low, Nice to have — requirements.md:37 and :64 — they still say the pack manifest follows. Smallest correction: add a line that the coordinator's decision of 2026-11-29 moves the description to `coordination-cleanup`.
- [ ] Low, Nice to have — design.md:89 — D-1's example board shows the pre-split totals `68` and `86`. Carried from attempt 4.
- [ ] Low, Nice to have — proposal.md:34 and design.md:9-10 — "open" counts unticked lines. Carried from attempt 4.
- [ ] Low — docs/adr/coordination-panels.md decision 3 — it still permits reading the stage header, which no task does. Carried from attempts 1 to 4.

## 11. Explicitly out of scope
- [ ] The `devkit-panel` description in `plugins/panel/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` (`coordination-cleanup`; Workflow follow-up, tasks.md:236-239).
- [ ] Board A extras, times in the state, stage results in the state, remote change state, the waiting line's text row, and changes on no roadmap (proposal non-goals; Workflow follow-up).
- [ ] Deleting the old files and `check_panel_parity` (`coordination-cleanup`).

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes, by 17 ACs. None of them depends on a manifest edit.
3. Are error behaviors defined? Yes (D-4, D-3, D-10).
4. Are edge cases covered? Yes, as in attempt 4.
5. Are dependencies clear? Yes. The description's owner is now a named roadmap line.
6. Are contracts defined? Yes: board JSON `version` 1, tested by T-20.
7. Can two developers interpret this differently? No material divergence. One developer might expect a `docs/catalog.md` diff that will not appear (section 10).
8. Are any decisions implicit instead of written? No. The manifest decision is written in the proposal, the design and the tasks.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found. The train join cannot refuse this head on a manifest (`release-merge.mjs:393`).

## 13. Final conclusion
- Can we start? Yes, once the owner approves the plan.
- What must be fixed? Nothing mandatory. Five Low items are optional (section 10).
- Main risk if ignored? The catalog and the manifests keep the old button wording until `coordination-cleanup` lands. That is accepted and tracked.
