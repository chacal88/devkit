<!-- devkit-stage specs result=passed attempt=1 commit=f38b1e1377ada5d5ac40b991d81753685a3aa94d -->
# Spec Delta

## ADDED Requirements

### Requirement: A ready roadmap change of a run of item sessions is running with the reason ready
In a conducted roadmap run, a run of item sessions, an open roadmap change with no claim, no wait and no line, and a start not yet
open, SHALL give `running` with the reason `ready`, "ready, waiting for someone to continue", and
only its stage icon in the title.

#### Scenario: Waiting for its session
- **WHEN** in a run whose file records item sessions, roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a` is `running`, its reason is `ready` with "ready, waiting for someone to continue", and its title is `📝 a`

#### Scenario: A start waiting for a place
- **WHEN** the run file records change `x`, which has no folder yet, as a start handed
- **THEN** `x` is `running` with the reason `ready`, its stage is the opening of the change, and its title is `❓ x`

#### Scenario: No roadmap run file
- **WHEN** the project has no run file and the loop hands `a`'s proposal to its agent
- **THEN** `a` is plain `running`, with no reason

#### Scenario: A change outside the roadmap
- **WHEN** in a run whose file records item sessions, open change `z` is not a line of the roadmap
- **THEN** `z`'s state is the loop's, with no `ready` reason

#### Scenario: A run file that records only a task
- **WHEN** the only run file records a scheduled task an earlier version installed and no item, and roadmap change `a` is open at its design with no claim, no wait and no line
- **THEN** `a`'s state is the loop's, with no `ready` reason

## REMOVED Requirements

### Requirement: A ready roadmap change with no claim is running with the reason ready
**Reason**: Its scenarios "Waiting for the next tick" and "A change outside the roadmap" judge a run whose file
records its task, which is no longer a conducted run.
**Migration**: "A ready roadmap change of a run of item sessions is running with the reason ready".
