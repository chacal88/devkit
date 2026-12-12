# Release note

packs:
- devkit-openspec: patch

## The loop's run-gate saves each gate's proof lines

- **devkit-openspec**: `change-loop.mjs run-gate` now writes `openspec/changes/<id>/proof/gate-<task>.txt`
  every time it runs a phase gate, green or red, replacing the file of an earlier run of that task. Per
  `&&` part, in order: `# <part> at <commit>`, the part's `selected` and `suite:` lines and `# exit <code>`
  (a part ended by a signal: `# exit <signal name>`); a red gate lists the parts up to the red one. Lines
  a test prints inside the runner's `=== <file>` blocks are left out; a path under the repository root is
  written relative to it, and a line that still names a home or temporary folder is not written. The
  reply, the exit codes and the tick of the gate task are unchanged. A proof file that cannot be written
  fails the step with nothing ticked.
