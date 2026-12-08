Verdict: approved
Commit: 877905f3837d328d4bee2a2c77317c385e30a3cb

## Coverage analysis — panel-fence-reader

In-scope surfaces: plugins/panel (hooks/phases.ts, hooks/phases.test.tsx, hooks/model.test.tsx, hooks/fixtures/fences.ts)
Blocking gaps (8-10 without a plan): 0
Seams checked: opening regex indent 0-3 vs 4 vs tab → caught by F1-0..F1-3, F2, F3; tilde/backtick opening and the backtick-in-info rule → F4, F6, F7; run of two → F5; close by longer run → F8; shorter run → F9; cross-character close → F10a, F10b; closing line with text → F11; trailing spaces/tabs on close → F12; closing indent 3 vs 4 → F13a, F13b; unclosed fence runs to the end including headings → F14 and model.test.tsx 'reads no line after a fence that never closes' (inverted from the old reading); CRLF split → F15; fence lines inside their block (readPhases `fenced` set) → F16; fenceBlocks to readPhases wiring (counts and open ids outside blocks) → the per-row done/total/open asserts in phases.test.tsx (mutation runs: 0, reading only; the red-on-base proof shows the rows go red on the old reading)

### Findings
- [important] [5] port drift — `phases.ts` fenceBlocks is a copy of `deliver-check.mjs#fenceBlocks`; the 21-row table equals the checker only through a one-time run (proof/ac1-checker-equal.txt). No standing test loads `fixtures/fences.ts` against the checker (grep: only phases.test.tsx imports it), so if the checker's rule changes later, the panel suite stays green while the panel counts diverge from the delivery checker's · write in: a test in the openspec hooks suite (`plugins/openspec/hooks/deliver-check.test.mjs`, node:test) that loads the fixture and asserts `fenceBlocks(row.text)` equals `row.blocks`; follow-up, as the pack separation is the stated reason for the copy.
- [nit] mixed-character run — no row has one run mixing characters on a single line (for example "`~`" or "~`~"); the backreference `\2` in the opening and closing regexes could be loosened to `[`~]{3,}` and every row would stay green. Add a row to the table and the checker comparison.
- [nit] fixture-driven test — phases.test.tsx has one generic loop over rows; the expected values live in the fixture, so a wrong row would be certified by itself. The checker comparison proof is what anchors them, which is why the standing comparison above matters.

### Well covered
- Every rule of the checker's fenceOpening, closesFence and fenceBlocks (indent bound, tab, run length, character match, info-string backtick, trailing-text and trailing-whitespace close, unclosed to end, CRLF) has a named row asserting blocks and the counts/open ids outside them; all 21 went red on the old reading.
- The unclosed-fence behaviour change (old: fence ignored and lines re-read; new: runs to the end) is pinned both in F14 and in the inverted model.test.tsx case.
