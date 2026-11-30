# Task 1.7: the first live render on the real host, headless

Run on 2026-11-29 at 10:45 local, at commit `9f67b94d` (tasks 1.2 to 1.6d), in this change's worktree
on branch `coordination-panels`, with no suite running.

## The session

One session of the desktop app's bundled binary (2.1.331), kept alive on standard input:

```
<binary> -p --input-format stream-json --output-format stream-json --verbose --plugin-dir <this worktree>/plugins/panel --model haiku
```

It was sent `/devkit-panel`, then `/devkit-panel status` once a second until the text showed a landed
read. The whole run, with the time of each message and event, is in
[live-skeleton-run.txt](live-skeleton-run.txt). The events over 6000 characters (the host's replay of
each message with its tool and plugin lists) are cut to one line, another plugin's status events are
left out, and the home folder reads `~`.

## What the host did

- The pack loaded from `--plugin-dir`, in place of the installed `devkit-panel`.
- `/devkit-panel` is answered by the pack with no model turn (`num_turns` 1, about 1 ms). Its reply
  says the pane waits for room: no surface draws a pane in a headless session. The `ui_panes` event
  right before it lists the pane (`id` `devkit-panel`, `shown_id` `devkit-panel`).
- The headless pane counts as open: the read started on `/devkit-panel` with no surface, and
  `/devkit-panel status` printed `Atualizando…` (the pt-BR "updating" line) until it landed.
- No host refusal and no failed hook in the stream.

## The refresh time (D-12's bound)

- Start of the run: load averages 2.35 3.29 3.60 on 14 cores (`uptime`, `sysctl -n hw.ncpu`), so the
  1-minute load average is below the core count.
- The `/devkit-panel` message went in at 0.01 s; the status sent at 11.22 s was the last that showed
  the read under way and the one sent at 12.23 s showed it landed (the `ui_status` event of the read's
  end came at 11.13 s). With the 1 s polling the measured refresh is 11.10 s from the `/devkit-panel`
  message to the first status of a landed read: within the 15 s bound.

## The skeleton's lines

The text of `/devkit-panel status` after the read (the pack's language option at its default):

```
devkit-panel: devkit ↻ Atualizar
default · 69 de 74
compozy · 0 de 1
coordinator · 0 de 3
panels · 0 de 2
suite · 0 de 4
train · 0 de 2
Estados lidos: 1
Atualizado agora · próxima em 5 min
```

Six boards, one line each with its archived count and total, as `status --board` printed them in
task 1.4, and one state read (`coordination-panels`, the one change in progress on this clone).

## How `en` reaches the pack headless

A pack loaded with `--plugin-dir` reads its options from the `pluginConfigs` key of a settings file
under the name `devkit-panel@inline` (the bare name `devkit-panel` works too; `devkit-panel@devkit`,
the installed pack's key, does not reach it):

```
{"pluginConfigs":{"devkit-panel@inline":{"options":{"language":"en"}}}}
```

Proof, one run each with `-p "/devkit-panel status" --settings <file> --plugin-dir <this worktree>/plugins/panel --max-turns 1 --model haiku`:

| Key in `pluginConfigs` | Reply |
| --- | --- |
| `devkit-panel@inline` | `devkit-panel: Nothing read yet.` |
| `devkit-panel` | `devkit-panel: Nothing read yet.` |
| `devkit-panel@devkit` | the pt-BR not-read line (the option did not reach the pack) |

The settings file is one made for the run; no settings file of the person was edited.
