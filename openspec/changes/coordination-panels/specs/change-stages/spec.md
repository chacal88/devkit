<!-- devkit-stage specs result=passed attempt=13 commit=3145a6fd5b4f0ec8b5137208c149a08d33c454eb -->
# Spec Delta

## ADDED Requirements

### Requirement: The JSON readout carries the stage titles and reasons in the chosen language
With `--json`, each stage SHALL also carry `titleText`, its title in the `--lang` language as the
script's `flow.json` gives it (the English title when that language has none), and `reasonText`, the
sentence of its reason in that language; `next` SHALL also carry `reasonText`. The fields `title` and
`reason` SHALL stay as they are, in English.

#### Scenario: Portuguese
- **WHEN** the checker runs with `--json --lang pt-BR` on a change mid-flow
- **THEN** the `requirements` stage's `titleText` is `Requisitos (grill)` and its `title` is `Requirements (grill)`, and each `reasonText` is the Portuguese sentence the text readout prints for that stage

#### Scenario: English, and a title with no translation
- **WHEN** the checker runs with `--json --lang en`, or the script's `flow.json` gives a stage no `pt-BR` title and the checker runs with `--lang pt-BR`
- **THEN** that stage's `titleText` is its English title

#### Scenario: The other readers are unchanged
- **WHEN** the change loop, the project loop or the roadmap loop computes a change's stages
- **THEN** the report they read has neither `titleText` nor `reasonText`, and every other field is as before
