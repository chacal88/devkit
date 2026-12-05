# Review: train-failure-record, round 1

Path: agents · range `dbc861cfe0a4815949fd3c5b9d3a77c6d7c2f853..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | rejected | 2 | 2 | 4 | 0 | ad5c29d |
| test-coverage-reviewer | rejected | 0 | 5 | 5 | 0 | ad5c29d |

Consensus: FAIL (round 1/2)

## Open findings
- code-quality-reviewer — [blocking] plugins/openspec/hooks/train-loop.mjs:164 — A report can crash the run: tapName is unbounded, so a failing test file path of about 230+ characters makes copyTaps (line 181) throw ENAMETOOLONG (any read or write error there throws too), against "A report there SHALL never change the run's result"; reproduced with a 248-character path: depart throws and no train is made, and depart --update throws after the merge commit, leaving the record at result=passed with the suite red, the next update answers "current" without running it, next says push-train and only devkit-reviews then refuses it as not current; fix: bound the TAP name (truncate plus a short hash of the path), catch per-file copy errors and name the file as not kept, and test both depart and update.
- code-quality-reviewer — [blocking] plugins/openspec/hooks/train-loop.mjs:246 — The new run section of a red update (line 723) puts the output tail in a fence that fenceFor sizes only against unindented backticks, while the parser reads indented fences: a tail with one indented ``` line (reproduced end to end) leaves the committed record "a fenced block ... never closes", the next depart --update refuses it and the train is stuck, whereas before this change an update wrote no output into the record; fix: size the tail fence as namedWithin does (strip leading blanks before fenceFor) and add an update test with an indented fence in the output (a pair of such lines also truncates the parsed failure, which the same fix closes).
- code-quality-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:164 — Two failing files whose paths flatten alike (a.b.test.mjs and a/b.test.mjs, or two names differing only in non-ASCII characters) get one TAP name: reproduced, the second copy overwrites the first, the record lists the same file twice and one TAP is silently lost, against "SHALL keep each failing file's TAP"; fix: add a suffix when a name is already taken in this copy (or a short path hash) and test it, in the same change as F1.
- code-quality-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:238 — The "TAP files not kept" list (and "Reports not read", line 240) names every item with no bound and outside the 40000-character budget: renderDetails on a report of 1500 failing files gives an 84775-character section (one 80371-character line), past the 65536 limit of the pull request body that is the record, so open-train-pr would fail, while release.md says the bounds keep the record a valid body; fix: cap the names listed and count the rest, which needs the D-5/D-9 text and spec revised with it.
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:272 (writeTrainRecord tail fence) via :723 — [7] new red-update section with an output tail holding an odd number of indented ``` lines - failure: the tail 'actual:\n ```\nsuite: 1 fail' writes a record parseTrainRecord rejects ('a fenced block ... never closes', reproduced), so the next depart --update after the base is fixed stops on an unreadable record; at the fork point a red update wrote no tail of its own (the departure's leaver tails carry the same flaw as inherited debt), and no test feeds an indented fence in a tail - write in: plugins/openspec/hooks/delivery-train-after.test.mjs (realGit, openTrain + updateWith with a suite printing one indented fence, assert recordOn parses and a second update runs), or a writeTrainRecord/parseTrainRecord round trip beside 'D-6 the details parse away' in delivery-train-archives.test.mjs
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:723 — [6] red depart --update with a suite that writes no report - failure: if the run section were added only when r.report is set, the rewritten record would hold no '## Failure of run <k>' section and lose the output tail (spec 'A red update records its failing tests', design D-8) and no test goes red: every AC-5/D-9 update uses a reporting suite, and the P9 test (delivery-train-after.test.mjs:60-77) asserts the exit, reply, error text, recorded result and that '## Runs' exists, never the new section - write in: delivery-train-after.test.mjs, extend that P9 test to assert the section starts with the heading and the fenced 'base-broke-it' tail and that no openspec/trains/1/ folder is committed
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:726 — [5] forced add of the TAP folder in updateTrain - failure: with a project .gitignore of '*.tap', dropping '-f' here leaves the run-<k>__*.tap file out of the record commit while the record names it, and no test goes red: IGNORES_TAPS is used only by the departure test (delivery-train-depart.test.mjs AC-1 AC-2); openTrain in delivery-train-after.test.mjs has no ignore rule - write in: delivery-train-after.test.mjs, give one AC-5 openTrain project a '.gitignore' of '*.tap' and keep the lastCommit assertion
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:269 — [5] D-9 budget over kept run sections - failure: removing the runFailures strings from the spent characters lets a second red update name tests past 40000 characters of failing-test text per record (the pull request body bound) and no test goes red: 'D-9 bound' (delivery-train-after.test.mjs:177) fills the budget from the leaver's kept text only, with no earlier run section; D-6 and D-8 green rewrite run sections far below the bound - write in: delivery-train-after.test.mjs, or a writeTrainRecord case in delivery-train-archives.test.mjs with a kept runFailures string holding a 40000-character entry and a new red owner that must name none
- test-coverage-reviewer — [important] plugins/openspec/hooks/train-loop.mjs:164-186 (tapName, copyTaps) — [5] long test file path in a readable report - failure: a taps[].file of about 270 characters makes copyTaps throw ENAMETOOLONG (reproduced), which neither departTrain nor updateTrain catches, so the departure aborts although the spec says a report never changes the run's result; no test goes red (devkit's own paths are far shorter; a consumer's own report writer can send one) - write in: delivery-train-archives.test.mjs beside the D-5 D-9 copyTaps cases, plus one departure case in delivery-train-depart.test.mjs with reportingSuite taps

## Refuted by verification
None.

## Notes
- Agents path: this turn did not begin with the owner's own message.
- The 27 verifiers and the 2 writers got pointer prompts: each was told its whole prompt is the text of a file holding the script's job prompt, read unchanged, instead of the prompt being pasted into the Agent call.
- Stage 1 ran a command the machine rules forbid or did not name: the code quality reviewer ran one bare node --test on a scratch file, and the coverage reviewer ran one plain node probe. Several verifiers wrote scratch files and mutated copies outside the worktree; the worktree stayed clean.

## Next
Fix the open findings, then run review-change again (round 2).

# Review: train-failure-record, round 2

Path: agents · range `dbc861cfe0a4815949fd3c5b9d3a77c6d7c2f853..HEAD` · structural: PASS

| Reviewer | Verdict | Blocking open | Important open | Verified | Refuted | Commit |
|---|---|---|---|---|---|---|
| code-quality-reviewer | approved | 0 | 0 | 0 | 0 | 29fdc4f |
| test-coverage-reviewer | approved | 0 | 0 | 0 | 0 | 29fdc4f |

Consensus: PASS (round 2/2)

## Open findings
None.

## Refuted by verification
None.

## Notes
- Agents path: this turn did not begin with the owner's own message.
- The reviewers and the writers got pointer prompts: each was told its whole prompt is the text of a file holding the script's job prompt, read unchanged. No finding needed verification.
- The code quality reviewer reproduced two nits with throwaway scripts in the scratch folder, run with plain node; neither is a test run.

## Next
Ready to ship.
