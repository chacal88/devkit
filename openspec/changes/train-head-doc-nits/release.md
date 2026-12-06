# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the verifier runs the simulated train head in a conducted run's test slot

- **devkit-core**: the `trainHead` bullet of the `pr-verifier` agent adds one sentence: in a conducted
  run (a roadmap tick's session), the verifier runs the whole simulated-head step through
  `roadmap-loop.mjs test-run --change <id> --kind gate`, the machine's test slot (ADR 0044 decision
  13), as the brief's capacity sentence already asks for every test command. No row it writes
  changes.
- **devkit-compozy**: the kit's `pr-verifier` agent template, regenerated from the devkit-core agent,
  carries the same sentence.
- Repository: the `delivery-train` spec's requirement "A change taken off returns to its own cycle"
  states what the delivery checker already does: a change the owner held off a train that lacks the
  simulated-head row it needs is handed `verify` first, whether or not that train is open, and the
  commit of its new evidence ends the held entry. Three test cases of `train-head-gate.test.mjs` pin
  the sentence, the scenario and the open-train step.
