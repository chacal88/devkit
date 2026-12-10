Verdict: approved
Commit: ff4690b1e28666680bfe60a8a965b25d406d970c

## Coverage analysis — refused-commit-auto-merge-one-scan

### Findings
- [praise] plugins/openspec/hooks/refused-commit.test.mjs O-1 — The scan count seam (second refusedCommits call) is pinned by a PATH git shim counting for-each-ref refs/remotes; red on base and mutation M1 turns exactly O-1 red.
- [praise] plugins/openspec/hooks/refused-commit.test.mjs O-2, O-4 — The narrowing seam (filter to HEAD) is caught by O-2 and pr-mode P-5 (M2); heldOnHead branches (no head, exit 1 vs other git failure, order) are caught by O-4 (M3, M4).
- [nit] plugins/openspec/hooks/refused-commit.test.mjs counted() — counted() mutates process.env.PATH and counts via a regex on the git argument string, so it is coupled to the exact for-each-ref format of the scan; a legitimate change of that format would turn O-1/O-3 red with scans 0 (the calls>0 assert and scans==1 would flag it, so it fails loudly, not silently).

In-scope surfaces: plugins/openspec/hooks (deliver-check.mjs, refused-commit.test.mjs)
Blocking gaps (8-10 without a plan): 0
Seams checked: second scan removed in collectState -> caught by O-1 (M1); post-merge narrowing to HEAD -> caught by O-2 and P-5 (M2); heldOnHead exit-1 handling -> caught by O-4 (M3); no-head guard -> caught by O-4 (M4); no-narrowing runs scan once -> O-3 (pr, merge, two-prs before merge); facts.head passed as the narrowing head -> O-1/O-2 via nextStep and refused state. Mutation runs: 0 by me; M1-M4 read from proof/mutations.txt.

No personal path or hostname found in the change folder or the two code files (grep for /Users/, user and host names came back empty). The declared ordering limit of design D-5 was not scored as a gap, as the plan fixes it. Test results were taken from evidence.md and proof/, not rerun, as instructed.

### Well covered
- One scan per run after the merge: O-1 (shim count, red on base, red under M1).
- Narrowing equals a scan on HEAD, support-only commit holds nothing, oldest-first order: O-2 and P-5.
- heldOnHead edge cases: O-4.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 2 praise; open: F3; fixed: none; refuted: none
