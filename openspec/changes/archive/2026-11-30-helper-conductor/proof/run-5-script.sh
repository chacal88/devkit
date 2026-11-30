#!/bin/zsh
cd ~/hc-run/hc-scratch
export DEVKIT_HOOK_LOG=$HOME/hc-run/log/hook.jsonl DEVKIT_STATE_DIR=$HOME/hc-run/state
H=~/hc-run/devkit/plugins/openspec/hooks
TR(){ node $H/roadmap-loop.mjs test-run "$@"; }
L=$DEVKIT_STATE_DIR/test-slots.json
snap(){ echo "--- ledger [$1] $(date +%T) | $(uptime | sed 's/.*load/load/')"; cat $L 2>/dev/null | tr -d '\n ' ; echo; }
mark(){ echo "=== $(date +%T) $*"; }
rm -f $L
mark "S1: two gates + third gate at once (each: sleep 8)"
for i in 1 2 3; do ( TR --change a --kind gate -- "echo gate$i start \$(date +%T) conc=\$DEVKIT_TEST_CONCURRENCY; sleep 8; echo gate$i end \$(date +%T)" 2>&1 | sed "s/^/g$i: /" ) & sleep 1; done
sleep 3; snap "gates 1,2 running, 3 waits"; wait
snap "after S1"
mark "S2: change suite, then a train suite while it runs, then gate + 2nd suite after train asked"
( TR --change a --kind gate -- "echo gateX start \$(date +%T); sleep 6; echo gateX end \$(date +%T)" 2>&1 | sed 's/^/gX: /' ) & sleep 1
( TR --change a --kind suite -- "echo suiteA start \$(date +%T) conc=\$DEVKIT_TEST_CONCURRENCY; sleep 8; echo suiteA end \$(date +%T)" 2>&1 | sed 's/^/sA: /' ) & sleep 1
( TR --train --kind suite -- "echo suiteTRAIN start \$(date +%T); sleep 6; echo suiteTRAIN end \$(date +%T)" 2>&1 | sed 's/^/sT: /' ) & sleep 1
( TR --change b --kind suite -- "echo suiteB start \$(date +%T); sleep 4; echo suiteB end \$(date +%T)" 2>&1 | sed 's/^/sB: /' ) & sleep 1
( TR --change c --kind gate -- "echo gateY start \$(date +%T); sleep 3; echo gateY end \$(date +%T)" 2>&1 | sed 's/^/gY: /' ) & sleep 1
snap "S2 mid (gateX running; A, TRAIN, B, Y waiting)"; sleep 8; snap "S2 +9s"; wait
snap "after S2"
mark "S3: SIGKILL one test-run"
( TR --change a --kind gate -- "sleep 60" ) & P=$!; sleep 2
snap "S3 victim in ledger"
pkill -9 -f "roadmap-loop.mjs test-run --change a --kind gate -- sleep 60"; sleep 1
snap "S3 after SIGKILL (dead entry still in file)"
( TR --change b --kind gate -- "echo takeover start \$(date +%T); sleep 2; echo takeover end \$(date +%T)" 2>&1 | sed 's/^/tk: /' ); snap "S3 after next run"
wait 2>/dev/null
