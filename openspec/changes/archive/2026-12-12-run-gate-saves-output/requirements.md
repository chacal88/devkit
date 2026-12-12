<!-- devkit-stage requirements result=passed attempt=1 commit=5b8ac7b5a64dbba7ad6411035f7af7dbb584e886 -->
# Requirements

## Request

> run-gate-saves-output (after: guard-adrs-line-pin-order) — found by guard-adrs-line-pin-order (2026-12-06): `change-loop.mjs run-gate` prints only `"green": true` and keeps the output of the run it made, so the verifier ran both gates again to have proof files; make `run-gate` write the run's `selected` and `suite:` lines to `proof/gate-<task>.txt` of the change, with a test.

## Classification

- Classification: domain=process type=feature flags=[]

## Assumptions

- Only `plugins/openspec/hooks/change-loop.mjs#runGate` changes behaviour; how a Claude Code session or `pr-verifier` runs a gate by hand stays as it is.
- The file is `openspec/changes/<id>/proof/gate-<task>.txt` in the change folder under the run's root; `<task>` is the gate task's id as `tasks.md` writes it (`1.7` gives `gate-1.7.txt`).
- The format is that of a proof file (`CONTRIBUTING.md`): per `&&` part, a header `# <command> at <git rev-parse HEAD>`, the part's `selected` and `suite:` lines, and `# exit <code>`; never a raw output and no failing test names.
- A red gate writes the file too, with the parts up to and including the red one; the JSON body keeps `failed` and `output` as today (coordinator).
- One file per gate: a part with no `selected` or `suite:` line still gets its header and exit line (coordinator).
- A second run of the same task overwrites the file (coordinator).
- Lines a test prints inside the runner's `=== <file>` blocks are left out (coordinator).
- No absolute path of the machine reaches the file: the header prints the command as `tasks.md` writes it, and a `selected` or `suite:` line that holds a home or temporary-folder path is written with the path relative to the repository root, or dropped when it has none (coordinator).

## Acceptance criteria

- AC-1: after `change-loop.mjs run-gate` on a green gate, `openspec/changes/<id>/proof/gate-<task>.txt` holds, per part in order, the header, the part's `selected` and `suite:` lines and `# exit 0`, and nothing else of the output.
- AC-2: after a red `run-gate`, the file holds the parts up to the red one, the last `# exit` line with its exit code; no later part is listed, no task is ticked and the JSON body is as before.
- AC-3: a second run of the same task leaves only the second run's content in the file.
- AC-4: `selected` and `suite:` lines printed between a `=== <file>` line and its `=== <file>: <status>` line are not in the file.
- AC-5: a `selected` or `suite:` line that holds a path under the repository root is written with the relative path; one that holds a home or temporary-folder path outside the root is not written; the file holds no such absolute path.

## Out of scope

- Gates run by hand by a session or by `pr-verifier`, `scripts/test-suite.mjs`, the CompozyOS loop templates, and naming failing tests in the file.

## Grill

### Answered by triage

1. [scope] Only `run-gate`, or also hand runs? → only `run-gate` (source: `openspec/roadmaps/suite.md:26`)
2. [end effect] Where is the file? → `openspec/changes/<id>/proof/gate-<task>.txt` (source: `openspec/roadmaps/suite.md:26`)
3. [project rules] Does a proof file written by `run-gate` collide with writer, guard, digest or staleness rules? → no collision found (source: `openspec/specs/file-writers/spec.md:73`)

### Questions asked

Answered by the coordinator session on 2026-12-12 ("ok to all four", with the path rule added):

1. [edges] Red gate: also write the file? → yes.
2. [edges] A part with no `selected` or `suite:` line? → header and exit line; a file always exists.
3. [edges] Second run of the same task? → overwrite.
4. [edges] Lines a test prints inside the `=== <file>` blocks? → left out.
