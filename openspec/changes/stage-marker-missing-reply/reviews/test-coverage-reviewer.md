Verdict: approved
Commit: 4b784ded985b2fe4dc66c37dfbafbb6b43e393b1

## Coverage analysis — stage-marker-missing-reply (round 2, 78caf8ad..HEAD)

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs:2943 — [7] The `isPreviousScript` side of the new guard `pinned === null && isPreviousScript(...)` has no test: if it were dropped or always true, `flow <id>` on an unpinned current-script (headed) change would exit 2 saying it began under the previous script and no test would go red (every successful `flow` test moves a pinned change; M4 covers only the `pinned === null` side) - write in: plugins/openspec/hooks/version-pin.test.mjs, next to the `AC-6 flow` cases: `variant(shared({ pin: null, to2: true, stages: PLAN_V1 }), () => {})`, then `flowCommand` exits 0 and the yaml holds `x-devkit-flow: 2`. · fixed in 25b1c48037d3bc2ce209fead76e1368467d9e8da

In-scope surfaces: the three test files of plugins/openspec/hooks changed since round 1, docs/openspec-flow.md and the change folder. No product code changed since 78caf8ad.
Blocking gaps (8-10 without a plan): 0

Seams checked since round 1 (mutation runs by this review: 0; M5 in `proof/mutations.txt` was read, not run again):
- `moveFlow` guard, unpinned headed side: caught by `version-pin AC-6 flow: an unpinned change with stage headers is moved and pinned` (exit 0 and `x-devkit-flow: 2` in the yaml); M5 records it red with the guard reduced to `pinned === null`.
- `state` entry of a `marker-missing` change (change-state delta, "No flow read"): caught by the added assertion in `stage-marker-missing change-loop: next on a pinned change ...` (`stages` and `stageResults` are `null`).
- `marker-missing` report with no stage walk (change-stages delta): caught by the added `assert.deepEqual(r.stages, [])` beside the existing `next` null assertion in `stage-marker-missing flow-check: a pinned change ...`.

New gaps in the lines changed since round 1: none. No mock-only test found.

Runs: `node --test --test-name-pattern='AC-6 flow' plugins/openspec/hooks/version-pin.test.mjs` at 4b784ded, TMPDIR=/var/tmp: 8 tests, 8 pass, 0 fail. No whole suite and no `--own-files` run; the other green runs and the gate are the ones recorded in `proof/green.txt` and `proof/own-files.txt`.

### Well covered
- `flow <id>` on both sides of the joined guard and on a pinned change that lost its markers: the three `version-pin AC-6 flow` cases (refused and byte for byte, headed moved and pinned, pinned headerless moved).

### Summary
- 1 findings (0 blocking, 1 important, 0 nit) + 0 praise; open: none; fixed: F1; refuted: none
