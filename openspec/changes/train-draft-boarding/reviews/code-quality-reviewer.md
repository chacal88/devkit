Verdict: rejected
Commit: 5f01df1dc2764762bbc2663ec0712fd2758c7c1c

## Quality review — train-draft-boarding (round 1)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3296 (tests: plugins/openspec/hooks/delivery-train-archives.test.mjs:198-214) — AC-3 and the spec say a draft changes no step for a change or an archive that boards no train (conducted run, every file under openspec/), but only the archive variant is tested (T11, pure archive state): collectState's prFacts still carries isDraft: true on an openspecOnly change, so only the `train &&` guard of row T8a protects it, and dropping that guard (`if (state.pr.isDraft)`) would give such a change draft-pr with no test setting isDraft on that case - fix: add the change variant (openspecOnly change, no train fact, isDraft true gets the same step as isDraft false, enable-auto-merge), preferably through collectState in a conducted run.
- [nit] plugins/openspec/hooks/flow-check.mjs:279 — The flow readout does not know openspecOnly, so a conducted run's openspec/-only draft pull request reads draft-pr ('the change boards once the owner marks it ready') while the checker gives enable-auto-merge and it never boards; the same divergence already exists for the `boarded` readout - fix: record it as a follow-up (teach readDelivery the openspecOnly case for both readouts).
- [nit] plugins/openspec/hooks/train-loop.mjs:695 — parseDepart takes the next token as the value of --why even when it is a flag: `--leave 12 --why --update` is read as the reason '--update' with update false, so a forgotten reason departs a new train instead of being refused - fix: refuse a --why whose value is one of --lang, --update, --leave or --why as 'has no --why'.
- [nit] plugins/openspec/hooks/train-loop.mjs:490 — leaveProblem checks only reasons and --update, so depart() called as an API accepts a number given twice (the Map at line 148 keeps the last reason silently), while the T22 message says 'the API refuses what the command line refuses'; main is the only caller today - fix: move the twice check into leaveProblem or narrow that wording.
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs:149 — T22 proves the refusals happen before git, GitHub and the lock with a held lock, a gh stub that records every call and a folder that is not a repository, in both languages.
- [praise] plugins/openspec/hooks/delivery-train-boarding.test.mjs:1224 — The field list itself is pinned (change and archive reads) because the simulated GitHub returns isDraft whatever is asked, and proof/live-isdraft.txt confirms the field on the real gh reads.

### Tests run by this review
`node scripts/test-suite.mjs` on delivery-train-boarding, delivery-train-archives, delivery-train-depart, delivery-train-after, flow-check, guard, roadmap-loop and change-loop-next: `suite: 8 files, 870 tests, 870 pass, 0 fail, 288.9s, concurrency 3`, exit 0, on the fake git default. The working tree was clean afterwards. The whole suite, --own-files and real git were not run.

### Acceptance demonstration
AC-7 and AC-8 have real command-line output (proof/leave-refusals.txt). AC-1 to AC-6 and AC-9 to AC-11 rest on tests that drive the real scripts against a simulated GitHub (some on real git); proof/real-next.txt exercises neither a draft nor a held entry, and evidence.md says so. This matches the proof the approved plan defines (design D-12) and no agent's written output changes, so it is not raised as a finding.

### Justification
No correctness defect was found in the delivered behaviour. One declared variant of AC-3 (the openspec/-only change in a conducted run) has no test, which is an open important finding; the other points are optional.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 2 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
