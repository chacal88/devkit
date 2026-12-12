<!-- devkit-stage tasks result=passed attempt=1 commit=c9238d528a27cf282d4bfbb4fb9a5f296920f052 -->
# Tasks

## 1. The checker and the loop

- [x] 1.1 Failing tests first, then `computeFlow` and the `marker-missing` texts in `flow-check.mjs`: in `flow-check.test.mjs` a pinned headerless earliest file ends `blocked`/`marker-missing` with its path, a restored header reads current, an unpinned one stays `previous-script`, and `'marker-missing': { file }` joins the sample table of the every-reason-code test (verify: that file green).
- [x] 1.2 Failing tests first, then `decide` and `blocked-why.marker-missing` in `change-loop.mjs`: in `change-loop-compozy.test.mjs`, beside the `field-fixes 2 change-loop` tests, `next` ends `blocked`/`marker-missing`, the reply names the file, and goes on after the restore. Update the table pins: `change-loop-next.test.mjs` (the key renders a file name, also inside the `{why}` keys), `roadmap-loop.test.mjs` (`BLOCKED_PARAMS` gains `file`), `project-loop-rounds.test.mjs` (its sample gains `file` if it lacks it), `change-loop-remote-state-budget.test.mjs` (a `marker-missing` case in the blocked-reasons map) (verify: those files green).
- [x] 1.3 Failing test first, then `moveFlow`: in `version-pin.test.mjs`, `flow <id>` on an unpinned previous-script change exits 2 and leaves `.openspec.yaml` byte for byte (verify: that file green).
