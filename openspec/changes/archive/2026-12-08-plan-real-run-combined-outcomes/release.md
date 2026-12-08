# Release note

packs:
- devkit-core: patch
- devkit-compozy: patch

## the readiness review asks a combined real run for each ordering rule

- **devkit-core**: the `plan-readiness-review` skill, in its review of the tasks, treats a plan statement
  that says which of two outcomes wins when both hold (`fail` over `no proof`, a refusal over a next step)
  as an ordering rule, and asks for one real-run case that holds both outcomes together, whose pass
  condition names the outcome that wins; a real-run case per outcome does not prove the order. A rule
  without that case is a `Mandatory before implementation` finding naming the rule; a plan with no
  ordering rule gets no finding from this check. The `plan-readiness-reviewer` agent points to the check
  in its method.
- **devkit-compozy**: the generated `plan-readiness-reviewer` seat carries the agent's new item.
- Repository: two text pins in `deliver-check-records.test.mjs`, the installed CompozyOS copy and its
  manifest digest, and two links in `scripts/test-map.json`.
