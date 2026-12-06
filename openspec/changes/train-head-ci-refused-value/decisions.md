<!-- devkit-stage decisions result=not-applicable attempt=1 commit=a9db51d8 -->
# Decisions and ADRs

No record needed: the change makes `deliver-check.mjs --ci` fail, with the train on, on a `devkit.delivery.train_head` value the local checker already refuses (`trainHeadProblemText`), rewrites the delivery-train spec's "A refused value in CI" scenario and replaces one T16 test case; it reverses a design decision of an archived change (D-14 of `train-head-gate`), not a record (ADR 0046 and ADR 0022's note say nothing on how CI judges a refused value), aligns CI with the existing local contract instead of adding one, picks no technology, and is undone by reverting one condition and its test.
