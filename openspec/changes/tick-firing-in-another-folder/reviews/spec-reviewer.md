Verdict: approved
Commit: 3682eeff85f4ca30fb0c3e69d9ff879189ce8456

## Spec review — tick-firing-in-another-folder

### Findings
- [nit] openspec/changes/tick-firing-in-another-folder/specs/roadmap-conductor/spec.md (requirement intro, last sentence) — The delta is ADDED but says it takes precedence over the last sentence of the baseline requirement 'An empty tick is refused before the model' (every other prompt, and any error, passes with no output) instead of MODIFYING it; the baseline text stays literally contradicted at archive. Intentional per the plan; flagged only so the owner knows the precedence is carried by prose.
- [praise] plugins/openspec/hooks/tick-gate.mjs gate (folder-mismatch branch) — The code delivers exactly the six scenarios and nothing more: block with folder-mismatch only for an opted-in root outside its project; not-opted-in silent and unlogged; task-id-unread branch untouched; own folder unchanged. Each AC has a test (AC-1 to AC-6, both prompt forms).

In-scope specs: openspec/changes/tick-firing-in-another-folder/specs/roadmap-conductor/spec.md (delta), openspec/specs/roadmap-conductor/spec.md (baseline, requirement 'An empty tick is refused before the model'), requirements.md AC-1 to AC-6, docs/adr/tick-firing-in-another-folder.md (proposed; it amends ADR 0004 and ADR 0044 decision 2 and edits neither).

### Coverage
| Requirement / scenario | Status |
|---|---|
| A firing in another folder is refused naming both folders: Fired in another project's folder | covered (AC-1 test, both schemas, linked worktree; block precedes the run-file read, so it holds while an item is ready) |
| Fired in a folder in no project | covered (AC-2 test, payload cwd and process cwd) |
| The envelope and the bare prompt | covered (AC-3 test, envelope, real firing and stored prompt) |
| A root that did not choose devkit | covered (AC-4 test, prints nothing and logs nothing) |
| The block is logged | covered (AC-5 test, one line, decision block, why folder-mismatch) |
| The project's own folder and an unread task id | covered (AC-6 test; the task-id-unread branch is unchanged in the diff) |

### Scope and ADR check
- No scope creep: the diff touches only gate in tick-gate.mjs, its tests, one sentence each in docs/openspec-flow.md and plugins/openspec/README.md, the new ADR, and the change folder. The `session` local moved earlier is a refactor with no behaviour change.
- ADR path: the new record has no number on purpose and the delivery numbers it (release.md, ADR 0034). decisions.md names it. Accepted ADRs 0004 and 0044 are not edited. The record names the exception to ADR 0004's guarantee and the 0044 decision 2 amendment, so the earlier unrecorded contradiction is answered. The owner's acceptance is pending and was not judged.
- No two specs disagree beyond the precedence clause in F1. No open decision is presupposed.

### Summary
- 1 findings (0 blocking, 0 important, 1 nit) + 1 praise; open: F1; fixed: none; refuted: none
