<!-- devkit-stage retro result=passed attempt=1 commit=8b5b5ec13c28010ce0b42de2d573358cfac6abeb -->
## Retro: guard-other-modes-crash

1. Went wrong: the change replaced the guard's readers of shell destinations and of `gh pr merge` with exacter ones, and review round 1 failed on 1 blocking and 5 important findings that were all one class: a rare spelling (an escaped character, a backslash and a new line inside quotes, an escaped backslash at a line end, a `#` inside a backtick or `${ }`, `then` or `{` before `GH_REPO=`, an unclosed group opener) that the new reader judged less than `origin/main` did. The plan had stated "never judge less than the base" as a hope, not as a probe. The same class came back twice more: the implementer of the first fix found that the destination words cut at a `|` or `&` hid a second command (`cp a b & cp c src/d.js`), and the gate found a modified requirement over 500 characters once applied. That cost three plan revisions (attempts 4 to 6) and two more suite slots.
2. Better next time: a change that makes a guard's reader exacter runs a differential probe before the first review round: one corpus of spellings through the base's function and the head's, every word or merge the head no longer judges listed in `proof/` and either named by an acceptance criterion or read as the base read. The review then starts from a proven floor, and the plan's "never judge less" is a checked list. Also run `plugins/openspec/hooks/specs-strict.test.mjs` as soon as a delta modifies a canonical requirement.
3. Remember: for a guard reader, "judges the same or more than the base" is proven by a differential probe, not by tests of the new cases.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | A narrowing reader is probed against the base on a corpus of spellings before the first review, so the lost judgments are found by the author | bug-class | rule | project |
| 2 | A delta that modifies a canonical requirement is checked by `specs-strict.test.mjs` before the plan approval, so the 500-character cap is not found by the evidence gate | process-friction | doc-update | project |
| 3 | A verification agent briefed with a shell command can redirect into a path of the worktree (one emptied a worktree's `.git` file); a stage-3 writer can refuse a path of another worktree | tooling | memory-only | user |
| 4 | Nits kept for the retro, no edit in the change: the ADR `Accepted by:` line names no commit or attempt, the ADR consequence for a project that did not adopt devkit is wider than its decision 7, the archive exemption takes any archived id, the P13 timing margin is about 2 s on a loaded machine, the `--help` half of the unsure branch of `prMergeCall` has no test, and the redirection capture's miss of `>|file` and `&>file` is kept as the base read it | process-friction | followup | project |

## Roadmap lines ticked

- `guard-other-modes-crash` (`openspec/roadmaps/train.md`): the `edit` and `agent` modes of `guard.mjs` exit 2 on an uncaught crash in an adopted project and 1 outside one, `ask` stays open (AC-8, AC-9, AC-10), recorded by the ADR `docs/adr/guard-edit-agent-crash-fails-closed.md` (AC-11).
- `guard-shell-var-target-sibling-change` (`openspec/roadmaps/coordinator.md`): a destination followed by `2>/dev/null`, `2>&1`, `| cat`, `&` or a comment is no longer a path of its own, and every command after a `|` or `&` is read on its own (AC-1); the sibling refusal names the path it judged (AC-2).
- `guard-archive-branch-sibling-change` (`openspec/roadmaps/coordinator.md`): a checkout on its own `chore/archive-<id>` branch with `<id>` in its archive is not held by a sibling's change, read from git and not from `DEVKIT_BRANCH` (AC-3).
- `merge-guard-reader-edges` (`openspec/roadmaps/coordinator.md`): `gh pr -R o/r merge` and `GH_REPO=` are judged against `o/r` (AC-4), `--help`, an echo and a comment hold no merge (AC-5), the remote forms `host:owner/name` and a trailing slash are read (AC-6), and one 6 s bound is shared by every `gh pr view` of a command (AC-7); a command the reader cannot read exactly is judged whole.

## Proposed updates

### `CONTRIBUTING.md` (bug-class)
A change that makes a guard reader exacter proves it judges no less than the base with a differential probe before its first review round.
- before: A criterion that needs the owner's own typed turn is proven only by a session the owner typed in; a stand-in answer is recorded as not proven, with its roadmap line.
+ after: A criterion that needs the owner's own typed turn is proven only by a session the owner typed in; a stand-in answer is recorded as not proven, with its roadmap line. A change that replaces a reader of the guard (the destinations of a shell write, the words of a `gh pr merge`) with one that reads more exactly runs, before its first review round, one corpus of command spellings (escapes, quotes, substitutions, pipes, `&`, reserved words, comments) through the base's function and the head's, and puts every judgment the head loses in `proof/`, each either named by an acceptance criterion or read as the base read it: guard-other-modes-crash lost eight spellings that review round 1 found one class at a time.
- Answer: approved
  (Answer delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes
### `CONTRIBUTING.md` (process-friction)
A delta that modifies a canonical requirement is run through `specs-strict.test.mjs` before the plan approval.
- before: A criterion that needs the owner's own typed turn is proven only by a session the owner typed in; a stand-in answer is recorded as not proven, with its roadmap line.
+ after: A criterion that needs the owner's own typed turn is proven only by a session the owner typed in; a stand-in answer is recorded as not proven, with its roadmap line. A plan whose delta modifies a canonical requirement runs `node scripts/test-suite.mjs plugins/openspec/hooks/specs-strict.test.mjs` before the plan approval: the applied requirement may not pass 500 characters, and the evidence gate found one that did only after the code was done.
- Answer: approved
  (Answer delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change")
- Applied: yes
  (Applied in `CONTRIBUTING.md` as: "runs the test file `plugins/openspec/hooks/specs-strict.test.mjs` through the suite runner before the plan approval"; it differs from the text proposed above because the literal command `node scripts/test-suite.mjs` in the sentence broke the test `suite-speed AC-8`, which reads the paragraph after the first such command of `CONTRIBUTING.md`.)
### user memory (memory-only)
A verification or writer agent is briefed with no command that redirects into a path of a worktree, and a stage-3 writer that refuses a path of another worktree is replaced by a new writer with the same prompt line, never fed a copied verdict.
- Remember: briefs for verifiers carry "write no file in the worktree"; a refused writer is re-dispatched, not copied.
- Answer: approved
  (Answer delegated to the coordinator in openspec/standing-answers.md:7: "the coordinator answers every retro proposal of a coordinated change" ; applied by the coordinator, who wrote the memory)
- Applied: yes
