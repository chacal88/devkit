# Release note

packs: []

## The CompozyOS change loop never closes the grill with --close

- Repository: `plugins/compozy/kit/scripts/loop-templates.test.mjs` pins that no `record-answer` check of the
  kit's `devkit-change` loop passes `--close`: the grill's record nodes are exactly `record_triage`,
  `record_grill`, `record_grill_triaged` and `record_grill_untriaged`, and none of them, nor the approval and
  retro record nodes, carries the flag. The `record_triage` pin's title now says why: one grill turn returns
  one question, the triage node sees only that question, and the `change-coordinator` seat sets the
  requirements header to `passed` itself when the owner answered the last one. `docs/compozy-kit.md` says
  the same. No loop, agent or script changes. No pack changes.
