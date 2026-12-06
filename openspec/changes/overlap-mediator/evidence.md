<!-- devkit-stage evidence result=passed attempt=1 commit=b995a0d6bd5ca78e493f8a3b1009ba802a34d618 -->
Commit: b995a0d6bd5ca78e493f8a3b1009ba802a34d618

# Evidence: overlap-mediator

Base: `01fa4403` merged `origin/main` into the branch after the implementation; `b995a0d6` (HEAD) adds only
`proof/gate-own-files.txt` and a `tasks.md` tick on top of it. The evidence gate below ran on that merged tree.
Every suite run here is on the fake git. The verifier ran no test-suite run: the machine was under a suite
rule, so the suite results below are the conductor's runs, copied from the files named in each row.

## Verification

### Gates

| Gate | Command | Result |
| --- | --- | --- |
| phase 1 (1.3) | `node scripts/test-suite.mjs --own-files --direct` | pass: tier direct, `suite: 12 files, 907 tests, 907 pass, 0 fail, 218.9s`, after one fix in `test-suite.test.mjs`; run by the conductor on the phase 1 tree, not on the final one; the run's `selected` lines were not saved under `proof/` |
| phase 1 (1.3) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (2.9) | `node scripts/test-suite.mjs --own-files` | pass: 71 `selected` lines in `proof/gate-own-files.txt` (counted: 71); the map selected the files through `plugins/openspec/hooks/roadmap-loop.mjs`, `plugins/openspec/hooks/run-file.mjs`, the docs and the agent file; `suite: 71 files, 4862 tests, 4862 pass, 0 fail, 1208.6s, concurrency 3`; run on the final merged tree (after `01fa4403`) |
| evidence gate (2.9) | `python3 scripts/check.py` | train: proven by the train record |
| evidence gate (2.9) | `python3 scripts/gen-catalog.py --check` | pass: exit 0, run again by the verifier at `b995a0d6` |
| evidence gate (2.9) | `node plugins/compozy/kit/scripts/gen-agents.mjs --check` | pass: `21 CompozyOS agents are up to date`, exit 0, run again by the verifier at `b995a0d6` |
| evidence gate (2.9) | `claude plugin validate .` | pass: validation passed with warnings, exit 0; run by the conductor, not repeated by the verifier |

The `train:` rows follow the rule for a part of the project's `delivery.train` command
(`DEVKIT_SUITE_GIT=real node scripts/test-suite.mjs && python3 scripts/check.py`, read from
`origin/main:openspec/config.yaml`; this change does not edit that key). The observed runs of
`python3 scripts/check.py` are named here too: `all checks passed`, exit 0, by the conductor and again by
the verifier at `b995a0d6` and once more after this file was written (see the end of the file).
`openspec validate overlap-mediator --type change --strict` run by the verifier: `Change 'overlap-mediator'
is valid`, exit 0.

### Acceptance criteria

Tests are in `plugins/openspec/hooks/roadmap-overlaps.test.mjs` (a test is named by its title after
`overlap `); they pass in the evidence gate (the file is among the 71 selected, `4862 pass, 0 fail`). The
real runs a to e are under `openspec/changes/overlap-mediator/proof/`.

