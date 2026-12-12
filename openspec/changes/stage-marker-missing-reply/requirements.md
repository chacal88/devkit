<!-- devkit-stage requirements result=passed attempt=1 commit=c9238d528a27cf282d4bfbb4fb9a5f296920f052 -->
# Requirements

Classification: kind=fix flags=[]

## Request

> - [ ] stage-marker-missing-reply (after: board-change-outside-roadmaps) — found by board-change-outside-roadmaps' retro (2026-12-07): a stage file that lost its first-line marker reads as a change begun under the previous script; name the stage file whose marker is missing and what to restore, and keep previous-script for a change that really began there.

## Assumptions

No question went to the owner; each line names its source.

- A change "really began" under the previous script when its `.openspec.yaml` has no `x-devkit-flow`: `open` of the current script writes that line, and the line is newer than the stage marker (git history of `plugins/openspec/hooks`).
- The missing marker is judged where the previous script is judged today: every file of the earliest artifact stage that has a file has no header (`isPreviousScript` in `flow-check.mjs`). A later stage without a header keeps its reason `no-header`.
- The checker writes no file: the answer names the file and the line to restore, and the session restores it (the line's words: "name the stage file ... and what to restore").

## Acceptance criteria

- AC-1: on a change that has `x-devkit-flow` and whose earliest stage file has no marker, `flow-check` reports the current script and a blocked end `marker-missing` that names the file's path and the marker to restore, in en and pt-BR; it does not report the previous script.
- AC-2: `change-loop.mjs next` on that change ends `blocked` with why `marker-missing`, its reply names the file, and no agent is dispatched; after the line is restored `next` goes on.
- AC-3: a change without `x-devkit-flow` whose earliest stage file has no header still reads and ends as `previous-script`.
- AC-4: `change-loop.mjs flow <id>` does not pin an unpinned change that began under the previous script, so it keeps reading as one.

## Out of scope

- Restoring the marker automatically.
- A header that is present and malformed, or of another stage (they keep `bad-header` and `header-other-stage`).
- `changes-under-way.mjs` of `/devkit setup`.
