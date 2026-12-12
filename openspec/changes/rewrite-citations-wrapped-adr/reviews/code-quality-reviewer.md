Verdict: approved
Commit: 59a14e97ff3f3840991f133cf967c302650261e9

## Quality review — rewrite-citations-wrapped-adr (round 2)

### Findings
- [important] plugins/openspec/hooks/deliver-check.mjs:2985 — A wrapped citation with only one of its two lines added by the branch is not read by `citationsOf`, so it is neither refused while its ADR has not landed nor numbered once it has, unlike the one-line form. · refuted: the behaviour stays and is now a declared limit, not a contradiction: the spec delta says another change's citation counts only when the branch adds both lines, release.md and proposal.md AC-4 say the same (13425482, coordinator's decision under the owner's delegation), the statement matches the code and T20 pins the slug-line half
- [important] plugins/openspec/hooks/deliver-check.mjs:2823 — The wrapped form of `sharedNumberMatch` had no test and no mutation; T15 now cites the record that sorts second and M8 turns it red. · fixed in bdb54609
- [nit] plugins/openspec/hooks/deliver-check.mjs:2767 — The landed filter's line-before context was not pinned; T17 now asserts the standing wrapped landed citation and M10 turns it red. · fixed in bdb54609
- [nit] plugins/openspec/hooks/deliver-check.mjs:3052 — `noteText` joined title and body with one newline, giving a false wrapped citation; it now joins them with a blank line (T18 red before and under M12, T19 guards the body). · fixed in 67ac63c7
- [nit] openspec/changes/rewrite-citations-wrapped-adr/tasks.md:269 — Task 1.5 was ticked while naming T2 among the tests red on the base; the revised task text no longer names T2. · fixed in 13425482
- [nit] plugins/openspec/hooks/deliver-check.mjs:2955 — With `diff.interHunkContext` set, `git diff -U0` fuses near hunks and `addedLinesOf` drops the context lines with no separator, so an added line ending in `ADR` and a later added line starting with `[slug]` read as one citation (false refusal; reproduced the fused hunk in a scratch repository); the plan approval left it out as a roadmap line - fix: pass `--inter-hunk-context=0` to that diff.
- [nit] openspec/changes/rewrite-citations-wrapped-adr/evidence.md:65 — The sentence saying the text of task 1.5 names T2 among the failing tests is stale since 13425482 removed T2 from that task - fix: drop or date the sentence when the evidence is next written.
- [praise] plugins/openspec/hooks/release-note.test.mjs — The declared limit is pinned by a test that says it pins it (T20), with the own-ADR case beside the two foreign ones, so reading the neighbouring line later has to change the test on purpose.

### What was verified in this round

- The declared limit against the code: `citationsOf` matches `adrCitationRe` over `addedLinesOf`, so of a two-line citation with one line added it sees only `see ADR` or only `[other].`, and neither matches (checked with the exported builder). T20 covers the added slug line; the other half (only the line ending in the word added) has no test, as `evidence.md` says, and follows from the same code. The statement in the spec delta and `release.md` is accurate for the half alone. A slug the branch also cites in full elsewhere is still refused or numbered through that other citation, which the statement does not deny. The wrapped form read across context lines under `diff.interHunkContext` is the separate case in F6.
- The one-builder pin now also counts the shared prefix, and M11 turns it red.
- `changelogEntry` writes the title and the body into `CHANGELOG.md` with a blank line between them, so the joined text of `releaseStateAt` and the written entry read alike.
- The merge `503fac14` shows no combined diff under `plugins/openspec/hooks/`, so it resolved no hunk by hand there.
- Saved runs read, none repeated: red run of round 1 (exactly T18 and U1), green run (258 of 258), mutations M8 to M13 (each red as planned, files restored), own-files gate (4732 of 4732), `check.py` and `openspec validate`. `git diff --name-only 6c7069d8 HEAD` lists nothing outside `openspec/`. The round 1 green run used the fake git only, as `evidence.md` says.
- Scratch checks only: a throwaway git repository for `-U0` with `diff.interHunkContext`, and a script importing `adrCitationRe`. No test file was run.

### Summary
- 7 findings (0 blocking, 2 important, 5 nit) + 1 praise; open: F6, F7; fixed: F2, F3, F4, F5; refuted: F1
