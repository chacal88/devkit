<!-- devkit-stage specs result=passed attempt=1 commit=24de934c7afeee7ec8068a148e8d41d6107efb12 -->
# Spec Delta

## ADDED Requirements

### Requirement: A change session sets its own title
The `devkit` skill SHALL tell a `/devkit change` session and an item's session, the main session only, to set its title with `mcp__ccd_session_mgmt__set_session_title` and `session_id` `self`, once per title, silently when the tool fails, a `/devkit change` session when a `sessionTitle` or a declared end's `devkit-title:` line differs from its last. The run's session SHALL carry out each `rename` with its `to`. No other part SHALL name the tool.

#### Scenario: The loop part
- **WHEN** the skill's `## Loop` part is read
- **THEN** it says that a `/devkit change` session sets a new `sessionTitle`, or the title of a declared end's `devkit-title:` line, once with that tool and `session_id` `self`, loading it with the ToolSearch query `select:mcp__ccd_session_mgmt__set_session_title`, to say nothing when it does not load, errs or is refused, and that only the main session sets it

#### Scenario: The run's session
- **WHEN** the skill's step for the actions `conduct` prints is read
- **THEN** it says to carry out a `rename` action with that tool, the action's `to` as `session_id` and its title exactly, once, saying nothing when it fails

#### Scenario: No other session
- **WHEN** the skill's tick, train, CompozyOS and project parts are read
- **THEN** none of them names `set_session_title`

### Requirement: An item's session sets every title printed for it
The skill SHALL tell an item's session to set, as the `## Loop` part says, every `sessionTitle` that `helper-next`, `request` or `owner-wait` prints and every `devkit-title:` line a `reply` prints, each time one is printed, with no comparison with its own last title, since the run file records each of those titles and prints it only when it is new for that session.

#### Scenario: The item's session
- **WHEN** the skill's part for an item's session is read
- **THEN** it says the session sets every `sessionTitle` that `helper-next`, `request` or `owner-wait` prints and every `devkit-title:` line a `reply` prints, each time one is printed and with no comparison with its own last title

#### Scenario: After the run renamed the session
- **WHEN** the run's session renamed an idle item's session and the item's next `helper-next` prints the title the session itself set before
- **THEN** by the skill's rule the session sets that title again

### Requirement: Only a change's own sessions set their title
The skill's rule for a session's own title SHALL name only a `/devkit change` session and an item's session: the run's session, a tick's session, the train's session and a CompozyOS run SHALL NOT set their own title, whatever an action they read carries.

#### Scenario: The sessions the rule names
- **WHEN** the skill's `## Loop` part is read
- **THEN** its title rule names a `/devkit change` session and an item's session, and says that the run's session, a tick's session, the train's session and a CompozyOS run never set their own title, whatever an action they read carries

#### Scenario: The run's session reads a change's action
- **WHEN** the run's session runs `change-loop.mjs next --change <id>` to record an owner's gate, and the action carries a `sessionTitle`
- **THEN** by the skill's rule it does not set its own title

## MODIFIED Requirements

### Requirement: A session declares a hold by the coordinator
When the coordinator holds a run before it opens or merges the change's pull request, the session
SHALL declare it through the loop's `reply blocked` with the blocked reason `held`, which takes no
parameter and has its text in both languages. No other reply key, end state or stop-hook text SHALL
be added. A recorded hold SHALL read as every blocked end other than the place wait: its state's
title keeps the blocked icon, and a freed place SHALL NOT wake it.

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
- **THEN** the run file records the change's end as blocked with the reason `held`, the change's state reads blocked with the reason `held` and its text, and its state's title is `⛔ <stage icon> <id>`, with no ⏳

#### Scenario: A freed place does not wake a held change
- **WHEN** a change of a run with a session per change has a recorded hold and a place frees on its machine
- **THEN** the run sends that change no wake message, while the same change ended waiting for a place, with nothing recorded, gets one
