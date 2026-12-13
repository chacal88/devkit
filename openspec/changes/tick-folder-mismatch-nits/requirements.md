<!-- devkit-stage requirements result=passed attempt=1 commit=737f222b9779be21216c9800467ada00d4182972 -->
# Requirements

## Request

> tick-folder-mismatch-nits (after: tick-firing-in-another-folder) — review nits of tick-firing-in-another-folder (2026-12-06), none blocking: a test of a firing with no run file from another folder (the block must still come first), a test of an empty-string payload `cwd`, the heading `## Alternatives considered` in the ADR numbered at the merge, and the status `proposed` still named in the archived `design.md` and `proposal.md`.

## Assumptions

- The coordinator ordered the grill from the files (2026-12-12); each assumption below is confirmed or changed when the coordinator reads the plan.
- "A firing with no run file" is a firing whose prompt names an opted-in root that has no run file at all; `gate` of `plugins/openspec/hooks/tick-gate.mjs` already returns the folder block before it lists the run files, so only the test is missing.
- An empty-string payload `cwd` counts as no `cwd`: `findRoot` of `plugins/openspec/hooks/guard.mjs` already searches from the hook's own folder for it, but the block reason names an empty folder. The reason names the hook's own folder, as with no `cwd`.
- "The ADR numbered at the merge" is `docs/adr/0051-tick-firing-in-another-folder.md`. Only its `## Alternatives` heading is renamed; no line of its context, decision or consequences changes. **Waiting for the owner's word**, asked by the coordinator: the record is accepted.
- The archived `design.md` and `proposal.md` of `tick-firing-in-another-folder` keep their history; each place that calls the ADR `proposed` also says the owner accepted it on 2026-12-06, the date the ADR's header records.

## Acceptance criteria

- AC-1: a test shows that a firing naming an opted-in root that has no run file, from another project and from a folder in no project, gets the folder-mismatch block.
- AC-2: a payload whose `cwd` is the empty string gives the same output as a payload with no `cwd`: from a folder in no project the block names the hook's own folder, and from the root's own folder the tick note comes as before.
- AC-3 (waiting for the owner's word): `docs/adr/0051-tick-firing-in-another-folder.md` has the heading `## Alternatives considered` and no other line of it differs from the base.
- AC-4: no line of the archived `design.md` or `proposal.md` of `tick-firing-in-another-folder` calls its ADR `proposed` without saying it was accepted on 2026-12-06.

## Out of scope

- A firing whose tag is no task id of the root (roadmap line `tick-task-id-unread-elsewhere`).
- The block reason's words, the log line and every other branch of `gate`.
- The `## Alternatives` heading of other records.
