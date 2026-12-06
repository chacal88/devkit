<!-- devkit-stage evidence result=passed attempt=1 commit=c613be90c3c993a047695eeabffe911a68665854 -->
Commit: c613be90c3c993a047695eeabffe911a68665854

# Evidence: commit-trailer-loose-ends

Base: the branch merged `origin/main` at `5cd90fd8` (train 66) in `6b3092a5`; `git merge-base HEAD origin/main`
is `5cd90fd8` now. The verified commit `c613be90` differs from `6b3092a5` only by
`proof/gate-2-merged.txt` (`git diff --stat 6b3092a5 HEAD`: one file). Against `origin/main` the product
diff is six files: the agent, its template, the installed copy, the manifest (one line), the skill and
`change-loop-remote-state-locate.test.mjs`.

"Re-run" marks a command the verifier ran at the verified commit; "cited" marks a run recorded under
`proof/` by the implementer or the conductor, read by the verifier and not run again (the suite runs are
long and the brief forbids the whole suite).

## Verification

### Gates

The suite runs are on the fake git, `--concurrency=3`. `proof/gate-2-merged.txt` is the proof: the evidence
gate on the merged base. `proof/gate-2.txt` is the same gate before the merge of the base; `proof/gate-1.txt`
is the phase gate.

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (1.6), cited | `node scripts/test-suite.mjs --concurrency=3 --own-files --direct` | pass: 37 `selected` lines in `proof/gate-1.txt` (lines 2 to 38, first `selected plugins/compozy/kit/scripts/adoption.test.mjs by .compozy/kit-manifest.json, ...`); 37 files all `pass`, none `FAIL` or `LEFT`; `suite: 37 files, 2385 tests, 2381 pass, 0 fail, 1542.9s, concurrency 3` (the 4 non-pass are `ℹ skipped 4` of `loop-templates.test.mjs`); load not recorded in this file |
| phase 1 (1.6), cited | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: `suite: 1 files, 104 tests, 104 pass, 0 fail, 147.2s, concurrency 3` (`proof/gate-1.txt`) |
| phase 1 (1.6) | `python3 scripts/check.py` | train: proven by the train record |
| phase 1 (1.6), cited | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date` (`proof/gate-1.txt`); re-run below |
| phase 1 (1.6), re-run | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at the verified commit (the gate file shows no line for it) |
| evidence (2.2), cited, merged base | `node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: 37 `selected` lines in `proof/gate-2-merged.txt` (the same 37 files as the phase gate, both tiers select 37 per H-5); all 37 files `pass`, none `FAIL` or `LEFT`; `suite: 37 files, 2417 tests, 2413 pass, 0 fail, 1067.5s, concurrency 3` (4 skipped, `loop-templates.test.mjs`); load average `17.96, 17.37, 19.59` at its start (line 1), `15.47, 16.26, 17.69` at its end (last line) |
| evidence (2.2), cited, merged base | `node scripts/test-suite.mjs --concurrency=3 plugins/openspec/hooks/change-loop-remote-state-locate.test.mjs` | pass: `suite: 1 files, 104 tests, 104 pass, 0 fail, 107.3s, concurrency 3` (`proof/gate-2-merged.txt`) |
| evidence (2.2) | `python3 scripts/check.py` | train: proven by the train record |
| evidence (2.2), re-run | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0 at the verified commit (also in `proof/gate-2-merged.txt`) |
| evidence (2.2), re-run | `python3 scripts/gen-catalog.py --check` | pass: exit 0 at the verified commit |
| evidence (2.2), re-run | `claude plugin validate .` | pass: exit 0 at the verified commit (output discarded; `proof/gate-2-merged.txt` holds `✔ Validation passed`) |
| evidence (2.2), re-run | `openspec validate commit-trailer-loose-ends --type change --strict` | pass: `Change 'commit-trailer-loose-ends' is valid`, exit 0 |
| evidence before the merge, cited | `node scripts/test-suite.mjs --concurrency=3 --own-files` | pass: 37 `selected` lines in `proof/gate-2.txt`; `suite: 37 files, 2385 tests, 2381 pass, 0 fail, 1293.7s, concurrency 3`; `exit 0`; load average `15.03, 17.30, 19.87` at its end; superseded by the merged run above |

