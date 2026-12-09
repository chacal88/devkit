<!-- devkit-stage proposal result=passed attempt=1 commit=aa6d6b0b1fefc1ff132e4abd9d027a4445f98e1d -->
# Proposal

Change: `train-head-output-extracted-lines` · Date: 2026-12-08 · Owner: the repository owner · PRD / tech spec: n/a
(sources: [requirements.md](requirements.md) attempt 1; the roadmap line `train-head-output-extracted-lines` of
`openspec/roadmaps/train.md`; item 2 of
`openspec/changes/archive/2026-12-08-change-state-other-machine/retro.md`; [design.md](design.md);
[release.md](release.md); [specs/delivery-train/spec.md](specs/delivery-train/spec.md)). Script: `devkit-lite`.
Plan base: the branch at `aa6d6b0b`, opened on `main` at `3784d582` (train 105); no fetch was made for this plan.

## Why

`node plugins/openspec/hooks/train-head.mjs --output <file>` writes every byte the declared command prints to
`<file>`, and the delivery checker hands the step `--output openspec/changes/<id>/proof/train-head.txt`
(`plugins/openspec/hooks/deliver-check.mjs`). A run of `node scripts/test-suite.mjs --own-files` there is about
6,500 lines, a raw transcript that `CONTRIBUTING.md` refuses under `proof/` ("extracted lines only ... never a
raw transcript"), so the session of `change-state-other-machine` cut the file by hand before committing it. The
step can keep the lines the evidence row and the `fix-train-head` hand-off read, and nothing else.

## What Changes

- `train-head.mjs`, for a run whose command started: the `--output` file gets only the lines of the command's
  output (stdout and stderr, each read by whole lines) that start `selected`, `pass`, `suite:`, `FAIL` or
  `LEFT`, in the order they came, then one `key: value` line each for `result`, `exit`, `command`, `base`,
  `baseSha`, `branchHead` and `head`. The step writes the raw log nowhere.
- Unchanged: the JSON on stdout (its `tail` still the last 80 lines of the raw output), the exit codes, the
  JSON the file gets when the command never started and the answer is a conflict or an error, and the cases
  that write no file (a usage error, `not-needed`, a run interrupted before the command started).
- The header comment of `train-head.mjs` and the sentence of `docs/openspec-flow.md` that say "`--output`
  gets the command's whole output" state the new content. Three H11 cases of
  `plugins/openspec/hooks/train-head.test.mjs` that pin the raw content are rewritten, and new
  `train-head-gate O1` to `O7` cases prove the extraction.
- **BREAKING** only for a reader that expected the whole log in the file: no reader in this repository does
  (design.md D-5).

## Acceptance criteria

- AC-1: A run whose command prints a long log with `selected`, `pass` and `suite:` lines leaves, in the `--output` file, those lines and the result fields, and no other line of the log.
- AC-2: A failed run (exit 1) keeps the `FAIL` and `LEFT` lines too, and the result fields hold `result: failed` and the exit code.
- AC-3: Output that arrives in chunks cutting a line in two is still extracted by whole lines, stdout and stderr each.
- AC-4: The file of a run whose command never started, and the cases that leave no file, are as before.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `delivery-train`: one ADDED requirement, "The step's output file holds the run's summary lines and its
  result", stating what `--output` holds for a run whose command started, and that a run whose command never
  started keeps its JSON or no file. No existing requirement of the capability states the file's content.

## Impact

- `plugins/openspec/hooks/train-head.mjs` (devkit-openspec): `runDeclared`, `onHead`, the header comment, and
  two new helpers placed right before `runDeclared` (one exported for its unit test); `dropHead`,
  `sweepHeads`, `keepAnswer`, `main` and the JSON are untouched.
- `plugins/openspec/hooks/train-head.test.mjs`: the H11 block comment and three H11 cases rewritten, seven
  new `O` cases.
- `docs/openspec-flow.md`: one sentence of the simulated-train-head paragraph.
- The `fix-train-head` hand-off sentence "the step's output is in `proof/train-head.txt`" becomes "the step's summary
  lines and result fields are in `proof/train-head.txt` (its failure detail is the `tail` of the step's JSON
  answer)", in its three copies (`plugins/openspec/skills/ship-change/SKILL.md` line 102,
  `plugins/openspec/hooks/change-loop.mjs` line 1148) and the two pins in
  `plugins/openspec/hooks/train-head-gate.test.mjs` (design.md D-5; round-1 review finding).
- Not touched: `pr-verifier` and its copies, `scripts/test-map.json`, `scripts/test-suite.mjs`.
- Release: devkit-openspec patch, through [release.md](release.md).

## Dependencies

- `change-state-other-machine` (archived 2026-12-08), whose retro declared the line; nothing of it is consumed.
- Another session edits `dropHead` and `sweepHeads` of `train-head.mjs` and H cases of
  `train-head.test.mjs` at the same time: this change keeps its hunks away from those (design.md R-1).

## Exit criteria

- Phase 1 gate: `node scripts/test-suite.mjs --own-files --direct` green.
- Evidence gate: `node scripts/test-suite.mjs --own-files && python3 scripts/check.py && openspec validate train-head-output-extracted-lines --type change --strict` green.

## Decisions cited

- ADR 0046 (`docs/adr/0046-train-head-gate.md`), decisions 4 and 6: the step's result is a row, and a red run
  is fixed from what its output shows; neither sets the content of the `--output` file, so no ADR is amended.
- ADR 0034 (`docs/adr/0034-release-at-merge.md`), decision 2: the release note; the delivery writes the version.
- ADR 0036 (`docs/adr/0036-a-change-runs-only-the-tests-its-files-map-to.md`): the own-files gates.

## Open decisions inherited

None.
