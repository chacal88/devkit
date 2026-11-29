# Task 6.2: the headless real runs with `language` set to `en`

The same runs with the pack's `language` option set to `en` through `--settings <file>` holding `{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}` (the key task 1.7 found), the commands run with `--lang en`.

Each run is one live session of the desktop app's bundled binary (`-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku`), sent `/devkit-panel`, then `/devkit-panel status` once a second until the text shows a landed read, then `/devkit-panel status roadmap`, `change`, `stage` and `help`. The run files hold every message sent with its time, every event of the stream (the events over 6000 characters, the host's replay of a message with its tool and plugin lists, cut to one line; another plugin's status events left out; the home folder as `~`, the checkout as `<checkout>`), the text form of each screen, and the commands behind the screens run right after in the same checkout with the same `--lang`, with their output.

| Run | Where | File | Head | Load (1 min) / cores | Refresh | Bound (15 s, load below the cores) |
| --- | --- | --- | --- | --- | --- | --- |
| A | this change's worktree, branch `coordination-panels` | [live-run-A-en.txt](live-run-A-en.txt) | a415a994 | 5.35 / 14 | 12.11 s | within |
| B | a detached checkout of the same head (no change) | [live-run-B-en.txt](live-run-B-en.txt) | a415a994 | 11.58 / 14 | 11.11 s | within |

The refresh is the time from the `/devkit-panel` message to the first `/devkit-panel status` whose text shows a landed read, from the stream's timestamps, with the 1 s polling of the status messages.

## Run A

`run A, language en, head a415a994, branch coordination-panels, 2026-11-29 21:27 UTC`

| Message | Screen printed | Lines | First line |
| --- | --- | --- | --- |
| `/devkit-panel status` | the screen the pane shows | 40 | `devkit-panel: devkit · tech lead ↻ Refresh` |
| `/devkit-panel status roadmap` | roadmap | 94 | `devkit-panel: devkit · manager ↻ Refresh` |
| `/devkit-panel status change` | change | 40 | `devkit-panel: devkit · tech lead ↻ Refresh` |
| `/devkit-panel status stage` | stage | 31 | `devkit-panel: ‹ coordination-panels · Esc closes` |
| `/devkit-panel status help` | help | 35 | `devkit-panel: devkit · how to use · Esc closes` |

The boards behind the roadmap panel (`roadmap-loop.mjs status --board`, in the run file):

| Roadmap | Archived | Total | In progress | Ready | Waiting | Stuck |
| --- | --- | --- | --- | --- | --- | --- |
| default | 69 | 74 | 0 | 1 | 0 | 0 |
| compozy | 0 | 1 | 0 | 0 | 0 | 1 |
| coordinator | 0 | 3 | 0 | 1 | 1 | 1 |
| panels | 0 | 2 | 1 | 0 | 0 | 0 |
| suite | 0 | 6 | 0 | 5 | 0 | 0 |
| train | 0 | 3 | 0 | 1 | 0 | 0 |

Commands run right after the read, in the same checkout:

- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en`: 11.4 s
- `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels --lang en`: 8.1 s
- `node plugins/openspec/hooks/flow-check.mjs coordination-panels --json --lang en`: 1.6 s
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en --machines '[]'`: 22.9 s (AC-18: the text board is drawn, exit 0)

## Run B

`run B, language en, head a415a994, branch (detached), 2026-11-29 21:30 UTC`

| Message | Screen printed | Lines | First line |
| --- | --- | --- | --- |
| `/devkit-panel status` | the screen the pane shows | 94 | `devkit-panel: devkit · manager ↻ Refresh` |
| `/devkit-panel status roadmap` | roadmap | 94 | `devkit-panel: devkit · manager ↻ Refresh` |
| `/devkit-panel status change` | change | 1 | `devkit-panel: No change read.` |
| `/devkit-panel status stage` | stage | 1 | `devkit-panel: No change read.` |
| `/devkit-panel status help` | help | 35 | `devkit-panel: devkit · how to use · Esc closes` |

The boards behind the roadmap panel (`roadmap-loop.mjs status --board`, in the run file):

| Roadmap | Archived | Total | In progress | Ready | Waiting | Stuck |
| --- | --- | --- | --- | --- | --- | --- |
| default | 69 | 74 | 0 | 1 | 0 | 0 |
| compozy | 0 | 1 | 0 | 0 | 0 | 1 |
| coordinator | 0 | 3 | 0 | 1 | 1 | 1 |
| panels | 0 | 2 | 1 | 0 | 0 | 0 |
| suite | 0 | 6 | 0 | 5 | 0 | 0 |
| train | 0 | 3 | 0 | 1 | 0 | 0 |

Commands run right after the read, in the same checkout:

- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en`: 11.2 s
- `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels --lang en`: 8.3 s
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang en --machines '[]'`: 22.3 s (AC-18: the text board is drawn, exit 0)
