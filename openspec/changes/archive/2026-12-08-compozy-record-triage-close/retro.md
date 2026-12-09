<!-- devkit-stage retro result=passed attempt=1 commit=68a56f0f584c995e23717c89a24966e78133bad7 -->
## Retro: compozy-record-triage-close

1. Went wrong: nothing in the delivery failed. The roadmap line was written as a decision ("decide whether it passes `--close`"), and the retro of the change that declared it had suggested passing it; reading the loop showed it cannot work: a grill turn returns one question and the triage sees only that one, so `record_triage` cannot know that no owner question is left. The two reviewers' nits were the node order the new test pins and the text match it uses to find record nodes. Messages to the coordinator were again queued or unconfirmed.
2. Better next time: a roadmap line that asks to decide gets its answer in the grill from the loop's own nodes (who knows the grill is over), and the change then pins the answer. Send each key line in the turn's last message too.
3. Remember: in the Compozy path the `change-coordinator` seat closes the grill header; no loop node passes `--close`.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | `record_triage` cannot know the grill is over, so it never passes `--close` | doc-gap | memory-only (already in `docs/compozy-kit.md` by this change) | project |

## Proposed updates

None.
