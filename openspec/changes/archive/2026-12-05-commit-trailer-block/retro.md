<!-- devkit-stage retro result=passed attempt=1 commit=692a717a131601ced65cf789a2bbbf9fd9e1cbf2 -->
## Retro: commit-trailer-block

1. Went wrong: the first real runs were all commit-only calls although the spec declares ordinary, commit-only,
   archive and no-message calls, and review round 1 rejected on it, together with an old bullet of the agent that
   contradicted the new shape, an exemption the agent's text had and the spec delta did not, and a flow-page sentence
   that promised more than any requirement. The round 1 fix then added a spec scenario that again had no real run
   until the verifier named it. The first call of round 1 summoned only the two required reviewers, so the ADR and spec
   reviewers ran in a second part of the same round.
2. Better next time: list the real-run cases as input variants times call kinds, re-list them after a review fix that
   adds a scenario, and read every existing sentence of the edited document against a new rule before adding it. The
   real runs did earn their cost: one showed the check before the commit catching a glued block, and one showed a
   rewriting commit hook ending in a refusal with no push.
3. Remember: a real-run case list covers each declared call kind, and a scenario a review fix adds is a new case.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | After a refused confirmation the loop's next push would still push the commit | bug-class | followup | project |
| 2 | Loose ends: trailer-form body footers leave the block, no PR value for a refused call, unpinned clauses | doc-gap | followup | project |
| 3 | A generated agent copied by hand leaves the kit manifest's digest stale | tooling | followup | project |
| 4 | The real-run case list missed the call kinds and the scenario added by a fix | process-friction | memory-only | user |
| 5 | The first review of a change summons the whole normal matrix, not only the two required reviewers | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (bug-class)
A new round of follow-ups of this change with a line for the accepted push gap.
- before: no line for it
+ after: `- [ ] push-after-refused-commit (after: commit-trailer-block) — accepted gap of commit-trailer-block (2026-12-05): when devkit-core:commit-and-pr answers `refused` because git reads no trailer after its own commit, the loop's next `push` reads git and not the Outcome line, and would push the refused commit; the loop holds the push while that commit lacks a line the call asked for.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P1: aprovada.`.
- Applied: yes

### `openspec/roadmaps/train.md` (doc-gap)
A second line in the same round for the loose ends the review left open.
- before: no line for them
+ after: `- [ ] commit-trailer-loose-ends (after: commit-trailer-block) — review nits of commit-trailer-block (2026-12-05), none blocking: a body footer of trailer form such as `Refs:` or `Closes:` is placed before the trailer block, where git does not read it; the commit agent's Returns block has no PR value for a refused ordinary or archive call, and two real runs each made one up; no test pins the clauses `whatever its result`, `use the path it prints` and the Escalate bullet's `show the sha and each missing line`.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P2: aprovada.`.
- Applied: yes

### `openspec/roadmaps/compozy.md` (tooling)
A follow-up line under a new round.
- before: no line for it
+ after: `- [ ] kit-manifest-stale-digest (after: commit-trailer-block) — found by commit-trailer-block's spec review (2026-12-05): the digest is stale on main since this change: .compozy/kit-manifest.json records sha256:8f543499 for agents/commit-and-pr/AGENT.md while .compozy/agents/commit-and-pr/AGENT.md is sha256:cd70bdd0; a change that regenerates an agent template and copies it into .compozy by hand leaves that digest stale, so a later template change before an installer run reports the unedited file as edited by the owner; the generator or its check keeps the manifest in step.`
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P3: aprovada. Na linha, diga com caminho se o digest de .compozy/kit-manifest.json ficou desatualizado em main por esta change ou se é só o risco.`.
- Applied: yes

### user memory (memory-only)
A real-run proof of an agent's text lists its cases as input variants times declared call kinds, and a scenario a review fix adds gets its run before the next round.
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P4: aprovada.`.
- Applied: yes

### user memory (memory-only)
The first review round of a change summons review-change's whole normal matrix (ADR and spec reviewers when the project has them), not only the reviewers the loop's reason names first.
- Answer: approved
Answered by the coordinator session on the owner's delegation `Você tem que responder. Eu não vou responder.`: `P5: aprovada.`.
- Applied: yes