| AC | Criterion | What was done and observed, and where the proof is | Result |
| --- | --- | --- | --- |
| AC-1 | `two-overlap-one-mediator`: two changes naming the same function, requirement, test file or message key get exactly one mediator for the group | Tests: `overlap AC-1 groups: two ids sharing a function are one group, with the shared entry`; `overlap AC-1 groups: a chain a-b-c is one group of three, and a requirement counts as an entry`; `overlap AC-1 overlaps: a and b sharing a function give one group to mediate, and once a recorded it b is told it is mapped`; the hand-off lock `overlap AC-1 lock: a tick's session holding a's claim hands the mediator with a's brief, allowed as mediator, and marks nothing under way`. Real runs: (a) `proof/a-overlaps.md`, scratch queue a, b, c with a and b sharing `plugins/x/f.mjs#go`: `overlaps --change a` gave one group `a+b`, `mediate: true`, `why: new`; (e) `proof/e-tick.md`, one real tick session: call 12 `overlaps --change alpha` gave one group `alpha+bravo`, call 14 handed `devkit-openspec:overlap-mediator` once, in the background, model haiku; the hooks' log has one `agent` line for it, `allow`, `mediator`. See the notes for (e) | pass |
| AC-2 | `no-overlap-no-mediator`: no shared entry, no mediator; a third change in another group gets its own group's mediator only | Tests: `overlap AC-2 groups: no shared entry gives no group, and a shared path alone is not an entry`; `overlap AC-2 groups: a test file shared by a and b and a key shared by c and d give two groups, sorted by key`; `overlap AC-2 overlaps: no overlap gives no group, and a change in another group is told only its own`; `overlap AC-2 overlaps: a change not in the queue is in no group, and a change with no tasks.md is in none`; `overlap AC-2 lock: the bare overlap-mediator type is allowed the same way`. Real run (a): `overlaps --change c` (edits only `docs/c.md`) gave no group (`proof/a-overlaps.md`); in (e) charlie got none and the session handed one mediator only, for `alpha+bravo` | pass |
| AC-3 | `mediator-read-only`: no write or edit tool, `model: haiku`, edits no file; output is the map, the order, the shared-helper owner and what moved, as text | Tests: `overlap AC-3 agent: the mediator is a haiku agent whose tools are Read, Glob and Grep and nothing that writes, runs or dispatches` (asserts `name`, `model: haiku`, `tools` exactly `Read, Glob, Grep`, none of `Write`, `Edit`, `MultiEdit`, `NotebookEdit`, `Bash`, `Agent`); `overlap AC-3 agent: the body names the four output headings, the outcome lines and what it never does`; the lock tests `overlap AC-3 lock:` for `other-change`, `no-claim`, `conducted`, `no-brief` and `not-a-role`. Mutation check reported by the implementer, not repeated by the verifier: adding `Write` to the agent's tools makes the AC-3 agent test fail. Real runs: (b) `proof/b-agent.md`, `claude -p --agent devkit-openspec:overlap-mediator --model haiku`: init event model `claude-haiku-4-5-20251001`, tools `Read`, `Glob`, `Grep`; 11 tool calls, only Read and Glob; the reply starts with `## Overlap map`, has the four sections in order and ends `Outcome: mediated`. (c) `proof/c-moved.md`: second run, same tool names, `## What moved` named the new entry `plugins/x/f.mjs#stop`. (e) the mediator used 15 calls, only Read and Glob. No Write, Edit or Bash call in any run | pass |
| AC-4 | `map-in-run-file`: the conducting session records the map in the run file through the run's command, one entry per group; a sibling's plan change updates it and a sibling's merge removes it | Tests: `overlap AC-4 overlap-record: the entry holds the members, the current fingerprints, the map without its outcome line and the time`; `overlap AC-4 overlap-record: each refusal exits 3 naming its cause and leaves the run file as it was`; `overlap AC-4 overlap-record: a file of exactly 4000 characters is taken`; `overlap AC-4 run file:` (`emptyRun` carries `overlaps`, `readRun` keeps a whole entry and drops a broken one, one case each); `overlap AC-4 fingerprint:`; update on a plan change: `overlap AC-4 overlaps: a member whose plan gained a shared function is moved, with the recorded map as prior` and `overlap AC-4 overlaps: a three-member group that loses a member gets a new key, moved and the old map as prior, and the old key is removed`; removal: `overlap AC-4 overlaps: a member whose hold is archived leaves, and the two-member entry is deleted and listed`, `overlap AC-4 overlaps: a member whose hold is skipped leaves, and one whose hold is github stays`, `overlap AC-4 overlaps: a member whose pull request merged, at its retro, leaves; a member still before its close stays`, `overlap AC-4 memberLeft:` (two tests), `overlap AC-4 overlaps: the command writes nothing when no entry is stale`. Mutation check reported by the implementer, not repeated by the verifier: forcing `part: null` in `overlapState` makes the merged-PR test fail. Real runs: (b) `overlap-record` exited 0 and the run file's `overlaps` holds key `a+b` with the map that starts `## Overlap map`; (c) after b's tasks gained `plugins/x/f.mjs#stop`, `overlaps --change a` gave `why: moved`, `moved: ["b"]` and `prior` equal to the recorded map; (e) call 16 `overlap-record --change alpha --group alpha+bravo --file ...` printed `"recorded":true` and the run file holds the entry (members, fingerprints, map, time); (d) the failure path: the reply of a run on a cut-short group JSON was `Outcome: failure`, `overlap-record` exited 3 (`the last line of the file must be exactly Outcome: mediated`) and the run file was byte-equal (1554 bytes, same sha256 before and after), `roadmapSubagentStopDecision` allowed the agent's stop as `no-stage-file` (`proof/d-failure.md`; the same stop is pinned by `overlap AC-1 lock: the mediator's stop with a's brief and no stage file is allowed, so a failed mediator blocks nothing`). The merge-removal in a real run is not proven here: only the tests prove it | pass |
| AC-5 | `shared-edit-set-helper`: `siblings` and the mediator input read the edit sets through one helper; no second copy | Tests: `overlap AC-5 one reader: roadmap-loop.mjs reads a change's tasks.md in planOf only`; `overlap AC-5 one reader: siblingsCmd takes its sets from planOf and editSetsOf`; `overlap AC-5 one reader: overlapsCmd and overlapRecordCmd take their sets from planOf and editSetsOf`; the reader's guards, one test each (`overlap AC-5 reader:` 19 tests, `overlap AC-5 planOf:` one) and the siblings output through it (`overlap AC-6 siblings:` four tests: requirement only, message key only, function with count, recorded map changes nothing). Gates 1.3 and 2.9 above | pass |
| AC-6 | `approval-untouched`: no code path records a plan approval or a retro answer from the mediator's proposal; a test names the guard | Tests: `overlap AC-6 guard: a subagent of the mediator type may not write a plan approval or a request answer` (runs `node guard.mjs edit` for `openspec/changes/a/approval.md` and `openspec/changes/a/requests/1-approval.answer.md`, so the guard is `guard.mjs`); `overlap AC-6 text: the tick part names the overlap check, the mediator, haiku and that nothing is taken from its reply`; `overlap AC-6 text: the stop-plan-approval row says the item and that the order is never taken from the overlap map`; `overlap AC-6 record-delegated: the words of a delegated gate are the same with and without a recorded overlap entry`; `overlap AC-6 siblings: a recorded overlap entry whose map says b first changes neither the output nor the line`. Real run (e): the mediator's tool names were Read and Glob; the log shows no approval line; the recorded map is stored as text and no approval or retro answer was written. The tick's check after the planner's completion notice was not exercised (note 3) | pass |
| AC-7 | `docs-and-spec`: the `roadmap` spec delta and `docs/roles.md` describe the role; `python3 scripts/check.py` passes | Test: `overlap AC-7 text: docs/roles.md has the overlap-mediator section with the five lines, and PACKS has no overlap-mediator key`. `openspec validate overlap-mediator --type change --strict`: valid, exit 0 (verifier). `python3 scripts/check.py`: `all checks passed`, exit 0 (verifier, at `b995a0d6` and after this file was written). `gen-catalog.py --check` exit 0 and `gen-agents.mjs --check` `21 CompozyOS agents are up to date` (verifier); the agents table of `plugins/openspec/README.md` and `docs/catalog.md` carry the new agent through `gen-catalog.py` | pass |

