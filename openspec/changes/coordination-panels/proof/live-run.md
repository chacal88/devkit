# Tasks 6.1: the headless real runs, the pack's language at its default (pt-BR)

Run on this repository's real roadmaps. The screens' text is in Brazilian Portuguese, so it stays in the run files; this page lists what each run printed and the times.

Each run is one live session of the desktop app's bundled binary (`-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku`), sent `/devkit-panel`, then `/devkit-panel status` once a second until the text shows a landed read, then `/devkit-panel status roadmap`, `change`, `stage` and `help`. The run files hold every message sent with its time, every event of the stream (the events over 6000 characters, the host's replay of a message with its tool and plugin lists, cut to one line; another plugin's status events left out; the home folder as `~`, the checkout as `<checkout>`), the text form of each screen, and the commands behind the screens run right after in the same checkout with the same `--lang`, with their output.

| Run | Where | File | Head | Load (1 min) / cores | Refresh | Bound (15 s, load below the cores) |
| --- | --- | --- | --- | --- | --- | --- |
| A | this change's worktree, branch `coordination-panels` | [live-run-A.txt](live-run-A.txt) | a415a994 | 1.79 / 14 | 10.08 s | within |
| B | a detached checkout of the same head (no change) | [live-run-B.txt](live-run-B.txt) | a415a994 | 9.61 / 14 | 12.11 s | within |

The refresh is the time from the `/devkit-panel` message to the first `/devkit-panel status` whose text shows a landed read, from the stream's timestamps, with the 1 s polling of the status messages.

## Run A

`run A, language pt-BR, head a415a994, branch coordination-panels, 2026-11-29 21:26 UTC`

| Message | Screen printed | Lines | First line |
| --- | --- | --- | --- |
| `/devkit-panel status` | the screen the pane shows | 40 | `devkit-panel: devkit · tech lead ↻ Atualizar` |
| `/devkit-panel status roadmap` | roadmap | 94 | `devkit-panel: devkit · manager ↻ Atualizar` |
| `/devkit-panel status change` | change | 40 | `devkit-panel: devkit · tech lead ↻ Atualizar` |
| `/devkit-panel status stage` | stage | 31 | `devkit-panel: ‹ coordination-panels · Esc fecha` |
| `/devkit-panel status help` | help | 35 | `devkit-panel: devkit · como usar · Esc fecha` |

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

- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR`: 11.0 s
- `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels --lang pt-BR`: 8.2 s
- `node plugins/openspec/hooks/flow-check.mjs coordination-panels --json --lang pt-BR`: 1.5 s
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang pt-BR --machines '[]'`: 21.0 s (AC-18: the text board is drawn, exit 0)

## Run B

`run B, language pt-BR, head a415a994, branch (detached), 2026-11-29 21:29 UTC`

| Message | Screen printed | Lines | First line |
| --- | --- | --- | --- |
| `/devkit-panel status` | the screen the pane shows | 94 | `devkit-panel: devkit · manager ↻ Atualizar` |
| `/devkit-panel status roadmap` | roadmap | 94 | `devkit-panel: devkit · manager ↻ Atualizar` |
| `/devkit-panel status change` | change | 1 | `devkit-panel: Nenhuma change lida.` |
| `/devkit-panel status stage` | stage | 1 | `devkit-panel: Nenhuma change lida.` |
| `/devkit-panel status help` | help | 35 | `devkit-panel: devkit · como usar · Esc fecha` |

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

- `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR`: 12.0 s
- `node plugins/openspec/hooks/change-loop.mjs state --change coordination-panels --lang pt-BR`: 8.7 s
- `node plugins/openspec/hooks/roadmap-loop.mjs status --lang pt-BR --machines '[]'`: 21.3 s (AC-18: the text board is drawn, exit 0)
