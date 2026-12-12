# Design

Change: `stop-with-train-claim` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([proposal.md](proposal.md), [requirements.md](requirements.md), [tasks.md](tasks.md), [release.md](release.md)).
Plan base: `5728575d` on `main` (the branch at `b38aaab6`). Line numbers are those of that base. The
`devkit-lite` script declares no design stage; this file holds the how that `proposal.md` points to.

## Context

`guard.mjs stop` (`plugins/openspec/hooks/hooks.json`, `Stop`, timeout 60 s) calls
`roadmapStopDecision` (`plugins/openspec/hooks/roadmap-loop.mjs:960`) when the session is in a
`/devkit roadmap` run (`roadmapRunOf`). Its first rule, RS1 (line 966), is
`if (current.stopping && !isDriver) return allow('stopping');`: a session whose run word is `stop` and
that is neither a tick's nor an item's session is allowed to stop before any file is read. The train's
claim lives in the default run file (`runFilePath(start)`, `train: { claim, hold }`, read by `readRun`
in `plugins/openspec/hooks/run-file.mjs:107`), whichever roadmap the session's run names, as `trainStop`
(line 948) reads it. `trainReady` (`run-file.mjs:389`) refuses the train while `trainClaimBusy` holds:
a live claim whose heartbeat is younger than the idle bound (15 minutes, ADR 0044 decision 12). So a
claim left by a stopping session holds the train for up to 15 minutes. T-42
(`plugins/openspec/hooks/roadmap-loop-sessions.test.mjs:1146`) pins today's allow and nothing more.

## Decisions

### D-1: one helper, `releaseTrainClaimOnStop(input)`, next to `trainStop`

A new function in `plugins/openspec/hooks/roadmap-loop.mjs`, placed right after `trainStop`, not
exported, returning nothing, with a one-line comment that names this change. Its whole body is inside
one `try { ... } catch { }` that swallows every error (a lock never traps a session,
`coordination-locks`, "A lock never traps a session"). In order:

1. `if (hasTasks(input.background_tasks)) return;` (the claim is kept while a task runs in the
   background, as `trainStop` reads it; `hasTasks` is already imported from `change-loop.mjs`).
2. `const start = findRoot(input.cwd ?? process.cwd()); if (!start) return;` (`findRoot` is the function
   `strictRunFile` already uses).
3. `const file = runFilePath(start);` (the default run file, no roadmap argument).
4. `const mine = (run) => typeof input.session_id === 'string' && run.train?.claim?.session === input.session_id;`
5. `if (!mine(readRun(file))) return;` (a missing, broken or foreign file, or another session's claim,
   writes nothing: `updateRun` would otherwise create the file).
6. `updateRun(file, (run) => { if (mine(run)) run.train = { claim: null, hold: run.train.hold }; return run; });`
   (the check is made again under the lock, so a claim taken by another session between steps 5 and 6
   is not released; the hold is kept as it was, as `train-end` keeps it in `trainEndCmd`; no `sleep`
   option is passed, so a lock held by another call is waited for `LOCK.waitMs`, 3 s, and then throws
   `RunFileBusy`, which the `catch` swallows).

The claim's heartbeat is not read: a stale claim that names this session is released too, which
changes nothing for `trainReady` (a stale claim is already no busy claim). The train lock and the test
ledger (`trainAtWorkOf`) are not read either (risk R-2).

### D-2: the RS1 branch calls it and allows as before

Line 966 becomes two statements inside the same `if`: `releaseTrainClaimOnStop(input);` then
`return allow('stopping');` with its `// RS1` comment kept. The decision's `why` stays `stopping`, so the
hook's log line and every caller that reads `why` are unchanged. Nothing else in `roadmapStopDecision`,
`conductedStop` or `trainStop` changes: a tick's or an item's session (`isDriver`) never reaches RS1, and
a typed session whose run is not stopping never reaches it either. The release also applies to a
stopping typed session of a run whose file records no task, item or end, since RS1 comes before that
test; such a session holds no train claim in practice, and the release is the same there.

### D-3: the flow page states the release

`docs/openspec-flow.md` line 335, paragraph **Stopping.**, gets one sentence appended at its end, after
`The stop lock lets the session end its turn then.`:

`A session whose run word is \`stop\` and that holds the train's claim in the default run file releases it when it stops with nothing in its background, keeping the train's hold, so the next session can take the train at once instead of after the 15-minute idle bound.`

