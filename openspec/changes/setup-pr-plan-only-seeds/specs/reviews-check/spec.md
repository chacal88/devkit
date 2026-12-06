<!-- devkit-stage specs result=passed attempt=1 commit=a2b72891d56d2ab9972de6c526331d85e2e2f53d -->
# Spec Delta

## MODIFIED Requirements

### Requirement: A pull request that delivers no change still fails
A pull request whose touched devkit-script changes hold no ticked task SHALL fail, whether it
touches one such change or several, and the message SHALL say that the pull request delivers no
change. A pull request whose touched changes are all on other schemas SHALL pass with the note.
When it touches several and each one that holds only a plan is an open line of a roadmap, the
failure SHALL also call them roadmap seeds and say to add them to the pull request of a change
that delivers.

#### Scenario: One plan-only change
- **WHEN** the pull request touches only `next`, on `devkit`, with no ticked task
- **THEN** the check judges `next` and exits 1 on its unticked tasks, as before this change

#### Scenario: Several plan-only changes
- **WHEN** the pull request touches `next` and `later`, both on devkit scripts, neither with a ticked task
- **THEN** the check exits 1 and says that the pull request delivers no change, naming both

#### Scenario: Only changes on other schemas
- **WHEN** the pull request touches `legacy` and `old`, both on `spec-driven`
- **THEN** the check exits 0 and prints, for each, that nothing was checked

#### Scenario: Several plan-only seeds
- **WHEN** the pull request touches `next` and `later`, both on devkit scripts, neither with a ticked task, and each is an open line of a roadmap file
- **THEN** the check exits 1, says that the pull request delivers no change, naming both, and says that they are roadmap seeds to add to the pull request of a change that delivers
