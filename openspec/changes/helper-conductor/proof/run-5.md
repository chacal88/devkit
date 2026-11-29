# Task 6.5 proof: the machine's test capacity (AC-22)

Run on the owner's Mac, 2026-11-29, by the Mac proof session. Packs from branch `helper-conductor`
(`devkit-openspec` 0.54.0, `devkit-core` 0.18.6) installed at project scope in the scratch project
`chacal88/hc-scratch` (`$HOME/hc-run/hc-scratch`), `DEVKIT_STATE_DIR=$HOME/hc-run/state`, the run's
defaults (2 gates, 4 files, `capacity` in `run-1-run-file.json`). Script: `run-5-script.sh`; full
output with the ledger and `uptime` beside each step: `run-5-output.txt`.

Caveat, said once: the run file records a task id that was not created in the app (see `run-1.md`:
the scheduled task could not be created from a session in the scratch folder). `test-run` only reads
`run.task` from the run file to decide it is in a conducted run, so the ledger behaviour below is
observed for real; the "stage agent transcript" line is NOT proven.

| Case | Result | Where in `run-5-output.txt` |
|---|---|---|
| Two gates and a third at once: the third waits | proven. Gates 1 and 2 started 07:37:33 and :34 with the ledger holding two gate entries; gate 3 printed `waiting for a gate slot (2 of 2 in flight)` and started 07:37:50, after gate 1 ended 07:37:41 (a slot was free at :41; its start at :50 is the poll interval of `waitForSlot`, 8 to 9 s) | S1 |
| A change's whole suite, then a train's suite while it runs: the train's waits for it and for the gates in flight | proven. Suite A started 07:37:59 beside gate X; the train asked 07:38:00 (`trainWaiting` in the ledger) and started 07:38:15, after suite A ended 07:38:07 and gate X ended 07:38:04 | S2 |
| A second change's suite and a new gate started after the train asked wait for the train's end | proven. Suite B (asked 07:38:01) started 07:38:31, gate Y (asked 07:38:02, `waiting for the train's suite`) started 07:38:32, both after the train ended 07:38:21 | S2 |
| The runs read `concurrency 4` | proven for the environment: every started command printed `conc=4` (`DEVKIT_TEST_CONCURRENCY`), the run's `capacity.concurrency` | S1, S2 |
| A briefed stage agent's transcript runs its gate through `test-run` | NOT proven: needs a real drive of a change by a tick (see `run-1.md`) | none |
| One `test-run` killed with `SIGKILL`: the next one takes its slot | proven. Victim pid 44034 in the ledger 07:38:37; after `kill -9` the file still held the dead entry 07:38:38; the next gate (`takeover`) started at once 07:38:38 and the ledger was empty after it | S3 |

Load: `uptime` was 2.3 to 4.6 (14 cores) at each step; the lines are in the output.

Reading note on the first case: the third gate's start 9 s after the slot freed is the wait loop's
sleep, not a defect in the cap; the cap itself (never three at once) held in every ledger snapshot.

Addendum, round 2 (2026-11-29, `run-1.md`): the task now exists in the app (created by the script-call session), but the scratch project has no test command, so no tick's drive ran a gate through `test-run`; the "briefed stage agent's transcript runs its gate through `test-run`" line stays NOT proven.