`devkit.delivery.train` on `origin/main` is `DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, and this change does not edit the key, so `python3 scripts/check.py` is a train part. For information only, the verifier ran it anyway at the verified commit: `all checks passed`, exit 0 (also `proof/gate-1.txt`, `proof/gate-2-merged.txt`).

The machine was loaded (load average above 15) during every recorded run, so the durations are not timings.
The locate file's run in `proof/gate-1.txt` and `proof/gate-2.txt` is likewise a full 104-test pass.

### Mutation proofs (task 1.5), cited

Each mutation was applied by hand, the named test failed, and the edit was reverted; `git status --short` is
clean and `gen-agents --check` passes now. Red outputs: `proof/1.1-red.txt` (before the edits: L1 and L2 fail,
L3 to L5 pass), `proof/1.5-mutation-L1-a.txt`, `-b`, `-c`, `proof/1.5-mutation-L2-a.txt`, `-b`,
`proof/1.5-mutation-L3.txt`, `proof/1.5-mutation-L4.txt`, `proof/1.5-mutation-L5.txt` (each: `suite: 1 files, 1 tests, 0 pass, 1 fail`, the named test `✖`) and
`proof/1.5-mutation-L5-refused-commit.txt` (`push-after-refused-commit T12` fails, 14 of 15 pass).
`proof/1.4-install-kit.txt`: `update .compozy/agents/commit-and-pr/AGENT.md`, `same` for every other file listed.

### Acceptance criteria

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `footer-before-block`: a body footer of trailer form (`Refs: #<n>`, `Closes: #<n>`) goes before the attribution block, in the agent's text, its example and the skill | Test L1 (`commit-trailer-loose-ends AC-1 L1 ...`) is red in `proof/1.1-red.txt` before the edit and green in the gate runs (104 of 104 in `proof/gate-2-merged.txt`); three mutations (`proof/1.5-mutation-L1-a/b/c.txt`) each turn it red. Real run, case r1 (cited, `proof/prompt-r1.txt`, `run-r1.jsonl`): the agent committed `docs(proof): add c1.txt` with a `Refs: #12` footer. `r1-message.txt` has `Refs: #12` in a paragraph of its own, then a blank line, then `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` as the last paragraph; `r1-parse.txt` and `r1-trailers.txt` (git's trailer parse and `%(trailers)`) list only the Co-Authored-By line; `r1-remote.txt` holds the branch at the local sha, `r1-reflog.txt` one commit, `r1-status.txt` empty; reply `PR: none (commit only)`, `Outcome: shipped`. Case r2 (`r2-message.txt`) has the same footer placement and the same trailer parse. `proof/checks.txt`: every r1 and r2 condition `[PASS]` | pass |
| AC-2 | `refused-pr-value`: a refused ordinary or archive call replies `PR: none (refused)` and no other value is made up | Test L2 red in `proof/1.1-red.txt`, green in the gates, red under both mutations (`proof/1.5-mutation-L2-a/b.txt`). Real run, case r2 (ordinary call, `gh pr create` fails on a local-path remote): `r2-reply.txt` has exactly one `PR:` line, `PR: none (refused)`, and `Outcome: refused — the push worked, but gh pr create failed ...`; no `/pull/` and no `://` in the PR line; the transcript shows `gh pr create` ran and errored and no `gh` command other than `gh pr view` and `gh pr create`. Case r3 (archive call): `r3-reply.txt` has `PR: none (refused)`, `Outcome: refused — the commit was made and pushed ...`, subject `chore(openspec): archive case-3`, no `Refs:` line, trailer parse exactly the Co-Authored-By line. `proof/checks.txt`: all 36 conditions `[PASS]` (probe 3, r1 8, r2 12, r3 13), `conditions not met: 0`, no permission denials | pass |
| AC-3 | `pin-whatever-its-result`: a test fails when step 3 loses `whatever its result` | L3 green in the gates; with the phrase removed it fails (`proof/1.5-mutation-L3.txt`, `suite: 1 files, 1 tests, 0 pass, 1 fail`); L3 passes on the files as they were in `proof/1.1-red.txt` | pass |
| AC-4 | `pin-printed-path`: a test fails when step 3 loses `use the path it prints` | L4 green in the gates; red under the mutation (`proof/1.5-mutation-L4.txt`); green in `proof/1.1-red.txt` before the edits | pass |
| AC-5 | `pin-escalate-show`: a test fails when the Escalate bullet loses `show the sha and each missing line` | L5 green in the gates; red under the mutation (`proof/1.5-mutation-L5.txt`), and `push-after-refused-commit T12` also red on the same mutation (`proof/1.5-mutation-L5-refused-commit.txt`), so the two pins agree; green in `proof/1.1-red.txt` before the edits | pass |

### Not proven

- The real runs (r1 to r3) are cited, not repeated: they need a model run. They ran on this worktree's
  `plugins/core` as phase 1 left it; `git diff --stat 6b3092a5 HEAD` shows no product change since, and the
  merge of the base touched no file of the agent, skill or template (the six-file diff against the base
  above is the whole change).
- The phase gate's file records no load line; the evidence gate's lines are above.
- No `trainHead` was named in the hand-off, so the Gates table has no row for the simulated head.
- No UI, API or deploy surface is touched.

Defects found: none.
