<!-- devkit-stage specs result=passed attempt=1 commit=8c90f4bb19f8261377add4cbc1c1b927ff44ec68 -->
# Spec Delta

## ADDED Requirements

### Requirement: The guard refuses a commit whose index holds a refusal marker
In a project opted in to the flow, the guard SHALL refuse a Bash command whose `git commit` runs in a
repository whose index holds a path under `.claude/devkit-refused/`, read in the directory the commit
runs in. The reason SHALL be in English, as every guard refusal, and SHALL name each such path and the
rule. Anything the guard cannot read SHALL be allowed, and `DEVKIT_BYPASS=1` SHALL skip the rule.

#### Scenario: A staged marker
- **WHEN** a marker `.claude/devkit-refused/<full sha>` is staged and the command is `git commit -m x`, `cd <repo> && git commit -m x` or `git -C <repo> commit -m x`
- **THEN** the command is refused, and the reason names `.claude/devkit-refused/<full sha>` and says a path under `.claude/devkit-refused/` is never committed

#### Scenario: Two staged markers
- **WHEN** two markers are staged and the command is `git commit -m x`
- **THEN** the reason names both paths

#### Scenario: A marker present but not staged
- **WHEN** the marker is in the working tree, untracked, another file is staged and the command is `git commit -m x`
- **THEN** the command is allowed

#### Scenario: Another command
- **WHEN** a marker is staged and the command is `git status` or `git commit-graph write`
- **THEN** the command is allowed

#### Scenario: A project not opted in
- **WHEN** a marker is staged in a project whose `openspec/config.yaml` selects neither devkit schema, and the commit runs there
- **THEN** the command is allowed

#### Scenario: The bypass
- **WHEN** a marker is staged and the hook runs with `DEVKIT_BYPASS=1` in its environment
- **THEN** the command is allowed

#### Scenario: Nothing to read
- **WHEN** the commit runs in an opted-in project folder that is not a git repository, or in a directory that does not exist, so `git diff --cached` fails
- **THEN** the command is allowed
