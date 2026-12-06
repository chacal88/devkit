<!-- devkit-stage decisions result=not-applicable attempt=1 commit=9e926d54cf2969ced418892d12f6e1504f0f3d13 -->
# Decisions and ADRs

No record needed: `since` is an additive, nullable field derived on each read from times the run file already records (plus an `at` on a declared end), so ADR 0017 decision 1 (state derived in one place, stored nowhere) and ADR 0042 decisions 1 and 2 (the panels read the state command and the JSON board) hold unchanged, no existing reader or text output changes, and removing the field later is cheap; ADR 0042's review trigger (a time no command gives) is avoided because the state command gives it.
