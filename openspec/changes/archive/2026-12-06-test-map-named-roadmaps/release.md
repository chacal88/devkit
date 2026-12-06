# Release note

packs: []

## The devkit template selects its own readers, and roadmap-named sits in its measured tier

- Repository: `scripts/test-map.json` gets an exact key for
  `plugins/openspec/skills/devkit/templates/config.yaml`, with a `direct` entry, listing the four suite
  tests that read the template (`deliver-check-cli.test.mjs`, `guard.test.mjs`,
  `github-setup.test.mjs`, `setup-block.test.mjs`), so a change that edits the template runs those four
  files in both tiers of `node scripts/test-suite.mjs --own-files` instead of the whole suite.
  `plugins/openspec/hooks/roadmap-named.test.mjs` is placed by a measure of the file alone: at 120 s or
  less it leaves `slow` and joins the `direct` entries of the hook scripts it runs; above, it stays in
  `slow`. `plugins/openspec/hooks/test-suite.test.mjs` pins both. No pack changes.
