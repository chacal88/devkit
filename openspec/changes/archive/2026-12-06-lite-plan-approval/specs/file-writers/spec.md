<!-- devkit-stage specs result=passed attempt=1 commit=7339c93919c633b59d62488077c99e70c64b09a2 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The E2E tester writes only test files
In a project that opted in, a write by the `e2e-tester` agent to a file outside `openspec/` and
`.claude/` SHALL follow the full script's readiness gate and, past it, be allowed only for a test
file: a path with a folder named `test`, `tests`, `__tests__`, `e2e`, `spec`, `specs`, `cypress` or
`playwright`, or a file name in a test form. Any other such write SHALL be refused with the reason.
On the short script the E2E tester's writes SHALL follow only its plan-approval gate.

#### Scenario: An E2E test after the approved readiness
- **WHEN** the E2E tester writes `e2e/export.spec.ts` in a `devkit` change whose `readiness.md` says `- Status: APPROVED`
- **THEN** the write is allowed

#### Scenario: A test file named in a test form
- **WHEN** the E2E tester writes `web/export.e2e.ts` past the approved readiness
- **THEN** the write is allowed

#### Scenario: A product file
- **WHEN** the E2E tester writes `src/export.ts` past the approved readiness
- **THEN** the write is refused, and the reason says the E2E tester writes only test files

#### Scenario: Before the approved readiness
- **WHEN** the E2E tester writes `e2e/export.spec.ts` in a `devkit` change whose readiness is not approved
- **THEN** the write is refused with the reason product code is refused today

#### Scenario: On a script without a readiness stage
- **WHEN** the E2E tester writes `src/export.ts` in a change on `devkit-lite` that records flow version 1 or 2, or records none, or that records flow version 3 and whose `approval.md` says `- Status: APPROVED`
- **THEN** the guard does not limit the E2E tester's writes

#### Scenario: On the short script before its plan approval
- **WHEN** the E2E tester writes `e2e/export.spec.ts` in a `devkit-lite` change that records flow version 3 and has no `approval.md` saying `- Status: APPROVED`
- **THEN** the write is refused, and the reason names the missing plan approval