### Notes, not softened

1. Real run (e) is not the product's exact command. It used `--plugin-dir plugins/core` beside
   `plugins/openspec` (the precheck hands `devkit-core:codebase-researcher`, an agent of the core pack) and the
   flag `--disallowedTools "Agent(devkit-core:change-planner)"`, so the opus planner did not run (cost); the
   session model was sonnet. The prompt is the scheduler's envelope; the two earlier attempts (a bare prompt
   with no envelope: the hooks read no run; the openspec pack alone: the drive stopped at the precheck) are
   kept in the scratch folder and are not proof (`proof/e-tick.md`, notes 2 and 3).
2. In (e) one stop was refused (`claim-open`) after the mediator part: the planner hand-off was denied by the
   proof's own flag, the session ran `helper-release`, and the next stop was allowed (`no-claim`). That is the
   claim lock, not the mediator's.
3. The check after the planner's completion notice (H-11) was not exercised: the drive was stopped at the
   planner hand-off by the flag. Only the start-of-drive check is proven in a real run; the text of the other
   is pinned by the `overlap AC-6 text:` tests.
4. The agent file was edited after (e) ran: the wording of `prior` (a string, the text of the map recorded
   before, or null, never JSON) and the reply's first heading (start the reply with the first heading, no
   preamble). (b) and (c) were run again on the fixed file and are the ones recorded; the order of (d) against
   the edit is not stated in its file. (e) ran on the earlier wording and was not repeated. Its reply already begins with `## Overlap map`.
   Before the fix (b) produced a reply with a preamble, and (c) answered `Outcome: failure` twice (the
   mediator took `prior` for an invalid value); both are recorded as superseded in `proof/b-agent.md` and
   `proof/c-moved.md`.
5. The phase 1 gate's `selected` lines were not saved, and its run was on the phase 1 tree. The evidence
   gate is on the final tree with all 71 `selected` lines saved.
6. The two mutation checks (the `Write` tool added to the agent; `part: null` forced in `overlapState`) were
   run by the implementer and are reported here; the verifier did not repeat them.

### Open point

`overlaps` is a new field of the run file that neither ADR 0013 decision 4 nor ADR 0044 decision 8 names. The
record is owed (roadmap line `overlap-mediator-adr`). Until then the test `followups AC-3 run file: every
field the run file holds is named in ADR 0013 decision 4 as its Notes amend it, and every field named there is
held` (`plugins/openspec/hooks/roadmap-loop-followups.test.mjs`) carries an `OWED = ['overlaps']` exemption,
with a comment to remove it when the Note lands. This is not a failure of any criterion above.

### Not proven here

- The pull request's `check` and `devkit-reviews` checks (Workflow follow-up; only the pull request's CI
  proves them).
- A real run of the merge removal of AC-4 and of the check after the planner's completion notice (note 3).
