<!-- devkit-stage retro result=passed attempt=1 commit=1cd6da1a4e9da20dc5826f5d67e0d1114412d8d5 -->
## Retro: overlap-mediator-adr

1. Went wrong: the plan stopped twice for the owner after it was written. First, `accept-decisions` would have recorded "Accepted by: the owner" on the coordinator's plan approval. Second, a sentence of decision 4 said more than the code does and had to be reworded and confirmed again; review round 1 still read it as narrower than the code (members also decide pruning and which old map is passed as prior). Also, the approval record cut the owner's quoted words at 200 characters, and all six commits of the change's PR carry a placeholder author that a test or proof run left in the repository's local git config.
2. Better next time: for a record of what the code already does, check every decision sentence against its call sites before asking the owner to accept it, and ask for the owner's acceptance before the plan approval is recorded. Read `git log --format='%an <%ae>'` before the first push.
3. Remember: an accepted record cannot be edited, so a sentence with "only" in it is checked against every reader of the thing before the owner sees it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A test or proof run wrote a placeholder author into the real repository's git config | bug-class | followup | project |
| 2 | A plan approval that is not the owner's still marks the listed decisions accepted by the owner | tooling | followup | project |
| 3 | The approval record cuts the quoted words at 200 characters without saying so | tooling | followup | project |

## Proposed updates

### `openspec/roadmaps/coordinator.md` (bug-class)
Roadmap line `test-leaks-git-author`, asked by the coordinator on 2026-12-12.
- before: no line.
+ after: `- [ ] test-leaks-git-author` — found by the coordinator on 2026-12-12 (the owner asked for it): the repository's own local git config held a placeholder author on both machines (`user.name` `proof` on one, `probe` on the other, with example addresses), so commits of real changes, some already on `main`, carry that author; some test or proof run writes `user.name`/`user.email` with `git config` into the real repository instead of its scratch repository; find it, make it write only to the scratch one, and add a check that the suite leaves the real repository's local config untouched.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (tooling)
Roadmap line `accept-decisions-owner-words`.
- before: no line.
+ after: `- [ ] accept-decisions-owner-words` — found by overlap-mediator-adr's retro (2026-12-12): `accept-decisions` writes "Accepted by: the owner" into every listed proposed record after any current plan approval, including one the coordinator gave; record who approved, and leave a record proposed unless the owner's own words accept it.
- Answer: approved
- Applied: yes

### `openspec/roadmaps/coordinator.md` (tooling)
Roadmap line `approval-words-cut`.
- before: no line.
+ after: `- [ ] approval-words-cut` — found by the review of overlap-mediator-adr (2026-12-12): `record-approval` cuts the quoted words at 200 characters (`WORDS_MAX` in `plugins/openspec/hooks/change-loop.mjs`) without saying so, and a second record is refused (also found by guard-failure-blocks-or-opens); keep the whole quote, or refuse a longer one before writing.
- Answer: approved
- Applied: yes
