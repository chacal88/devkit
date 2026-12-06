# ADR [tick-firing-in-another-folder]: The tick's prompt hook refuses its own firing in a session outside the project its prompt names, when that project chose devkit

- Status: accepted
- Accepted by: the owner, on 2026-12-06, typed in the session of change tick-firing-in-another-folder, answering the ADR acceptance the coordinator had relayed (the coordinator also relayed `3 - aceito`, typed in its own session): the whole message, `aprovo`
- Date: 2026-12-06
- Change: tick-firing-in-another-folder
- Number: none; this record follows the release-note rule (ADR 0034 (0034-release-at-merge.md),
  decisions 1 and 3): the change carries a release note (`release.md`), so the delivery numbers this
  record once, at the merge, and rewrites its citations
- Relies on: ADR 0004 (0004-devkit-per-project.md), the opt-in by the project's
  `openspec/config.yaml`; ADR 0044 (0044-helper-conductor.md), decision 1, one scheduled task of the
  project, and decision 2, the tick's prompt hook and the envelope it recognises
- Amends:
  - ADR 0004 (0004-devkit-per-project.md), its Context note of 2026-11-23
    (roadmap-sessions-upfront), "Every other hook still blocks nothing outside a devkit project":
    the tick's prompt hook (`plugins/openspec/hooks/tick-gate.mjs`) blocks its own envelope in a
    session outside a devkit project when the root the envelope names chose devkit. The Decision
    stays as written for every other hook (`session`, `edit`, `bash`) and for every other prompt.
  - ADR 0044 (0044-helper-conductor.md), decision 2, "returns `{"decision":"block"}` only when no run
    file's run has an item ready to move": one more block reason, a firing in a session outside the
    project its prompt names, which precedes the read of the run files. The same record's Amends line
    on ADR 0004 ("acts only on its own envelope, which exists only in a project where a run installed
    the task") keeps its first half; its second half is the premise decision 3 below records as
    disproved. The rest of ADR 0044 is unchanged.

## Context

ADR 0004 makes devkit opt-in per project: the hooks act only in a project whose
`openspec/config.yaml` selects a devkit schema, and anywhere else they print nothing and block
nothing. Its Context note of 2026-11-23 restates that after ADR 0021: every hook other than the one on
the Skill tool "still blocks nothing outside a devkit project".

ADR 0044 decision 2 added a `UserPromptSubmit` hook, `gate` in `plugins/openspec/hooks/tick-gate.mjs`,
that recognises only the tick's envelope (a `<scheduled-task name="devkit-roadmap-tick-...">` tag with
the line `devkit-roadmap-tick: <root>`) and blocks a firing only when no run file has an item ready.
ADR 0044 placed the hook inside ADR 0004's rule by its Amends line: the hook acts only on its own
envelope, "which exists only in a project where a run installed the task". The hook's code followed
that premise: a firing whose session lay outside the named root's project, or in no project, returned
no output, the same silent exit as a root that did not choose devkit.

