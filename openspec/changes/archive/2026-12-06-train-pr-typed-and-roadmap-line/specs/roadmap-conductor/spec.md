<!-- devkit-stage specs result=passed attempt=1 commit=ada0164984dcc45b0b378545120a5d4570f01c50 -->
# Spec Delta

## ADDED Requirements

### Requirement: The owner's roadmap-line pull request is judged by its files
The pull request hook SHALL let through a pull request whose head differs from the default branch
only by roadmap files (`openspec/roadmap.md`, `openspec/roadmaps/<name>.md` with a valid roadmap
name), whatever changes are active. A head with no changed file, with any other changed file, or
that cannot be compared with the default branch SHALL be judged as before. Train and slice heads
SHALL keep their own rules.

#### Scenario: A roadmap line with several active changes
- **WHEN** a session runs `gh pr create --base main --head roadmap-line ...` while two change folders are active on `main`, and `roadmap-line` differs from `origin/main` only by `openspec/roadmaps/coordinator.md` and `openspec/roadmap.md`
- **THEN** the hook does not refuse it, and it does not refuse it with one active change or none either

#### Scenario: The head named in any form
- **WHEN** the same head is given as `-H roadmap-line`, `--head=roadmap-line` or `--head me:roadmap-line`
- **THEN** the hook does not refuse it

#### Scenario: A roadmap line with one more file
- **WHEN** the head also changes `README.md`
- **THEN** with two active changes the hook refuses it with `several active OpenSpec changes (...)`, and with one active change it refuses it on that change's reviews, as before

#### Scenario: A file that only looks like a roadmap file
- **WHEN** the head's only changed file is `openspec/roadmaps/sub/x.md`, `docs/roadmap.md` or `openspec/roadmaps/x.txt`, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`

#### Scenario: No changed file
- **WHEN** the head has no commit of its own, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`

#### Scenario: A comparison that cannot be made
- **WHEN** the clone has no `origin` default branch, or the head names a branch that does not exist, with two active changes
- **THEN** the hook refuses it with `several active OpenSpec changes (...)`
