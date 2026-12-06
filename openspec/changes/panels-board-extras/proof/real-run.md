# Real run: the roadmap board's counts, machine row, Open link and who-owes line

Run in this worktree with the desktop app's bundled binary (`CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`), after a one-line probe (`-p "say ok"`, answered `ok`). The head is the commit `13f5bfaa` (phases 1 and 2); the base merged in it is `8bfb36cd`.

The machine's real name is in no line of this file: the text form says `esta máquina` (`this machine`) by design, and the other machine's name is written `<other>` here. Where a file needs a name the made-up `mesa-7` stands.

## The live session

One live session `-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku`, once in pt-BR (the default) and once with `--settings` holding `{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}`. Each message was sent as one user line and the session's `result` text was kept (the stream's events are not).

Messages sent, in order, in both runs: `/devkit-panel`, then `/devkit-panel status` repeated (14 times at most, 10 s apart) until its footer no longer said `Atualizando…` / `Updating…`, then `/devkit-panel status roadmap`.

| Run | `/devkit-panel` | `/devkit-panel status` | `/devkit-panel status roadmap` |
|---|---|---|---|
| pt-BR | `devkit-panel: painel devkit aguardando espaço` | read landed at the 14th send: change screen, footer `Atualizado agora · próxima em 5 min` | the error screen below |
| en | same message in the app's language | read landed at the 14th send, footer `Updated now · next in 5 min` | the error screen below |

The roadmap screen of each run, as `/devkit-panel status roadmap` printed it:

```
pt-BR:
devkit-panel: devkit · manager ↻ Atualizar
Não foi possível ler o roadmap: devkit-panel: $.process.run(node) aborted: still running after 120000ms

Atualizado agora · próxima em 5 min

en:
devkit-panel: devkit · manager ↻ Refresh
Could not read the roadmap: devkit-panel: $.process.run(node) aborted: still running after 120000ms

Updated now · next in 5 min
```

No proof from the live session of the five counts, the machine row, Open and the who-owes line: in both runs the board read (`roadmap-loop.mjs status --board`) passed the panel's 120 s limit and the screen drew the failed-read line instead of the board. The same command run by hand in this worktree took 221 s (real) a moment later, with the load at 3 to 8, so the limit is passed by the read itself and not by the panel or this change (`roadmap-loop.mjs` is not among the files this change touches). The pane's change screen of the same runs drew with the footer `Atualizado agora`, so the session, the plugin and the status command worked.

The counts and the who-owes line are proven instead by the panel's own render of the real board JSON below, and by `proof/board.txt`.

## The board read by hand, right after

`node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang pt-BR` (221 s, exit 0, no `invalid` file), reduced to the figures the counts need. The ids are the changes' ids.

| Board | archived | in progress | ready | waiting | stuck |
|---|---|---|---|---|---|
| default | 69 | 0 | 1 (`jira-entry-live`) | 0 | 0 |
| compozy | 4 | 0 | 1 (`claude-md-four-loops`) | 0 | 0 |
| coordinator | 11 | 5: `conductor-real-run-direct-train-merge` (running), `tick-firing-in-another-folder` (waiting-for-owner), `suite-slot-outside-a-run` (running), `train-sim-worktrees` (other machine, no state), `overlap-mediator` (running) | 17 | 1 (`suite-lock-in-runner`) | 1 (`conductor-real-run-write-refused`) |
| panels | 3 | 4: `panels-board-extras` (running), `change-state-stage-results` (running), `change-state-other-machine` (waiting-for-owner), `status-waiting-row-text` (waiting-for-owner) | 2 | 0 | 0 |
| suite | 4 | 0 | 2 | 0 | 1 (`test-map-named-roadmaps`) |
| train | 21 | 6, every one on `<other>`, no state | 16 | 1 (`panel-fence-reader`) | 2 (`checker-fence-reader`, `implementer-hand-off-end`) |

Hand figures, worked from the table (an id once; the ids are all different across boards):

- delivered: 69 + 4 + 11 + 3 + 4 + 21 = 112
- in progress: 5 + 4 + 6 = 15; owed to you among them: 3 (`tick-firing-in-another-folder`, `change-state-other-machine`, `status-waiting-row-text`)
- stuck, each owed to you: 4 (`conductor-real-run-write-refused`, `test-map-named-roadmaps`, `checker-fence-reader`, `implementer-hand-off-end`)
- waiting for you: 3 + 4 = 7
- working: 15 - 3 = 12
- in line: 1 + 1 + 17 + 2 + 2 + 16 = 39
- waiting on another change: 1 + 1 = 2
- who owes: you (7) · agents (12)

Counted again by a script over the same JSON (unique ids per group, the model's rule `waiting-for-owner` and `blocked` for in-progress states): `archived 112 inprogress 15 owed 7 ready 39 waiting 2`, equal to the hand figures.

## The drawn figures

The panel's own code (`roadmapRows`, `rowsText`) called on that JSON, in a scratch copy of the pack under the scratchpad (no file of the repository was edited), with `plugin test`; four renders, pt-BR and en, with and without the name given to the pane:

| Render | Counts line | Who-owes line |
|---|---|---|
| pt-BR, no name | `entregues 112 · trabalhando 12 · esperando você 7 · na fila 39 · esperando outra change 2` | `quem deve: você (7) · agentes (12)` |
| pt-BR, `mesa-7` | same line | same line |
| en, no name | `delivered 112 · working 12 · waiting for you 7 · in line 39 · waiting on another change 2` | `who owes: you (7) · agents (12)` |
| en, `mesa-7` | same line | same line |

Each counts line and each who-owes line equals the hand figures. The Now box in the same render says `7 changes esperam você`, the same figure as the counts line's third count.

The cards of this clone read `esta máquina · Abrir` with no name given (the text form's wording) and `mesa-7 · Abrir` with the made-up name, one per in-progress card of this clone (8 cards, 4 on the coordinator board and 4 on the panels board, so `proof/board.txt` holds 8 lines `  mesa-7 · Abrir`); the card of the other machine (`train-sim-worktrees`) reads `aberta em <other>` with no machine row and no Open. The pt-BR render with `mesa-7` is saved, with the other machine's name replaced, as `proof/board.txt`.

## The host lines

```
$ hostname >/dev/null; echo "hostname exit $?"
hostname exit 0
$ hostname | cut -d. -f1 | grep -Eq '^[A-Za-z0-9]' && echo 'first label usable: yes'
first label usable: yes
```

`hostname exit 0` and `first label usable: yes`: the name can be read and its first label is usable, so the pane draws it; where it could not be read the pane draws `esta máquina` (a unit test in `panel.test.tsx` covers that case).
