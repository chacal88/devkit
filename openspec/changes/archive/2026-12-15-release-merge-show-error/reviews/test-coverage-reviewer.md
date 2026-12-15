Verdict: approved
Commit: f1be269af7498df2e875088e45800c0df1c33a1d

## Coverage analysis — release-merge-show-error (origin/main..HEAD)

### Findings
- [praise] plugins/openspec/hooks/release-merge.test.mjs:1900-1926 — The show error seam is pinned through assignBlocking with an injected runner: status 0 plus error gives blocking, status 0 without error gives text, non-zero status gives no file. It was red at the base and green after the fix.
- [nit] plugins/openspec/hooks/release-merge.test.mjs:1914 — The other show callsites (lines 283, 343, 372, 480, 529, 751, 788) are not tested individually for an error result. The change is one shared function with no per-callsite behaviour change, so this is acceptable.

In-scope surfaces: plugins/openspec/hooks (release-merge.mjs, release-merge.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: show result with error -> assignBlocking blocking/masked, caught by AC-1 test (red at base, mutations M1-M3 red per the caller's results); non-zero status -> no file, caught by AC-2 test; status 0 without error -> text, caught by AC-2 test (mutation runs: 0 by me, the caller's given)

### Well covered
- A show result of status 0 that carries an error is treated as no file. The AC-1 test asserts blocking and masked on the real assignBlocking path.
- A non-zero status is still no file, and status 0 is still the text. AC-2 guards against over-correcting the fix.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F2; fixed: none; refuted: none
