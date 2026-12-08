Verdict: approved
Commit: 5f964f2aa15f11d65fa0023432e99a87134d830d

## Coverage analysis — train-record-failures-first (round 2)

In-scope surfaces: plugins/openspec/hooks (train-loop.mjs `PASS_LINE`/`tailOf`, delivery-train-depart-failures.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: `tailOf` filter before `slice(-FAILURE_LINES)` → caught by the 79-pass-line window test; `runSuite` as the single `tailOf` caller → caught by the record, failure-field and `depart --update` tests; `^` anchor of PASS_LINE → caught by the AC-2 test (see below) (mutation runs: 0, the proof files were read, nothing was run)

### Findings
- [important] T-3 did not pin the `^` anchor of PASS_LINE (train-loop.mjs:83) · fixed in 0b94a2e0. The AC-2 `stays` array now holds `x pass 0.3s a.test.mjs`, which has the full `pass <seconds>s ` shape but not at the line start. With the anchor removed the regex matches it, the line leaves the tail and the test goes red. The other `stays` entries could not catch this, because `=== ...: pass 0.3s` has no trailing space after `s`. The proof (`proof/red-anchor-removed.txt` 31/32 with only the AC-2 test red, `proof/green-after-fix.txt` 32/32) agrees with this reading.

### Well covered
- Summary-shaped pass lines leave the tail before the window is cut — the AC-1 tests, including the 79-pass-line window count.
- A LEFT line, `pass` elsewhere in a line, `pass 1.0s` without a file and a no-pass-line tail stay unchanged — one negative test per guard.
- `depart --update` gets the same filtered tail as the record section.
- The `^` anchor — the new AC-2 stays line.
