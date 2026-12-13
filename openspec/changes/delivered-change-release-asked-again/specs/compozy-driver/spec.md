<!-- devkit-stage specs result=passed attempt=1 commit=d6484a47d879edc10ab5d5527a2d72c989890546 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The run runs the checker's commands itself
When the checker's next step is a command it built (accepting decision records after the owner's approval,
or switching the script), the run SHALL run it itself, with no agent, accepting records with the owner's
form, and SHALL ask the checker again once it succeeds; when it refuses, the run SHALL change nothing
more, SHALL ask the owner, with its reason, whether to retry or stop, and SHALL NOT run it again before
the owner answers retry.

#### Scenario: The plan was just approved
- **WHEN** the owner's approval was recorded and `decisions.md` lists two records whose status is proposed
- **THEN** the run sets both to accepted with the approval's date before the implementation is handed, and no agent session runs for that step

#### Scenario: A record the command cannot set
- **WHEN** the approval was recorded and `decisions.md` lists a record that has no status line
- **THEN** no file changes, and the owner is asked, naming that file and saying the decision records could not be marked accepted, whether to retry or stop

#### Scenario: Who approved is noted
- **WHEN** the run accepts the records after the owner's answer
- **THEN** each record says "Accepted by: the owner" and `approval.md` gains the line `- Approved by: the owner`
