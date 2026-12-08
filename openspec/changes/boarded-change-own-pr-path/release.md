# Release note

packs:
- devkit-openspec: patch

## a boarded change says who departs its train

- **devkit-openspec**: in a project with a delivery train, a change or an archive pull request that has
  boarded no longer reads that it "leaves with the next train". Its `boarded` reason in `deliver-check`,
  the one-line readout of a boarded change, the loop's reply when the run ends boarded (in English and
  in Portuguese) and the flow readout's `boarded` reason now say it waits for the owner's train,
  departed by `/devkit train` typed by the owner or, in a conducted run, by the conductor's tick. The
  step stays `boarded` with the same fields; no step, route or exit code changes. `ship-change` says
  the same in its `boarded` row.
- Repository: `docs/openspec-flow.md` ("Boarding.") says the same; tests in
  `delivery-train-next.test.mjs` and `flow-check.test.mjs`.
