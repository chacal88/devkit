<!-- devkit-stage readiness result=passed attempt=8 commit=bf16c5f82d139dff95545552747fa92ed3d0a76d -->
# Readiness review: panel-readable-roadmap

## 1. Decision
- Status: APPROVED
- Confidence: high for the four reworded texts against the plan and the committed code; no test and no gate was run
- Ready to implement: yes; the plan approval is older than this wording edit, see section 11

Scope of this round: commit `3bcb8569`, which rewords four plan texts about the Open press. The code was read at `3bcb8569`; two later commits landed during the review (`7dc4015d`, `bf16c5f8`). They change no plan file named here, and their only edit to `roadmap-panel.ts` is the doc comment of `changePress`, which now states the same rule. `openspec validate panel-readable-roadmap --type change --strict --no-interactive`: valid. The reworded requirement measures 495 characters, under the 500 limit.

The rule: the press is drawn only on the unfolded roadmap line of a change in progress in this clone whose state was read, and on the unfolded outside row of a change of this clone whose state the pane holds.

| Text | Roadmap line | Outside row | Result |
| --- | --- | --- | --- |
| `release.md` lines 10-14 | in progress in this clone, state read | change of this clone outside the roadmaps, pane holds its state | agrees |
| record, decision 6 | the same | the same; every other line or row has none, with its reason | agrees |
| `design.md` "What the owner accepts with the plan", item 8 | unfolded, in progress here, state read | unfolded, this clone, pane holds its state (D-8) | agrees |
| delta, "The session's branch decides the panel shown first" | unfolded, in progress in this clone, pane holds its state | unfolded, of this clone, pane holds its state | agrees (wording note in section 10) |

Against the rest of the plan:

- D-8 ("**The Open press**", row 9, the outside-row table): the same rule. Its "outside row with no day, whose `machine` is null" is how the board marks a row of this clone (`plugins/openspec/hooks/roadmap-loop.mjs:592`; a far row takes its claim's machine and branch day, `:598`).
- "A press on an open line unfolds it" and its scenarios: a press on a line in progress here with its state read; none for a ready line or a line on another machine. Agrees.
- "The roadmap panel draws the changes outside the roadmaps" and its scenarios: no press on a far row; a press on a row of this clone with a state, the session's change with a null row included; no Open when the pane's own read failed. Agrees.
- "Each open line is drawn by its title with its state in words": no Open for a line on another machine, one being archived, and one with `machine` and `state` null. Agrees.

Against the code:

- `roadmap-panel.ts#lineRows`: `openRow` only when `local && said.state !== undefined`, inside the unfolded branch; `local` is `progress.machine === null`, and `saidOf` takes that state from the pane's `states`.
- `roadmap-panel.ts#outsideRow`: a row with a machine or a day returns a plain line; a row with no state from the board and none in the pane returns a plain line; otherwise `openRow` only when `state !== undefined`, after the unfolded check.

No plan file still states the older rule. A search of `proposal.md`, `design.md`, `tasks.md`, `release.md`, `requirements.md`, `decisions.md`, `mockup.md`, both deltas and the record for the press and the change panel found only texts that agree.

## 2. Scope validation
Classification: correct. No findings.

## 3. Proposal review
No findings (unchanged; AC-8 at `proposal.md:56-57` agrees).

## 4. Design review
No findings. The one edit is item 8, checked above.

Ordering rules: this commit adds none. Four pairs have no real-run case (`design.md`, "What the runs cannot show"). The plan states why no run holds each (a press the text form cannot make, a board command that lists no machine, one class per line), names the tests that do, and item 3 records that the owner accepts it. Kept as no finding, as in earlier rounds.

## 5. Specs review
No blocker. One optional wording note in section 10.

## 6. Tasks review
No findings. No task reads the reworded sentences; tasks 5.8 to 5.12 are ticked since attempt 7 and none is open.

## 7. Omission detection
No findings.

## 8. Execution risks (top 5 failures)
The code is committed and this round changes wording only. Grounded risks left:

1. Cause: the plan approval's digests predate the edit. Impact: the loop holds the next step. Prevention: the owner approves again.
2. Cause: a later edit lengthens the reworded requirement, 5 characters under the limit. Impact: the strict run of the applied spec refuses it. Prevention: add new cases as scenarios.
3. Cause: the rule is stated in several places and a later change edits one. Impact: the drift this commit fixed returns. Prevention: change all copies in one commit (release note, record, design item 8 and D-8, delta, `changePress` comment).
4. Cause: proof files taken before the last commit of product code or tests (`7dc4015d`). Impact: evidence names an old head. Prevention: task 5.11's rule; the delivery checks it, not this review.
5. Cause: a base merge moves the canonical text of a modified requirement. Impact: the delta drops the base's rule. Prevention: the `openspec/config.yaml` rule on searching the requirement header in other open changes.

## 9. Mandatory fixes before implementation
None.

## 10. Optional improvements (within scope)
- [ ] Low, Nice to have: `specs/devkit-panel/spec.md`, "The session's branch decides the panel shown first": "when the pane holds its state" can be read as limiting only the outside row. "A press on an open line unfolds it" states the state condition for the line, so no implementer is misled. It also calls the press "› Open" where the label is "› Open the change". Not worth a new approval on its own.

## 11. Explicitly out of scope
- [ ] `approval.md` (attempt 3, `41c160b5`) records digests taken before `3bcb8569`; the release note's digest no longer matches the file. A new owner approval is expected. This review does not give it.
- [ ] Code, tests, `evidence.md` and the documents outside the plan were not judged.

## 12. Mandatory review questions
1. Is the problem objectively defined? Yes.
2. Is the result measurable? Yes.
3. Are error behaviors defined? Yes, a failed state read leaves the press out.
4. Are edge cases covered? Yes.
5. Are dependencies clear? Yes.
6. Are contracts defined? Yes.
7. Can two developers interpret this differently? Not materially; see section 10.
8. Are any decisions implicit instead of written? No.
9. Do the tasks fully deliver the intended outcome? Yes.
10. What will be discovered too late if implementation starts now? Nothing found in this wording change.

## 13. Final conclusion
- Can we start? Yes, as to the plan; the approval in section 11 is the owner's.
- What must be fixed? Nothing.
- Main risk if ignored? None open.
