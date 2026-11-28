<!-- devkit-stage specs result=passed attempt=1 commit=59ef37cb63ac916199d2108f520c1fe5ecf9b970 -->
# Spec Delta

## ADDED Requirements

### Requirement: A session declares a hold by the coordinator
When the coordinator holds a run before it opens or merges the change's pull request, the session
SHALL declare it through the loop's `reply blocked` with the blocked reason `held`, which takes no
parameter and has its text in both languages. No other reply key, end state or stop-hook text SHALL
be added. A recorded hold SHALL read as every blocked end other than the place wait: its title keeps
the blocked icon, and a freed place SHALL NOT wake it.

#### Scenario: The session declares the hold
- **WHEN** the session runs `change-loop.mjs reply blocked --param id=x --param why=held --lang en`
- **THEN** the exit code is 0, the first output line is `devkit-end: x blocked`, and the reply that follows says the run waits for the coordinator's word before it opens or merges its pull request

#### Scenario: The hold in Brazilian Portuguese
- **WHEN** the same command runs with `--lang pt-BR`
- **THEN** the first output line is `devkit-end: x blocked` and the reply holds the reason's Brazilian Portuguese text, which differs from the English one

#### Scenario: The stop after a declared hold
- **WHEN** a `/devkit change` run's session declared the hold and its record's last marker is `devkit-end: <id> blocked`, with a stage of the change ready
- **THEN** the stop hook lets the turn end at the first attempt

#### Scenario: A hold recorded in a roadmap run
- **WHEN** a roadmap run's session declares the hold for a change with `roadmap-loop.mjs reply blocked --param id=<id> --param why=held`
- **THEN** the run file records the change's end as blocked with the reason `held`, the change's state reads blocked with the reason `held` and its text, and its session title is `⛔ <stage icon> <id>`, with no ⏳

#### Scenario: A freed place does not wake a held change
- **WHEN** a change of a run with a session per change has a recorded hold and a place frees on its machine
- **THEN** the run sends that change no wake message, while the same change ended waiting for a place, with nothing recorded, gets one
