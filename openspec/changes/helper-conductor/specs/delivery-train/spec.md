<!-- devkit-stage specs result=passed attempt=1 commit=af6cb4073ef3e92e28f4e43dcf5a0b9e5b1fb19b -->
# Spec Delta

## MODIFIED Requirements

### Requirement: The train is switched on by one setting
`openspec/config.yaml` SHALL accept `devkit.delivery.train`, whose value is the project's whole-suite
command. A missing or empty value SHALL leave every behaviour as it was before this change. A value
SHALL be accepted only with `devkit.delivery.model` `trunk` or `trunk-auto`. A quoted value SHALL
be read up to its closing quote as YAML reads it: inside double quotes `\"` SHALL be a quote and
`\\` a backslash, neither ending the value, and inside single quotes `''` SHALL be a quote; a
backslash before any other character SHALL be kept as written.

#### Scenario: No train key
- **WHEN** the configuration names no `devkit.delivery.train`, whatever its model and `ship:` map
- **THEN** the delivery checker's steps, JSON and exit codes and the loop's actions are the ones they gave before this change

#### Scenario: The train on a trunk model
- **WHEN** the block holds `model: trunk-auto` and `train: "node --test all.test.mjs"`
- **THEN** a change of the project is delivered by the train and the whole-suite command is `node --test all.test.mjs`

#### Scenario: An empty value
- **WHEN** the block holds `model: trunk` and `train:` with no value
- **THEN** the train is off and nothing is refused

#### Scenario: A command with escaped quotes
- **WHEN** the block holds `model: trunk-auto` and `train: "node -e \"process.exit(0)\""`
- **THEN** the whole-suite command is `node -e "process.exit(0)"`, the same in the settings the loops read, the delivery checker and the train

### Requirement: A train setting the model cannot carry is refused
A train value with the model `two-prs`, or with no `devkit.delivery.model`, or whose value opens a
quote it never closes, SHALL be a configuration error that names the setting and why, and nothing SHALL
run on it. An escaped quote inside double quotes SHALL close nothing.

#### Scenario: The train with two pull requests
- **WHEN** the block holds `model: two-prs`, both branch names and `train: "npm test"`
- **THEN** every `/devkit` verb that runs and the delivery checker refuse to run, saying the train runs only with `trunk` or `trunk-auto` because `two-prs` delivers each change through pull requests of its own

#### Scenario: The train with no model
- **WHEN** the block holds `train: "npm test"` and no `model`
- **THEN** the same commands refuse to run, saying the train needs the model `trunk` or `trunk-auto`

#### Scenario: An unclosed quote
- **WHEN** the block holds `model: trunk` and `train: "npm test`
- **THEN** the same commands refuse to run, naming the train setting and its value

#### Scenario: An escaped quote at the end
- **WHEN** the block holds `model: trunk` and `train: "npm test \"`, whose only quote after the first is escaped
- **THEN** the same commands refuse to run as for an unclosed quote, naming the train setting and its value
