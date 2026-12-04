<!-- devkit-stage specs result=passed attempt=1 commit=0c6a9fb5d8de41543c2e18b3d4f56f612d2de4b3 -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's own record includes its folder of the same number
On a pull request from `train/<n>`, the train's own record SHALL be the file `openspec/trains/<n>.md` together with every file under the folder `openspec/trains/<n>/` of the same number. A train commit that adds or edits files in that folder SHALL pass the rule on the train's own commits; a path under another train's folder SHALL fail it, naming the commit and the path; and the record file SHALL still be required.

#### Scenario: The record's commit with its TAP files
- **WHEN** the record's commit on `train/4` adds `openspec/trains/4.md` and `openspec/trains/4/change-beta__plugins.x.hooks.x.test.mjs.tap`
- **THEN** the rule on the train's own commits passes

#### Scenario: A file under another train's folder
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/3/change-beta__a.tap`
- **THEN** the check fails naming that commit and `openspec/trains/3/change-beta__a.tap`

#### Scenario: The folder without the record
- **WHEN** the pull request from `train/4` holds `openspec/trains/4/` with a `.tap` file and no `openspec/trains/4.md`
- **THEN** the check fails saying the train record is missing and that the departure writes it
