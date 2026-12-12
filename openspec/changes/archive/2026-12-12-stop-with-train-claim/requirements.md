<!-- devkit-stage requirements result=passed attempt=1 commit=b38aaab6bfe357159904c7c4ab025ca4ba6deb91 -->
# Requirements

## Request

> stop-with-train-claim (after: roadmap-run-preopens-sessions) — found by the spec review of roadmap-run-preopens-sessions (2026-12-06): a stopping typed session that holds the live train claim is allowed to stop (T-42 pins it); decide whether it should release the claim or hand it over first.

## Assumptions

- Grill: no question was asked in this session; the owner's one decision was put to them by the coordinator and relayed, and the rest is answered from the files.
- Owner's answer, 2026-12-12, relayed by the coordinator: a stopping typed session that holds the live train claim releases the claim before it stops, so the next session can take the train at once instead of waiting for the idle takeover. The coordinator asked `Aceita as três recomendações (guarda bloqueia, mapa fica como está, sessão solta o trem)?` and the owner answered `Aceito as três`; the third one is this change's.
- The hook that sees the stop is the `Stop` hook: `plugins/openspec/hooks/guard.mjs stop` (`plugins/openspec/hooks/hooks.json`), which calls `plugins/openspec/hooks/roadmap-loop.mjs#roadmapStopDecision`. The release is the hook's own write of the default run file (`train.claim` set to `null`); the session is asked to run nothing and is not refused.
- "Stopping typed session" is the branch `current.stopping && !isDriver` of `roadmapStopDecision`: the run word the session typed is `stop`. A tick's session and an item's session are unchanged.
- Only the claim of this session is released (`train.claim.session` equals the hook input's `session_id`); another session's claim stays. `train.hold` stays as it is.
- While the stopping session still has a background task, the claim is kept, as `trainStop` reads it: the session is woken by the task's notice and releases at the stop that follows with none.
- A run file that cannot be read or written never turns the stop into a refusal: the stop is allowed, as `coordination-locks`, "A lock never traps a session", says.

## Acceptance criteria

<!-- Stable ids, observable and testable. -->
- AC-1: when the typed session of a stopping run that holds the train claim stops with no background task, the stop is allowed at once and the default run file then holds `train.claim: null`, with `train.hold` unchanged.
- AC-2: after that stop, a train that is ready is claimable at once: `trainReady` is true without the idle bound having passed.
- AC-3: a train claim of another session is left as it was by the same stop.
- AC-4: with a background task in the session, the stop is allowed and the claim is kept.
- AC-5: a run file that cannot be written (locked) or read leaves the stop allowed.
- AC-6: the `coordination-locks` scenario "The stopping run's typed session holding the train" says the claim is released, and no other stop, hand-off or tick behaviour changes.

## Out of scope

- Handing the claim over to a named session, and any new message or command.
- Recording the end of a run that stays `stopping` after the release.
- A tick's or an item's session holding the claim, and a session of a run that is not stopping.
