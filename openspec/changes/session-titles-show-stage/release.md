# Release note

packs:
- devkit-openspec: minor

## A change session's title shows what it is doing

- `devkit-openspec`: the session of a change carries the title `<mark> <machine> · <stage> · <change id>`:
  🏃 at work (a wait on the checks or the merge included), 💤 waiting for a place, the load, a dependency or
  its order, 🙋 waiting for you or blocked, 🚂 boarded or on a train with ` #<pull request>` after the stage,
  🏁 merged or archived. The machine is the one the change's claim names, the stage one of `request`,
  `plan`, `build`, `tests`, `review`, `delivery` and `archiving` in your language, and a change opened from a
  Jira task shows the key after the stage and the id less the key's prefix; at most 59 code points, the end
  of the id cut first (ADR [session-titles-show-stage]).
- `devkit-openspec`: a `/devkit change` session and a roadmap item's session set their own title with the
  app's session tool when it changes, once per new title, and say nothing when the app has no such tool or
  refuses it. The run's session renames an item's session that sits idle while its change is boarded, merged
  by a train or archived (`conduct`'s new `rename` action, recorded in the run file's new `titles` field).
  An item's session starts with its waiting title in place of `devkit: <id>`.
- The board, `change-loop.mjs state`, the status line and the panels keep the state's own title, as before.
