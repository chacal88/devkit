Verdict: rejected
Commit: 9dacf05d2b212c7d6601b99fb3b9c924fc624d4d

## Coverage analysis: train-record-list-budget (origin/main...HEAD)

### Findings
- [important] plugins/openspec/hooks/train-loop.mjs writeTrainRecord (raw from l.kept); test delivery-train-archives.test.mjs:1235 — [5] The kept per-owner text (left[].kept) spending the names budget is untested; the D-3 kept test only uses runFailures. Dropping listedChars for l.kept leaves the suite green. Write in delivery-train-archives.test.mjs as a variant of the D-3 kept test.
- [nit] plugins/openspec/hooks/delivery-train-next.test.mjs:123 — Fixture padded with 100 x characters per failure line; check the old body-bound test still goes red when the bound breaks.
- [nit] plugins/openspec/hooks/delivery-train-archives.test.mjs:1235 — Kept text is hand-built in the writer's format; no confirmed test runs a real depart --update record through readFailureDetails into listedChars.

In-scope surfaces: train-loop.mjs (namesWithin, restOfList, renderDetails, writeTrainRecord, listedChars), the delivery-train test files, the ADR 0047 and spec text.
Blocking gaps (8-10 without a plan): 0
Seams checked (mutation runs: 0): writeTrainRecord run-section seeding -> caught by the D-3 kept test; writeTrainRecord l.kept seeding -> gap (F1); renderDetails passing budget -> caught by ten owners, edge, exhausted; namesWithin by -> caught by which limit; no names field -> caught by AC-4 within.

### Well covered
- Each list's own 4,000-character limit and the 12,000 record budget at their edges (AC-3 edge).
- Ten owners over the budget keep their sections and rows (AC-1 AC-2 AC-6).
- An exhausted budget writes only the count line and never goes below zero (AC-2 exhausted).
- A run within both limits is written as before (AC-4 within).
- The wording says which limit cut the list (AC-2 which limit).

### Summary
- 3 findings (0 blocking, 1 important, 2 nit) + 0 praise; open: F1, F2, F3; fixed: none; refuted: none
