# Release note

packs: []

## A test helper builds a scratch change that owns its pin and records its approval

- Repository: `plugins/openspec/hooks/train-head-scratch.mjs` exports `addOwnedPinChange`, which builds,
  on the simulated GitHub of the delivery-train tests, a change whose branch adds the pin test
  `pin.test.mjs`, names it in a task of `tasks.md` and records the owner's approval of its plan
  (`readiness.md` and an `approval.md` in the form `record-approval` writes). A case of
  `train-head.test.mjs` reads that approval and the tasked pin, and reads the approval as gone once
  `readiness.md` changes. `scripts/test-map.json` maps the helper. No pack changes.
