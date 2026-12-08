<!-- devkit-stage specs result=passed attempt=3 commit=f3a762378ec77b818120b26a9fe356f74165cbab -->
# Spec Delta

## ADDED Requirements

### Requirement: The guard refuses a commit that would take a refusal marker
In an opted-in project, the guard SHALL refuse a Bash command holding a `git commit` when the
commit's index holds a path under `.claude/devkit-refused/`, when a `git add` or `git commit` segment
of the command names such a path, that folder or `.claude`, or when a `git commit -a` would take a
tracked one. The reason SHALL be in English and name the path and the rule. What the guard cannot
read SHALL be allowed; `DEVKIT_BYPASS=1` SHALL skip the rule.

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

#### Scenario: A marker staged by the same command
- **WHEN** the marker is untracked, `a.txt` is staged and the command is `git add -f .claude/devkit-refused/<full sha> && git commit -m x`
- **THEN** the command is refused and the reason names `.claude/devkit-refused/<full sha>`, while `git add a.txt && git commit -m x` is allowed

#### Scenario: The folder or its parent as the pathspec
- **WHEN** the command is `git add .claude && git commit -m x`, `git add .claude/devkit-refused && git commit -m x` or `git add ./.claude/devkit-refused/ && git commit -m x`
- **THEN** the command is refused, while `git add .claude/settings.json && git commit -m x` and `git add .claude-other && git commit -m x` are allowed

#### Scenario: A marker as the commit's pathspec
- **WHEN** the command is `git commit -m x -- .claude/devkit-refused/<full sha>` or `git commit -m x .claude/devkit-refused/<full sha>`
- **THEN** the command is refused, while `git commit -m x -- a.txt` and `git commit -m .claude/devkit-refused/<full sha>` are allowed

#### Scenario: A commit of every tracked file with a tracked marker
- **WHEN** a marker is tracked and the command is `git commit -am x`, `git commit -a -m x` or `git commit --all -m x`
- **THEN** the command is refused and the reason names the tracked marker

#### Scenario: A commit of every tracked file with no tracked marker
- **WHEN** no marker is tracked, one is untracked in the tree, and the command is `git commit -am x`; or a marker is tracked and the command is `git commit -m x` or `git commit -uall -m x`
- **THEN** the command is allowed

#### Scenario: Staging with no commit in the command
- **WHEN** the command is `git add -f .claude/devkit-refused/<full sha>` or `git add -f .claude/devkit-refused/<full sha> && git status`
- **THEN** the command is allowed, and a later command holding `git commit -m x` is refused by the index read

#### Scenario: A plainly quoted pathspec
- **WHEN** the command is `git add ".claude" && git commit -m x`, `git add '.claude/devkit-refused/<full sha>' && git commit -m x` or `git commit -m x -- ".claude/devkit-refused/<full sha>"`
- **THEN** the command is refused and the reason names the quoted token's content, while `git add "a.txt" && git commit -m x` and `git commit -m '.claude/devkit-refused/<full sha>'` are allowed

#### Scenario: A pathspec the command's text does not give
- **WHEN** the command is `git add $M && git commit -m x`, `git add .c* && git commit -m x`, `git add "$M" && git commit -m x`, `git add ".claude/devkit-refused/*" && git commit -m x`, `git add ".claude/devkit-refused/x y" && git commit -m x` or `git add ".claude"/devkit-refused && git commit -m x`
- **THEN** the command is allowed (a declared limit)
