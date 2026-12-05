<!-- devkit-stage specs result=passed attempt=1 commit=0c6a9fb5d8de41543c2e18b3d4f56f612d2de4b3 -->
# Spec Delta

## ADDED Requirements

### Requirement: The train's own record includes its folder of the same number
On a pull request from `train/<n>`, the train's own record SHALL be the file `openspec/trains/<n>.md` and every file under the folder `openspec/trains/<n>/` of the same number. A train commit that adds or edits files in that folder SHALL pass the rule on the train's own commits, whose refusal SHALL name the folder right after the record. No other path under `openspec/trains/` SHALL pass as the record, and the record file SHALL still be required.

#### Scenario: The record's commit with its TAP files
- **WHEN** the record's commit on `train/4` adds `openspec/trains/4.md` and `openspec/trains/4/change-beta__plugins.x.hooks.x.test.mjs.tap`
- **THEN** the rule on the train's own commits passes

#### Scenario: A file under another train's folder
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/3/change-beta__a.tap`
- **THEN** the check fails naming that commit and `openspec/trains/3/change-beta__a.tap`

#### Scenario: The folder without the record
- **WHEN** the pull request from `train/4` holds `openspec/trains/4/` with a `.tap` file and no `openspec/trains/4.md`
- **THEN** the check fails saying the train record is missing and that the departure writes it

#### Scenario: A red update's commit with its TAP files
- **WHEN** the record's rewrite by `depart --update` on `train/4` adds `openspec/trains/4/run-3__plugins.x.hooks.x.test.mjs.tap`
- **THEN** the rule on the train's own commits does not name that commit or that path

#### Scenario: A folder whose name only starts with the number
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/4x/a.tap`
- **THEN** the check fails naming that commit and `openspec/trains/4x/a.tap`

#### Scenario: A file beside the record under another name
- **WHEN** a commit on `train/4` that no boarded head holds adds `openspec/trains/4.md.bak`
- **THEN** the check fails naming that commit and `openspec/trains/4.md.bak`, and its line lists what the train's own commits may change with `openspec/trains/4.md, its folder openspec/trains/4/` among them
