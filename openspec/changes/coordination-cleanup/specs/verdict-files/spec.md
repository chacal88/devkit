<!-- devkit-stage specs result=passed attempt=2 commit=e6493c377736bbabae7fc4936bfe0cd178b403bd -->
# Spec Delta

## REMOVED Requirements

### Requirement: A verdict file is read from its first Verdict line
**Reason**: it names the plan-audit reader of the conduct checker, and its scenario "The plan audit"
asserts that reader; the conduct checker, its dependency rows and its only reader of `audit.md` are
removed with `conduct-check.mjs` (ADR [coordination-cleanup]). OpenSpec cannot drop a scenario under
MODIFIED, so the requirement is replaced by "A verdict file is read from its first Verdict line by
every checker" below.
**Migration**: none; the delivery checker, the `devkit-reviews` check and the hook on
`gh pr create` keep the rule, and their four scenarios are kept word for word.

## ADDED Requirements

### Requirement: A verdict file is read from its first Verdict line by every checker
Every devkit reader of a verdict file SHALL take the file's verdict from its first `Verdict:` line
and SHALL ignore any later `Verdict:` line, printing nothing about it. This holds for the delivery
checker, the `devkit-reviews` check from both of its entries and the hook on `gh pr create`. The
panel SHALL show only what those checkers report.

#### Scenario: The delivery checker
- **WHEN** a required reviewer's file has `Verdict: approved` on line 1 and `Verdict: rejected` further down, and `deliver-check.mjs <id>` runs
- **THEN** the reviews item counts that reviewer as approved and no output line mentions the second `Verdict:` line

#### Scenario: The first line rejects
- **WHEN** a required reviewer's file has `Verdict: rejected` on line 1 and `Verdict: approved` further down
- **THEN** `deliver-check.mjs <id>` reports that reviewer as rejected

#### Scenario: The devkit-reviews check
- **WHEN** a pull request's change has a reviewer file with `Verdict: approved` on line 1 and `Verdict: rejected` further down, and every other item is met
- **THEN** `deliver-check.mjs --ci` and `guard.mjs ci` both pass, and with the two lines the other way round both fail naming that reviewer as rejected

#### Scenario: The pull request hook
- **WHEN** `gh pr create` is run for a change whose reviewer file has `Verdict: rejected` on line 1 and `Verdict: approved` further down
- **THEN** the hook refuses the pull request naming that reviewer as rejected, and with the lines the other way round it does not refuse it for that reviewer
