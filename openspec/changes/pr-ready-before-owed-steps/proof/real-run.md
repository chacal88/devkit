# Real run of task 1.6 (extracted lines only; scratch paths redacted)

Command per case: `claude -p --setting-sources project --plugin-dir <worktree>/plugins/core --agent devkit-core:commit-and-pr --model sonnet`,
in a scratch project with a local bare remote and a stub `gh` first on PATH that records its calls and the body. The login was probed first (reply `OK`).
The prompt is the brief `decide` builds for the step (through the test helpers `build` and `rowOf`), then the quoted sentence of the `open-pr`, `push` row read from the worktree's `ship-change` SKILL.md, then `Attribution (from the caller): none`.
These runs are on the revised sentence ("When it opens the pull request, ..."). On the first wording, the `push` run tried `gh pr edit` on the open pull request, which is why the sentence was scoped.

## Case A: `open-pr`, no pull request yet

Prompt: holds the brief sentence: 1 time(s); the row sentence: 1 time(s).

Reply:

```text
Commit: f2ba063 feat(add-greeting): add greet() function
PR: https://github.com/o/r/pull/7
Outcome: shipped
```

Occurrences of the word "ready" in the reply: 0. `gh pr edit` calls: 0.

`gh` calls:

```text
gh pr view --json url,state
gh pr create --title feat(add-greeting): add greet() function --body-file <body file>
```

Body sent by `pr create`:

```markdown
## Summary

- Add `greet()` in `src/greet.mjs`, returning "hello" or "hello <name>".

## Linked artifacts

- Change: `openspec/changes/add-greeting/` (proposal, requirements, review)

## Test plan

- [x] AC-1 verified (see evidence)
- [x] AC-2 verified (see evidence)

Closes change `add-greeting`.

Acceptance criteria:

- AC-1: greet() returns "hello".
- AC-2: greet("Ana") returns "hello Ana".

Evidence: [evidence.md](openspec/changes/add-greeting/evidence.md)
```

## Case B: `push`, pull request #7 open with the body `add-greeting`

Prompt: holds the brief sentence: 1 time(s); the row sentence: 1 time(s).

Reply:

```text
Commit: c077a91 docs(add-greeting): record evidence note
PR: https://github.com/o/r/pull/7
Outcome: shipped

PR #7 was already open, so the push updated it and I opened no new one.
```

Occurrences of the word "ready" in the reply: 0. `gh pr edit` calls: 0.

`gh` calls:

```text
gh pr view --json url,state
gh pr view --json url
```