The premise does not hold. ADR 0044's own Context (task 3.6) records that `create_scheduled_task`
takes no working folder and that a task runs in the folder of the session that created it. The real
run of `helper-conductor`, round 5 (2026-11-30,
`openspec/changes/archive/2026-11-30-helper-conductor/proof/real-run-summary.md`, "The scheduled task
runs in the folder of the session that creates it"; `run-real-6.md`), showed the consequence: a
session moved to the project with the app's directory tool created a task whose prompt names the
project's root, and the task fires in the session's original folder. Each firing passed the hook
silently, reached the model every five minutes and did nothing, with no line saying why. The round's
recipe worked around it by hand; the product side was left to this change
(`openspec/roadmaps/coordinator.md`, line `tick-firing-in-another-folder`).

The change's plan first held that no record was needed (design D-8): the hook still acts only on its
envelope. The ADR review of round 1 (adr-reviewer, findings F1 and F2) found that the change
contradicts the 2026-11-23 note of ADR 0004, because the hook now blocks in a folder outside any
devkit project, and ADR 0044 decision 2, because it blocks for a reason other than no ready item,
with no record saying so. ADR 0044 lists no rejected alternative about a firing in another folder.

## Decision

1. **A firing outside its project is refused, when its project chose devkit.** In `gate`, after the
   unread-task-id branch, when the prompt names a root (envelope form or bare stored prompt alike)
   and the session's folder lies outside that root's project (its `findRoot` is another project or
   none), the hook returns `{decision: 'block', reason}` when the named root is opted in. The check
   comes before any read of the run files, so a ready run does not let such a firing through. The
   reason is one line that names the session's folder as the host gives it and the root as the prompt
   names it, and says to delete the task in the app and type `/devkit roadmap` in a session of that
   root. With decisions logged (`DEVKIT_HOOK_LOG`), the block writes one line with the decision
   `block` and the reason `folder-mismatch`.
2. **Opt-in is read from the named root, not from the session's folder.** A prompt naming a root
   whose `openspec/config.yaml` selects no devkit schema, or that has none, still gets no output and
   no log line, from any folder. A firing in the root's own folder or a folder inside it behaves as
   ADR 0044 decision 2 states. The branch of a tag whose name is no task id of its root (helper-conductor
   D-33, reason `task-id-unread`) is unchanged: blocked in the root's folder, silent elsewhere.
3. **ADR 0044's premise is recorded as disproved, not rewritten.** The envelope can reach a session
   outside the project that installed the task. ADR 0044 and ADR 0004 keep their text; this record
   carries the changed rule, and the change edits neither accepted record.

## Consequences

- Positive: a task created from a session opened in the wrong folder no longer fires silently every
  five minutes; its first firing tells the owner which folder it runs in, which project it names and
  what to type, and the hook log names the block.
- Positive: a refused firing never reaches the model, as an empty tick does not (ADR 0044 decision 2),
  so the misplaced task costs no turn.
- Negative: ADR 0004's guarantee that the hooks block nothing outside a devkit project has one
  exception: a session in any folder can see a devkit block, if a devkit project's scheduled task
  fires there. Mitigated: the block needs the devkit envelope in the prompt and a named root that
  chose devkit, which only a devkit roadmap run writes; every other prompt and hook is untouched.
- Negative: the hook reads the named root's `openspec/config.yaml` from a session in another folder
  (by its absolute path, design D-5). A root that moved or vanished reads as not opted in, so such a
  firing stays silent. Accepted: a stale task of a removed project is the owner's to delete.
- Neutral: a linked worktree of the root's clone is another project to `findRoot`, so a firing naming
  the main checkout blocks there (design D-7); the host never produces that pair, because a task
  created in a worktree names the worktree.
- Neutral: the unread-task-id firing from another folder stays silent; folding it into this block is
  a later change's decision.
- Readers of ADR 0004's 2026-11-23 note and of ADR 0044 decision 2 must also read this record; the
  config's ADR list names it when the delivery numbers it.

### Review trigger

The host's scheduled-task tool takes a working folder, or a firing can be told apart from a typed
prompt by something other than its first message, either of which would let the task be created in
the right folder instead of refused in the wrong one.

## Alternatives

| Option | Pros | Cons | Cost to undo |
| --- | --- | --- | --- |
| Keep the silence (ADR 0044 decision 2 and ADR 0004 as they are) | No amendment; no block outside a devkit project | The misplaced task fires every five minutes forever with no line saying why, the round 5 failure | low |
| Block every prompt that names any root in the envelope, opted in or not | One rule, no opt-in read from another folder | A project that did not choose devkit gets a devkit block, against ADR 0004's Decision for that project | low |
| Edit ADR 0004's note and ADR 0044's Amends line in place | The accepted records would read true alone | Accepted records are not edited; a changed rule is a new record the owner accepts | low |
| Only a roadmap line to update ADR 0004's note later (design D-8 as first written) | No record in this change | The change ships a rule two accepted records contradict, with no proposal for the owner to accept, the finding of the ADR review's round 1 | low |
