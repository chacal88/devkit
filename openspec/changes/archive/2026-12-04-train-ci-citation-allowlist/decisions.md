<!-- devkit-stage decisions result=not-applicable attempt=1 commit=b8871bcd307985f1ff65483739551596e7ba72cf -->
# Decisions and ADRs

No record is needed: the change fixes the train check so it accepts the join's own citation rewrites line by line, which carries out ADR 0034 decision 5 and ADR 0040 decision 2 (the join's rewritten citations are release edits) without changing the join, a boundary or a technology; the widened acceptance is a check rule that is easy to reverse, its contract goes in the `reviews-check` spec delta, and the owner's answer to question 4 of `requirements.md` keeps every accepted ADR as written and adds none, recording the correction of ADR 0042 and ADR 0044 in this change's folder and in `docs/openspec-flow.md`.
