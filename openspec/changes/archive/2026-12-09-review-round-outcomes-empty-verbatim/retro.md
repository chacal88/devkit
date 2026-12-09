# Retro: review-round-outcomes-empty-verbatim

PR 526 merged through train 110 (merge 2bd4ce7f, tag v0.70.10). Round 1 of the review rejected on one important finding (the guard tested `rest === ''`, so a whitespace-only remainder still printed the empty verbatim block); the fix widened it to `rest.trim() === ''`, round 2 approved 4/4.

## What went wrong

- The first guard compared the remainder with the empty string; the real remainders of a writer prompt carry newlines. A whole review round and a plan revision (new digest, re-approval) went to a case one test line would have caught.
- A gate row joined two commands with `&&`; the coordinator asked for one row per command, which moved the plan digest after approval.
- The tdd-implementer's red run of one file with `--test-name-pattern` printed no `selected` line, so `proof/red.txt` had to be built from the command, the result lines, the `suite:` line and the exit line by hand.

## What to do better

- Write the first test list of an "is empty" guard with the whitespace variants (blank line, spaces then newline) next to the empty string.
- Write every gate row of `tasks.md` as one command.

## Proposed updates

### Test an emptiness guard with its whitespace variants

- Target: user memory
- Before: no note.
- After: a guard that drops a block when a text is empty is tested with `''`, a newline-only and a spaces-then-newline value, and is written with `.trim()` from the start.
- Answer: approved
- Applied: yes

### One command per gate row in tasks.md

- Target: `docs/openspec-flow.md`
- Before: the evidence rows say one row per gate part.
- After: add that a gate row of `tasks.md` holds one command, never two joined by `&&`, so a row's evidence is one result.
- Answer: rejected: already landed in docs/conventions.md through the retro of refused-commit-auto-merge-budget (train 109)
