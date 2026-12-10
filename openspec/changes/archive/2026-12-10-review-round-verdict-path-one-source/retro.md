# Retro: review-round-verdict-path-one-source

PR 563 merged through train 117 (tag v0.70.16). The change ran in one pass on the approved plan: three tests red at the base (14 others green), the code in two files (6 lines added and 1 deleted in the workflow's rules section, 2 added and 5 deleted in the script), the whole test file green (159), two mutations each red on exactly the tests the plan named, a real run of base and branch side by side (prompts and `check-file` inputs identical with and without `verdictDir`), the `--own-files` gate green (11 files, 1021 tests) and review round 1 approved 2/2 with no verification stage. The round ran on the worktree's own `review-round.mjs`.

## What went wrong

- The retro of the sibling change `review-round-inputs-notes` was written by hand without reading the `retro` skill: its proposal heading named the file without backticks, so the archive PR's `devkit-reviews` check was red (`files no approved proposal names: ...`) until the heading was fixed on a second push. The skill's line on headings (an exact backticked repo-relative path on the heading line) states the rule.
- Both reviewers left a nit: the new tests match the exact three-line form of `verdictFileOf`, so a harmless reformat breaks them (the assert message says so), and the AC-1 "no copy" check is a regex on the source text that a renamed copy would slip past (the AC-3 behavioural mutation covers it).

## What to do better

- Load the `retro` skill before writing a `retro.md`, whoever writes it, and check the draft against `readRetro` in `deliver-check.mjs` before the archive PR is opened.

## Proposed updates

### user memory (memory)

- Before: nothing says to read the `retro` skill before a hand-written `retro.md`.
- After: a feedback note: before writing a `retro.md`, load the `retro` skill and run the draft through `readRetro` in `plugins/openspec/hooks/deliver-check.mjs`: a proposal heading names each target file as an exact backticked path, or the archive PR's `devkit-reviews` check is red.
- Answer: approved
- Applied: yes
