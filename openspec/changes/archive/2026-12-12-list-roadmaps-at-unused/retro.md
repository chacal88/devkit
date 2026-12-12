<!-- devkit-stage retro result=passed attempt=1 commit=0c1f10fd168779cab3c94eb5abf83df55626ca3d -->
## Retro: list-roadmaps-at-unused

The change removed `guard.mjs#listRoadmapsAt` and its three tests with no plan revision, one gate run (74 files,
5096 tests, 0 fail) and one review round with no finding (PR 623, landed by train 127 in PR 624).

1. Went wrong: the words given to `record-approval --words` already carried a backtick span, and the recorder adds
   its own, so `approval.md` quotes them inside a second pair of quotes. Better: pass the plain words. Remember it.

Workflow follow-up: the release tag `v0.70.27` was pushed on the train's merge commit 0c1f10fd by the loop's
`tag-release` step.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `record-approval --words` adds the backtick span itself | process-friction | memory | user |

## Proposed updates

### 1. user memory (memory-only)

`change-loop.mjs record-approval --words` (and the other records that quote words) takes the plain words: it wraps them
in the backtick span itself, so words that already carry backticks are recorded as a quote inside a quote.

Answered by the coordinator session: delegated to the coordinator session in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change".
- Answer: approved
- Applied: yes
