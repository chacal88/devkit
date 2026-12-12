Verdict: approved
Commit: f92c3305ed6add2a7f69140f4188f2b4ec6589ac

## Coverage analysis — run-gate-saves-output (719ab3d5..f92c3305)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:3599 — [4] The standard-error half of the runGate -> gateProof wire is unpinned: with `stderr: ''` in runs.push, a part that writes its `suite:` line to stderr loses it and no test goes red (H2 calls gateProof directly; P1's only stderr line is one that is never kept). Scored low because scripts/test-suite.mjs writes its report to stdout. Write in: change-loop-compozy-record.test.mjs, P1, add an `echo 'suite: ...' >&2` to b.sh and expect it in the whole-file assert.
- [nit] plugins/openspec/hooks/change-loop.mjs:3527 — [3] Untested leak edges of the path rule, read from the code: `selected file:///<home>/x` is kept (the character before the home folder is `/`) and `suite: at <home>.` with a trailing period is kept (`.` counts as a path character), against AC-5; no current suite line has either form. Write in: change-loop-compozy-record.test.mjs, two rows in the H3 table, once the wanted result is decided.
- [nit] plugins/openspec/hooks/change-loop.mjs:3559 — [3] A root path whose first segment starts outside [A-Za-z0-9._~-] is mangled, read from the code: `selected <root>/@types/a by y` becomes `selected .@types/a by y` (same for a non-ASCII first letter), and H3 and P8 use only ASCII letter segments. Write in: change-loop-compozy-record.test.mjs, one row in the H3 table.
- [nit] plugins/openspec/hooks/change-loop.mjs:3604 — [2] The `partEnv` argument of machineFolders is unpinned: with `machineFolders()` every test stays green (P8 prints only the process's homedir() and tmpRoot()). The CLI passes process.env, so only a programmatic main() caller with its own HOME or TMPDIR would see a kept path. Write in: change-loop-compozy-record.test.mjs, a run-gate with env HOME=/devkit-h printing that folder.
- [nit] plugins/openspec/hooks/change-loop-compozy-record.test.mjs:950 — implementation-coupled: H4 asserts that machineFolders returns the longest entry first, but its only consumer is `machine.some(...)` in sharedLine, so the order changes no output and a harmless refactor would turn the test red.

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs#runGate and its new helpers, change-loop-compozy-record.test.mjs); the change folder's proof files were read as real-run evidence.
Blocking gaps (8-10 without a plan): 0
No test or script was run by this review (the round's brief); the suite, gate and mutation results are the recorded ones under proof/. Mutation runs by this review: 0.

### Seams checked

| Seam in runGate | Caught by |
|---|---|
| part stdout -> proof | P1 (whole file text) |
| part stderr -> proof | gap (F1) |
| status -> exit line | P3, P4 |
| signal -> exit line | P5 |
| head -> header | P1, asserted against the worktree's HEAD |
| one header per part, stop at the red part | P1, P3 |
| task id -> file name | every `proofOf` read of gate-1.2.txt |
| roots passed to the proof | P8 (with no roots, the root lines fall under the temporary folder and are dropped) |
| pathForms(root) instead of [root] | no test; equivalent in the CLI, where the fixture and process.cwd() already give a real path (stated in the plan's H-8 and risk table) |
| machine folders passed to the proof | P8 |
| partEnv -> machineFolders | gap (F4) |
| proof written on a red gate | P3, P4, P5 |
| proof written before the tick; a write failure ticks nothing | P10 |
| a second run replaces the file (existing proof folder) | P6 |
| a refusal writes nothing | P9 (a pin, green at the base; M6 recorded red) |
| reply bodies and tick unchanged | P1, P3 and the earlier run-gate tests |

The consumer side of the `=== <file>` contract matches the producer read in scripts/test-suite.mjs: it adds a newline to a file's output that lacks one and writes the opening line, the output and the closing line in one write, so a block cannot be left unclosed by a missing newline. proof/gate-1.7.txt, a real run of 61 files, holds one `suite:` line and 61 `selected` lines.

### Well covered

- Green and red proof file content: P1, P2, P3, P4 and P5 compare the whole text, so an extra, missing or reordered line goes red.
- Test-file blocks: P7 through run-gate and H1 on the helper, including another file's closing line and a block that never closes.
- Root and machine paths: P8 runs the real wiring with computed paths; H3 covers the sibling-folder, path-character and mixed root-and-home boundaries.
- Failure to write the proof: P10 asserts exit 3, an unticked task and the untouched file.
- None of the new tests only re-reads a mock: they run real shell parts through `main` and assert on the file the code wrote.

### Summary
- 5 findings (0 blocking, 0 important, 5 nit) + 0 praise; open: F1, F2, F3, F4, F5; fixed: none; refuted: none
