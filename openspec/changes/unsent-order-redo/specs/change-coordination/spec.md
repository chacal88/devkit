<!-- devkit-stage specs result=passed attempt=1 commit=b2483400ba677eb8d80f29c59cb2712f7cd07ffd -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The owner authorizes one more review round after the limit
At a review's deadlock, one more round SHALL run only when the owner's typed message, or at
`stop-review-deadlock` of a conducted run a delegated `review-round`, asks for it and the main
session records it with `change-loop.mjs declare <id> review-round --stdin words`. Each record SHALL name the review in dispute and hand exactly one
more round of it; the loop SHALL leave the deadlock by its own steps, with no header edited by hand.
The code review's deadlock is the blocked end of its stage's ceiling, or `stop-review-deadlock`.

#### Scenario: The owner authorizes a third round
- **WHEN** the run ended blocked at the code review's ceiling after round 2 and the session records the owner's words with `declare review-round`
- **THEN** the command prints `devkit-run: <id>` and exits 0, and the next actions fix the rejected findings and hand the review as round 3 of 3

#### Scenario: The owner's words are recorded as typed
- **WHEN** the owner's words hold a backtick, `$(...)`, an apostrophe or a double quote and the session passes them on standard input through the quoted heredoc `<<'DEVKIT_ARGS'`
- **THEN** `declared.json` holds the first 200 characters of the words, byte for byte, without the heredoc's final line break, and no command in them runs

#### Scenario: No authorization
- **WHEN** the code review failed its round 2 and nothing was recorded
- **THEN** the run ends blocked at the code review's ceiling, as before, and the session says that one more round needs the owner's own word

#### Scenario: The authorized round failed too
- **WHEN** one round was authorized and the code review failed its round 3
- **THEN** the run ends blocked at the code review's ceiling again, and only a new message of the owner, or in a conducted roadmap run a new delegated record of its sweep, authorizes a fourth round

#### Scenario: No words of the owner
- **WHEN** the session runs `declare review-round` without the owner's words
- **THEN** the command exits 3 and records nothing

#### Scenario: Not at the deadlock
- **WHEN** the session runs `declare review-round` while the next action is neither a review's deadlock nor the blocked end of the code review's ceiling (a step, or the ceiling of the plan readiness)
- **THEN** the command exits 3 and records nothing

#### Scenario: Declared twice for one deadlock
- **WHEN** the session runs `declare review-round` a second time before the authorized round ran
- **THEN** the command exits 3 and records nothing, because the next action is no longer a deadlock

#### Scenario: The resolution's deadlock
- **WHEN** the run waits at the deadlock of a conflict resolution's review after round 2 and the session records the owner's words with `declare review-round`
- **THEN** the record names the resolution's review, and the next actions fix the resolution and hand its review as round 3 of 3, while the code review's limit and its stage's ceiling stay 2

#### Scenario: A delegated round in a conducted roadmap run
- **WHEN** the standing answers delegate `review-round`, `a`'s drive in a conducted roadmap run ended at `stop-review-deadlock`, and the run's session, in its sweep, runs `record-delegated` for `a`'s gate `dispute` and then `declare review-round` with the words it printed
- **THEN** `declared.json` holds those words, the next actions hand `a`'s review as round 3 of 3, and no drive of `a` ran `declare`
