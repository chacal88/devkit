<!-- devkit-stage retro result=passed attempt=1 commit=624b1fcf5a08b07a0f6250b762661da3684532f7 -->
## Retro: request-file-test-barrier-bound

1. Went wrong: the approved plan said `--own-files` would select only the edited test file; it selected seven (the map also picks the scanners of a test file) and printed the `nested run root:` line for a 16-byte `TMPDIR`. The plan claim had to be corrected and approved again.
2. Better next time: read what `scripts/test-map.json` selects for a changed test file before stating it in a plan, and give a gate the `TMPDIR` `CONTRIBUTING.md` names (`/var/tmp/ds`, 11 bytes).
3. Remember: a plan's claim about the gate's selection is read from the map, never assumed.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A changed test file selects more than itself under `--own-files` | process-friction | memory-only | project |

The two review nits (the 10 s default and the parent kill have no permanent assertion) propose nothing: the recorded default run and mutation M1 prove them, and a permanent test would cost 10 s or more on every run.

## Proposed updates

### user memory (memory-only)
A plan's claim about what `--own-files` selects is read from `scripts/test-map.json` (a changed test file also selects the scanners), never assumed; a gate's `TMPDIR` is at most 11 bytes (`/var/tmp/ds`).
- Answer: approved
- Applied: yes
