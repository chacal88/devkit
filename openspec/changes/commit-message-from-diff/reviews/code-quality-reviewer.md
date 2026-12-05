Verdict: rejected
Commit: 8a3880bf91787b9dd44a3e50f1c9d1b3de3f5c23

## Quality review — commit-message-from-diff, origin/main...HEAD (round 1)

### Findings
- [important] plugins/core/agents/commit-and-pr.md:18 — The label check that must run "before Method step 1, with nothing staged" lives only in a Receives bullet, with no gate in Preconditions or step 1, and real run C4 broke it: the agent ran `git add src/greet.txt` first and then `git restore --staged` (proof/real-run-c4.txt, proof/real-run-session-logs.txt c4); the proof's check passes only because nothing was staged before the call, while on a caller's pre-staged or partly staged file that unstage would not give back the earlier index, against the spec scenario "No end line" (staged files as before the call); fix: state the check where the agent acts (a precondition, since Preconditions is "check without mutating", or the lead of Method step 1), regenerate both copies, pin it with a test, and re-run C4 with a file already staged, through a plan revision because H-2 fixes the text.
- [nit] plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs:704 — M7 pins neither the skill's "A commit of records only ... claims no product change" bullet nor the staged-content half (`git diff --cached`) of "Read it all first", so either can be deleted with the test green; fix: add both strings to M7's cmHolds list.
- [nit] plugins/core/agents/commit-and-pr.md:44 — The check bullet still says "Commit with `git commit -F <file>`" while the caller's-body bullet on line 42 requires `--cleanup=verbatim`; real run C3 combined them correctly, but a literal reading of line 44 would strip the body; fix: have line 44 say that a caller's body keeps `--cleanup=verbatim` in that command.
- [nit] plugins/core/agents/commit-and-pr.md:18 — Repeated or reversed label lines are not decided: a body that itself holds the end label alone on a line could be cut at its first occurrence, and an end line placed before the start line matches both the "no end line" and the "no start line" reasons; fix: say the body runs from the first start line to the last end line, or refuse a repeated label, and name one reason for the reversed order.
- [praise] openspec/changes/commit-message-from-diff/proof/real-run-c3.txt — A literal two-line signal tells a caller's body apart without guessing, and the real run proves both sides: C3 checks a byte-hostile body on `git cat-file commit HEAD` with the trailer check and confirmation still run, and C7 shows an unlabelled body-shaped paragraph left out.

### Checks run in this review
- `TMPDIR=/var/tmp node scripts/test-suite.mjs --test-name-pattern="^commit-(message-from-diff|trailer-block|attribution) " plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs`: `suite: 1 files, 41 tests, 41 pass, 0 fail`.
- `node plugins/compozy/kit/scripts/gen-agents.mjs --check`: `21 CompozyOS agents are up to date`; `cmp` of the template and the installed copy: same.
- `python3 scripts/gen-catalog.py --check`: exit 0. `python3 scripts/check.py`: `all checks passed`.
- `openspec validate commit-message-from-diff --type change --strict`: valid.
- `sha256sum` of the agent and the skill match the hashes recorded in `proof/mutations.txt`; the 14 mutation runs each fail the row's own test.
- The saved subagent logs of C3 show the heredoc with its own delimiter, `git interpret-trailers --parse --no-divider`, `git commit --cleanup=verbatim -F`, the trailer confirmation and then the push.

### Acceptance, from real output
- AC-1: C1 and C7 commits state only the `src/greet.txt` hunk and the caller's why.
- AC-2: C2 is `chore(demo): record evidence and proof log`, with no product claim. Its body phrase `before verify and review run` comes from the caller's dispatch, not the staged diff; it states no change, and the evidence notes it.
- AC-3: C3 keeps the body byte for byte; C4 to C6 return the three refusal reasons; C4's order of actions is F1.
- AC-4 and AC-5: M1 to M7 pass here; red and mutation runs are saved under `proof/`.
- AC-6: generator check and `cmp` above.

### Not exercised
The pull-request body, a call that opens a pull request, a very large staged diff or `proof/` log, and a caller's why on a records-only commit. The evidence states these limits (the large case is named as a log too large to read).

### Summary
- 4 findings (0 blocking, 1 important, 3 nit) + 1 praise; open: F1, F2, F3, F4; fixed: none; refuted: none
