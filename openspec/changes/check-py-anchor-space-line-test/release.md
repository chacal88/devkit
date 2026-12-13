# Release note

packs: []

## The repository's checks and their tests close seven small gaps

- Repository: `scripts/check.py` also refuses a dashed home folder name in a change's files after a
  literal backslash-n and after `[`, `{`, `,`, `|` and `*`, each boundary pinned by a test of
  `plugins/openspec/hooks/check-home-path.test.mjs`, a name that starts with a digit included.
- Repository: the `roadmap-coordination` spec's machines example and the machines fixtures of
  `roadmap-loop-upfront-check.test.mjs` use a neutral home folder.
- Repository: new pins in the suite: the anchor test of `check.py`'s panel parity covers a line of
  spaces after the anchor; `removed-reader-prose.test.mjs` excuses "the conductor's tick" only as a
  whole word and covers an escaped quote and a mixed block; the parity test of `conductedOf` and
  `isConducted` covers a malformed first item; the root finder of `guard.test.mjs` finds a root declared
  as a second declarator or after another declaration on its line; the fixtures-key floor reads every
  suite folder; and two entries of `scripts/test-map.json` are pinned by a test.
- Repository: the guard's crash tests assert one `devkit guard:` line instead of an internal message,
  and the Troubleshooting row of `docs/openspec-flow.md` says a guard defect may refuse every shell
  command or only some, with a working link to ADR 0058. No pack changes.
