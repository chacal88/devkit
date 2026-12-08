<!-- devkit-stage requirements result=passed attempt=2 commit=none -->
# Requirements

## Request

> found by the code-quality review of refused-marker-unwritable (2026-12-07), a nit: `.claude/devkit-refused/` is not ignored and only the commit agent is told never to stage it, so another agent's `git add` could stage a marker. The folder is ignored or the guard refuses a staged path under it. Test: a staged path under it is refused, red when the rule is removed.

## Assumptions

Classification: domain=process type=bug flags=[] (confirmed by the coordinator on the owner's delegation, 2026-12-08)

- The line's two options are settled for the guard: `.claude/devkit-refused/` is not ignored, because the plugin has no setup that edits a consumer's `.gitignore`, `git add -f` bypasses an ignore, and the fallback marker exists exactly when the git common directory is not writable (so `.git/info/exclude` cannot be relied on).
- The rule lives in `plugins/openspec/hooks/guard.mjs`, in the `bash` hook: a `git commit` command is refused when `git diff --cached --name-only`, run in the command's working directory, lists a path under `.claude/devkit-refused/`. It reads the index, so every way of staging (`git add -f`, `git add .claude`, `git add -u` after a forced add) is covered.
- The rule applies only in a project opted in to the flow (as every guard rule), is skipped by `DEVKIT_BYPASS=1`, and lets through whatever it cannot read (no git, a working directory outside a repository, a failing `git diff`), as `testBranchViolation` does.
- The refusal reason is one English string, as every other guard refusal (`GIT_RULES`, `testBranchViolation`): the guard has no language table for refusals and the hook is not told the language (the coordinator, 2026-12-08).
- The marker stays present and unstaged in the working tree; the commit agent's text (`plugins/core/agents/commit-and-pr.md`) and its generated seat are unchanged. No new ADR: the rule enforces the never-stage line of `docs/adr/0055-refused-marker-unwritable.md`, which the change cites.
- Release note: a patch of the openspec pack.

## Acceptance criteria

- AC-1 `staged-marker-refused` — A `git commit` whose index holds a path under `.claude/devkit-refused/` is refused by the guard with a reason naming the path; the test is red when the rule is removed.
- AC-2 `unstaged-marker-allowed` — The same path present but not staged does not stop a `git commit`.
- AC-3 `opt-out-allowed` — In a project that has not opted in to the flow, the same staged path is not refused.
- AC-4 `bypass-allowed` — With `DEVKIT_BYPASS=1` the same staged path is not refused.
- AC-5 `unreadable-allowed` — A working directory that is not a git repository (or where `git diff --cached` fails) does not refuse the commit.
- AC-6 `reason-names-path` — The refusal reason is English, as every guard refusal, and names the staged path and the rule.

## Out of scope

- Ignoring the folder in `.gitignore`; refusing `git add` at add time; changing the commit agent's text; deleting stale markers; a rule for any other folder.

## Questions asked

Answered by the coordinator's session on the owner's delegation, 2026-12-08.

1. [scope] Guard rule or ignore? → Guard rule at `git commit` on the index; not `.gitignore`.
2. [edges] Where does it apply? → Opted-in projects only, `DEVKIT_BYPASS` respected, unreadable cases allowed.
3. [end effect] What is the end state? → The marker stays present and unstaged; commit agent text unchanged; no new ADR (cite ADR 0055); refusal in English like every guard refusal; one test per condition.

## Answered after the first plan attempt

1. [AC-6] The guard has no refusal language tables (`SPEND_MESSAGES` only holds spend rows) → English only, AC-6 reworded (the coordinator on the owner's delegation, 2026-12-08).
