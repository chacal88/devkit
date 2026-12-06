# Release note

packs:
- devkit-openspec: minor
- devkit-panel: minor

## the panels show how long each change has been in its state

- **devkit-openspec**: each entry of `change-loop.mjs state` carries `since`, the ISO UTC time of the
  roadmap run file's record that decided the change's state (a stage or a wait in flight, a declared
  end, a line for the owner, a hold for a place, the load or a dependency), or `null` when no such
  record decided it; the time is never read from the clock, file times, git or GitHub. The JSON board's
  in-progress rows (`roadmap-loop.mjs status --board`) carry it in their state entry, and `next`'s
  action carries it as `null`. A declared end (`roadmap-loop.mjs reply` of an end key, and the ends the
  loop declares itself) records `at`, the time it was declared. The text board of `/devkit status`, the
  status line and the session title do not change.
- **devkit-panel**: a card under In progress and the change panel's Now box show how long the change
  has been in its state, by the pane's clock: `agora` (`now`) under a minute, then whole minutes, hours
  or days (`12 min`, `5 h`, `2 d`), in the accent colour on a card where you act. With no time known
  nothing is drawn. The roadmap panel's Now box, the band and the stage detail show no time.
- Repository: `docs/openspec-flow.md` names the field.
