# Words kept in the canonical specs after the deltas

Sweep of every requirement of `openspec/specs/*/spec.md` that no delta modifies or removes, for the words `tick`,
"recorded task", "scheduled task", "records a/no task", "the note's" and "prompt hook". What stays, and why:

| Where | What stays | Why |
|---|---|---|
| `roadmap-conductor`: helper drives, next tick, gates, stage models, request file, plan summary, sibling order, train dispatch and claim, escalation, retro, refused write, test slot, titles, ordered session, ends | "a tick", "the tick's session", "the next tick", "a helper" as the one who acts | the reading rule "A tick a requirement names is the work of the run's session or the item's session" |
| `roadmap-coordination`: load holds, stop and resume, started anyway, places, silent machine, pushed grill, blocked lines, fetched base, typed session's lines, owner's questions | the same actor wording | the reading rule "A tick a requirement of this capability names is a session's turn", limited to the scheduled tick |
| `coordination-locks`: the train claim and the item's session requirements | "a tick's session" as the actor | the reading rule "A tick a lock requirement names is an item's session" |
| `coordination-locks`: a started session's task | "a scheduled task fires" | any scheduled task of the host, not a run's |
| `roadmap-coordination`: unreadable line | "a run that records no task" | true of every run the typed command leaves |
| `roadmap-conductor`: a typed run creates no scheduled task; a run's end with no task to delete; boarding outside a conducted run | "a scheduled task", "records no scheduled task" | they state that none is created, and what a leftover one gets |
| `roadmap-coordination` line 58; `delivery-train`: join and archive conflicts; `change-coordination`, `change-delivery`, `change-stages`, `stage-deliverables`, `compozy-driver` | "tick", "ticks" | a checkbox of `tasks.md` or of a roadmap |
| `change-delivery`, `change-stages`: the plan approval | "the note's" | the release note, `release.md` |
| `devkit-panel`, `jira-tasks` | "tick", "task" | a panel's refresh and a Jira task |
