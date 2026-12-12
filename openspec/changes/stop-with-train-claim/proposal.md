<!-- devkit-stage proposal result=passed attempt=1 commit=b38aaab6bfe357159904c7c4ab025ca4ba6deb91 -->
# Proposal

Change: `stop-with-train-claim` · Date: 2026-12-12 · Owner: the coordinator, as the owner's delegate · PRD / tech spec: n/a
([requirements.md](requirements.md), [design.md](design.md), [tasks.md](tasks.md), [release.md](release.md);
roadmap line of `openspec/roadmaps/coordinator.md`, found by the spec review of
`roadmap-run-preopens-sessions`, 2026-12-06). Plan base: `5728575d` on `main`; the branch is at `b38aaab6`
(the open commit). Script: `devkit-lite`.

## Why

When the owner stops a typed roadmap run (`/devkit roadmap stop`) while the run's session holds the train
claim of the default run file, the `Stop` hook lets the session end its turn (the RS1 branch of
`roadmapStopDecision`, pinned by T-42 in `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`) and the
claim stays behind. No session can take the train until the claim goes idle after 15 minutes (ADR 0044
decision 12, kept by ADR 0054 decision 9). The owner chose, on 2026-12-12, that the stopping session
releases the claim before it stops, so the next session can take the train at once.

## What Changes

- The `Stop` hook (`plugins/openspec/hooks/guard.mjs stop`, through `roadmapStopDecision` in
  `plugins/openspec/hooks/roadmap-loop.mjs`) of a session whose run word is `stop`, and that is neither a
  tick's nor an item's session, now writes the default run file before it allows the stop: when
  `train.claim` names this session and nothing runs in the session's background, `train.claim` becomes
  `null` and `train.hold` stays as it was. The stop is allowed, with the same `why: 'stopping'` as before.
- With a task in the session's background the claim is kept; the session is woken by the task's notice
  and releases the claim at the stop that follows with nothing in the background.
- A train claim of another session is left as it was. A run file that is locked by another call, that
  cannot be read, or that does not exist never turns the stop into a refusal, and no file is created.
- `docs/openspec-flow.md`, paragraph **Stopping.**, gets one sentence that states the release.
- No new command, message, file or setting. A tick's session, an item's session and a typed session
  whose run is not stopping stop exactly as before.

Non-goals (from `requirements.md`, "Out of scope"): handing the claim over to a named session; any new
message or command; recording the end of a run that stays `stopping` after the release; a tick's or an
item's session holding the claim; a session of a run that is not stopping.

## Acceptance criteria

- AC-1: when the typed session of a stopping run that holds the train claim stops with no background task, the stop is allowed at once and the default run file then holds `train.claim: null`, with `train.hold` unchanged.
- AC-2: after that stop, a train that is ready is claimable at once: `trainReady` is true without the idle bound having passed.
- AC-3: a train claim of another session is left as it was by the same stop.
- AC-4: with a background task in the session, the stop is allowed and the claim is kept.
- AC-5: a run file that cannot be written (locked) or read leaves the stop allowed.
- AC-6: the `coordination-locks` scenario "The stopping run's typed session holding the train" says the claim is released, and no other stop, hand-off or tick behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `coordination-locks`: requirement "The run's session holding the train's claim stops as a tick's does"
  (MODIFIED). Its body is kept word for word (it is at the 500-character limit the strict validation
  allows, and it already says the session is allowed to stop while its run is stopping); the scenario
  "The stopping run's typed session holding the train" now says the claim is released, and two scenarios
  are added: the same stop with a task in the background (the claim kept) and the same stop on a run file
  that cannot be written or read (the stop allowed). The other two scenarios stay word for word.

## Impact

- `plugins/openspec/hooks/roadmap-loop.mjs` (devkit-openspec): one helper next to `trainStop`, called from
  the RS1 branch of `roadmapStopDecision`.
- `plugins/openspec/hooks/roadmap-loop-sessions.test.mjs`: T-42 rewritten and new tests beside it;
  `plugins/openspec/hooks/roadmap-loop-conductor.test.mjs`: one new negative test (a tick's session).
- `docs/openspec-flow.md`: one sentence. No other pack, skill, agent, schema or ADR.
- `scripts/test-map.json`: not edited (no test file is added or moved).

Dependencies: `roadmap-run-preopens-sessions` (archived 2026-12-06; it added the RS1 rule for a typed
run and T-42). Decisions cited: ADR 0044 (`docs/adr/0044-helper-conductor.md`) decision 12 (the train
claim, its idle bound, the refusal of a tick's session); ADR 0054
(`docs/adr/0054-roadmap-run-preopens-sessions.md`) decisions 7 and 9 (the run's session drives the train;
the idle bound and the claim in the default run file kept). Neither decision is changed: the stop of a
stopping typed session was already allowed, and the release only shortens the idle wait in that one case.
No ADR rejects this approach; no new ADR. Open decisions inherited: none.

Exit criteria: `openspec validate stop-with-train-claim --type change --strict` exits 0;
`python3 scripts/check.py` exits 0; `node scripts/test-suite.mjs --own-files` exits 0 after the last
merge of the base.
