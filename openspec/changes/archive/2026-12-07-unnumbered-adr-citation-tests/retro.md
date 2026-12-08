<!-- devkit-stage retro result=pending attempt=1 commit=1e51dc52944bfa688354d94d0c403e25b28e33be -->
## Retro: unnumbered-adr-citation-tests

1. Went wrong: review round 1 rejected the change on two important findings of the test-coverage review. The
   exemption of a test file that holds `\d{4}` or a `rewriteCitations(` call was a whole-file substring check, so
   an unrelated mention let a slug-only pin go unlisted, and nothing pinned that the exemption is narrow. The
   document discovery sees only literal root-relative paths (`join(...)` and template-built reads are never
   listed) and no test or note said so. Round 2 fixed both and passed.
2. Better next time: a heuristic scanner ships with a test that pins what it does not see and a test that
   pins how narrow each exemption is, before the first review round.
3. Remember: a heuristic scanner pins its own limit in a test.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A whole-file substring exemption of a scanner skips any file with an unrelated mention | bug-class | memory-only | project |
| 2 | The scanner's document discovery reads only literal root-relative paths; the limit is now stated and tested | doc-gap | memory-only | project |

## Proposed updates

None: the coordinator answered, on the owner's delegation, that no rule and no roadmap follow-up is wanted (2026-12-07).
