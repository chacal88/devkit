# Release note

packs: []

## delivery-train states the conducted run's openspec-only exception to its auto-merge rule

- Repository: the `delivery-train` requirement "Auto-merge is never enabled on a boarded pull
  request" now states that, in a conducted run, a ready pull request whose every changed file is under
  `openspec/` boards no train and merges on its required checks as in a project with no train, as the
  `roadmap-conductor` requirement "A pull request of openspec files only boards no train" already
  said; outside a conducted run the rule holds. One text test of
  `plugins/openspec/hooks/delivery-train-next.test.mjs` pins it. No pack changes.
