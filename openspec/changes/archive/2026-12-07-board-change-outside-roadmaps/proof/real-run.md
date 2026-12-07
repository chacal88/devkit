# Real run: the outside-the-roadmaps block

Run after the merge of `origin/main` (`1faf5682`), with the desktop app's bundled binary (`CLAUDE_CONFIG_DIR="$HOME/.claude-ultra"`) after a one-line probe (`-p "say ok"`, answered `ok`). The other machine's real name is written `<other>`; no home path is kept.

## (a) `status --board` in a scratch clone with a change no roadmap lists

The clone of this worktree's head holds one more change, `outside-probe` (`schema: devkit-lite`, a `requirements.md` stage header), listed by no roadmap. `node plugins/openspec/hooks/roadmap-loop.mjs status --board --lang en` in the clone: exit 0.

```
outside (id, machine, phases, state):
  ('outside-probe', None, None, 'waiting-for-owner')
  ('roadmap-run-preopens-sessions', None, 3, 'blocked')
  ('release-merge-live-check', '<other>', None, None)
  ('roadmap-live-checks', '<other>', None, None)
in progress by roadmap:
  default: []
  compozy: []
  coordinator: ['conductor-real-run-direct-train-merge', 'suite-slot-outside-a-run']
  panels: ['change-state-other-machine']
  suite: []
  train: []
```

`outside-probe` has `machine` null and its state entry (`waiting-for-owner`); no line of a roadmap is under `outside`; the two rows on `<other>` are changes open only on that machine (their branches are on the clone's `origin`), drawn with no state.

## (b) The text board is unchanged

`status --lang en` and `status --lang pt-BR` in the same clone, with this branch's hooks and with the hooks of `origin/main` extracted by `git archive`:

```
diff (en): prints nothing (exit 0)
diff (pt-BR): prints nothing (exit 0)
```

## (c) Wall time of `status --board --lang pt-BR` in this worktree

Load under 8 each time (1.9 to 2.3), runs alternated:

```
this branch: real 34.49 s, real 39.87 s
origin/main: real 24.54 s, real 25.76 s
```

Both exceed the `devkit-panel` spec's 15 s bound for the pane's read, as the base does already; both are far under the pane's own limit of 120 s. The difference (about 10 to 15 s) is the reads of the unlisted change `roadmap-run-preopens-sessions`, which was at its delivery stage with an open pull request: its next step runs `gh pr view`, `gh pr checks` and the merge-check reads, as an in-progress roadmap line at that stage does, plus one more claims read (`git ls-remote`, 1.1 s). Measured with the child-process counts of a spy run: 736 child calls and 24.2 s on the base, 898 and 40.6 s on this branch. Passing the offline reader for that change took the run to 26.4 s but drew its state as `blocked: a step of the archive failed`, a wrong state, so the real reader stays: the cost is the cost of reading the state of one more change in flight, and it shrinks to about 1 s with no change at a stage that reads GitHub.

## (d) The live session

One live session `-p --input-format stream-json --output-format stream-json --verbose --plugin-dir <clone>/plugins/panel --model haiku` in the clone, once in pt-BR and once with `--settings` holding `{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}`. Messages: `/devkit-panel`, then `/devkit-panel status` eight times 15 s apart, then `/devkit-panel status roadmap`. The roadmap screen from the last board to the foot line:

```
pt-BR:
Fora dos roadmaps · 4
Changes não terminadas que nenhum roadmap lista
◐ outside-probe · 1 de 10 etapas ›
  requisitos (grill) · você age
  ✓●○○○○○○○○
  esta máquina · Abrir
◐ roadmap-run-preopens-sessions · 10 de 14 etapas ›
  demonstração · você age
  ✓✓✓✓✓✓✓✓✓✓●○○○
  esta máquina · Abrir
◐ release-merge-live-check
  aberta em <other>
◐ roadmap-live-checks
  aberta em <other>

quem deve: você (3) · agentes (5)

› Como usar · comandos

Atualizado há 2 min · próxima em 3 min

en:
Outside the roadmaps · 4
Unfinished changes that no roadmap lists
◐ outside-probe · 1 of 10 stages ›
  requirements (grill) · you act
  ✓●○○○○○○○○
  this machine · Open
◐ roadmap-run-preopens-sessions · 10 of 14 stages ›
  demonstration · you act
  ✓✓✓✓✓✓✓✓✓✓●○○○
  this machine · Open
◐ release-merge-live-check
  open on <other>
◐ roadmap-live-checks
  open on <other>

who owes: you (3) · agents (5)

› How to use · commands

Updated 2 min ago · next in 3 min
```

Who-owes line worked out by hand from (a): the boards give 1 for you (`board-change-outside-roadmaps`, stuck) and 3 for the agents (three in-progress lines on `<other>`); the outside rows add `outside-probe` (waiting for the owner) and `roadmap-run-preopens-sessions` (the demonstration, which the panel drew as `você age`) to you, and the two rows on `<other>` to the agents: you 1+2 = 3, agents 3+2 = 5. The drawn line reads `(3)` and `(5)`.
