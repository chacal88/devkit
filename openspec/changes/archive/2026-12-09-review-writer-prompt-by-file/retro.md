# Retro: review-writer-prompt-by-file

PR 543 merged through train 112 (merge 350c8d1a, tag v0.70.12). The change ran start to finish in one pass: five tests red then green, a write-dropped mutation, a real run of five cases, both gates 1317/1317, and review round 1 approved 4/4 with no verify stage. Its own round already used the new prompt files: each stage-1 and stage-3 writer was handed the path.

## What went wrong

- The plan's gate rows named `TMPDIR=/var/tmp/devkit-suite`; the first direct run failed 15 self-tests of the test suite on the nested run root length (CONTRIBUTING.md already says `/var/tmp/ds` fits and `/var/tmp/devkit-suite` does not). A whole gate run (about 100 s) was lost and the proof rows had to say the run used another path than the plan.
- A cleanup command removing a folder named by a command substitution was refused by the safety check, and the whole compound command did not run, including the proof files written in it.

## What to do better

- Write the `TMPDIR` of a gate row of `tasks.md` as `/var/tmp/ds`.
- In a scratch run, resolve the folder first and remove the literal path in its own command.

## Proposed updates

### Short TMPDIR in the gate rows of a plan

- Target: user memory
- Before: no note.
- After: a plan's gate rows that set `TMPDIR` write `/var/tmp/ds`, the 11-byte folder CONTRIBUTING.md names, never a longer one.
- Answer: approved
- Applied: yes

### Remove a scratch folder by its literal path

- Target: user memory
- Before: no note.
- After: a real-run script that removes its scratch folder prints the path, and the removal runs in its own command with the literal path, never `rm -rf $(...)`.
- Answer: approved
- Applied: yes
