## Retro: sweep-absence-phrase-test

1. Went wrong: the plan named one exact pin of the map's lists (`KEPT_HUB_READERS`) and said no other test pinned the
   `direct` lists. `DIRECT_ENTRIES` in `plugins/openspec/hooks/test-suite.test.mjs` pins them by script name and test
   stem, so a search by full path and key name missed it: the first evidence gate was red after about 23 minutes and
   ran twice. The correction then left three other statements of the plan stale, and review round 1 failed on them,
   which cost a third plan approval and a second round.
2. Better next time: before a plan adds a test to a list of `scripts/test-map.json`, search the tests for a
   neighbouring test stem of each list, not only for the path. When a fact of an approved plan is corrected, search
   every plan file for its other statements in the same commit.
3. Remember: the map's `direct` lists are pinned exactly by stem (`DIRECT_ENTRIES`), the hub `files` lists by
   `KEPT_HUB_READERS`; a new entry edits both in the same commit.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The map's exact pins name test stems, so a search by path misses them | process-friction | memory | user |
| 2 | A correction of one plan fact must reach every statement of it | process-friction | memory | user |
| 3 | The review left small gaps in the new test (four coverage nits, three quality nits) | follow-up | roadmap | project |

## Proposed updates

### 1. user memory (memory-only)

A plan that adds a test to a list of `scripts/test-map.json` searches `test-suite.test.mjs` for a neighbouring test
stem of each list: `DIRECT_ENTRIES` and `KEPT_HUB_READERS` pin the lists by stem.
Answered by the coordinator session, delegated in `openspec/standing-answers.md`.
- Answer: approved
- Applied: yes

### 2. user memory (memory-only)

A correction of an approved plan searches `proposal.md` and `tasks.md` for every other statement of the corrected fact
in the same commit.
Answered by the coordinator session, delegated in `openspec/standing-answers.md`.
- Answer: approved
- Applied: yes

### 3. roadmap line (`openspec/roadmaps/coordinator.md`, Round 72)

`- [ ] removed-reader-prose-nits (after: sweep-absence-phrase-test) — review nits of sweep-absence-phrase-test
(2026-12-12), none blocking: in plugins/openspec/hooks/removed-reader-prose.test.mjs the excuse of "the conductor's
tick" has no word boundary, no case covers the backslash skip of trailingComment nor a mixed block for "conductor
reads", and the header's limits omit a trailing comment with no space before it and a template line that starts a
block comment; no test goes red when files of docs/openspec-flow.md in scripts/test-map.json drops the new test.`
Answered by the coordinator session, delegated in `openspec/standing-answers.md`.
- Answer: approved
- Applied: yes
- Note: this line lands on the roadmap with the archive of `archive-project-slug-scrub` (PR 594), not with this
  archive, so that the archive pull requests do not conflict at the end of the file.
