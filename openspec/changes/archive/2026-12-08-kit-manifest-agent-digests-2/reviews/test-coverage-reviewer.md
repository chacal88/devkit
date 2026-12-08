Verdict: approved
Commit: 3b4583f6394b1cf92b0ef691626264e6bde2ec19

## Coverage analysis — kit-manifest-agent-digests-2

### Findings
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:240 — The guard `!isPlainObject(manifest) || !isPlainObject(manifest.files)` (valid JSON, wrong shape, for example `files` an array) has no test; AC-3 case c covers only unparseable JSON. Breaking the shape check would not go red.
- [nit] plugins/compozy/kit/scripts/gen-agents.mjs:268 — An installed agent that differs from its template and has no manifest entry at all (`files[key]` undefined) falls to the edited branch. No test pins it; AC-2 covers only a recorded digest that differs.
- [praise] gen-agents.test.mjs AC-1..AC-4 — Each seam (digest refresh, copy write, B1 absent write, edited skip, changed-only rewrite, parse-error fallback, --check read-only) is caught by a named test, proven by M1-M7 each red on the named test. Assertions check bytes, sorted manifest keys, and follow-up --check and install-kit state.

In-scope surfaces: plugins/compozy/kit/scripts (gen-agents write mode), docs.
Blocking gaps (8-10 without a plan): 0
Seams checked: refresh of a changed source -> caught by AC-1 unedited test (M1, M2); hand-copied agent digest -> AC-1 copied-by-hand (M1); missing copy write -> AC-1 missing (M5); edited copy left and named -> AC-2 (M4); no manifest, unreadable manifest, compact manifest not rewritten -> AC-3 (M6, M7); --check writes nothing -> AC-4. (mutation runs: 0 by me, 7 in proof/mutations.txt, read only)

### Well covered
- The refresh, copy write and digest update: AC-1 tests plus M1-M5.
- The no-op manifest rewrite (the `changed` condition): AC-3 case d, M6.
- The edited-by-project path: AC-2 asserts the bytes of copy and manifest are unchanged and install-kit still reports edited.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
