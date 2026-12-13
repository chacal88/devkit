<!-- devkit-stage specs result=passed attempt=1 commit=6f1de1bbb7271cec0818c3b03e3e3f8e11dd7883 -->
# Spec Delta

## ADDED Requirements

### Requirement: A change's modified requirements pass the strict validation once applied
The suite SHALL fail when a requirement that an open change's spec delta lists under `## MODIFIED
Requirements`, put in place of the canonical requirement of the same name, after the delta's `## RENAMED
Requirements` pairs have renamed the canonical headers, makes `openspec validate --specs --strict` exit non-zero or
print a warning. A path under
`openspec/changes/` SHALL select that test, so a change's own gate runs it.

#### Scenario: A modified requirement over the length limit
- **WHEN** a change's delta modifies a canonical requirement with a description longer than the strict limit, and `openspec validate <id> --type change --strict` passes on that delta
- **THEN** the test fails and its message names the change, the capability and the requirement

#### Scenario: A requirement renamed and modified past the limit
- **WHEN** a change's delta renames a canonical requirement and modifies it under the new name with a description longer than the strict limit
- **THEN** the test fails, though `openspec validate <id> --type change --strict` passes on that delta

#### Scenario: A modified requirement within the limit
- **WHEN** every requirement an open change's deltas modify keeps its description within the strict limit once in place
- **THEN** the test passes

#### Scenario: A delta with nothing modified
- **WHEN** an open change's deltas hold only added or removed requirements, or the change has no `specs/` folder
- **THEN** nothing of that change is put in place and the test passes on the canonical specs alone

#### Scenario: The change's own gate selects the test
- **WHEN** `node scripts/test-suite.mjs --own-files` runs on a change whose own files are under `openspec/changes/<id>/`
- **THEN** its `selected` lines name `plugins/openspec/hooks/specs-strict.test.mjs`
