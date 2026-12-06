Verdict: approved
Commit: 3682eeff85f4ca30fb0c3e69d9ff879189ce8456

## Coverage analysis — tick-firing-in-another-folder (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/tick-gate.test.mjs AC-1/AC-2/AC-3 tests — Every folder-mismatch test seeds a live run (runOn()); a mutation moving the mismatch block after the no-run-file early return (listed.length===0) stays green. Add one firing with no run file from another folder asserting MISMATCH (gate, same file).
- [nit] plugins/openspec/hooks/tick-gate.test.mjs AC-2 — Only an absent cwd falls back to process.cwd(); a non-string or empty-string cwd in the payload is not exercised, though the code's typeof guard covers non-strings.
- [praise] tick-gate.test.mjs AC-1, AC-4, AC-5, AC-6 — The seam is pinned on every side of the condition: found===null vs another project, opted-in vs not, with the hook's process cwd varied, log lines asserted for block and absent for silence, and the D-33 unread-id path kept at home and silent elsewhere. Exact-string deepEqual on the reason catches wrong folder or root.

In-scope surfaces: plugins/openspec hook (tick-gate gate), docs sentences.
Blocking gaps (8-10 without a plan): 0
Seams checked: not-in-root-project then opted-in then block (caught by AC-1, AC-2, AC-3 exact-reason deepEqual); optedIn(root) false stays silent (caught by AC-4, no log file); realpath alias not a mismatch (caught by the symlink test); payload cwd vs process.cwd fallback (caught by AC-2 rawPayload case); the log line (caught by AC-5); D-33 unread-task branch unchanged (caught by AC-6). No mutation runs; the proof files give 82/82 in the file and the red-1 run before the change.

### Well covered
- The wrong-folder block across the three prompt forms, from another project (both schemas), a linked worktree, and a folder in no project.
- Silence for roots not opted in, from six cwd and process-cwd combinations.
- The symlinked alias (real-path comparison).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
