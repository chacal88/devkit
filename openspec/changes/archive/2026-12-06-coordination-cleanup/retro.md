<!-- devkit-stage retro result=passed attempt=1 commit=da651cc1e5941ef1e7bb87cf34c66f41d0993b59 -->
## Retro: coordination-cleanup

1. Went wrong: (a) The absence searches of D-12 matched the removed names (`conduct-check`, file and export names) but not the prose that named the removed role ("the conductor", "the conductor's `approve` row"), so `docs/openspec-flow.md` and five code comments still called a removed module a live reader until review round 1 found them. (b) Deleting `report.test.tsx` also deleted the only tests of code the change keeps (`locateChecker`, `installedChecker`, `projectAbove`, `summaryOf`, `checkerError`); D-6 listed the invariant of each removed conductor test but the panel tests were listed only as "removed with them", and the gap surfaced in review round 1 as two important findings. (c) The base was merged after review round 1, not before it: `origin/main` had moved by a train, the merge conflicted on the kit manifest and brought a new test (`refused-commit.test.mjs`) that named the removed module as sample data, so the evidence gate, the train head and the search ran twice (about 7 minutes each for the two suite runs). (d) The approved plan's allowed list and exclusion list of the searches were wrong twice (a dictated line the list forbade; another change's record hit by the search) and each fix cost a plan revision, a readiness run and an approval.
(e) The auto-merge of the change's own pull request was enabled right after it opened, on the coordinator's instruction, without asking the loop for its next step; PR 270 merged before `assign-release` ran, so `main` held an unnumbered ADR (`check.py` red) and no version bump until the repair PR 271, whose `devkit-reviews` then failed on a stale evidence and stale reviews (the repair touched the kit manifest) and needed a lean stale-only re-review that found two ADR citations wrapped across lines which the release step never rewrites. This cost about 3 hours of the repair and its re-reviews.
2. Better next time: a removal change sweeps for the role's prose as well as its file and export names, and records the phrases it searched; a plan that deletes a test file lists, for each kept symbol the file covered, the test that now covers it; merge the base before the first review round of a removal change, since the removed names can come back from it; write the search lists once against the tree of the base after a merge, not against the tree the planner saw.
3. Remember: deleting a test file takes with it the tests of every kept symbol it covered, and a removed role is named in prose, not only in code.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The absence sweep did not search the phrase "the conductor", so prose naming the removed role survived to review | bug-class | followup | project |
| 2 | `guard.mjs#listRoadmapsAt` has no reader in production after the removal | tooling | followup | project |
| 3 | A deleted test file also covered kept code; the plan listed only the removed code's invariants | process-friction | doc-update | project |
| 4 | The base was merged after the first review round and the merge brought a new hit and a manifest conflict | process-friction | doc-update | project |
| 5 | The `check.py` panel parity helper raises an IndexError when its anchor is the last line of the file (round 1 nit) | tooling | followup | project |
| 6 | Auto-merge was enabled on an own pull request before `assign-release`, so it merged unnumbered and unreleased | process-friction | followup | project |
| 7 | `rewriteCitations` leaves an `ADR` citation that wraps across two lines unnumbered | bug-class | followup | project |

## Proposed updates

The answers below were given by the coordinator session on 2026-12-06 under the owner's standing delegation (a message to this session, not typed by the owner); proposal 3 was approved as a roadmap line because its test file had not landed; the last two proposals were added by the coordinator on 2026-12-06 after the release repair.

### `openspec/roadmaps/coordinator.md` (followup)
Roadmap line for the unused roadmap lister.
- before: the Round 48 section does not exist
+ after: `- [ ] list-roadmaps-at-unused (after: coordination-cleanup) — follow-up of coordination-cleanup (2026-12-06): `guard.mjs#listRoadmapsAt` has no reader in production after the removal of the old coordination; remove it with its tests, or name the reader that needs it.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md`, `scripts/check.py` (followup)
Roadmap line for the parity helper's edge.
- before: no line
+ after: `- [ ] check-py-anchor-last-line (after: coordination-cleanup) — review nit of coordination-cleanup (2026-12-06): `scripts/check.py` splits the file at its anchor and reads the next line, which raises an IndexError when the anchor is the last line; guard it and pin the case with a test.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (followup)
Roadmap line for the guard test of the removed role's prose (the test file had not landed with PR 270, and an archive PR carries no test code, so the test becomes a line).
- before: no line
+ after: `- [ ] sweep-absence-phrase-test (after: coordination-cleanup) — learning of coordination-cleanup (2026-12-06): add a test that scans `docs/openspec-flow.md` and the comments of `deliver-check.mjs`, `release-merge.mjs` and `delivery-row.mjs` for the phrases "the conductor's" and "conductor reads" naming a removed reader and fails on a hit, with a negative case for the roadmap conductor of ADR 0044.`
- Answer: approved
- Applied: yes

### `CONTRIBUTING.md` (doc-update)
How a removal change is planned and reviewed.
- before: no rule says what a plan that deletes a test file must list
+ after: a change that deletes a test file lists, for every kept symbol the file covered, the test that covers it afterwards (or the invariant dropped and why), and a removal change merges the base before its first review round, because the removed names can return from it
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (followup)
Roadmap line for enabling auto-merge before the release is assigned (recorded as it happened, at the coordinator's request).
- before: no line
+ after: `- [ ] own-pr-auto-merge-before-assign-release (after: coordination-cleanup) — found by coordination-cleanup (2026-12-06): an own (not boarded) pull request whose auto-merge is enabled before the loop hands `assign-release` merges unnumbered and unreleased (PR 270 left an unnumbered ADR on `main` and no version bump, and `check.py` failed there until PR 271); the loop or the guard should refuse enabling auto-merge until the release is assigned.`
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (followup)
Roadmap line for the wrapped ADR citation the release step does not rewrite.
- before: no line
+ after: `- [ ] rewrite-citations-wrapped-adr (after: coordination-cleanup) — found by coordination-cleanup (2026-12-06): `rewriteCitations` in `plugins/openspec/hooks/release-merge.mjs` rewrites `ADR [slug]` only when the word ADR and the bracketed slug are on one line, so a citation that wraps after `ADR` stays unnumbered (ADR 0009 and ADR 0042 needed a second commit on PR 271); rewrite the wrapped form too, with a test for each form.`
- Answer: approved
- Applied: yes
