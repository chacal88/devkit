<!-- devkit-stage retro result=passed attempt=1 commit=c053c1624e3db58e6ba14bcd39f970166f3b561b -->
## Retro: commit-message-from-diff

1. Went wrong: the plan put the refusal of a faulty caller's body in a bullet of `## Receives`, so the first real run
   staged the file and then unstaged it, and passed only because the index had started empty. The agent text allowed
   what the spec scenario forbids about a log under `proof/`, with a test that pinned the allowing wording. Two sentences
   had no assertion. The first real runs saved neither the prompt passed to the agent nor the staged diff, two cases
   carried a stray line the dispatch added, and the init events listed more plugins than a public repository should
   hold. Review round 1 rejected on four of five reviewers.
2. Better next time: a check that must come before any change is a numbered precondition, and its real run starts from
   state it could damage and lists the agent's commands. A real-run proof holds the prompt, the state and the commands
   of each case. The redone runs did: all ten recorded a prompt equal to the fixture, and the case with a staged version
   showed it untouched.
3. Remember: a refusal case that starts from an empty state cannot tell "never changed" from "changed and undone".

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | Review nits left open: repeated or reversed labels undecided, unpinned clauses, two commit commands in step 3, a caller's timing remark can enter a body | doc-gap | followup | project |
| 2 | A pre-change refusal written as input description was run after the change | bug-class | doc-update | project |
| 3 | Real-run proofs without prompt, state or commands needed the session logs and a redo | process-friction | doc-update | project |

## Proposed updates

### `openspec/roadmaps/train.md` (doc-gap)
A new round `## Round 43: follow-ups of commit-message-from-diff` with one line for the nits the review left open.
- before: no line for them
+ after: `- [ ] commit-message-loose-ends (after: commit-message-from-diff) — review nits of commit-message-from-diff (2026-12-05), none blocking: precondition 5 does not decide a repeated label or an end line before the start line; no test pins its trigger `either of its label lines`, which fault returns which refusal, `all of it however large`, `each alone on its line`, `write only the title, from the staged diff` or the skill's `git diff --cached`; step 3 names two commit commands joined by one sentence; a timing remark of the caller's prompt can enter a message body.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P1: aprovada.`.
- Applied: yes

### `CONTRIBUTING.md` (bug-class)
A rule for a refusal an agent must make before it changes anything.
- before: no rule
+ after: A refusal an agent must make before it changes anything is written as a numbered precondition of the agent, not as a description of its input; its real run starts from state the refusal could damage (a file the caller already staged, for a commit agent) and records the commands the agent ran, because an empty starting state cannot tell "never changed" from "changed and undone".
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P2: aprovada, em no máximo duas frases, na seção de CONTRIBUTING.md que já trata de provas reais de agentes; se algum teste ou scripts/check.py fixa o texto dessa seção, rode-o sozinho antes do commit.`.
- Applied: yes

### `CONTRIBUTING.md` (process-friction)
What each case of an agent's real run saves.
- before: no list of what a real-run proof holds
+ after: Each case of an agent's real run saves the prompt that reached the agent, compared with its fixture, the state before and after, and the commands the agent ran; the session's init event is cut to the devkit packs before it is saved, because the repository is public.
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P3: aprovada, nas mesmas condições da P2.`.
- Applied: yes
