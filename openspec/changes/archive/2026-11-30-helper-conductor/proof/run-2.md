# Task 6.2 proof: resume from the files, the periodic check (AC-5, AC-15)

Status: **PARTLY PROVEN** (takeover of a stale claim: proven with an abandoned claim; a real mid-stage kill: not achieved).
Same run, same limits as `run-1.md` (loop started by a script call from a session the coordinator opened, not by a typed slash command;
answers were the proof session's, not the owner's). `DEVKIT_CLAIM_STALE_MS=120000` was put in the project's `.claude/settings.local.json` `env`
at 13:00Z.

## Takeover of a stale claim: proven

At 13:02:03Z the proof session called `tick --session probe-readonly` by hand (meant as a read; it claimed): the run file then held
`claims["item-b"] = {session: "probe-readonly", at: 13:02:03.504Z, heartbeat: 13:02:03.504Z}` and no session worked on it
(`run-real-2/run-file-abandoned-claim-b.json`). The 13:06:42Z firing: prompt hook `allow, why: ready` (the claim was older than 120 s, so the hook
counted it as no live claim), the tick took the claim over (`claims["item-b"].session` became the firing's session `2a52ceca`), drove `item-b` to its
plan-approval gate and released the claim (`ownerWaits["item-b"].gate = approval`). **The prompt hook passing on the stale claim and the takeover are
proven (AC-5)**, for a claim whose holder never ran a stage; the claim's old heartbeat is in the file above. The "stage handed again from the files"
and the partial stage file of a killed stage agent: **not shown** for `b`.

## A real mid-stage stop: not achieved

At 13:12:23Z `item-c`'s firing (`51264f71`) handed a stage to `devkit-core:tdd-implementer` (`hook.jsonl` `agent` line); the proof session called
`stop_session` on that firing's session (`local_94fef877`) at once. The app stopped only the session's current turn: the already running agent
returned 9 s later (`subagent-stop` 13:12:31Z), the session was woken by it and went on to its end at 13:13:22Z (`item-c` `blocked no-progress`, gate 1.9
of its plan, see `run-3.md`). So no claim went stale from the stop. Ending a run mid-stage needs the stage agent stopped too, or the session's process
killed (not done).

## The five-minute tick sweeping the run

Every firing (28) is a five-minute tick (`*/5 * * * *`, accepted); the 12:51:42Z, 12:56:42Z, 13:01:42Z and 13:16:42Z firings swept
(`record-delegated` actions for `item-b` and `item-c`), see `run-3.md`.

## Not proven here

- The re-handed stage agent's `subagent-stop` judged as any stage's: all `subagent-stop` lines are `no-run` (Defect 1 in `run-1.md`).