No test reads that paragraph (searched below). No other document, skill or agent describes the stop of
a stopping typed session that holds the train claim.

### D-4: the tests

All in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` right after T-42, except S10, which goes
in `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs` right after the test at line 1914. Each new
or rewritten test has an `// Invariant: ... Layer: ... Suite: ...` comment, as the file's other tests do.
The fixtures are the file's own: `itemsRun`, `mineClaim`, `quietInput`, `fileOf`, `rawOf`, `putRun`,
`itemRun`, and the stopping transcript T-42 builds (`lkTranscript([lkTyped('roadmap'), lkSkillBody(),
lkAssistant(), lkResult('devkit-roadmap: stop\n{"version":1}')])`, named `stoppingRun` once at the top
of the block). The sessions file adds `lkHook`, `lkStopInput` and `lkSandbox` to its import from
`./roadmap-loop-fixtures.mjs` and `runLockPath` to its import from `./run-file.mjs`; `trainReady` is read
as `RUN_FILE.trainReady`. The conductor file uses its own `lockRun`, `trainMine`, `tickRun`, `stopOn`,
`quiet` and `fileOf`-like read `readRun(runFilePath(root))`.

| Id | Test name | Asserts | AC | Red at the base |
|---|---|---|---|---|
| S1 | `sessions T-42 stop-with-train-claim AC-1: the typed session of a stopping items run that holds the live train claim with no train hold is allowed at once and releases the claim` (T-42 rewritten) | items run with `train: { claim: mineClaim(), hold: null }`; the stop with `quietInput` is `['allow', 'stopping']`; `fileOf(root).train` deep-equals `{ claim: null, hold: null }`; `nothingRecorded` | AC-1 | yes |
| S2 | `sessions stop-with-train-claim AC-1: the release keeps the train hold as it was, a github wait and an owner wait` | for a `github` hold `{ kind: 'github', at, recheckAt }` and an `owner` hold `{ kind: 'owner', at, recheckAt: null }`: after the stop `train.claim` is `null` and `train.hold` deep-equals the hold written | AC-1 | yes |
| S3 | `sessions stop-with-train-claim AC-2: after the release a ready train is claimable at once, before the idle bound` | before the stop `RUN_FILE.trainReady({ boarded: true, train: fileOf(root).train }, Date.now())` is `false` (a fresh heartbeat); after it, the same call is `true` | AC-2 | yes |
| S4 | `sessions stop-with-train-claim AC-3: another session's train claim is left as it was` | claim `mineClaim({ session: 'someone-else' })`; the stop is `['allow', 'stopping']`; `rawOf(root)` is byte-identical before and after | AC-3 | no |
| S5 | `sessions stop-with-train-claim AC-4: with a task in the background the claim is kept, and the next stop with none releases it` | the stop with `background_tasks: [{ id: 'agent-0001', type: 'subagent', status: 'running' }]` is `['allow', 'stopping']` and `rawOf(root)` is unchanged; the next stop with `quietInput` leaves `train.claim` `null` | AC-4 | yes (second half) |
| S6 | `sessions stop-with-train-claim AC-5: a locked run file leaves the stop allowed and the claim kept` | a fresh empty lock file at `runLockPath(runFilePath(root))`; the stop with `quietInput` is `['allow', 'stopping']` within 10 s; `rawOf(root)` is unchanged and the lock file still exists | AC-5 (locked) | no |
| S7 | `sessions stop-with-train-claim AC-5: a run file that cannot be read leaves the stop allowed and the file as it was` | `putRun(root, '{"train": ')`; the stop with `quietInput` is `['allow', 'stopping']`; `rawOf(root)` is still `{"train": ` | AC-5 (read) | no |
| S8 | `sessions stop-with-train-claim AC-6: a stopping typed session with no default run file creates none` | no `putRun`; `existsSync(runFilePath(root))` is `false` before and after a stop with `quietInput` that is `['allow', 'stopping']` | AC-6 | no |
| S9 | `sessions stop-with-train-claim AC-6: an item's session of a stopping run and a typed session of a run not stopping still refuse once and keep the train claim` | (a) `itemsRun(root, { stopping: true, train: { claim: mineClaim(), hold: null } })`, `itemRun()`, `quietInput`: `['refuse', 'train-claim-open']`; (b) `itemsRun(root, { train: { claim: mineClaim(), hold: null } })`, `lkRun(2)`, `quietInput`: `['refuse', 'train-claim-open']`; after each, `fileOf(root).train.claim.session` is `LK_SESSION` | AC-6 | no |
| S10 | `conductor locks stop: stop-with-train-claim AC-6 a tick's session of a stopping run that holds the live train claim is still refused once and keeps it` | `lockRun(root, { stopping: true, train: trainMine() })`, `tickRun(root, 'devkit-roadmap: stop')`, `quiet`: `['refuse', 'train-claim-open', '@train']`; the default run file's `train.claim.session` is still `LK_SESSION` | AC-6 | no |
| S11 | `sessions stop-with-train-claim AC-1: through guard.mjs stop the stopping typed session's stop exits 0 and the run file's train claim is null` | `lkHook('stop', lkStopInput(root, stoppingRun, quietInput), { TMPDIR: lkSandbox(), DEVKIT_HOOK_LOG: log, CLAUDE_PLUGIN_OPTION_LANGUAGE: 'en' })` exits 0; the log's records map to `[['stop', 'allow', 'stopping']]` (mode, decision, why); `fileOf(root).train.claim` is `null` | AC-1 | yes |

