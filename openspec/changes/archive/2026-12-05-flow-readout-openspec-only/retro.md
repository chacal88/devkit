<!-- devkit-stage retro result=passed attempt=1 commit=4a1d9e167224d645e3f6896ce4ad6c3e3ec013d1 -->
## Retro: flow-readout-openspec-only

1. Went wrong: the plan cited "ADR 0044, decisions 2 and 5" for a rule that is decision 13 of ADR 0044
   (it amends decisions 2 and 5 of ADR 0022). The short script has no readiness gate, so the wrong
   citation reached the review, where two reviewers rated it a nit, and it goes to the archive. A first
   evidence gate of 20 minutes ran green with the base current, the base then moved by a merge that
   brought only ADRs and records, and the session merged it and spent a second gate of 22 minutes. The
   reviews also found that the `delivery-train` spec states no openspec/-only exception to "auto-merge is
   never enabled", that no test pins that the readout asks for the file list only at the train rows, and
   that a test comment names plan ids that mean nothing after the archive.
2. Better next time: a plan's ADR citation is written with the cited ADR open, number and sentence
   together. The base is merged once, right before the evidence gate; a base that moves after a green
   gate is put to the loop (`next`) before another gate is spent.
3. Remember: merge the base right before the evidence gate, and do not buy a second gate the loop does
   not ask for.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The `delivery-train` auto-merge requirement does not state the exception for an openspec/-only pull request of a conducted run | doc-gap | followup | project |
| 2 | Review nits left open: the lazy file-list call is unpinned and a test comment cites plan ids | bug-class | followup | project |
| 3 | A wrong ADR decision number passes a short-script plan | process-friction | memory-only | user |
| 4 | A second evidence gate was spent on a base that moved after a green one | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line, in a new section with the next free round number, so the auto-merge requirement states its exception.
- before: no line for it
+ after: - [ ] auto-merge-requirement-openspec-only (after: flow-readout-openspec-only) — found by the spec review of flow-readout-openspec-only (2026-12-05): the `delivery-train` requirement "Auto-merge is never enabled on a boarded pull request" says devkit never enables auto-merge on any change or archive pull request of a train project, while `roadmap-conductor` "A pull request of openspec files only boards no train" enables it in a conducted run (ADR 0044, decision 13). A spec delta states the exception. Test: `openspec validate --specs --strict` and a text pin of the exception in `plugins/openspec/hooks/delivery-train-next.test.mjs`.
- Answered by: the coordinator's session, which answers the retro under its working rules for this wave (the owner was not asked in this session), 2026-12-05
- Answer: approved
- Applied: yes

### `openspec/roadmaps/train.md` (doc-update)
Add a roadmap line, in the same section, for the two test nits the review of this change left open.
- before: no line for it
+ after: - [ ] flow-readout-loose-ends (after: flow-readout-openspec-only) — review nits of flow-readout-openspec-only (2026-12-05), none blocking: no test pins that the readout asks for a pull request's file list only when the walk reaches the train rows, and the invariant comment of the openspec/-only predicate tests cites the ids T1 to T8 of the archived plan. Test: in `plugins/openspec/hooks/flow-check.test.mjs`, a conducted train change whose head is not pushed reads `not-pushed` with no files call.
- Answered by: the coordinator's session, which answers the retro under its working rules for this wave (the owner was not asked in this session), 2026-12-05
- Answer: approved
- Applied: yes

### user memory (memory-only)
A plan's ADR citation (number and decision) is checked against the ADR file before the plan is approved; the short script has no readiness gate to catch it.
- Answered by: the coordinator's session, which answers the retro under its working rules for this wave (the owner was not asked in this session), 2026-12-05
- Answer: approved
- Applied: yes

### user memory (memory-only)
Merge the base right before the evidence gate; when it moves after a green gate, ask the loop's next before merging and running another gate.
The coordinator asked for it as an update of an existing memory, not a new file.
- Answered by: the coordinator's session, which answers the retro under its working rules for this wave (the owner was not asked in this session), 2026-12-05
- Answer: approved
- Applied: yes
