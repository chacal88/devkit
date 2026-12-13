# Release note

packs:
- devkit-openspec: minor
- devkit-core: patch
- devkit-compozy: patch

## The roadmap tick's leftover code is removed

- **devkit-openspec**: the `tick` verb of `roadmap-loop.mjs` is removed, and so is the prompt hook `tick-gate.mjs`
  (the `UserPromptSubmit` entry of `hooks.json`). No hook of the pack reads a prompt any more. A call of
  `roadmap-loop.mjs tick` now ends in the usage error of an unknown verb (exit 3) and writes nothing, and `tick` is no
  longer a reserved word of `/devkit roadmap`: it reads as a roadmap name like any other. A scheduled task that an
  earlier version created no longer has its firings read or refused. The typed `/devkit roadmap` (and
  `/devkit roadmap stop`, and a run with `--fresh`) still clears the task from the run file and names it once, and the
  owner deletes it in the app's scheduled tasks.
- **devkit-openspec**: the guard no longer reads the scheduler's envelope. A session whose first message carries it is
  judged as any other session. An item's session and the run's session are held as before. A run file that records
  only a scheduled task, with no item session under way, is no longer a conducted run. The `elsewhere` hold, the
  takeover of a change released by another machine, the `@run` owner line and the board's "goes on at the next tick"
  row are removed. An old run file's `@run` line and `elsewhere` hold are dropped when the file is read.
- **devkit-openspec**: `roadmap-loop.mjs helper-next` no longer accepts `--machines`, which it never read. A call that
  passes it ends in the usage error (exit 3, `unknown option --machines`), and the `devkit` skill no longer passes it.
  An item's claim through `item-turn` now prunes `tick-refusals.jsonl` as the tick's claim did. `tick-recorded` and
  `tick-refusals.jsonl` keep their names.
- **devkit-openspec**: the `devkit` skill's part "A tick" is now "The drive", followed by an item's session and by the
  run's session. The boarded messages say that in a conducted run the run's session departs the train, the guard's
  train pull-request refusal names the session that holds the train's live claim, and the message about a scheduled
  task left by an earlier version says this version no longer reads its firings. The messages that only the tick
  printed are removed, in both languages.
- **devkit-core**: the `review-change` skill's `workflow` path no longer has an exception for a roadmap tick's
  scheduled prompt, and the `requirements-grill` skill names a roadmap item's session where it named a tick's.
- **devkit-compozy**: the kit's `pr-verifier` agent template no longer names a roadmap tick's session, as the agent of
  devkit-core no longer does.
