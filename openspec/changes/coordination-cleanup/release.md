# Release note

packs:
- devkit-openspec: minor
- devkit-compozy: minor
- devkit-panel: patch

marketplace: minor

## the old coordination leaves: conduct-check.mjs, the old pane and the kit's conduct-check subcommand are removed, and the delivery row has its own module

- **devkit-openspec**: `hooks/conduct-check.mjs` is removed with its round mode, child-session rows,
  CLI, tests and fixtures. The delivery row the change loop applies (deliver-check's next step with its
  actor and state, and the ADR-clash, release-conflict, assign-release and train-rejoin overrides) moves
  unchanged to the new `hooks/delivery-row.mjs`; what `change-loop.mjs next` decides does not change.
  There is no compatibility layer: a script that imported or ran `conduct-check.mjs` directly fails on
  this version. `deliver-check.mjs` stays whole, and consumer CI still downloads only `guard.mjs`,
  `deliver-check.mjs` and `merge-setup.mjs`, none of which imports either module. The flow page and the
  pack README describe the delivery row in place of the conductor.
- **devkit-compozy**: the kit resolver `devkit-kit` has no `conduct-check` subcommand any more; it
  answers exit 3 as for any unknown subcommand. A project re-renders its kit with `install-kit.mjs`.
- **devkit-panel**: the old pane's modules, fixtures and unused members are removed; the panels are
  unchanged. The pack's description now says read-only panels and names no button that fills the
  prompt.
- Repository: `scripts/check.py` compares the panel's change-id rule with `guard.mjs#isChangeId` and
  its reserved names with `deliver-check.mjs#locateChange`; `docs/coordination-design.md` no longer
  lists `conduct-check.mjs` or the old pane as shipped; ADRs 0006, 0009, 0010, 0024 and 0042 carry a
  dated Note, and ADR 0024 is amended by ADR [coordination-cleanup].
