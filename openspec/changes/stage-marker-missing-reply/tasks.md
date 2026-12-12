<!-- devkit-stage tasks result=passed attempt=2 commit=8e37d42c612ee0e5a87a08f0e51a3e63a32da69d -->
# Tasks

## 1. The checker and the loop

- [x] 1.1 Failing tests first, then `computeFlow` and the `marker-missing` texts in `flow-check.mjs`: in `flow-check.test.mjs` a pinned headerless earliest file ends `blocked`/`marker-missing` with its path, a restored header reads current, an unpinned one stays `previous-script`, and `'marker-missing': { file }` joins the sample table of the every-reason-code test (verify: that file green).
- [x] 1.2 Failing tests first, then `decide` and `blocked-why.marker-missing` in `change-loop.mjs`: in `change-loop-compozy.test.mjs`, beside the `field-fixes 2 change-loop` tests, `next` ends `blocked`/`marker-missing`, the reply names the file, and goes on after the restore. Update the table pins: `change-loop-next.test.mjs` (the key renders a file name, also inside the `{why}` keys), `roadmap-loop.test.mjs` (`BLOCKED_PARAMS` gains `file`), `project-loop-rounds.test.mjs` (its sample gains `file` if it lacks it), `change-loop-remote-state-budget.test.mjs` (a `marker-missing` case in the blocked-reasons map) (verify: those files green).
- [x] 1.3 Failing test first, then `moveFlow`: in `version-pin.test.mjs`, `flow <id>` on an unpinned previous-script change exits 2 and leaves `.openspec.yaml` byte for byte (verify: that file green).

## 2. Review round 1

- [ ] 2.1 `docs/openspec-flow.md`: the previous-script sentence is limited to a change with no `x-devkit-flow`, says the `marker-missing` end of a pinned one and that `flow <id>` does not pin a previous-script change; the sentence on `stages: null` names `marker-missing` (verify: `python3 scripts/check.py` green, both sentences read).
- [ ] 2.2 In `version-pin.test.mjs`, `flow <id>` on an unpinned change with stage headers exits 0 and pins it; the code is already right, so a mutation (the guard reduced to the unpinned side) is shown to turn it red in `proof/mutations.txt` (verify: that file green).
- [ ] 2.3 In `change-loop-compozy.test.mjs`, the `state` entry of the `marker-missing` change has `stages` and `stageResults` `null`; in `flow-check.test.mjs`, its report has `stages: []` and `next: null` (verify: both files green).
