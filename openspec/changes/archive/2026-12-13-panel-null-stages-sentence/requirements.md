<!-- devkit-stage requirements result=passed attempt=1 commit=b6cb20b4949e1cd83a49ba626b84acb938440e0e -->
# Requirements

Classification: kind=fix flags=[]

## Request

> panel-null-stages-sentence (after: stage-marker-missing-reply) — found by stage-marker-missing-reply's retro (2026-12-12): a change that ends marker-missing, or began under the previous script, has stages null, and the change panel explains it as "its worktree's branch is not its id" (noStages in plugins/panel/hooks/text.ts); give a sentence that fits each cause, in both languages.

## Assumptions

- The coordinator widened the scope by the owner's decision of 2026-12-13 to group small roadmap lines by area: `slice-archive-lost-marker` and `test-leaks-git-author` (`openspec/roadmaps/coordinator.md`) are criteria of this change. Source: the coordinator's start message.
- The panel tells the causes apart from the fields it already reads: `state.reason.code`, `state.state` and `state.branch`. No field is added to the `state` output. Source: scratch runs of `change-loop.mjs state` for each cause.
- A change in its archive (state `archived`, or branch `chore/archive-<id>`) also has `stages: null` and gets its own sentence. Source: the same runs.
- When a run fact has replaced the reason (a wait, a declared end, a line waiting for the owner, a hold), the panel does not know the cause and says only that the stages cannot be read. Source: `changeState` in `plugins/openspec/hooks/change-loop.mjs`.
- The author writes of `test-leaks-git-author` came from no test or script of the repository: on 2026-11-29 a session's one-off command added a linked worktree of the real repository and ran `git config user.name` inside it, which writes the shared `.git/config`; the first commit with that placeholder author followed within half an hour. So the line's suggestion (a check around the test suite, which would not have seen that command) is replaced by a rule of `scripts/check.py`. Source: the session transcripts on one machine; the coordinator's decision (option A, delegated). The other placeholder's origin was not found on this machine.

## Acceptance criteria

- AC-1: the change panel and the stage detail say, in pt-BR and en, a sentence for each cause of an absent stage list: folder on another branch, previous script, lost stage marker, archived change; with no known cause, a sentence that names none.
- AC-2: `project-loop.mjs archive <slice>` on a slice whose stage check ends `marker-missing` or reads the previous script exits 2 with `archive-refused`, its reply gives the checker's reason, and the slice's folder stays where it was.
- AC-3: `python3 scripts/check.py` fails on a checkout whose local git config names a `user.name` or `user.email` with an example address, printing the command that removes it; a real-looking address and no local value pass.

## Out of scope

- A new screen element in the panel.
- A new field in the `state` or board output.
- Rewriting any existing commit.
- Editing the git config of any machine.
