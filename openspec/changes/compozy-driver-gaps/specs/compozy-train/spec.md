<!-- devkit-stage specs result=passed attempt=1 commit=00482f8ce9c65560be890373f2dac9336e19d93d -->
# Spec Delta

## Purpose

Says how a project on the CompozyOS driver departs its delivery train: `/devkit train` starts one
CompozyOS run of the train loop, and each turn of that run carries out the step the train checker
names, with no agent, until nothing is left to depart.

## ADDED Requirements

### Requirement: On the CompozyOS driver the train verb starts one train run
With the `compozy` driver, `/devkit train` SHALL start one CompozyOS run of the kit's train loop and
reply in one message with where to follow it. It SHALL start nothing when the train checker reports
nothing boarded and no train under way, when it reports the train blocked, or when a run of the train
loop is still live, and SHALL then reply with the checker's or the driver's reason.

#### Scenario: One change boarded
- **WHEN** `alpha` is boarded, no train is under way, and the owner types `/devkit train`
- **THEN** one run of the train loop starts and the reply says where to follow it

#### Scenario: Nothing boarded
- **WHEN** no change or archive is boarded, no train is under way, and the owner types `/devkit train`
- **THEN** the reply is the checker's `train-nothing` reply, and no run is started

#### Scenario: A blocked train
- **WHEN** the train checker reports the train blocked and the owner types `/devkit train`
- **THEN** the reply is the checker's reason, and no run is started

#### Scenario: A train run already live
- **WHEN** a run of the train loop is under way and the owner types `/devkit train`
- **THEN** no second run is started and the reply says the train already runs and where

#### Scenario: CompozyOS cannot run the train loop
- **WHEN** CompozyOS knows the project but has no train loop for it
- **THEN** the reply says the CompozyOS kit is not installed in the project and how to install it, and nothing is started

### Requirement: Each train turn runs the step the train checker names, as it built it
Each turn of the train run SHALL ask the train checker what comes next and confirm it with the
checker before acting. A step the checker built SHALL run with no agent, as the exact command the
checker gave, with no flag added and never as a forced push; the next turn SHALL ask again.

#### Scenario: The departure
- **WHEN** the checker's next step is the departure of `alpha`
- **THEN** the turn runs the checker's departure command, unchanged, and the next turn asks the checker again

#### Scenario: The push of the train branch
- **WHEN** the checker's next step pushes `train/4`
- **THEN** the turn runs `git push origin train/4` in the train's checkout as given, with no `--force` and no other flag

#### Scenario: A read that differs from the checker's
- **WHEN** the step a turn read differs from the checker's current one
- **THEN** the turn runs nothing and the next turn reads again

### Requirement: A train step that fails asks the owner with its own reason
When a train step's command fails, or the checker reports that a step changed nothing, the run SHALL
ask the owner, with the command's own reply when it prints one and the checker's reason otherwise,
whether to retry or stop; a retry SHALL forget the failed step, and a stop SHALL end the run.

#### Scenario: A red train
- **WHEN** the departure exits with a JSON reply saying the suite failed at the train's head
- **THEN** the owner is asked with that reply whether to retry or stop

#### Scenario: A step that changed nothing
- **WHEN** a step's command exits 0 and the checker then names the same step again
- **THEN** the owner is asked with the checker's reason that the step changed nothing

### Requirement: The train run waits on GitHub and asks the owner what only the owner does
When the train checker says the train waits on GitHub, the run SHALL wait inside CompozyOS, with no
shell command that sleeps or polls, and ask again; when it says the train waits for the owner (a
train pull request to merge by hand, another departure holding the lock), the run SHALL ask the owner
the checker's reply as one CompozyOS request and ask again once answered.

#### Scenario: Checks running on the train's pull request
- **WHEN** the checks of the train's pull request are still running
- **THEN** the run waits, asks again, and runs the next step once the checker's answer changes

#### Scenario: A train left to the owner's merge
- **WHEN** the project's delivery model is `trunk` and the train's pull request is ready
- **THEN** the owner receives the checker's reply as a CompozyOS request

### Requirement: The train run ends when nothing is left to depart
The train run SHALL end as done when the checker reports nothing boarded and no train under way,
after the delivered pull requests are closed and the train's checkout and branch are cleaned as the
checker names them. It SHALL have no timer and no cron node, and SHALL depart a train only when the
checker names the departure, so two trains are never under way at once.

#### Scenario: A merged train
- **WHEN** the train's pull request merged, and the checker named the closing of `alpha`'s pull request and the cleaning of the train's checkout
- **THEN** both ran, the checker then reports nothing boarded, and the run ends done

#### Scenario: A change boarded during the run
- **WHEN** `beta` boards while the train of `alpha` is open
- **THEN** the run departs no train for `beta` while that train is open, and departs `beta` only when the checker names that departure after `alpha`'s train is delivered and cleaned
