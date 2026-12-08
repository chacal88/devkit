<!-- devkit-stage specs result=passed attempt=1 commit=1e8aea47fbbc3bcf8ce37a6edd71c470c70a8e77 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: Auto-merge is never enabled on a boarded pull request
In a train project, devkit SHALL never enable auto-merge on a change's own pull request or on an
archive pull request, and SHALL disable it first where it finds it on.
In a conducted run, a ready pull request whose every changed file is under `openspec/` boards no
train and is exempt: it merges on its required checks as in a project with no train
(`roadmap-conductor`, "A pull request of openspec files only boards no train"). Outside a conducted
run the rule holds.

#### Scenario: Auto-merge left on from before
- **WHEN** a change of a train project has auto-merge on and every boarding item holds
- **THEN** the next step disables auto-merge, and the one after reports the change boarded

#### Scenario: Auto-merge on in a trunk project
- **WHEN** the model is `trunk`, the train is on, and a change's own pull request has auto-merge on
- **THEN** the delivery checker reads the pull request's auto-merge state and the next step disables it

#### Scenario: Auto-merge on an archive pull request
- **WHEN** an archive pull request of a train project has auto-merge on and its retro answers and files pass
- **THEN** the next step disables auto-merge, and the one after reports the archive boarded

#### Scenario: An archive of openspec files only in a conducted run
- **WHEN** an archive pull request whose every changed file is under `openspec/` is ready in a conducted run of a `trunk-auto` train project
- **THEN** it is not boarded, and the next step enables auto-merge on it instead of disabling it
