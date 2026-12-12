Verdict: rejected
Commit: f92c3305ed6add2a7f69140f4188f2b4ec6589ac

## Quality review — run-gate-saves-output (round 1)

### Findings
- [important] plugins/openspec/hooks/change-loop.mjs:3559 — sharedLine writes a wrong relative path when the first segment under the root starts with a character outside PATH_CHAR (`@`, `(`, `[`, `+`, a non-ASCII letter): importing the helper with root `/r/wt`, `selected /r/wt/@scope/a.test.ts by x` gives `selected .@scope/a.test.ts by x`, and `(auth)/` and `[id]/` give `.(auth)/` and `.[id]/`, against the spec's "a path relative to that root" - fix: treat the slash as followed by a path segment whenever the next character exists and is not whitespace or a closing delimiter (quote, `,`, `:`, `;`, `)`), and add one such line to H3.
- [important] plugins/openspec/hooks/change-loop.mjs:3527 — A home or temporary path still reaches the proof in two forms, against AC-5 and the spec's SHALL NOT: with machine `/h/u`, `selected file:///h/u/a by x` is kept unchanged (the character before the folder is `/`), and `suite: cannot read /h/u.` is kept (the trailing `.` counts as a path character, so a sentence-ending home folder names the login) - fix: in folderStarts accept a start after `//` (URL form) and treat a `.` followed by whitespace or the end as a boundary, with one H3 row for each.
- [nit] plugins/openspec/hooks/change-loop-compozy-record.test.mjs:871 — No test pins that runGate hands the run's env to machineFolders: P8 uses only the process's home and temporary root and H4 calls the helper directly, so replacing `machineFolders(partEnv)` with `machineFolders()` would leave the tests green while a run-only TMPDIR or HOME leaks; one P8 line naming a folder that only `env.TMPDIR` holds would pin it.
- [praise] plugins/openspec/hooks/change-loop.mjs:3604 — The proof is written before the tick on both the green and red paths and a write failure throws, so a gate is never ticked without its proof; P10 pins that with a real unwritable folder, and the reply bodies stay byte for byte those of the base.

### Summary
- 3 findings (0 blocking, 2 important, 1 nit) + 1 praise; open: F1, F2, F3; fixed: none; refuted: none
