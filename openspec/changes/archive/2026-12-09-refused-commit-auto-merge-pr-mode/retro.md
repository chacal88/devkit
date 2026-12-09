<!-- devkit-stage retro result=passed attempt=1 commit=350c8d1a363d415f69b1dcf9b1b00d5a905d8426 -->
## Retro: refused-commit-auto-merge-pr-mode

1. Went wrong: the base merge after the sibling changes landed conflicted in both test files (each sibling
   appended tests at the same end-of-file point) and in `train.md`; the plan digest moved once more because
   the spec delta had to be recopied on the requirement as the base then held it. The pr-verifier brief named
   two proof files that did not exist (`observed-nextstep.txt`, a `--direct` `gate-2.txt`) and a sibling
   evidence path that was not there, so the agent had to adapt the evidence rows.
2. Better next time: brief the pr-verifier from `ls proof/` and find a sibling's archived evidence by glob;
   keep the two-sided test resolution (both blocks kept) mechanical.
3. Remember: the post-merge narrowing of `two-prs` scans git a second time (reviewer nit); a follow-up
   line carries it.

| # | Learning | kind | action | scope |
|---|---|---|---|---|
| 1 | The post-merge narrowing re-runs the refused-commit git scan; one scan can feed both | tech-debt | followup | project |
| 2 | A pr-verifier brief lists only existing proof files and finds a sibling's evidence by glob | process-friction | memory-only | user |

## Proposed updates

### `openspec/roadmaps/train.md` (roadmap)
One line under a new section `## Round 101: follow-ups of refused-commit-auto-merge-pr-mode` at the end of the file: `refused-commit-auto-merge-one-scan`, after this change.
- Answer: approved
- Applied: yes

### Brief notes (coordinator's memory)
The pr-verifier brief lists only the proof files that exist and finds a sibling change's evidence.md by glob; no repository file changes.
- Answer: approved
- Scope: user memory, no repository file
- Applied: yes
