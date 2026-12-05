Verdict: approved
Commit: 33d84ed465a11c54537f54638efdc469fbd7cdff

## Quality review — train-draft-boarding (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:3296 (tests: plugins/openspec/hooks/delivery-train-archives.test.mjs:198-214) — AC-3 and the spec say a draft changes no step for a change or an archive that boards no train (conducted run, every file under openspec/), but only the archive variant is tested (T11, pure archive state): collectState's prFacts still carries isDraft: true on an openspecOnly change, so only the `train &&` guard of row T8a protects it, and dropping that guard (`if (state.pr.isDraft)`) would give such a change draft-pr with no test setting isDraft on that case - fix: add the change variant (openspecOnly change, no train fact, isDraft true gets the same step as isDraft false, enable-auto-merge), preferably through collectState in a conducted run. · fixed in ae8b6f760b49fbbeffcbc9260ff508f36fbbf20c
- [nit] plugins/openspec/hooks/flow-check.mjs:279 — The flow readout does not know openspecOnly, so a conducted run's openspec/-only draft pull request reads draft-pr ('the change boards once the owner marks it ready') while the checker gives enable-auto-merge and it never boards; the same divergence already exists for the `boarded` readout - fix: record it as a follow-up (teach readDelivery the openspecOnly case for both readouts).
- [nit] plugins/openspec/hooks/train-loop.mjs:695 — parseDepart takes the next token as the value of --why even when it is a flag: `--leave 12 --why --update` is read as the reason '--update' with update false, so a forgotten reason departs a new train instead of being refused - fix: refuse a --why whose value is one of --lang, --update, --leave or --why as 'has no --why'.
- [nit] plugins/openspec/hooks/train-loop.mjs:490 — leaveProblem checks only reasons and --update, so depart() called as an API accepts a number given twice (the Map at line 148 keeps the last reason silently), while the T22 message says 'the API refuses what the command line refuses'; main is the only caller today - fix: move the twice check into leaveProblem or narrow that wording.
- [praise] plugins/openspec/hooks/delivery-train-after.test.mjs:149 — T22 proves the refusals happen before git, GitHub and the lock with a held lock, a gh stub that records every call and a folder that is not a repository, in both languages.
- [praise] plugins/openspec/hooks/delivery-train-boarding.test.mjs:1224 — The field list itself is pinned (change and archive reads) because the simulated GitHub returns isDraft whatever is asked, and proof/live-isdraft.txt confirms the field on the real gh reads.
- [praise] plugins/openspec/hooks/delivery-train-next.test.mjs:583-604 — The new test drives the real collectState in a conducted run, re-proves the head so a stale proof cannot mask the draft, pins the preconditions (openspecOnly, no train, isDraft) and compares the whole step; proof/review-1-mutation.txt shows it red without the `train &&` guard.

### Tests run by this review
`node scripts/test-suite.mjs plugins/openspec/hooks/delivery-train-next.test.mjs` at 33d84ed4: `suite: 1 files, 38 tests, 38 pass, 0 fail, 47.6s, concurrency 3`, on the fake git default; `git status --porcelain` printed nothing afterwards. The whole suite, --own-files and real git were not run. The mutation was not repeated here; the recorded run in `proof/review-1-mutation.txt` was read.

### Re-review scope
Range 5f01df1d..33d84ed4. Outside `openspec/` only `delivery-train-next.test.mjs` differs (also from the base merge `a7f41080`). `tasks.md` has no net change over the range. `proof/gate-2.9.txt` holds 62 `selected` lines and `suite: 62 files, 4302 tests, 4302 pass, 0 fail`, matching the refreshed gate row in `evidence.md`; the AC-3 row now names the new test. The local `origin/main` ref is `ed2bbf2a`, as `evidence.md` states.

### Acceptance demonstration
Unchanged from round 1 apart from AC-3, whose change-side variant now has a test and a recorded red/green run. AC-7 and AC-8 rest on real command-line output; the draft and held flows rest on tests against a simulated GitHub, as the approved plan defines and `evidence.md` states.

### Justification
The one open important finding of round 1 is fixed by `ae8b6f76`. The three nits stand, since no product file changed in the range, and none blocks. No new blocking or important issue was found in the changed lines.

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 3 praise; open: F2, F3, F4; fixed: F1; refuted: none
