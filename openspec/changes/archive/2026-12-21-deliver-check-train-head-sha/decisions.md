<!-- devkit-stage decisions result=passed attempt=1 commit=872aa5dc354e5b69e74e218e9ff99e30c20012e8 -->
# Decisions and ADRs

- ADR: `docs/adr/deliver-check-train-head-sha.md` — A passing train head row goes stale when the branch commit it records does

The record is proposed: it amends ADR 0046 decision 5 (its sentence "a `pass` row stays current while
the evidence does" now holds only for a row whose recorded branch commit is current), answering finding F1
of the round-1 adr-reviewer. The text of ADR 0046 stays as it is. ADR 0046's rejected alternative "Run
again whenever the base moves" stays rejected. The record stays `proposed`
until the owner accepts it in his own words at the loop's accept-decisions step.
