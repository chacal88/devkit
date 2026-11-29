<!-- devkit-stage readiness result=passed attempt=21 commit=94f2b9b1eca6dca7442321947b743693690684c2 -->
# Readiness review: helper-conductor (round 21, tasks 7.10 and 7.11 revision, D-32 and D-33)

## Decision

- Status: APPROVED

Blockers: 0. `openspec validate helper-conductor --strict` is valid; `python3 scripts/check.py` prints `all checks passed`.

## Scope

correct. The revision adds only what the two defects of the Mac's run on 5d16c21c need. Proposal, design D-32/D-33, both spec deltas and tasks 7.10/7.11 agree. Task 7.9 now follows 7.10, 7.11 and 7.8.

## Claims checked against the code at HEAD (HEAD changes only the plan)

- `roadmapRunOf` (`guard.mjs:1477`) has its only `sameRoot(findRoot(...), event.tickRoot)` at `guard.mjs:1485`, so 7.10's `grep -c "sameRoot(findRoot"` reads 1 now and 0 after. `commonDirOf` (`guard.mjs:1906`) is fs-only and gives `<root>/.git` for the root and for a linked worktree through `commondir`. The D-32 rule is sound and runs no process. `tick-gate.mjs` `sameFolder` and `roadmap-loop.mjs` need no change: the prompt hook reads only the firing's first prompt, and the loop's locks read the run file through the common dir.
- `rootOfPrompt` (`tick-gate.mjs:36-45`) and `rootOfTickPrompt` (`guard.mjs:1041`, beside `tickTaskId`) compare `taskIdOf(line) === tag`, so both are null for `<id>-2`, which is what the red rows claim. `taskReportOf`/`runCmd` (`roadmap-loop.mjs:1118`, `:1204`) already record any id of `[A-Za-z0-9][\w.-]*`, so the `-2` record row is correctly marked "seen passing" and the "other id records nothing" row is red. `roadmap-loop.mjs:39` already imports from `tick-gate.mjs`, so importing `isTaskIdOf` adds no new edge.
- The D-33 rule is safe for another root. The computed id ends in 8 hex digits of the root's SHA-256 and the suffix is 1 to 4 digits, so `<id>-<n>` is never another root's computed id. The tag must still hold the line naming this root, and `gate` still requires `sameFolder(findRoot(cwd), root)` and `optedIn`. Another root's tag, or a line naming another root, still prints nothing.
- D-33's block agrees with AC-3 and D-4. AC-3 asks for a block before any model call, and the plan reads this project's own tick envelope as a tick (design "AC-3 read with it"). `unreadTaskOf` is a pure prompt reader called after `rootOfPrompt` gave null, and the dynamic imports stay after the raw match. The coordination-locks scenario "another task, or another project" stays true because the unread firing never reaches a session. The roadmap-conductor delta has a scenario for the block and one for the `-2` firing.
- Pinned outputs found by name. The existing test `tick-gate AC-3 hook: a tag of another task's name prints nothing` (`tick-gate.test.mjs:504`) fires `devkit-roadmap-tick-other-12345678` with a line naming `world.main`, and would turn red under the new block. The plan lists it as an edited row. `...DEVKIT_HOOK_LOG gets one JSON line per decision` (`:531`) uses only the computed id and `hello`, and is kept. No other test file builds a `<scheduled-task name=` prompt. The new `MESSAGES` key is pinned by `change-loop replies: no internal term` (`change-loop-next.test.mjs:105`, same-keys assertion plus a render with `SAMPLE.id` and `SAMPLE.task`) and by `project-loop start: every new message key renders` (`project-loop-rounds.test.mjs:299`, same-keys assertion). Both are listed in the rows and in 7.11's check pattern. The reply text has no backtick, file name or option, so both pass.
- The test-map. No test file is added or moved. Slow-list and `files` keys select `tick-gate.test.mjs` and `roadmap-loop-conductor.test.mjs` for `tick-gate.mjs`. The plan's note that the `devkit/SKILL.md` key does not list the slow conductor file, so the sentence lands with the `roadmap-loop.mjs` commit, is the sort of detail this repository's rules ask for.

## Findings

1. Medium, Fix during implementation. `design.md` D-32 "The rule" defines `sameClone(a, b)` as `sameRoot(commonDirOf(a), commonDirOf(b))` and says a root with no readable `.git` falls back to `sameRoot` alone, but it does not say that `commonDirOf(b)` null is guarded. `sameRoot(x, null)` throws `ERR_INVALID_ARG_TYPE` from inside its own `catch` (`guard.mjs:1470`, `resolve(null)`). I ran it: `sameRoot('/tmp', null)` throws. `roadmapRunOf` is called without a try at `guard.mjs:1694`. A tick whose root has no `.git` would crash the hook instead of reading no run. Smallest correction: guard both `commonDirOf` results for null in `sameClone`, and add one assertion to the D-32 envelope row where the tag's root has no `.git` and the session's cwd is elsewhere (null run, no throw).
2. Low, Fix during implementation. The unread block reads the same tag-then-line shape as `rootOfPrompt`, which is not anchored to the start of the prompt. An owner who pastes a firing's text with a stale id into a session of this project would be blocked once. This is rare, and the block reason says why. Implement `unreadTaskOf` with the same regex as `rootOfPrompt`, so the allow and block readers never differ, and keep the test where the bare line and the line outside a tag print nothing.

## Mandatory questions

1. Problem defined: yes, two defects with offline reproductions. 2. Measurable: the red-then-green rows and both `check` patterns. 3. Error behaviour: `roadmap-task-id-unread` reply (exit 0, nothing recorded), the hook block with `task-id-unread` logged. 4. Edge cases: `-0`, `-02`, five digits, another root's id, another repository's worktree, a submodule; see finding 1 for no `.git`. 5. Dependencies: 7.10 and 7.11 before 7.8 and 7.9. 6. Contracts: the rule, the reply texts and the log reason are literal. 7. Two readings: no, apart from the two findings. 8. Implicit decisions: none that change behaviour. 9. The tasks deliver the proposal's two fixes. 10. Discovered late: the Mac's re-run of 6.1 to 6.4 on the rewritten recipe, which is already planned.

## Top production risks

A drive's `cd` outside the root and its worktrees reads no lock (accepted in design). The unread-id block repeats every five minutes until the owner deletes the task (the reason is the only channel, and it is logged). The two copies of the id rule drift (a conductor test holds them equal). Finding 1.
