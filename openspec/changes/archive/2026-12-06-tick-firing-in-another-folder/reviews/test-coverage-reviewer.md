Verdict: approved
Commit: 8ff108a502ce79353a63d24a9e990e23683faa2c

## Coverage analysis — tick-firing-in-another-folder (origin/main...HEAD)

### Findings
- [nit] plugins/openspec/hooks/tick-gate.test.mjs folder-mismatch AC-1/AC-2/AC-3 tests — Every mismatch test seeds a live run (runOn()); moving the block after the no-run-file early return in gate stays green. Add one firing with no run file from another folder asserting MISMATCH.
- [nit] plugins/openspec/hooks/tick-gate.test.mjs AC-2 / tick-gate.mjs cwd local — Only an absent payload cwd exercises the process.cwd() fallback; an empty-string cwd (typeof string, passes the guard) is not tested and would name an empty folder in the reason.
- [praise] tick-gate.test.mjs AC-1, AC-4, AC-5, AC-6, symlink test — The seam is pinned on every side: found null vs another project vs linked worktree, opted-in vs not (with the hook's process cwd varied), exact-string deepEqual on the reason, log line present for block and absent for silence, D-33 branch kept at home and silent elsewhere, symlinked alias is no mismatch.

In-scope surfaces: devkit-openspec hook (tick-gate gate), two doc sentences, new accepted ADR.
Blocking gaps (8-10 without a plan): 0
Seams checked: not-in-root-project then opted-in then block (caught by AC-1, AC-2, AC-3 exact-reason deepEqual; red-1 run shows 10 failures before the change); optedIn(root) false stays silent (caught by AC-4, no log file, six cwd/processCwd combinations); block before the run files read with an item ready (caught by AC-1 with runOn()); realpath alias not a mismatch (symlink test); payload cwd vs process.cwd fallback (AC-2 rawPayload case); log line (AC-5 deepEqual of mode/session/change/decision/why); D-33 unread-id branch unchanged (AC-6 at home, base, src plus log). Mutation runs: 0 (reading was enough; no gap scored 8-10). Results taken from proof/ and evidence.md (82/82 in the file, 1249/1249 own-files and train head), not re-run.

The ADR is judged as accepted; it amends ADR 0004's note and ADR 0044 decision 2 and the code behaviour matches its Decision 1 and 2. The doc sentences are untested by design and trivial; not a gap.

### Well covered
- Wrong-folder block across envelope, real firing and stored prompt, from another project (both schemas), a linked worktree and a folder in no project.
- Silence and no log for roots not opted in (no folder, spec-driven, no config), from every cwd and hook-process folder.
- Own folder and a subfolder answering as before; nothing-ready block unchanged.

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 1 praise; open: F1, F2; fixed: none; refuted: none
