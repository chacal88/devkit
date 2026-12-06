# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the commit agent refuses a repeated or reversed body label and keeps timing remarks out of its messages

- **devkit-core**: the `commit-and-pr` agent checks a caller's body in a stated order. A label line
  that appears twice is refused with `refused — commit body: repeated label`. An end line before the
  start line is refused with `no start line`. Then come `no end line` and `empty`. Step 3 names each
  commit command in a sentence of its own: `git commit --cleanup=verbatim -F <file>` for a message
  that holds a caller's body, `git commit -F <file>` for every other message. A remark of the caller's
  prompt about the call's timing, such as that review comes next, is never stated in a title or a body
  the agent writes, while a caller's body is still kept byte for byte. The `commit-message-guidelines`
  skill says the same of any message written from the staged diff.
- **devkit-compozy**: the generated `commit-and-pr` seat carries the agent's new text.
- Repository: tests in `change-loop-remote-state-locate.test.mjs` pin the new rules and five clauses
  of the agent and the skill that had no test.
