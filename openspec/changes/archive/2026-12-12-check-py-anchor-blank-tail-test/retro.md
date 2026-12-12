<!-- devkit-stage retro result=passed attempt=1 commit=00b55f6fb1a3febb2bb40f3075ed482f8e15fe66 -->
## Retro: check-py-anchor-blank-tail-test

1. Went wrong: nothing failed in the gates or in the review (round 1 passed, 526 tests green); the test-coverage review found that the blank-only condition of `scripts/check.py` still has one unpinned shape, a whitespace-only line after the anchor.
2. Better next time: when a test pins a blank-only condition, give it an empty-line case and a whitespace-only case, so dropping the `.strip()` goes red too.
3. Remember: a "blank" case list needs a line with spaces, not only empty lines.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | No test goes red when the `.strip()` of the blank-only condition is dropped | bug-class | regression-gate as a roadmap follow-up line | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (regression-gate)
Add a follow-up round with one line for the review nit.
- before: no line names the untested whitespace-only line after the `locateChange` anchor.
+ after: `## Round 69: follow-ups of check-py-anchor-blank-tail-test` with `- [ ] check-py-anchor-space-line-test (after: check-py-anchor-blank-tail-test) — review nit of check-py-anchor-blank-tail-test (2026-12-12): add an edit to the loop of the anchor test in plugins/openspec/hooks/guard.test.mjs, the cut text plus a line break and a line of spaces, to pin the `.strip()` of the blank-only condition of scripts/check.py.`
- Answer: approved
delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change"
- Applied: yes
The Round 69 line lands on the roadmap with the archive of archive-project-slug-scrub (PR 594), not with this archive, so that the archive PRs do not all append at the same place.
