<!-- devkit-stage specs result=passed attempt=1 commit=b38aaab6bfe357159904c7c4ab025ca4ba6deb91 -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The run's session holding the train's claim stops as a tick's does
In a run whose file records its scheduled task, its item sessions or its end, the session the owner
typed the run in SHALL be allowed to stop, except while the run is not stopping and the session holds
the live train claim with no train wait recorded and no train work in the background: then the stop
SHALL be refused once, and allowed on a repeat with nothing changed. A run whose file records none of
the three is judged as "The roadmap coordinator does not stop while a run's work is ready" says.

#### Scenario: The typed session with no train claim
- **WHEN** the run's session tries to stop while `a` is ready for its order
- **THEN** the stop is allowed, and no stop is refused for a change to start, as it would be in a run with no item session

#### Scenario: The typed session holding the train
- **WHEN** the run's session holds the live train claim, no train wait is recorded, nothing runs in the background, and it tries to stop
- **THEN** the stop is refused once, naming the train loop's next call and the call that records the train's end

#### Scenario: The stopping run's typed session holding the train
- **WHEN** the run is stopping (its run word is `stop`) and the typed run's session holds the live train claim of the default run file, nothing runs in its background, and it tries to stop
- **THEN** the stop is allowed at once and the claim is released first: the default run file's train claim is empty and its train wait is kept as it was, so a train that is ready can be claimed at once, without waiting for the idle bound; a train claim of another session is left as it was

#### Scenario: The stopping run's typed session holding the train with work in the background
- **WHEN** the run is stopping, the typed run's session holds the live train claim, a task of the session runs in the background, and it tries to stop
- **THEN** the stop is allowed and the claim is kept; the claim is released at the session's next stop with nothing in the background

#### Scenario: The stopping run's typed session cannot release the train claim
- **WHEN** the run is stopping, the typed run's session holds the live train claim, nothing runs in its background, and the default run file is locked by another call or cannot be read
- **THEN** the stop is allowed, and the run file is left as it was
