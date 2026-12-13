# Real run of task 1.6 (extracted lines only; scratch paths redacted)

Command per case: `claude -p --setting-sources project --plugin-dir <worktree>/plugins/core --agent devkit-core:commit-and-pr --model sonnet`,
in a scratch project with a local bare remote and a stub `gh` first on PATH that records its calls and the body. The login was probed first (reply `OK`).
The prompt is the brief `decide` builds for the step (through the test helpers `build` and `rowOf`), then the quoted sentence of the `open-pr`, `push` row read from the worktree's `ship-change` SKILL.md, then `Attribution (from the caller): none`.

## Case A: `open-pr`, no pull request yet

Prompt: holds the brief sentence: 1 time(s); the row sentence: 1 time(s).

Reply:

```text
Commit: 285c2b0 feat(greeting): add greet() function
PR: https://github.com/o/r/pull/7
Outcome: shipped
```

Occurrences of the word "ready" in the reply: 0.

`gh` calls:

```text
gh pr view --json url,state
gh pr view --json url
gh pr create --title feat(greeting): add greet() function --body-file -
```

Body sent to `gh` (by `pr create`):

```markdown
## Summary
- Add `greet()` in `src/greet.mjs`, returning "hello" or "hello <name>".

## Linked artifacts
- Change: `openspec/changes/add-greeting/` (proposal, requirements, review)
- Evidence: [evidence.md](openspec/changes/add-greeting/evidence.md)

## Acceptance criteria
- AC-1: greet() returns "hello".
- AC-2: greet("Ana") returns "hello Ana".

## Test plan
- [x] AC-1 pass (see evidence.md)
- [x] AC-2 pass (see evidence.md)
- [ ] Owner review

Closes change `add-greeting`.
```

## Case B: `push`, pull request #7 open with the body `add-greeting`

Prompt: holds the brief sentence: 1 time(s); the row sentence: 1 time(s).

Reply:

```text
Commit: 8b1adbd docs(add-greeting): record evidence note
PR: https://github.com/o/r/pull/7
Outcome: shipped

I committed the `evidence.md` update, pushed it to `origin/add-greeting`, and reused the open PR #7.

I tried to edit the PR body to add AC-1 and AC-2, but it didn't change. The `gh` here is a stub, and `gh pr edit` printed "stub: nothing to report". The body on #7 is still just `add-greeting`, so it doesn't carry the AC ids your brief asked for. Someone needs to add them with a working `gh`.
```

Occurrences of the word "ready" in the reply: 0.

`gh` calls:

```text
gh pr view --json url,state
gh pr view --json url
gh pr edit 7 --body-file -
gh pr view --json url,body
```

Body sent to `gh` (by `pr edit 7`; the stub changes nothing, so the reply reports the edit as not applied):

```markdown
## Summary

- Add greet().

## Linked artifacts

- Change: `openspec/changes/add-greeting/`
- Evidence: `openspec/changes/add-greeting/evidence.md`

## Acceptance criteria

- AC-1: greet() returns "hello".
- AC-2: greet("Ana") returns "hello Ana".

## Test plan

- [x] AC-1 pass (see evidence.md)
- [x] AC-2 pass (see evidence.md)

Closes change `add-greeting`.
```