S2 asserts both of its holds; S9 asserts both of its sessions; S5 asserts both of its stops. The tests
that are green at the base (S4, S6, S7, S8, S9, S10) say so in their task line (tasks 1.1 and 1.2).

### D-5: the mutations (scratch edits, reverted after each run)

Each is a scratch edit of the helper of D-1, run with the two test files of D-4, then reverted
(`git diff -- plugins/openspec/hooks/roadmap-loop.mjs` shows only the change's own lines again):

| Id | Function | Literal edit | Expected in the extracted lines |
|---|---|---|---|
| M1 | `releaseTrainClaimOnStop` | `run.train?.claim?.session === input.session_id` replaced by `Boolean(run.train?.claim)` | S4 fails; the `suite:` line counts one failing file |
| M2 | `releaseTrainClaimOnStop` | `if (hasTasks(input.background_tasks)) return;` replaced by `// M2` | S5 fails |
| M3 | `releaseTrainClaimOnStop` | `hold: run.train.hold` replaced by `hold: null` | S2 fails |

### D-6: the readers searched

The rule this change replaces (the stop of a stopping typed session leaves the train claim) and the
texts it edits were searched in every suite (`plugins/*/hooks/*.test.mjs` and the other
`plugins/**/*.test.mjs`), in `docs/` and in the skills, by `roadmapStopDecision`, `'stopping'`,
`devkit-roadmap: stop`, `roadmap stop`, `lkMarker('stop')`, `train-claim-open`, `T-42`,
`stop wins over the train` and `The stopping run's typed session`. The callers and what each needs:

| File | Test | Effect of this change |
|---|---|---|
| `roadmap-loop-sessions.test.mjs` | T-42 (line 1146) | rewritten as S1: it pinned the allow only |
| `roadmap-loop-sessions.test.mjs` | the six T-34 stop tests (lines 1075, 1085, 1100, 1111, 1121, 1131) | unchanged, stay green: item sessions and typed sessions of runs not stopping never reach RS1 |
| `roadmap-loop-conductor.test.mjs` | lines 1859, 1894, 1914, 1934 (the typed session, the stopping tick, the tick holding the train, the train claim allowed) | unchanged, stay green: `isDriver` or not stopping |
| `roadmap-loop.test.mjs` | line 1366 (RS1 by the transcript or the run file), line 1722 (the three modes through the hook) | unchanged: no train claim is held, and `lkStopInput`'s default `background_tasks` is a running task |
| `roadmap-named.test.mjs` | AC-11 tests at lines 1098 and 1103 | unchanged: the transcript's run is not stopping, so RS1 is not reached |
| `roadmap-loop-upfront-check.test.mjs` (645), `roadmap-loop-upfront-board.test.mjs` (94, 102), `stage-models-roadmap.test.mjs` (63) | stop decisions of runs not stopping | unchanged |
| `guard.test.mjs` | line 3512, an item's session of a stopping run | unchanged: `isDriver` |
| `tick-gate.test.mjs` | line 394, `tickReady` on a stopping run | unchanged: reads `tickReady`, not the stop decision |
| `roadmap-loop-followups.test.mjs` (376), `roadmap-loop-conductor.test.mjs` (277) | the printed `devkit-roadmap: stop` line | unchanged: the command's output |
| `specs-strict.test.mjs` | the canonical specs pass `openspec validate --specs --strict` | unchanged before the archive; after it, the requirement's body is the same 500 characters and the added scenarios carry WHEN and THEN |

No test reads the scenario text being replaced or the **Stopping.** paragraph of `docs/openspec-flow.md`
(the search for `stop wins over the train`, `The stopping run's typed session`, `claims nothing new` and
`The stop lock lets the session end its turn then` finds them only in the spec and the page).

## Alternatives considered

| Option | Why rejected |
|---|---|
| Keep the allow (T-42 as on the base) and let the idle bound free the train | The owner chose the release (`requirements.md`, 2026-12-12): the next session waits up to 15 minutes for nothing |
| Refuse the stop once, naming `train-end`, as a stop of a run not stopping is | The requirements say the session is asked to run nothing and is not refused; a stop the owner asked for would cost a turn |
| Hand the claim over to a named session | Out of scope (`requirements.md`); needs a message or a command the change does not add |
| Release in `trainStop`, for every session that reaches it | Changes the stop of a tick's or an item's session, which AC-6 keeps |
| Record a train end (`train-end --kind ...`) from the hook | The hook does not know the train's state (departed, merged, red); the hold is kept as it is and the next train loop reads git and GitHub again (ADR 0044 decision 12) |

## Risks

| Id | Risk | Probability | Impact | Mitigation |
|---|---|---|---|---|
| R-1 | A locked run file makes the stop wait 3 s | LOW | LOW | `LOCK.waitMs` is 3 s against the `Stop` hook's 60 s; S6 bounds the stop at 10 s; the claim stays and goes idle as on the base |
| R-2 | The claim is released while a departure started by this session is still at work outside the session (a live `train.lock` or a `@train` ledger entry), so another session claims the train early | LOW | MEDIUM | the train's own loop reads git and GitHub again and starts no second departure under a live `train.lock` (ADR 0044 decision 12, the same takeover as the idle one); a suite started by the session in the background keeps the claim (step 1 of D-1) |
| R-3 | `updateRun` rewrites the run file through `readRun`, dropping a field it does not know | LOW | LOW | every write of the run file already does this (`train-end` included); the file is written only when the claim names this session |
| R-4 | A race: another session takes the train between the read and the write | LOW | LOW | the check is made again under the lock (step 6 of D-1) |

## Assumptions

- The `Stop` hook input carries `session_id`, `cwd` and `background_tasks` as the fixtures record them
  (`plugins/openspec/hooks/roadmap-loop-fixtures.mjs`, `lkStopInput`, from the probe of Claude Code
  2.1.326); if `background_tasks` is absent, `hasTasks` reads no task and the claim is released.
- The train claim is only in the default run file (`trainStop`, ADR 0054 decision 9).
- `origin/main` is `5728575d` when the plan is written (the branch was cut from it); task 1.8 merges it
  again before the evidence gate if it moved.

## Rollback

Revert the commit: the helper and its one call go, T-42 comes back, the new tests go. The run file
needs no migration (a released claim is the state `train-end` leaves).

## Implementation plan

Dependency order: tests (red), the helper and its call, the flow page, validation.

- Backend (hooks): `plugins/openspec/hooks/roadmap-loop.mjs`, modified (D-1, D-2).
- Tests: `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs` and
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`, modified (D-4).
- Docs: `docs/openspec-flow.md`, modified (D-3).
- Created: nothing outside this change's folder. Deleted: nothing. `scripts/test-map.json`: not edited.

Estimate: optimistic 2 h, likely 3 h, pessimistic 5 h (the slots for the test runs).

| Component | Hours | Type | Risk |
|---|---|---|---|
| S1 to S11 in the two test files | 1.0 | Testing | LOW |
| Red run, green run, mutations M1 to M3 | 0.75 | Testing | LOW |
| The helper and the RS1 call | 0.5 | Core | LOW |
| The flow page sentence | 0.25 | Documentation | LOW |
| Validation, base merge, check and the evidence gate | 0.5 | Testing | LOW |

Dependencies: `roadmap-run-preopens-sessions` (archived; RS1 for a typed run and T-42); ADR 0044 decision
12 and ADR 0054 decision 9 (the train claim in the default run file and its idle bound).
