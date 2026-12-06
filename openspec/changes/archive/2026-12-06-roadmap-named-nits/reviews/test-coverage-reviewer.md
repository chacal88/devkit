Verdict: approved
Commit: 89708de3d4127b0da6b9b5eb533fdcbaf90e551e

## Coverage analysis — roadmap-named-nits (origin/main..HEAD)

### Findings
- [nit] plugins/openspec/hooks/roadmap-named.test.mjs R2 (runFileOfChange with index) — The index path is tested only for a recorded id (a1) and an unknown id (zz); an id that is on a named roadmap's line but not recorded in any run file is not exercised with an index, so the roadmapOfId fallback after the index lookup has no assertion on the index path (the code after the lookup is shared and unchanged, so the risk is low).
- [nit] plugins/openspec/hooks/guard.mjs crossProblems after-malformed — Only the first malformed token is reported in params.after; N6 pins the first for one case but no test has two malformed tokens on one line to pin 'first, in written order'.
- [praise] plugins/openspec/hooks/roadmap-named.test.mjs N4/N6/N7 and R1 — The seams are protected: the malformed token reaches the run through crossProblems to the end reply, the events and the no-start assertion (N7, also said once on the next call), and R1 counts reads per run file with countReads so dropping the index at stateEntries, stateFactsOf or runFileOfChange turns it red (M-AC1 and M-AC2 mutation rows in proof/mutations.txt show the expected tests failing).
- [praise] plugins/openspec/hooks/guard.test.mjs D-13/D-14 rewording — The key-based pins keep their negative checks (no default-file-only guidance, no hard-coded openspec/roadmap.md in the tick row), and the G13/G14 mutation rows plus the C13/C14 controls prove they still go red on a real break and stay green on a rewording.

In-scope surfaces: plugins/openspec/hooks (guard.mjs, run-file.mjs, change-loop.mjs and their tests), docs/openspec-flow.md, scripts/test-map.json.
Blocking gaps (8-10 without a plan): 0
Seams checked: parseRoadmap -> afterMalformed field (caught by N1, N2, N3); crossProblems -> after-malformed, with duplicate and qualified-token precedence (N4, N5, N6; mutation M-AC1 goes red on N4, N6 and N7); roadmap-loop run -> blocked line, said once, never started (N7, N8); message key in both languages (N9, plus the existing no-internal-term and every-key-renders tests); stateEntries -> stateFactsOf -> runFileOfChange index (R1 counts reads per run file; M-AC2 goes red); runFileOfChange with and without index (R2); default run file constant (AC-14 test, M-AC4 goes red). Mutation runs by me: 0 (the proof files hold the author's runs; I did not rerun any suite).

### Well covered
- A malformed after token blocks its line without starting it, with the line text in events and in the end reply (N7), and a well-formed token never gets the problem (N5, N8).
- Run files are read once per call whatever the number of ids, with the same entries (R1 with all ids and with one id).
- The reworded D-13/D-14 pins fail on the broken text and pass on a rewording (G13/G14 and C13/C14 rows).

### Summary
- 2 findings (0 blocking, 0 important, 2 nit) + 2 praise; open: F1, F2; fixed: none; refuted: none
