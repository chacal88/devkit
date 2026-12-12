Verdict: approved
Commit: e29ca6660a596bbb2884681b0049262f9c2546f4

## Coverage analysis — run-gate-saves-output (f92c3305..e29ca666)

### Findings
- [nit] plugins/openspec/hooks/change-loop.mjs:3603 — [4] The standard-error half of the runGate -> gateProof wire is unpinned: with `stderr: ''` in runs.push, a part that writes its `suite:` line to stderr loses it and no test goes red (H2 calls gateProof directly; P1's only stderr line is one that is never kept); scored low because scripts/test-suite.mjs reports on stdout. Write in: change-loop-compozy-record.test.mjs, P1, add an `echo 'suite: ...' >&2` to b.sh and expect it in the whole-file assert.
- [nit] plugins/openspec/hooks/change-loop.mjs:3530 — [3] Leak edges of the path rule: a home path in a `file://` URL or before a sentence's period was kept; the code now drops both and H3 has rows for the URL, the period at the end, the period before a space and the kept `.d` sibling. · fixed in 23b29e3b
- [nit] plugins/openspec/hooks/change-loop.mjs:3563 — [3] A root path whose first segment starts outside [A-Za-z0-9._~-] was mangled; the code now writes it relative and an H3 row pins `@scope/a` and `[id]/é`. · fixed in 23b29e3b
- [nit] plugins/openspec/hooks/change-loop.mjs:3608 — [2] The `partEnv` argument of machineFolders is unpinned: with `machineFolders()` every test stays green (P8 prints only the process's homedir() and tmpRoot()); only a programmatic main() caller with its own HOME or TMPDIR would see a kept path. Write in: change-loop-compozy-record.test.mjs, a run-gate with env HOME=/devkit-h printing that folder.
- [nit] plugins/openspec/hooks/change-loop-compozy-record.test.mjs:958 — implementation-coupled: H4 asserts that machineFolders returns the longest entry first, but its only consumer is `machine.some(...)` in sharedLine, so the order changes no output and a harmless refactor would turn the test red.
- [nit] plugins/openspec/hooks/change-loop.mjs:3563 — [2] The new `end + 1 < out.length` condition is unpinned, read from the code: without it a line ending in `<root>/` is written with nothing instead of `.`, and no H3 row ends in the root's slash (the closing-punctuation members of PATH_BREAK have no row either). Write in: change-loop-compozy-record.test.mjs, H3, a row `suite: at /devkit-r/wt/` -> `suite: at .`.
- [nit] plugins/openspec/hooks/change-loop.mjs:3531 — [2] The new sentence-period boundary also applies to the root, read from the code: `suite: at <root>.` is now written `suite: at ..`, which reads as the parent folder, and no H3 row states the wanted result (no current suite line has this form). Write in: change-loop-compozy-record.test.mjs, one row in the H3 table once the wanted result is decided.

In-scope surfaces: plugins/openspec/hooks (change-loop.mjs#folderStarts and #sharedLine as changed by 23b29e3b, the new H3 rows of change-loop-compozy-record.test.mjs); the change folder's updated plan block, evidence and gate proof files.
Blocking gaps (8-10 without a plan): 0
Re-review: only the previous findings and the lines changed since f92c3305. No test or script was run by this review (the round's brief); the test file, gate and check results are the recorded ones. proof/red-base.txt, green-new.txt and mutations.txt date from before the fix, as evidence.md says, and the red run of the new H3 rows has no proof file. Mutation runs by this review: 0.

### Seams checked

| Changed seam | Caught by |
|---|---|
| machine folder after `//` (URL form) | H3, the `file:///devkit-home/a` row |
| machine folder before a sentence's `.` | H3, the two `cannot read /devkit-home.` rows |
| `.` followed by a name is not a boundary | H3, the `/devkit-home.d/a` row |
| first segment under the root outside PATH_CHAR | H3, the `@scope/a` and `[id]/é` row |
| doubled slash after the root | H3, the `/devkit-r/wt//a` row |
| line ending in the root's slash | gap (F6) |
| root before a sentence's `.` | gap (F7) |

### Well covered

- Both fixes of round 1 are pinned by exact-output rows in H3: each asserts the whole returned line or null, so reverting either change to the path rule turns a row red.
- The gate proof on the fixed code (proof/gate-1.7.txt) is a real run: 61 `selected` lines, one `suite:` line, `# exit 0`.

### Summary
- 7 findings (0 blocking, 0 important, 7 nit) + 0 praise; open: F1, F4, F5, F6, F7; fixed: F2, F3; refuted: none
