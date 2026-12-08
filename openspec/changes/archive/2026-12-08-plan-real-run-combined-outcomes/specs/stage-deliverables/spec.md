<!-- devkit-stage specs result=passed attempt=1 commit=e9539c515e7858778ee78ec0010bed33c64a84b7 -->
# Spec Delta

## ADDED Requirements

### Requirement: The readiness review asks a combined real run for each ordering rule
An ordering rule is a statement of a plan that says which of two outcomes wins when both hold. For
each ordering rule a plan states, the plan readiness review SHALL require one real-run case that holds
both outcomes together and whose pass condition names the outcome that wins; a real-run case per
outcome SHALL NOT count as that case. A rule without it SHALL be a `Mandatory before implementation`
finding that names the rule.

#### Scenario: A rule with a run per outcome and none for both
- **WHEN** a plan's tasks state that `held` wins over `late`, and its real-run cases hold one item on hold and one item past due but no item that is both
- **THEN** the review's status is `NEEDS-REVISION` and a `Mandatory before implementation` finding names the rule and asks for one real-run case that holds both outcomes

#### Scenario: A rule with a combined case
- **WHEN** the same plan also lists a real-run case of an item both on hold and past due whose expected output is `held`
- **THEN** the review raises no finding about that rule

#### Scenario: A plan with no ordering rule
- **WHEN** a plan states no rule about which of two outcomes wins
- **THEN** this check raises no finding
