Verdict: approved
Commit: 9dacf05d2b212c7d6601b99fb3b9c924fc624d4d

## Quality review — train-record-list-budget (round 1)

### Findings
- [praise] plugins/openspec/hooks/train-loop.mjs:266-280 — namesWithin keeps one shared mutable budget with an optional names field, so callers without it behave as before, and the count names which limit cut the list.
- [praise] plugins/openspec/hooks/delivery-train-archives.test.mjs — New tests cover ten owners, the 11999/12000/12001 edge, the within-limits case and the kept-section case; red on the base (6 fail), green after (71 pass), saved under proof/.
- [nit] plugins/openspec/hooks/train-loop.mjs:411-431 — listedChars re-parses rendered markdown (regexes on the TAP line and Reports section); a reworded line in a kept section silently stops counting. The fallback leaves text counted whole, which is safe, but a comment pinning the coupling to tapsNotKept/reportsNotRead wording would help.
- [nit] plugins/openspec/hooks/train-loop.mjs:270-277 — namesWithin re-joins the slice on each step (quadratic) up to 4,000 chars; harmless at this bound, pre-existing pattern.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F3, F4; fixed: none; refuted: none
