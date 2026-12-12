<!-- devkit-stage proposal result=passed attempt=1 commit=5b8ac7b5a64dbba7ad6411035f7af7dbb584e886 -->
# Proposal

Change: `run-gate-saves-output` · Date: 2026-12-12 · Owner: the repository owner (the coordinator session as
delegate) · PRD / tech spec: n/a (sources: [requirements.md](requirements.md) attempt 1; the roadmap line
`run-gate-saves-output` of `openspec/roadmaps/suite.md`; the retro of
`openspec/changes/archive/2026-12-06-guard-adrs-line-pin-order/`; [release.md](release.md)). Script:
`devkit-lite` (no `design.md`: the how is in [tasks.md](tasks.md), H-1 to H-8). Plan base: the branch at
`5b8ac7b5` on `main` `719ab3d5`; `origin/main` as last fetched is `719ab3d5`, and no fetch was made for this
plan.

## Why

`change-loop.mjs run-gate` runs a phase gate part by part and, when it is green, prints only
`{"version":1,"change":...,"task":...,"green":true}` and drops the output of the run it made. A proof file
needs that run's `selected` and `suite:` lines, so in `guard-adrs-line-pin-order` the verifier ran both
gates a second time (minutes of suite time per gate) only to have them.

## What Changes

- `plugins/openspec/hooks/change-loop.mjs#runGate` writes `openspec/changes/<id>/proof/gate-<task>.txt` in
  the change folder under the run's root, every time it runs a gate, green or red. Per `&&` part, in order:
  the header `# <part> at <git rev-parse HEAD>` (the part as `tasks.md` writes it), the part's `selected`
  and `suite:` lines, and `# exit <code>`. Nothing else of the output, and no failing test name.
- A red gate writes the parts up to and including the red one; no later part is listed. The JSON body, the
  exit codes and the tick are what they are today (green: the task ticked, exit 0; red: exit 1, nothing
  ticked, `failed` and `output` as before).
- A part with no `selected` or `suite:` line still gets its header and its exit line. A second run of the
  same task replaces the file.
- Lines printed inside the runner's `=== <file>` ... `=== <file>: <status>` blocks (a test's own output)
  are left out.
- A kept line holding a path under the repository root (as the run sees it, or its real path) is written
  with that path relative to the root; a kept line still holding a path under the home folder or a
  temporary folder is not written.
- New helpers beside `runGate` (H-2 to H-5 of [tasks.md](tasks.md)). No message key, no CLI flag, no
  output field is added; the `MESSAGES` table is not touched.

Decisions taken by the plan, not by the owner (each an edge the requirements leave open): a part killed by a
signal ends with `# exit <signal name>` (`# exit SIGTERM`); the temporary folders are the run's `TMPDIR`,
the process's `os.tmpdir()`, `/tmp`, `/var/tmp`, `/var/folders` and their `/private` forms, with the home
folder (`HOME` and `os.homedir()`), each also by its real path; a `=== <file>` block that never closes drops
the rest of its stream; standard output and standard error are read each on its own; a task id character
outside letters, digits, `.`, `_` and `-` becomes `-` in the file name; a proof file that cannot be written
fails the step (exit 3, as any error of the command) and ticks nothing.

Non-goals: gates run by hand by a session or by `pr-verifier` (their proof files stay as they are);
`scripts/test-suite.mjs` and its tests; the CompozyOS loop templates; naming failing tests in the file;
scrubbing the header (it prints the command as `tasks.md` writes it, a file `scripts/check.py` already
checks); any document, agent or skill; `scripts/test-map.json` (no test file is added or moved).

## Acceptance criteria

- AC-1: after `change-loop.mjs run-gate` on a green gate, `openspec/changes/<id>/proof/gate-<task>.txt` holds, per part in order, the header, the part's `selected` and `suite:` lines and `# exit 0`, and nothing else of the output.
- AC-2: after a red `run-gate`, the file holds the parts up to the red one, the last `# exit` line with its exit code; no later part is listed, no task is ticked and the JSON body is as before.
- AC-3: a second run of the same task leaves only the second run's content in the file.
- AC-4: `selected` and `suite:` lines printed between a `=== <file>` line and its `=== <file>: <status>` line are not in the file.
- AC-5: a `selected` or `suite:` line that holds a path under the repository root is written with the relative path; one that holds a home or temporary-folder path outside the root is not written; the file holds no such absolute path.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `compozy-driver`: two ADDED requirements beside `The phase gate is checked by the run`: the gate's run
  saves each part's proof lines in `proof/gate-<task>.txt` (AC-1 to AC-4), and the saved lines hold no path
  of the machine (AC-5). The existing requirement is unchanged.

## Impact

- Surfaces: `plugins/openspec/hooks/change-loop.mjs` (`runGate`, seven new helpers beside it, six of them exported for the tests, `homedir`
  added to the `node:os` import) and `plugins/openspec/hooks/change-loop-compozy-record.test.mjs` (the
  `gateChange` fixture takes an optional `files` argument; 16 tests added, none edited). Pack
  `devkit-openspec`, patch ([release.md](release.md)).
- The change folder gains an untracked `proof/gate-<task>.txt` after every `run-gate`, beside the ticked
  `tasks.md`; the checker's next step is unchanged, since the uncommitted paths it acts on exclude
  `openspec/` (`deliver-check.mjs#dirtyPaths`), and the plan digest does not read `proof/`.
- Tests that pin run-gate (all in `change-loop-compozy-record.test.mjs`, plus one in
  `plugins/compozy/kit/scripts/loop-templates.test.mjs`) stay green unchanged; the list and why is H-7 of
  [tasks.md](tasks.md).
- Decisions cited: ADR 0024 decision 1 (the CompozyOS loop's gates are decided by `change-loop.mjs`); ADR
  0016 decision 2 (files under `openspec/` are not product code); ADR 0036 decisions 2 and 4 (own files, a
  passing row per selective gate part); ADR 0041 decision 3 (the tests run on the fake git); ADR 0034
  decision 2 (the release note). No ADR is written or needed.
- Siblings: two changes in flight edit other functions and the `MESSAGES` table of `change-loop.mjs`; this
  change adds no message key and edits no function but `runGate`. Two others own `scripts/test-suite.mjs`,
  which this change does not touch. Open decisions inherited: none.
- Exit criteria: tasks 1.1 to 1.6 and 2.1 to 2.3 of [tasks.md](tasks.md); the gates
  `node scripts/test-suite.mjs --own-files` (task 1.7) and `python3 scripts/check.py` (task 2.4), each run by
  this worktree's `run-gate`; `openspec validate run-gate-saves-output --type change --strict` (task 2.3).
